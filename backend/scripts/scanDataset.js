import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { extractTextFromImage } from '../services/ocrService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDir = path.join(__dirname, '..');
const datasetPath = path.join(backendDir, 'data/dataset.json');
const uploadsDir = path.join(backendDir, 'uploads');
const supportedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp']);

async function readImages(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  return entries
    .filter(entry => entry.isFile() && supportedExtensions.has(path.extname(entry.name).toLowerCase()))
    .map(entry => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

async function scanDataset() {
  const existing = JSON.parse(await fs.readFile(datasetPath, 'utf8'));
  if (!Array.isArray(existing)) throw new Error('Format data/dataset.json harus berupa array.');

  const dataset = [...existing];
  const sourceIndexes = new Map(dataset.map((item, index) => [item.source, index]).filter(([source]) => source));
  let nextId = Math.max(0, ...dataset.map(item => Number(item.id) || 0)) + 1;
  let scanned = 0;

  for (const label of ['Hoaks', 'Fakta']) {
    const directory = path.join(backendDir, 'raw_images', label.toLowerCase());
    await fs.mkdir(directory, { recursive: true });
    const images = await readImages(directory);

    for (const filename of images) {
      const relativeSource = `raw_images/${label.toLowerCase()}/${filename}`;
      try {
        // OCR service removes its input file, so scan a temporary copy to preserve the raw corpus.
        await fs.mkdir(uploadsDir, { recursive: true });
        const tempPath = path.join(uploadsDir, `dataset-${Date.now()}-${Math.random().toString(16).slice(2)}${path.extname(filename)}`);
        await fs.copyFile(path.join(directory, filename), tempPath);
        const { extractedText } = await extractTextFromImage(tempPath);
        if (extractedText.trim().length < 10) {
          console.warn(`[Lewati] ${relativeSource}: teks OCR kurang dari 10 karakter.`);
          continue;
        }

        const sample = {
          id: sourceIndexes.has(relativeSource) ? dataset[sourceIndexes.get(relativeSource)].id : nextId++,
          label,
          text: extractedText,
          source: relativeSource
        };
        if (sourceIndexes.has(relativeSource)) {
          dataset[sourceIndexes.get(relativeSource)] = sample;
        } else {
          sourceIndexes.set(relativeSource, dataset.length);
          dataset.push(sample);
        }
        scanned++;
        console.log(`[OK] ${relativeSource}`);
      } catch (error) {
        console.error(`[Gagal] ${relativeSource}: ${error.message}`);
      }
    }
  }

  await fs.writeFile(datasetPath, `${JSON.stringify(dataset, null, 2)}\n`, 'utf8');
  console.log(`Selesai: ${scanned} gambar OCR ditambahkan; total dataset ${dataset.length} sampel.`);
}

scanDataset().catch(error => {
  console.error(`[ERROR SCAN DATASET] ${error.message}`);
  process.exitCode = 1;
});
