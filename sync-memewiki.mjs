// 从 memewiki 的 memes.db 增量同步到 data/kb.json（只加新，不覆盖已有词条）
// 用法：node sync-memewiki.mjs <memes.db 路径> [--dry-run]  或设置环境变量 MEMEWIKI_DB
// 说明：
//   - data/kb.json 解析失败或结构异常（entries 不是数组）→ 立即停止，原文件不动
//   - 写盘前自动备份：data/kb.json.bak-sync-<时间戳>
//   - 与主插件同一套写锁（data/kb.json.writer.lock）与修订号（sha256）校验
//   - --dry-run 只预览「预计新增 / 跳过」数量，不写盘
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const DB = args.find((a) => !a.startsWith('--')) || process.env.MEMEWIKI_DB || '';
const KB = path.join(__dirname, 'data', 'kb.json');

const digest = (text) => createHash('sha256').update(text).digest('hex');

if (!DB) {
  console.error('[sync] 请传入 memes.db 路径：node sync-memewiki.mjs <path/to/memes.db>（或设置环境变量 MEMEWIKI_DB）');
  process.exit(1);
}

if (!fs.existsSync(DB)) {
  console.log('[sync] memes.db 不存在，跳过：' + DB);
  process.exit(0);
}

function sleepSync(ms) {
  try {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  } catch {
    const end = Date.now() + ms;
    while (Date.now() < end) {}
  }
}

function atomicWriteJsonSync(filePath, dataObj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(dataObj, null, 2) + '\n', 'utf8');
    for (let attempt = 0; attempt <= 3; attempt++) {
      try {
        fs.renameSync(tmpPath, filePath);
        return;
      } catch (err) {
        const retryable = err && (err.code === 'EPERM' || err.code === 'EBUSY' || err.code === 'EACCES');
        if (!retryable || attempt === 3) throw err;
        sleepSync(30 * (attempt + 1));
      }
    }
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore
    }
    throw err;
  }
}

// ---- 读 kb.json：结构异常就停，不做任何修复性覆盖 ----
const kbExists = fs.existsSync(KB);
let rawBefore = null;
let kb;
if (kbExists) {
  rawBefore = fs.readFileSync(KB, 'utf8');
  try {
    kb = JSON.parse(rawBefore);
  } catch (e) {
    console.error('[sync] data/kb.json 不是合法 JSON，已停止，原文件未动：' + (e && e.message ? e.message : e));
    process.exit(1);
  }
  if (!kb || typeof kb !== 'object' || !Array.isArray(kb.entries)) {
    console.error('[sync] data/kb.json 结构异常（entries 不是数组），已停止，原文件未动');
    process.exit(1);
  }
} else {
  kb = { version: 1, entries: [] };
}

const db = new DatabaseSync(DB, { readOnly: true });
const rows = db.prepare('SELECT * FROM memes').all();
db.close();

const existing = new Set(kb.entries.map((e) => String(e.name || '').trim().toLowerCase()));

let maxSeq = 0;
for (const e of kb.entries) {
  const m = String(e.id || '').match(/^meme-(\d+)$/);
  if (m) maxSeq = Math.max(maxSeq, Number(m[1]));
}

function splitList(s) {
  if (!s) return [];
  if (Array.isArray(s)) return s.map((x) => String(x).trim()).filter(Boolean);
  return String(s).split(/[、,，;；\/]/).map((x) => x.trim()).filter(Boolean);
}

let added = 0;
let dupSkipped = 0;
let emptySkipped = 0;
for (const row of rows) {
  const name = String(row.title || '').trim();
  if (!name) {
    emptySkipped++;
    continue;
  }
  const key = name.toLowerCase();
  if (existing.has(key)) {
    dupSkipped++;
    continue;
  }
  existing.add(key);
  maxSeq++;
  const usage = String(row.usage || '').trim();
  const origin = String(row.origin || '').trim();
  const other = String(row.other || '').trim();
  kb.entries.push({
    id: 'meme-' + String(maxSeq).padStart(4, '0'),
    zone: 'normal',
    type: 'term',
    category: '梗',
    name,
    aliases: splitList(row.aliases),
    tags: splitList(row.tags),
    content: [usage, origin ? '【来源】' + origin : '', other ? '【其他】' + other : '']
      .filter(Boolean)
      .join('\n\n'),
    examples: [],
    note: '',
  });
  added++;
}

console.log(
  `[sync] 预览：memes.db ${rows.length} 条 → 预计新增 ${added} 条，跳过 ${dupSkipped + emptySkipped} 条` +
  `（重名 ${dupSkipped}、空名 ${emptySkipped}）；kb.json 现有 ${kb.entries.length - added} 条，写入后 ${kb.entries.length} 条`
);

if (DRY) {
  console.log('[sync] --dry-run：未写盘');
  process.exit(0);
}

if (added === 0) {
  console.log('[sync] 没有新梗，未写盘');
  process.exit(0);
}

// ---- 写盘：写锁 + 修订号复核 + 备份 + 原子替换 ----
const lock = KB + '.writer.lock';
let lockFd;
let exitCode = 0;
try {
  fs.mkdirSync(path.dirname(KB), { recursive: true });
  lockFd = fs.openSync(lock, 'wx'); // 已有写锁 → EEXIST

  // 修订号复核：拿锁后重读磁盘，与最初读到的原文比对（同一套 sha256）
  let rawNow = null;
  try {
    rawNow = fs.readFileSync(KB, 'utf8');
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  const revBefore = rawBefore === null ? null : digest(rawBefore);
  const revNow = rawNow === null ? null : digest(rawNow);
  if (revNow !== revBefore) {
    throw new Error('kb.json 在读取后被其他程序改动（修订号不一致），已停止，请重跑');
  }

  if (kbExists) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const bak = `${KB}.bak-sync-${stamp}`;
    fs.copyFileSync(KB, bak);
    console.log('[sync] 已备份：' + bak);
  }

  atomicWriteJsonSync(KB, kb);
  console.log(`[sync] 新增 ${added} 条 → kb.json 共 ${kb.entries.length} 条`);
} catch (err) {
  if (err && err.code === 'EEXIST') {
    console.error('[sync] 写锁占用（' + lock + '），可能主插件正在写入，已停止');
  } else {
    console.error('[sync] 写入失败，原 kb.json 未动：' + (err && err.message ? err.message : String(err)));
  }
  exitCode = 1;
} finally {
  if (lockFd !== undefined) {
    try { fs.closeSync(lockFd); } catch { /* ignore */ }
    try { fs.unlinkSync(lock); } catch { /* ignore */ }
  }
}
process.exitCode = exitCode;