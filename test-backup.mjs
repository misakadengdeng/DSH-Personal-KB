import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { KnowledgeBaseStore } from './index.js';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pk-backup-'));
try {
  fs.writeFileSync(path.join(tmpDir, 'kb.json'), JSON.stringify({ version: 1, entries: [] }));
  const kb = new KnowledgeBaseStore({ dataDir: tmpDir });

  assert.equal(kb.save({ zone: 'normal', name: '词一', type: 'term', content: 'v1' }).ok, true);
  assert.ok(kb.listBackups('normal').length >= 1, '写入前应生成备份');

  assert.equal(kb.save({ zone: 'normal', name: '词一', type: 'term', content: 'v2' }).ok, true);
  const backups = kb.listBackups('normal');
  assert.ok(backups.length >= 2, '每次写入都应生成一份备份');

  // 找一个写入前（空库）的备份，并恢复它
  let emptyBackup = null;
  for (const b of backups) {
    const j = JSON.parse(fs.readFileSync(path.join(tmpDir, 'backups', b), 'utf8'));
    if (Array.isArray(j.entries) && j.entries.length === 0) { emptyBackup = b; break; }
  }
  assert.ok(emptyBackup, '备份应保留写入前的内容');
  const res = kb.restoreBackup('normal', emptyBackup);
  assert.equal(res.ok, true, 'restoreBackup 应成功');
  assert.equal(kb.lookup({ q: '词一' }).total, 0, '恢复后应回到空库');

  // 保留上限 10
  for (let i = 0; i < 15; i++) kb.save({ zone: 'normal', name: '词一', type: 'term', content: 'x' + i });
  assert.ok(kb.listBackups('normal').length <= 10, '每区最多保留 10 份备份');

  // 文件名非法（路径穿越）应拒绝
  assert.equal(kb.restoreBackup('normal', '../kb.json').ok, false, '非法文件名应拒绝');
  assert.equal(kb.restoreBackup('yellow', 'nope.json').ok, false, '不存在的备份应拒绝');

  console.log('test-backup: PASS');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}