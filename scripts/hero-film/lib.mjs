// Shared helpers for the hero-film pipeline. Node 24, no deps.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';

const OR = 'https://openrouter.ai/api/v1';

function apiKey() {
  if (process.env.OPENROUTER_API_KEY) return process.env.OPENROUTER_API_KEY;
  const envFile = new URL('./.env', import.meta.url).pathname;
  if (existsSync(envFile)) {
    const m = readFileSync(envFile, 'utf8').match(/OPENROUTER_API_KEY=(\S+)/);
    if (m) return m[1];
  }
  throw new Error('OPENROUTER_API_KEY not set (env or scripts/hero-film/.env)');
}

const FFMPEG = existsSync(join(homedir(), '.local/bin/ffmpeg'))
  ? join(homedir(), '.local/bin/ffmpeg') : 'ffmpeg';

export function run(args, bin = FFMPEG) {
  return execFileSync(bin, args, { stdio: ['ignore', 'pipe', 'inherit'] });
}

export function ensureDir(p) { mkdirSync(dirname(p), { recursive: true }); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(path, init = {}) {
  const res = await fetch(`${OR}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`${path} ${res.status}: ${body.slice(0, 400)}`);
  return JSON.parse(body);
}

export async function generateImage(model, prompt, outPath) {
  const out = await api('/images', {
    method: 'POST',
    body: JSON.stringify({
      model, prompt,
      aspect_ratio: '16:9', resolution: '4K',
      output_format: 'png', n: 1,
    }),
  });
  const b64 = out.data?.[0]?.b64_json;
  if (!b64) throw new Error(`no image in response: ${JSON.stringify(out).slice(0, 300)}`);
  ensureDir(outPath);
  writeFileSync(outPath, Buffer.from(b64, 'base64'));
  console.log(`  still → ${outPath} (cost $${out.usage?.cost ?? '?'})`);
}

function fileToDataUri(path) {
  const ext = path.endsWith('.png') ? 'png' : 'jpeg';
  return `data:image/${ext};base64,${readFileSync(path).toString('base64')}`;
}

export async function generateVideo({ model, prompt, resolution, firstFramePath, outPath, seed }) {
  const body = {
    model, prompt, resolution,
    aspect_ratio: '16:9', duration: 5, generate_audio: false,
  };
  if (seed != null) body.seed = seed;
  if (firstFramePath) {
    // Docs show HTTPS URLs; data URIs work on OpenRouter's other image inputs.
    // Task 3 Step 4 verifies this on the cheap tier before any chain run.
    body.frame_images = [{
      type: 'image_url',
      image_url: { url: fileToDataUri(firstFramePath) },
      frame_type: 'first_frame',
    }];
  }
  const job = await api('/videos', { method: 'POST', body: JSON.stringify(body) });
  console.log(`  video job ${job.id} submitted (${model} ${resolution})`);
  for (;;) {
    await sleep(20000);
    const st = await api(`/videos/${job.id}`);
    if (st.status === 'completed') {
      // unsigned_urls[0] is just the /content endpoint — it still requires
      // the Authorization header (observed live: bare fetch → 401 JSON).
      const url = st.unsigned_urls?.[0] ?? `${OR}/videos/${job.id}/content?index=0`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${apiKey()}` },
      });
      if (!res.ok) throw new Error(`content download ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 100_000) throw new Error(`suspiciously small video (${buf.length} B): ${buf.toString('utf8', 0, 200)}`);
      ensureDir(outPath);
      writeFileSync(outPath, buf);
      console.log(`  video → ${outPath} (cost $${st.usage?.cost ?? '?'})`);
      return;
    }
    if (st.status === 'failed') throw new Error(`video job failed: ${st.error}`);
    process.stdout.write('.');
  }
}

export function lastFrame(mp4, outPng) {
  ensureDir(outPng);
  run(['-y', '-sseof', '-0.15', '-i', mp4, '-frames:v', '1', '-q:v', '2', outPng]);
}

export function firstFrame(mp4, outPng) {
  ensureDir(outPng);
  run(['-y', '-ss', '0', '-i', mp4, '-frames:v', '1', '-q:v', '2', outPng]);
}
