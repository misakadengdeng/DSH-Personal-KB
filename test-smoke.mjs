import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { KnowledgeBaseStore } from './index.js';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pk-smoke-'));
try {
  fs.writeFileSync(
    path.join(tmpDir, 'kb.json'),
    JSON.stringify({
      version: 1,
      entries: [
        {
          id: 'term-0001',
          zone: 'normal',
          type: 'term',
          category: '网络梗',
          name: '草生',
          aliases: ['生草'],
          tags: ['弹幕'],
          content: '源自日语「草」，意为好笑。',
          examples: [],
          note: '',
        },
        {
          id: 'style-0001',
          zone: 'normal',
          type: 'style',
          category: '写法',
          name: '短句口语',
          aliases: [],
          tags: [],
          content: '多用短句，少用翻译腔。',
          examples: [],
          note: '',
        },
      ],
    })
  );
  fs.writeFileSync(
    path.join(tmpDir, 'kb-yellow.json'),
    JSON.stringify({
      version: 1,
      entries: [
        {
          id: 'y-term-0001',
          zone: 'yellow',
          type: 'term',
          category: '私密',
          name: '私有词条',
          aliases: ['私有别名测试'],
          tags: [],
          content: '仅黄色区可见',
          examples: [],
          note: '',
        },
      ],
    })
  );

  const kb = new KnowledgeBaseStore({ dataDir: tmpDir });

  const r1 = kb.lookup({ q: '生草', zone: 'normal' });
  console.log('1. lookup normal:', JSON.stringify(r1));
  assert.equal(r1.total, 1, 'normal 区按别名应能查到草生');
  assert.equal(r1.items[0].name, '草生');

  const r2 = kb.lookup({ q: '私有别名测试', zone: 'normal' });
  console.log('2. isolation(normal查yellow词):', JSON.stringify(r2));
  assert.equal(r2.total, 0, 'normal 区不应查到 yellow 词条');

  const r2b = kb.lookup({ q: '私有别名测试', zone: 'yellow' });
  console.log('2b. explicit yellow:', JSON.stringify(r2b));
  assert.equal(r2b.total, 1, 'yellow 区应能查到私有词条');

  const r3 = kb.list({ zone: 'normal', type: 'style' });
  console.log('3. list style:', JSON.stringify(r3));
  assert.equal(r3.total, 1, 'list style 应返回 1 条');

  const r4a = kb.add({ zone: 'normal', type: 'term', category: '测试', name: '持久化测试词', content: '重启后仍在' });
  console.log('4a. add:', JSON.stringify(r4a));
  assert.equal(r4a.ok, true, 'add 应成功');
  assert.equal(r4a.duplicate, false, '新词不应判重');

  const r4b = kb.add({ zone: 'normal', type: 'term', category: '测试', name: '持久化测试词', content: '重复写入应拦截' });
  console.log('4b. dup:', JSON.stringify(r4b));
  assert.equal(r4b.ok, false, '同名词应被拦截');
  assert.equal(r4b.duplicate, true, '应标记 duplicate');

  const kb2 = new KnowledgeBaseStore({ dataDir: tmpDir });
  const r4c = kb2.lookup({ q: '持久化测试词', zone: 'normal' });
  console.log('4c. reload:', JSON.stringify(r4c));
  assert.equal(r4c.total, 1, '重载后应仍在');

  console.log('test-smoke: PASS');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}