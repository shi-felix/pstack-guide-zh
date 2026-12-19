import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {icons} from '../src/icons.mjs';
import {commands,sourceLinks,makePrompt,kindLabels,loadNames,costs,taskPlaceholder} from '../src/invoke.mjs';

const nonempty=x=>typeof x==='string'&&!!x.trim();
const unique=(ids,label)=>assert(ids.length&&new Set(ids).size===ids.length,label+' 为空或重复');
const slug=/^[a-z0-9]+(-[a-z0-9]+)*$/;
const safePath=/^[\w.-]+(?:\/[\w.-]+)*$/;

export function validate({catalog,sources,categories,featured,groups,intents,sections,additions}) {
  const byId=new Map(catalog.map(s=>[s.id,s]));
  const has=id=>assert(byId.has(id),'无效的能力引用 '+id);
  unique(catalog.map(s=>s.id),'能力 ID');
  unique(catalog.map(s=>s.name),'中文名');
  unique(catalog.map(s=>s.source+'/'+s.path),'来源文件');
  unique(featured,'精选');
  featured.forEach(has);
  if(additions){
    assert.equal(new Set(additions).size,additions.length,'新收录重复');
    additions.forEach(has);
  }
  if(sections){
    const assigned=[];
    for(const [key,[label,glyph,fields]] of Object.entries(sections)){
      assert(slug.test(key)&&nonempty(label)&&icons[glyph]&&fields.length,'无效大类 '+key);
      assigned.push(...fields);
    }
    assert.deepEqual(assigned.sort(),Object.keys(categories).filter(k=>k!=='all').sort(),'细分类应各有一个所属大类');
    for(const s of catalog)assert(Object.hasOwn(sections,s.section),'未归类 '+s.id);
  }
  for(const [key,r] of Object.entries(sources)) {
    assert(slug.test(key)&&/^[\w.-]+\/[\w.-]+$/.test(r.repo)&&!r.repo.includes('..'),key);
    assert(/^[a-f0-9]{40}$/.test(r.rev)&&/^\d{4}-\d{2}-\d{2}$/.test(r.date),key);
    assert(nonempty(r.label)&&nonempty(r.focus)&&(r.version===undefined||nonempty(r.version)),key);
    if(r.plugin)assert(slug.test(r.plugin),key);
    if(r.root)assert(safePath.test(r.root)&&!r.root.includes('..'),key);
    assert(catalog.some(s=>s.source===key),key+' 来源没有条目');
    for(const sample of r.remote)has(key+':'+sample);
  }
  const graph=new Map();
  for(const s of catalog) {
    const src=sources[s.source];
    assert(src&&slug.test(s.slug)&&s.id===s.source+':'+s.slug,s.id);
    assert(Object.hasOwn(kindLabels,s.kind)&&Object.hasOwn(loadNames,s.load),s.id);
    assert(icons[s.icon]&&[0,1,2].includes(s.level)&&costs[s.cost],s.id);
    assert(safePath.test(s.path)&&!s.path.split('/').some(p=>p==='.'||p==='..'),s.id);
    for(const field of ['name','summary','when','problem','avoid','prompt','output','keys','human','limits','next']) {
      assert(nonempty(s[field]),s.id+' 缺少 '+field);
    }
    for(const field of ['flow','tags','needs','required','conditional','env']) {
      assert(Array.isArray(s[field])&&s[field].every(nonempty),s.id+' 无效 '+field);
    }
    assert(s.flow.length>=2,s.id);
    if(s.load==='env')assert(s.env.length,s.id+' 缺少运行条件');
    if(s.load==='solo')assert(!(s.needs.length+s.required.length),s.id+' 独立技能包含强依赖');
    if(s.load==='deps')assert(s.needs.length+s.required.length+s.conditional.length,s.id);
    for(const key of [s.category,...s.tags])assert(key!=='all'&&categories[key]&&icons[categories[key][1]],s.id+' 分类无效 '+key);
    if(s.related)has(s.related);
    s.needs.forEach(has);
    graph.set(s.id,s.needs);
    const url=new URL(sourceLinks(s,src).file);
    assert.equal(url.origin,'https://github.com');
    assert.equal(url.pathname,'/'+src.repo+'/blob/'+src.rev+'/'+s.path);
    const cmd=commands(s,src);
    if(['skill','principle'].includes(s.kind)) {
      if(s.directory!==undefined)assert(slug.test(s.directory),s.id);
      if(s.fileOnly)assert(s.fileOnly==='metadata.json'&&!s.cli&&!cmd.temporary&&!cmd.install,s.id);
      assert(s.path.endsWith('/'+(s.directory||s.slug)+'/SKILL.md'),s.id);
      if(s.cli)assert(cmd.temporary?.includes('/tree/'+src.rev+'/')&&cmd.temporary.endsWith(' --skill '+s.slug),s.id);
      else assert(!cmd.temporary&&!cmd.install,s.id);
      assert(!/--agent| -a |[;&|`$<>\\]/.test(cmd.temporary),s.id);
    } else assert.deepEqual(cmd,{},s.id);
    for(const full of [false,true]) {
      const text=makePrompt(s,src,byId,'',full);
      assert(text.endsWith(taskPlaceholder)&&text.includes(src.repo)&&text.includes(src.rev)&&text.includes(s.path),s.id);
      assert(!/\{\{[^}]*\}\}|\bundefined\b|\[object Object\]|\bnpx skills\S* add\b|--agent/.test(text),s.id);
    }
  }
  validateGraph(graph);
  unique(groups.map(g=>g.id),'场景 ID');
  const covered=new Set();
  for(const g of groups) {
    assert(slug.test(g.id)&&[g.title,g.goal,g.native,g.pair,g.avoid].every(nonempty)&&g.choices.length>=2,g.id);
    unique(g.choices.map(c=>c.id),g.id+' 候选');
    for(const c of g.choices){has(c.id);assert(nonempty(c.reason),g.id);covered.add(c.id);}
  }
  for(const s of catalog)assert(covered.has(s.id),s.id+' 缺少对比主题');
  for(const [key,terms,first=[]] of intents) {
    const g=groups.find(g=>g.id===key);
    assert(g&&nonempty(terms)&&!terms.includes('  '),key);
    assert.equal(new Set(first).size,first.length);
    for(const id of first)assert(g.choices.some(c=>c.id===id),key+' 缺少场景候选 '+id);
  }
}

export function validateGraph(graph) {
  const path=new Set(),done=new Set();
  function walk(id) {
    if(done.has(id))return;
    assert(!path.has(id),'必要依赖成环 '+[...path,id].join(' → '));
    assert(graph.has(id),'必要依赖缺失 '+id);
    path.add(id);
    graph.get(id).forEach(walk);
    path.delete(id);
    done.add(id);
  }
  for(const id of graph.keys())walk(id);
}

// Optional offline validation against unmodified Git checkouts. No fetch, installs or script execution.
export function verifyUpstreams({sources,catalog},root) {
  for(const [source,r] of Object.entries(sources)){
    const dir=join(root,source);
    const git=(...args)=>execFileSync('git',['-C',dir,...args],{encoding:'utf8'}).trim();
    assert.equal(git('rev-parse','HEAD'),r.rev,r.repo+' 版本不同');
    const files=new Set(git('ls-files').split(/\r?\n/));
    const entries=catalog.filter(s=>s.source===source);
    for(const s of entries){
      assert(files.has(s.path)&&existsSync(join(dir,s.path)),s.path);
      if(s.path.endsWith('SKILL.md')){
        const text=readFileSync(join(dir,s.path),'utf8');
        assert.equal(text.match(/^name:\s*['"]?([\w-]+)/m)?.[1],s.slug,s.id);
      }
      for(const note of [...s.required,...s.conditional]){
        for(const [path] of note.matchAll(/(?:pstack|plugins|\.agents|skills|hooks|\.codex-plugin)\/[\w./-]+\.(?:md|sh|js|json|tsv|py)\b/g)) {
          assert(files.has(path),s.id+' 引用不存在 '+path);
        }
      }
    }
    if(source==='pstack') {
      for(const [folder,kind] of [['skills/poteto-mode/playbooks','playbook'],['agents','agent']]) {
        const files=readdirSync(join(dir,'pstack',folder)).filter(f=>f.endsWith('.md'));
        assert.deepEqual(files.sort(),entries.filter(s=>s.kind===kind).map(s=>s.slug+'.md').sort());
      }
    }
    console.log(r.repo+' @ '+r.rev.slice(0,8)+' · '+entries.length+' 项来源相符');
  }
}
