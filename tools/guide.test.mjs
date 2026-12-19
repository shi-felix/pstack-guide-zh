import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,sources,featured,categories} from '../src/guide.mjs';
import {skills as original} from '../src/catalog.mjs';
import {groups} from '../src/scenes.mjs';
import {intents} from '../src/intents.mjs';
import {createFinder} from '../src/search.mjs';
import {commands,makePrompt,sourceLinks,taskPlaceholder} from '../src/invoke.mjs';
import {validate,validateGraph} from './validate.mjs';

const guide={catalog,sources,featured,categories,groups,intents};
const find=createFinder(guide);
const byId=new Map(catalog.map(s=>[s.id,s]));
const top=q=>find(q).items[0]?.id;
const names=q=>find(q).items.map(s=>s.id);

// 50 task examples and the nine final acceptance prompts (two repeat an earlier example).
const cases={
  'addy:idea-refine':['我有一个模糊的产品想法'],
  'super:brainstorming':['我要开发一个新项目','我要做一个新项目'],
  'matt:grill-me':['我的需求还不明确','我想让 AI 深度追问我的需求','我的需求还不清楚'],
  'addy:spec-driven-development':['我想写 PRD','帮我写 PRD'],
  'matt:domain-modeling':['我要梳理业务流程'],
  'addy:planning-and-task-breakdown':['我要拆解开发任务'],
  'matt:prototype':['我要快速制作原型'],
  'pstack:how':['我要了解一个陌生项目','我要理解这段代码是怎么运行的'],
  'pstack:why':['我要知道为什么当初这样设计'],
  'pstack:architect':['我要设计系统架构'],
  'pstack:principle-foundational-thinking':['我要设计数据库'],
  'addy:api-and-interface-design':['我要设计 API','我要设计一个 API'],
  'addy:incremental-implementation':['我要开发一个新功能'],
  'pstack:refactoring':['我要重构一个老项目','我要重构代码'],
  'addy:deprecation-and-migration':['我要替换现有技术栈','我要制定迁移与回滚方案'],
  'super:dispatching-parallel-agents':['我要让多个 Agent 并行开发'],
  'super:systematic-debugging':['我要修复一个 Bug','一个 Bug 修了很多次都没有修好','AI 一直在猜测问题原因','一个 Bug 修了三次都没好'],
  'matt:diagnosing-bugs':['这个 Bug 很难复现'],
  'addy:test-driven-development':['我要补充自动化测试'],
  'super:test-driven-development':['我要进行测试驱动开发'],
  'addy:browser-testing-with-devtools':['我要在浏览器验证实际效果'],
  'super:verification-before-completion':['AI 说完成了，我想检查它是否真的完成'],
  'addy:code-simplification':['AI 写了太多代码','我要精简代码'],
  'pony:ponytail':['AI 总是过度设计'],
  'pony:ponytail-audit':['我要清理技术债','我要检查整个代码仓库'],
  'pony:ponytail-review':['我要审查当前修改'],
  'matt:improve-codebase-architecture':['我要检查架构是否合理','帮我优化架构'],
  'addy:performance-optimization':['我要优化网站速度','我要降低接口响应时间'],
  'addy:frontend-ui-engineering':['我要优化前端界面'],
  'addy:shipping-and-launch':['我要部署一个项目','我要检查上线准备工作'],
  'addy:ci-cd-and-automation':['我要配置 CI/CD'],
  'addy:observability-and-instrumentation':['我要增加日志和监控'],
  'super:writing-skills':['我要创建一个 Skill','我要优化现有 Skill'],
  'pstack:eval':['我要测试 Skill 是否有效','我要构建评测集'],
  'addy:context-engineering':['我要减少 Token 消耗','我要优化上下文管理'],
  'matt:writing-for-agents':['我要优化 AGENTS.md'],
  'matt:handoff':['我要将任务交接给另一个会话'],
  'matt:retro':['我要复盘 AI 的开发过程']
};
test('任务书中的 57 条不同查询均命中目标首项与对应场景',()=>{
  assert.equal(new Set(Object.values(cases).flat()).size,57);
  for(const [id,queries] of Object.entries(cases))for(const q of queries) {
    const r=find(q);
    assert.equal(r.items[0].id,id,q);
    assert.ok(r.group,q);
    assert.equal(r.choices[0].id,id,q);
    assert.ok(r.choices[0].reason);
  }
});

