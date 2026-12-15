import fs from 'node:fs';
import path from 'node:path';
import { slugifyTopic } from './topics';

export { slugifyTopic };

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

export function topicGroups() {
  const catalog = loadCatalog();
  const skills = catalog.skills || [];
  return (catalog.topics || []).map((topic) => ({
    ...topic,
    skills: skills.filter((s) => (s.topics || []).some((t) => slugifyTopic(t) === topic.slug)),
  }));
}

export function getTopic(slug) {
  return topicGroups().find((t) => t.slug === slug) || null;
}

export function repoGroups() {
  const groups = new Map();
  for (const skill of loadSkills()) {
    if (!skill.sourceRepo) continue;
    const group = groups.get(skill.sourceRepo) || { repo: skill.sourceRepo, stars: null, skills: [] };
    if (group.stars == null && skill.stars != null) group.stars = skill.stars;
    group.skills.push(skill);
    groups.set(skill.sourceRepo, group);
  }
  return [...groups.values()].sort((a, b) => a.repo.localeCompare(b.repo));
}

export function getRepo(repo) {
  return repoGroups().find((g) => g.repo === repo) || null;
}
