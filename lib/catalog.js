import fs from 'node:fs';
import path from 'node:path';

let cache = null;

export function loadCatalog() {
  if (!cache) {
    const file = path.join(process.cwd(), 'data', 'catalog.json');
    cache = fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, 'utf8'))
      : { skills: [] };
  }
  return cache;
}

export function loadSkills() {
  return loadCatalog().skills || [];
}

export function getSkill(slug) {
  return loadSkills().find((s) => s.slug === slug) || null;
}