test('中文、英文、完整调用名、仓库标识和所有同名项都能搜到',()=>{
  for(const s of catalog) {
    const src=sources[s.source];
    for(const q of [s.name,s.id,src.repo+'/'+s.slug,commands(s,src).native].filter(Boolean))assert.equal(top(q),s.id,q);
    assert(names(s.slug).includes(s.id),s.id);
  }
  for(const [key,r] of Object.entries(sources)){
    for(const input of [r.label,r.repo]){
      const actual=names(input);
      assert.deepEqual(actual.sort(),catalog.filter(s=>s.source===key).map(s=>s.id).sort(),input);
    }
  }
  for(const q of ['$pstack:tdd','mattpocock tdd','$superpowers:test-driven-development','$agent-skills:test-driven-development']){
    assert.equal(names(q).length,1,q);
  }
  assert.equal(top('pstack Bug Fix Playbook'),'pstack:bug-fix');
  assert.equal(top('laziness-protocol'),'pstack:principle-laziness-protocol');
  assert.equal(top('mattpocock/skills@grill-me'),'matt:grill-me');
});

test('场景化排序体现条件差异，同类均可对比',()=>{
  for(const g of groups){
    assert.deepEqual(names(g.title),g.choices.map(c=>c.id));
    assert.deepEqual(find('',g.id).items.map(s=>s.id),names(g.title));
  }
  for(const q of ['代码太多','过度工程','过度设计','写得太复杂','想减少代码量']){
    const ids=names(q);
    assert(['pony:ponytail','addy:code-simplification'].includes(ids[0]));
    for(const id of ['pony:ponytail','addy:code-simplification','karpathy:karpathy-guidelines','pstack:unslop'])assert(ids.includes(id),q+' '+id);
  }
  assert.deepEqual(names('TDD').slice(0,4),['super:test-driven-development','matt:tdd','addy:test-driven-development','pstack:tdd']);
  assert.equal(top('同一假设导致修复失败'),'pstack:principle-attack-the-premise');
  assert.equal(top('开会讨论后整理成规格'),'matt:to-spec');
  assert.equal(top('专门盘点 shortcut 技术债'),'pony:ponytail-debt');
  assert.equal(top('做一个可以看功能的原型'),'matt:prototype');
  assert.equal(top('收到了一堆评审意见'),'super:receiving-code-review');
  assert.equal(top('我要去 AI 味'),'pstack:unslop');
  assert.equal(top('这个线上报错偶发，没法稳定重现'),'matt:diagnosing-bugs');
  assert.equal(top('把一项功能拆成工单'),'matt:to-tickets');
  assert.equal(top('我们的网页访问太慢了'),'addy:performance-optimization');
  assert.equal(top('写一份 AGENTS.md 文档'),'matt:writing-for-agents');
  assert.equal(top('优化 API 响应时间'),'addy:performance-optimization');
  assert(find('一个小 Bug').plain);
  assert.deepEqual(names('xxyyqq98765'),[]);
  assert.deepEqual(names('  ').slice(0,featured.length),featured);
});

test('任务动作优先于技术对象，仓库用法查询保留来源范围',()=>{
  for(const [expected,queries] of Object.entries({
    'super:systematic-debugging':['我的 API 请求超时','为什么这个接口一直报错','本地跑起来没问题但线上就不行了'],
    'matt:diagnosing-bugs':['修复偶发的 API 超时','bug 不容易复现'],
    'pstack:refactoring':['我想重构这段代码'],
    'pstack:how':['我刚接手一个新项目','我想了解系统是如何运作的'],
    'addy:performance-optimization':['API 性能','降低 API 延迟','优化 API 速度','我想让接口响应更快'],
    'pstack:poteto-help':['pstack怎么用','如何使用 pstack'],
    'pony:ponytail':['怎么调用 Ponytail'],
    'matt:ask-matt':['Matt Pocock 怎么用'],
    'super:verification-before-completion':['AI说它写完了我想验证','AI真的修好了吗'],
    'pstack:eval':['给 Agent 建立 benchmark'],
    'matt:handoff':['这个上下文太长，需要换个聊天继续']
  })) for(const q of queries)assert.equal(top(q),expected,q);
});

