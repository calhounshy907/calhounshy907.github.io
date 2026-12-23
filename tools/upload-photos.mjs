#!/usr/bin/env node
// 压缩照片、去掉 GPS 等元数据，上传到 COS，并输出 Markdown。用法见 README。
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const BUCKET = 'blog-1256977701';
const HOST = `https://${BUCKET}.cos.ap-chengdu.myqcloud.com`;
const MAX_EDGE = 2000;
const QUALITY = 80;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const [folder, target] = args.filter(a => a !== '--dry-run');

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!folder || !target) fail('用法: npm run photos -- <照片文件夹> <COS 路径> [--dry-run]');
if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(target)) {
  fail('COS 路径只能用小写字母、数字和 -，例如 travel/2026/huangshan');
}
if (!fs.statSync(folder, { throwIfNoEntry: false })?.isDirectory()) fail(`找不到文件夹: ${folder}`);

const files = fs.readdirSync(folder)
  .filter(f => !f.startsWith('.'))
  .sort((a, b) => a.localeCompare(b, 'zh-CN', { numeric: true }));
const photos = files.filter(f => /\.(jpe?g|png|webp|hei[cf])$/i.test(f));
const skipped = files.filter(f => !photos.includes(f));
if (skipped.length) console.error(`跳过: ${skipped.join(', ')}`);
if (!photos.length) fail('没有找到照片');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'photos-'));
const out = path.join(tmp, 'out');
fs.mkdirSync(out);

try {
  const names = [];
  for (const photo of photos) {
    const source = path.join(folder, photo);
    let input = source;
    if (/\.hei[cf]$/i.test(photo)) {
      input = path.join(tmp, 'heic.jpg');
      execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', 'best', path.resolve(source), '--out', input], { stdio: 'pipe' });
    }
    // 读成 Buffer，避免 sharp 按文件名缓存同名的 heic.jpg；sharp 默认不保留任何元数据
    const data = await sharp(fs.readFileSync(input))
      .autoOrient()
      .resize(MAX_EDGE, MAX_EDGE, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toBuffer();
    // 用内容哈希命名：重复上传不会产生副本，追加照片不会覆盖旧图
    const name = `${createHash('sha256').update(data).digest('hex').slice(0, 12)}.webp`;
    fs.writeFileSync(path.join(out, name), data);
    names.push(name);
    const kb = n => `${Math.round(n / 1024)} KB`;
    console.error(`${photo}  ${kb(fs.statSync(source).size)} -> ${kb(data.length)}`);
  }

  const urls = names.map(name => `${HOST}/${target}/${name}`);
  if (dryRun) {
    console.error('\n--dry-run: 没有上传，以下链接还不能访问\n');
  } else {
    execFileSync('coscli', ['cp', `${out}/`, `cos://${BUCKET}/${target}/`, '-r',
      '--disable-log', '--process-log=false', '--fail-output=false'], { stdio: 'pipe' });
    for (const url of urls) {
      const res = await fetch(url, { method: 'HEAD' });
      if (!res.ok) throw new Error(`上传后无法访问 (${res.status}): ${url}`);
    }
    console.error(`\n已上传 ${urls.length} 张\n`);
  }
  console.log(urls.map(url => `![](${url})`).join('\n'));
} finally {
  fs.rmSync(tmp, { recursive: true });
}
