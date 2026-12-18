// Pure functions shared by the single-file page and the Node tests.
export function norm(str) {
  return str.normalize('NFKC').toLowerCase().replace(/[\s_$:：/「」【】'"’“”·，,。？?!！.\-]/g,'');
}
export const typeOf=s=>s.id.startsWith('principle-')?'principle':'task';
export const typeName=s=>typeOf(s)==='principle'?'工程原则':'任务技能';
export const buildLookup=(skills,categories)=>skills.map(s=>({
  id:norm(s.id), name:norm(s.name), tags:s.keys.split(' ').map(norm), tagsLine:norm(s.keys),
  short:norm(s.summary), more:norm(s.when+' '+s.astra), group:norm(categories[s.category][0]+typeName(s))
}));
export function searchPlan(query) {
  const raw=query.trim().toLowerCase().replace(/^\$?pstack\s*[:：]\s*/,'');
  const compact=norm(raw);
  const key=compact.replace(/^(?:请你|请|我想要|我想|能不能|帮我|帮忙|给我|怎么|如何|麻烦|我需要|把|做个|做一次)+/u,'')
    .replace(/一下|这次|当前的|这个|这段|这份|该用什么|用哪个技能|用哪个/g,'')||compact;
  const pieces=raw.split(/[\s，,]+/).map(norm).filter(Boolean);
  return {key,compact,pieces};
}
export function relevance(v,{key,compact,pieces}) {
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
  const pairs=new Set(key.match(/[\u3400-\u9fff]+/g)?.flatMap(t=>Array.from(t.slice(1),(_,i)=>t.slice(i,i+2))));
  const hits=[...pairs].filter(t=>v.name.includes(t)||v.tagsLine.includes(t)||v.short.includes(t)).length;
  return hits>=2||(longest===2&&key.length<=6&&hits>0)?hits*5+longest:0;
}