test('原有 60 项文章和关联说明均保留，角色和工作流不会产生独立命令',()=>{
  assert.equal(original.length,60);
  for(const old of original){
    const s=byId.get('pstack:'+old.id);
    assert.equal(s.related,'pstack:'+old.related);
    for(const k of ['name','summary','when','astra','difference','prompt','keys'])assert.equal(s[k],old[k]);
    assert.equal(commands(s,sources.pstack).native,'$pstack:'+old.id);
  }
  const kinds=Object.groupBy(catalog,s=>s.kind);
  assert.equal(kinds.playbook.length,22);
  assert.equal(kinds.principle.length,24);
  assert.equal(kinds.agent.length,2);
  for(const s of [...kinds.playbook,...kinds.agent,...kinds.hook]) {
    assert.deepEqual(commands(s,sources[s.source]),{});
    assert(!makePrompt(s,sources[s.source],byId).includes('npx '));
  }
});

test('模板只让固定数据进入命令，用户原文独立保留，显示真实依赖及边界',()=>{
  const unverified={...byId.get('matt:grill-me'),cli:undefined};
  assert(!commands(unverified,sources.matt).temporary);
  assert(!makePrompt(unverified,sources.matt,byId).includes('npx '));
  assert(makePrompt(unverified,sources.matt,byId).includes(sourceLinks(unverified,sources.matt).file));
  const task='导出修复。。。 <img src=x onerror=alert(1)> & echo A\n$(echo B) "测试"';
  for(const s of catalog){
    const src=sources[s.source];
    const cmd=commands(s,src);
    const suffix='【我的任务】\n'+task;
    const short=makePrompt(s,src,byId,task),full=makePrompt(s,src,byId,task,true);
    assert(short.length<full.length,s.id);
    for(const p of [short,full]) {
      assert(p.endsWith(suffix),s.id);
      assert(!p.slice(0,-suffix.length).includes('echo '));
      assert(!/--agent|\| codex|\bskills(?:@\S+)? add\b/.test(p));
      assert(p.includes('禁用')&&p.includes('不永久安装')&&p.includes('临时目录')&&p.includes('未使用'),s.id);
      assert(p.indexOf('本会话')<p.indexOf('临时目录'));
      assert(!p.includes(taskPlaceholder));
      if(cmd.temporary)assert.deepEqual(p.split('\n').filter(l=>l.startsWith('npx ')),[cmd.temporary]);
    }
    assert(full.includes(sourceLinks(s,src).file));
    assert(makePrompt(s,src,byId).endsWith(taskPlaceholder));
    if(cmd.install)assert(s.load==='solo'&&!s.needs.length);
  }
  for(const [id,expected] of [
    ['matt:grill-me','skills/productivity/grilling/SKILL.md'],
    ['matt:grill-with-docs','skills/engineering/domain-modeling/SKILL.md'],
    ['addy:browser-testing-with-devtools','MCP'],
    ['super:test-driven-development','writing-good-tests.md'],
    ['pstack:bug-fix','poteto-mode/SKILL.md'],
    ['pstack:no-comments','comment-sicko.md'],
    ['pony:ponytail-task-to-pr','ponytail-review/SKILL.md'],
    ['pony:lifecycle','Hook'],
    ['matt:wayfinder','推送调研分支'],
    ['matt:implement-spec','重置']
  ]){
    const s=byId.get(id);
    assert(makePrompt(s,sources[s.source],byId).includes(expected),id);
  }
});

test('数据校验拒绝环、缺项、任意命令路径、失效关联和错误的推荐',()=>{
  validate(guide);
  assert.throws(()=>validateGraph(new Map([['a',['b']],['b',['a']]])),/成环/);
  assert.throws(()=>validateGraph(new Map([['a',['missing']]])),/缺失/);
  const replace=s=>()=>validate({...guide,catalog:[{...catalog[0],...s},...catalog.slice(1)]});
  for(const entry of [{needs:['bad']},{path:'a;echo 123'},{path:'../SKILL.md'},{slug:'x&b'},{summary:''},{load:'guess'},{id:catalog[1].id}])assert.throws(replace(entry));
  assert.throws(()=>validate({...guide,intents:[['skills','abc',['pony:lifecycle']]]}),/缺少场景候选/);
  assert.throws(()=>validate({...guide,sources:{...sources,matt:{...sources.matt,repo:'x;y/z'}}}));
});
