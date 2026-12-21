import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCsv, toCsv } from './csv.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const reportsDirectory = join(root, 'reports');
const args = Object.fromEntries(process.argv.slice(2).map((argument) => {
  const [key, value = 'true'] = argument.replace(/^--/, '').split('=');
  return [key, value];
}));
const limit = Math.max(1, Math.min(25, Number(args.limit ?? 10)));
const maxCharacters = Math.max(100, Math.min(5000, Number(args['max-chars'] ?? 4000)));
const inputPath = join(reportsDirectory, args.input ?? 'translation-input.csv');
const outputPath = join(reportsDirectory, args.output ?? 'translations.csv');

function decodeEntities(value) {
  return String(value ?? '')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

async function translate(text, sourceLanguage, targetLanguage) {
  const query = new URLSearchParams({ q: text, langpair: `${sourceLanguage}|${targetLanguage}` });
  const response = await fetch(`https://api.mymemory.translated.net/get?${query}`, {
    headers: { 'User-Agent': 'JP-Vocab-Content-QA/1.0' },
    signal: AbortSignal.timeout(20000),
  });
  const payload = await response.json();
  if (!response.ok || Number(payload.responseStatus) !== 200) {
    const details = payload.responseDetails ?? payload.responseData?.translatedText ?? `HTTP ${response.status}`;
    throw new Error(String(details));
  }
  const translated = decodeEntities(payload.responseData?.translatedText ?? '').trim();
  if (!translated) throw new Error('Empty translation');
  if (/MYMEMORY WARNING|USED ALL AVAILABLE FREE TRANSLATIONS/i.test(translated)) throw new Error(translated);
  return translated;
}

const input = parseCsv(await readFile(inputPath, 'utf8'))
  .sort((left, right) => left.source_text.length - right.source_text.length);
const selected = [];
let estimatedCharacters = 0;
for (const item of input) {
  const estimated = item.source_text.length * 2;
  if (selected.length >= limit || estimatedCharacters + estimated > maxCharacters) break;
  selected.push(item);
  estimatedCharacters += estimated;
}

const results = [];
let succeeded = 0;
let quotaStopped = false;
for (const item of selected) {
  try {
    const engineA = await translate(item.source_text, item.source_lang, item.target_lang);
    const backTranslation = await translate(engineA, item.target_lang, item.source_lang);
    results.push({
      item_id: item.item_id,
      engine_a: engineA,
      engine_b: '',
      back_translation: backTranslation,
      provider: 'MyMemory',
      error: '',
    });
    succeeded += 1;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    results.push({
      item_id: item.item_id,
      engine_a: '',
      engine_b: '',
      back_translation: '',
      provider: 'MyMemory',
      error: message,
    });
    if (/429|quota|limit|available free translations/i.test(message)) {
      quotaStopped = true;
      break;
    }
  }
  await new Promise((resolve) => setTimeout(resolve, 200));
}

await writeFile(outputPath, toCsv(results, ['item_id', 'engine_a', 'engine_b', 'back_translation', 'provider', 'error']));
console.log(JSON.stringify({
  attempted: results.length,
  succeeded,
  failed: results.length - succeeded,
  estimatedCharacters,
  quotaStopped,
  output: outputPath,
}, null, 2));
