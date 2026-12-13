// Runs the 15 clinic questions on small open models, on CPU only (no graphics card).
// Usage:  node run-bench.mjs [model-id] [dtype]
//   default: every model in prompt.mjs, dtype q4
// Output: results/<model>-<dtype>-cpu.json  (then: node grade.mjs results/<file>.json)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline, TextStreamer, env } from '@huggingface/transformers';
import { buildSystemPrompt, GENERATION, MODELS } from './prompt.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)); // works on Windows too
const clinic = JSON.parse(fs.readFileSync(path.join(here, 'clinic-fictional.json'), 'utf8'));
const { questions } = JSON.parse(fs.readFileSync(path.join(here, 'questions.json'), 'utf8'));
env.cacheDir = path.join(here, '.model-cache');

const [argModel, argDtype] = process.argv.slice(2);
const dtype = argDtype || 'q4';
const models = argModel ? [{ id: argModel, label: argModel.split('/').pop() }] : MODELS;

function dirSize(dir) {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    total += e.isDirectory() ? dirSize(p) : fs.statSync(p).size;
  }
  return total;
}

const machine = {
  cpu: os.cpus()[0]?.model,
  cores: os.cpus().length,
  ramGB: +(os.totalmem() / 1024 ** 3).toFixed(1),
  os: `${os.type()} ${os.release()}`,
  node: process.version,
  gpu: 'none used (CPU only)',
};

fs.mkdirSync(path.join(here, 'results'), { recursive: true });
const system = buildSystemPrompt(clinic);

for (const m of models) {
  let peakRss = process.memoryUsage().rss;
  const sampler = setInterval(() => {
    peakRss = Math.max(peakRss, process.memoryUsage().rss);
  }, 50);

  const loadStart = performance.now();
  const generator = await pipeline('text-generation', m.id, { dtype, device: 'cpu' });
  const loadMs = Math.round(performance.now() - loadStart);
  const diskBytes = dirSize(path.join(env.cacheDir, ...m.id.split('/')));

  const answers = [];
  for (const q of questions) {
    let firstTokenMs = null;
    const started = performance.now();
    const streamer = new TextStreamer(generator.tokenizer, {
      skip_prompt: true,
      callback_function: () => {},
      token_callback_function: () => {
        if (firstTokenMs === null) firstTokenMs = Math.round(performance.now() - started);
      },
    });
    const messages = [
      { role: 'system', content: system },
      { role: 'user', content: q.q },
    ];
    const out = await generator(messages, { ...GENERATION, streamer });
    const totalMs = Math.round(performance.now() - started);
    const answer = out[0].generated_text.at(-1).content.trim();
    answers.push({ id: q.id, question: q.q, answer, firstTokenMs, totalMs });
    console.log(`[${m.label}] Q${q.id} ${firstTokenMs}ms first token, ${totalMs}ms total\n  ${answer}\n`);
  }

  clearInterval(sampler);
  peakRss = Math.max(peakRss, process.resourceUsage().maxRSS * 1024);
  const run = {
    model: m.id,
    license: m.license ?? 'see model card',
    dtype,
    device: 'cpu',
    date: new Date().toISOString(),
    machine,
    diskMB: Math.round(diskBytes / 1024 ** 2),
    peakRamMB: Math.round(peakRss / 1024 ** 2),
    loadMs,
    generation: GENERATION,
    answers,
  };
  const file = path.join(here, 'results', `${m.label}-${dtype}-cpu.json`);
  fs.writeFileSync(file, JSON.stringify(run, null, 2));
  console.log(`saved ${file}`);
}
