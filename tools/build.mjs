import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {skills,version,categories} from '../src/catalog.mjs';
import {icons} from '../src/icons.mjs';
import {catalog,sources,featured,categories as facets} from '../src/guide.mjs';
import {groups} from '../src/scenes.mjs';
import {intents} from '../src/intents.mjs';
import {validate,verifyUpstreams} from './validate.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=file=>readFileSync(join(root,file),'utf8').replace(/\r\n/g,'\n');
const ids=skills.map(s=>s.id);
assert(ids.length>0 && new Set(ids).size===ids.length,'技能名为空或重复');
for(const s of skills){
  for(const field of ['id','name','summary','when','related','difference','astra','prompt','keys'])
    assert(typeof s[field]==='string' && s[field].trim(),s.id+' 缺少 '+field);
  assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id),s.id);
  assert(Object.hasOwn(categories,s.category) && s.category!=='all' && icons[categories[s.category][1]],s.id);
  assert(icons[s.icon] && [0,1,2].includes(s.level),s.id);
  assert(s.related!==s.id && ids.includes(s.related),'关联技能无效 '+s.id);
  assert(s.difference.includes(skills.find(other=>other.id===s.related).name),'对比说明缺少关联技能中文名 '+s.id);
  assert(!s.prompt.includes('$pstack:'),'示例中不需要重复技能名 '+s.id);
}
const source=process.argv.indexOf('--source');
if(source!==-1){
  const dir=process.argv[source+1];
  assert(dir,'--source 后需提供插件根目录');
  assert.equal(JSON.parse(readFileSync(join(dir,'plugin.json'),'utf8')).version,version);
  const found=readdirSync(join(dir,'skills'),{withFileTypes:true})
    .filter(f=>f.isDirectory()&&existsSync(join(dir,'skills',f.name,'SKILL.md')))
    .map(f=>readFileSync(join(dir,'skills',f.name,'SKILL.md'),'utf8').match(/^name:\s*['"]?([\w-]+)/m)?.[1]);
  assert.deepEqual(found.sort(),[...ids].sort(),'本地插件清单与中文条目不一致');
  console.log('本地插件版本和 '+found.length+' 个技能名逐一相符');
}
const guide={catalog,sources,featured,categories:facets,groups,intents,icons};
validate(guide);
const upstreams=process.argv.indexOf('--upstreams');
if(upstreams!==-1)verifyUpstreams(guide,process.argv[upstreams+1]);
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');
const data='const guideData='+json(guide)+';';
const logic=['src/search.mjs','src/invoke.mjs','src/app.js']
  .map(path=>read(path).replace(/^export /gm,'')).join('\n');
new Script("'use strict';\n"+data+'\n'+logic);
const page=read('src/template.html')
  .replace('<!--ART-->',()=>read('src/art.svg'))
  .replace('/*STYLE*/',()=>read('src/style.css'))
  .replace('/*DATA*/',()=>data)
  .replace('/*LOGIC*/',()=>logic);
if(process.argv.includes('--check')) {
  assert(read('index.html')===page,'请运行 node tools/build.mjs 更新 index.html');
} else writeFileSync(join(root,'index.html'),page,'utf8');
console.log(Object.keys(sources).length+' 个来源 · '+catalog.length+' 项 · '+groups.length+' 个主题 · '+Buffer.byteLength(page)+' 字节');
