// Pure functions shared by the single-file page and the Node tests.
export function norm(str) {
  return str.normalize('NFKC').toLowerCase().replace(/[\s_@$:：/「」【】'"’“”·，,。？?!！.\-]/g,'');
}
export const kinds={skill:'任务技能',principle:'工程原则',playbook:'工作流',agent:'角色',hook:'生命周期钩子'};
export const typeOf=s=>s.kind||(s.id.startsWith('principle-')?'principle':'task');
export const typeName=s=>kinds[typeOf(s)]||'任务技能';
export const buildLookup=(skills,categories)=>skills.map(s=>({
  id:norm(s.slug||s.id), name:norm(s.name), tags:s.keys.split(' ').map(norm), tagsLine:norm(s.keys),
  short:norm(s.summary), more:norm([s.when,s.astra,s.problem].filter(Boolean).join(' ')),
  group:norm([s.category,...(s.tags||[])].map(c=>categories[c][0]).join(' ')+typeName(s))
}));
export function searchPlan(query) {
  const raw=query.trim().toLowerCase().replace(/^\$?pstack\s*[:：]\s*/,'');
  const compact=norm(raw);
  const key=compact.replace(/^(?:请你|请|我想要|我想|能不能|帮我|帮忙|给我|怎么|如何|麻烦|我需要|把|做个|做一次)+/u,'')
    .replace(/一下|这次|当前的|这个|这段|这份|该用什么|用哪个技能|用哪个/g,'')||compact;
  const pieces=raw.split(/[\s，,]+/).map(norm).filter(Boolean);
  const pairs=new Set(key.match(/[\u3400-\u9fff]+/g)?.flatMap(t=>Array.from(t.slice(1),(_,i)=>t.slice(i,i+2))));
  return {key,compact,pieces,pairs:[...pairs]};
}
export function relevance(v,{key,compact,pieces,pairs}) {
  if (!key) return 1;
  if (v.id===compact||v.name===compact) return 500;
  if (v.name===key||v.id===key) return 400;
  if (v.tags.includes(key)) return 320;
  if (v.name.includes(key)) return 280;
  if (v.id.includes(key)) return 260;
  if (v.tagsLine.includes(key)) return 225;
  if (v.short.includes(key)) return 200;
  if (v.group.includes(key)) return 180;
  if (v.more.includes(key)) return 130;
  if (pieces.length>1&&pieces.every(p=>[v.id,v.name,v.tagsLine,v.short,v.more,v.group].some(f=>f.includes(p)))) return 110;
  if (key.length<4||!/[\u3400-\u9fff]/.test(key)) return 0;
  const longest=Math.max(0,...[v.name,...v.tags].filter(t=>t.length>=2&&key.includes(t)&&!['优化','检查','任务','代码','工作','方案','技能','测试'].includes(t)).map(t=>t.length));
  if (longest>=3) return 85+longest;
  const hits=pairs.filter(t=>v.name.includes(t)||v.tagsLine.includes(t)||v.short.includes(t)).length;
  return hits>=2||(longest===2&&key.length<=6&&hits>0)?hits*5+longest:0;
}

export function orderChoices(group,first=[]) {
  const choices=group.choices;
  return [...first.map(id=>choices.find(choice=>choice.id===id)),...choices.filter(c=>!first.includes(c.id))];
}

// Shared by the page and the tests. Keep source identification separate from broad keyword matching.
export function createFinder({catalog,categories,sources,groups,intents,featured}) {
  const library=new Map(catalog.map(s=>[s.id,s]));
  const byGroup=new Map(groups.map(g=>[g.id,g]));
  const repoNames=Object.entries(sources).flatMap(([source,repo])=>{
    const aliases=[repo.label,repo.repo,repo.plugin,repo.repo.split('/')[0],repo.root];
    if(source==='matt') aliases.push('Matt Pocock Skills','Matt');
    if(source==='karpathy') aliases.push('karpathy','andrej-karpathy-skills');
    if(source==='addy') aliases.push('Addy Osmani','Addy');
    return [...new Set(aliases.filter(Boolean).map(norm))].map(alias=>({source,alias}));
  }).sort((a,b)=>b.alias.length-a.alias.length);
  const lookup=buildLookup(catalog,categories);
  const rows=catalog.map((s,i)=>{
    const source=sources[s.source];
    const handles=[s.id,source.repo+'/'+s.slug,source.plugin&&source.plugin+':'+s.slug,source.label+' '+s.slug];
    if(s.kind==='playbook')handles.push(s.slug+' Playbook','pstack '+s.slug+' Playbook');
    if(s.kind==='principle')handles.push(s.slug.slice(10),'pstack '+s.slug.slice(10));
    const extra=[s.output,s.prompt,...s.flow,s.problem,s.kind,s.path].map(norm);
    return {s,v:lookup[i],handles:handles.filter(Boolean).map(norm),extra};
  });
  const objects=new Set(['接口','api','前端','ui','后端','这段代码','项目','架构','代码库','页面','日志','git','分支','token']);
  const patterns=intents.flatMap(([scene,terms,first=[],plain=false])=>
    terms.split(' ').map(term=>{
      const parts=term==='TLA+'?['tla+']:term.split('+').map(norm);
      return {group:byGroup.get(scene),parts,first,plain,
        weight:parts.length===1&&objects.has(parts[0])?1:parts.join('').length+parts.length-1};
    }));
  const defaults=[...featured.map(id=>library.get(id)),...catalog.filter(s=>!featured.includes(s.id)).sort((a,b)=>a.level-b.level)];
  function matchIntent(q) {
    let best;
    for(const rule of patterns) {
      if(best && rule.weight<best.weight) continue;
      if(!rule.parts.every(part=>{
        if(!q.includes(part))return false;
        // Short tokens such as "ui" should not fire inside "build" or "guidelines".
        return !/^[a-z]{1,3}$/.test(part)||new RegExp('(^|[^a-z])'+part+'([^a-z]|$)').test(q);
      })) continue;
      if(!best||rule.weight>best.weight||(!best.first.length&&rule.first.length))best=rule;
    }
    return best;
  }
  return function find(query='',scene='') {
    const input=query.trim().normalize('NFKC'),compact=norm(input);
    if(!compact&&!scene) return {items:defaults,choices:[]};
    const kind=Object.keys(kinds).find(k=>norm(k)===compact||norm(kinds[k])===compact);
    if(!scene&&kind&&kind!=='skill'&&kind!=='agent')return {items:defaults.filter(s=>s.kind===kind),choices:[]};
    const selectedGroup=byGroup.get(scene)||groups.find(g=>norm(g.title)===compact);
    if(selectedGroup) return {items:selectedGroup.choices.map(c=>library.get(c.id)),group:selectedGroup,choices:selectedGroup.choices};
    const handle=rows.find(r=>r.handles.includes(compact));
    if(handle) return {items:[handle.s],choices:[]};
    const about=/(怎么用|如何用|怎么使用|如何使用|怎么调用|如何调用|入门|用法)/.test(compact);
    const repo=repoNames.find(r=>compact===r.alias)||
      repoNames.find(r=>(compact.startsWith(r.alias)||about&&compact.endsWith(r.alias))&&r.alias.length>=4&&!rows.some(x=>x.v.id===compact));
    const remainder=repo?compact.replace(repo.alias,''):compact;
    if(repo&&!remainder){
      const items=defaults.filter(s=>s.source===repo.source);
      items.sort((a,b)=>Number(norm(b.slug)===compact)-Number(norm(a.slug)===compact));
      return {items,choices:[]};
    }
    if(repo&&about&&remainder.replace(/怎么用|如何用|怎么使用|如何使用|怎么调用|如何调用|入门|用法|请问|我想知道|插件|这个/g,'')===''){
      const intro={pstack:'poteto-help',matt:'ask-matt',pony:'ponytail',karpathy:'karpathy-guidelines'}[repo.source];
      const items=defaults.filter(s=>s.source===repo.source);
      if(intro)items.sort((a,b)=>Number(b.slug===intro)-Number(a.slug===intro));
      return {items,choices:[]};
    }
    const plan=searchPlan(repo?remainder:input);
    const intent=matchIntent(remainder)||(repo&&matchIntent(compact));
    const hasName=rows.some(({v})=>v.name===remainder||v.id===remainder);
    const group=intent?.group;
    const ordered=group?orderChoices(group,intent.first):[];
    const ranked=new Map(ordered.map((c,i)=>[c.id,i]));
    const matches=[];
    for(const {s,v,extra} of rows) {
      if(repo&&s.source!==repo.source)continue;
      let score=relevance(v,plan);
      if(plan.key.length>1&&extra.some(field=>field.includes(plan.key)))score=Math.max(score,100);
      const rank=ranked.get(s.id);
      if(rank!=null)score=Math.max(score,700-rank);
      if(v.name===remainder||v.id===remainder&&remainder!=='tdd')score+=900;
      if(!score || (group&&rank==null&&score<225) || (hasName&&rank==null&&score<240))continue;
      matches.push({s,score});
    }
    matches.sort((a,b)=>b.score-a.score||a.s.level-b.s.level);
    const items=matches.map(m=>m.s);
    const choices=items.filter(s=>ranked.has(s.id)).map(s=>ordered[ranked.get(s.id)]);
    return {items,group:choices.length>=2&&choices[0].id===items[0].id?group:undefined,choices,plain:!!intent?.plain};
  };
}
