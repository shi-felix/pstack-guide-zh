import test from 'node:test';
import assert from 'node:assert/strict';
import {categories, skills} from '../src/catalog.mjs';
import {buildLookup, relevance, searchPlan, typeOf} from '../src/search.mjs';

const lookup = buildLookup(skills, categories);
function search(query) {
  const plan = searchPlan(query);
  return skills.map((s, i) => ({id:s.id, score:relevance(lookup[i], plan)}))
    .filter(hit => hit.score > 0)
    .sort((a,b) => b.score - a.score)
    .map(hit => hit.id);
}

test('每个中文标题、英文名、完整调用名都能精确定位', () => {
  for (const s of skills) {
    for (const text of [s.name, s.id, '$pstack:'+s.id]) {
      assert.equal(search(text)[0], s.id, text);
    }
  }
});

test('常见中文场景能匹配到预期首项', () => {
  const cases = {
    '修复 Bug':'principle-fix-root-causes', '帮我检查代码':'interrogate',
    '优化提示词':'sharpen', '去 AI 味':'unslop', '性能优化':'benchmark-checklist',
    '我想知道这个项目是怎么工作的':'how', '我想看看这次改动会影响哪里':'blast-radius',
    '帮我优化一下架构':'architect', '怎么让 AI 说人话':'bro', '写回归测试':'tdd',
    '整理技术文档':'technical-writing', '恢复上下文':'recall', 'TDD':'tdd',
    '我想查一查为什么修了这么多次还不行':'principle-attack-the-premise'
  };
  for (const [query,id] of Object.entries(cases)) assert.equal(search(query)[0],id,query);
});

test('空搜索保持手册顺序，未知关键词不返回结果', () => {
  assert.deepEqual(search('   '), skills.map(s=>s.id));
  assert.deepEqual(search('xxyyqq98765'), []);
});

test('两个类型都可以直接搜索', () => {
  for (const [text,type] of [['工程原则','principle'],['任务技能','task']]) {
    const results = new Set(search(text));
    for (const s of skills.filter(s=>typeOf(s)===type)) assert(results.has(s.id),s.id);
  }
});
