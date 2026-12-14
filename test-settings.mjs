import assert from 'node:assert/strict';
import { KnowledgeBaseStore } from './index.js';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pk-test-'));
fs.writeFileSync(path.join(tmpDir, 'kb.json'), JSON.stringify({ version: 1, entries: [] }));

try {
  const kb = new KnowledgeBaseStore({ dataDir: tmpDir });

  // 1. save 新增
  const r1 = kb.save({ zone: 'normal', name: '测试词', type: 'term', category: '测试', content: '正文', aliases: ['别名A'], tags: ['t'], examples: ['例句'], note: '' });
  console.log('1. save 新增:', r1.ok, '| created =', r1.created, '| id =', r1.entry?.id);
  assert.equal(r1.ok, true, 'save 新增应成功');
  assert.equal(r1.created, true, '应标记 created');
  assert.ok(r1.entry?.id, '应生成 id');

  // 2. get
  const g = kb.get('normal', '测试词');
  console.log('2. get:', g ? '命中 (' + g.name + ')' : '未命中');
  assert.ok(g, 'get 应命中');
  assert.equal(g.name, '测试词');

  // 3. save 覆盖
  const r2 = kb.save({ zone: 'normal', name: '测试词', type: 'style', category: '测试2', content: '新正文' });
  console.log('3. save 覆盖:', r2.ok, '| created =', r2.created, '| 内容 =', r2.entry?.content);
  assert.equal(r2.ok, true, 'save 覆盖应成功');
  assert.equal(r2.created, false, '覆盖不应标记 created');
  assert.equal(r2.entry.content, '新正文');

  // 4. remove
  const r3 = kb.remove('normal', '测试词');
  console.log('4. remove:', r3.ok);
  assert.equal(r3.ok, true, 'remove 应成功');

  // 5. 重载后持久化
  const kb2 = new KnowledgeBaseStore({ dataDir: tmpDir });
  console.log('5. 重载后正常区条目数:', kb2.rawDocs.normal.entries.length);
  assert.equal(kb2.rawDocs.normal.entries.length, 0, '删除后重载应无条目');

  // 6. 原有工具方法还活着
  const r4 = kb2.save({ zone: 'normal', name: '草生2', type: 'term', content: 'x' });
  console.log('6. 再存一条:', r4.ok, '| lookup 命中:', kb2.lookup({ q: '草生' }).total);
  assert.equal(r4.ok, true, '再存一条应成功');
  assert.equal(kb2.lookup({ q: '草生' }).total, 1, 'lookup 应能命中');

  console.log('test-settings: PASS');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}