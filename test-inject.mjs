import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { apply } from './index.js';

// 自足测试：在临时 dataDir 里放两条正常区词条，不读本地知识库
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pk-inject-'));
fs.writeFileSync(
  path.join(tmpDir, 'kb.json'),
  JSON.stringify({
    version: 1,
    entries: [
      { id: 'term-0001', zone: 'normal', type: 'term', category: '测试', name: '草生', aliases: ['生草'], tags: [], content: '源自日语「草」，意为好笑。', examples: [], note: '' },
      { id: 'term-0002', zone: 'normal', type: 'term', category: '测试', name: '通透', aliases: [], tags: [], content: '看透、明白。', examples: [], note: '' },
    ],
  })
);

try {
  // 构造一个最小的假 ctx，抓 apply 注册的 systemPrompt.context
  const registered = {};
  const fakeCtx = {
    effect: (fn) => { fn(); return () => {}; },
    systemPrompt: {
      context: (opts) => {
        registered[opts.name] = opts;
        return () => {};
      },
    },
    tools: { register: () => {} },
    webServer: { register: () => {} },
  };

  apply(fakeCtx, { dataDir: tmpDir });

  const ctxObj = registered['private-kb:prefetch'];
  assert.ok(ctxObj, 'FAIL: 没有注册 private-kb:prefetch');

  function makeSession(text) {
    return {
      snapshotEvents: () => [
        { type: 'user/message', payload: { source: { kind: 'user' }, text } },
      ],
    };
  }

  const out1 = ctxObj.text({ agent: { session: makeSession('今天来聊聊草生这个梗') } });
  console.log('--- 输入: 今天来聊聊草生这个梗');
  console.log(out1 ? out1.split('\n').slice(0, 5).join('\n') : '(没有注入)');
  assert.ok(out1.includes('<kb_entries>'), '命中时应有 <kb_entries> 边界');
  assert.ok(out1.includes('草生'), '应注入草生');
  assert.ok(out1.includes('生草'), '应带别名');

  const out2 = ctxObj.text({ agent: { session: makeSession('你说说通透了这个词') } });
  console.log('--- 输入: 你说说通了这个词');
  console.log(out2 ? out2.split('\n').slice(0, 5).join('\n') : '(没有注入)');
  assert.ok(out2.includes('通透'), '应注入通透');

  const out3 = ctxObj.text({ agent: { session: makeSession('普通的一句话，没有命中') } });
  console.log('--- 输入: 普通的一句话，没有命中');
  console.log(out3 ? out3.split('\n').slice(0, 3).join('\n') : '(没有注入)');
  assert.equal(out3, '', '无命中不应注入');

  console.log('test-inject: PASS');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}