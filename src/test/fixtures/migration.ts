// Fixtures do Agente 3 lidas do caminho original (fonte única: docs/pipeline/migracao/fixtures).
import fs from "node:fs";
import path from "node:path";
import type { ContentBundle, Topic } from "@/domain/content";
import type { ImportIssue } from "@/infrastructure/transfer/issues";

export const FIXTURE_DIR = path.resolve(__dirname, "../../../docs/pipeline/migracao/fixtures");
export const LEGACY_MAP_PATH = path.resolve(
  __dirname,
  "../../../docs/pipeline/migracao/legacy-map.json",
);
export const NOW = "2026-12-18T12:00:00.000Z";
export const SENSITIVE_MARKER = "NOTA-SINTETICA-NAO-LOGAR-7f3a";

export function readFixtureText(name: string): string {
  return fs.readFileSync(path.join(FIXTURE_DIR, name), "utf8");
}
export function readFixture<T = unknown>(name: string): T {
  return JSON.parse(readFixtureText(name)) as T;
}
export function inputText(caseName: string): string {
  const json = path.join(FIXTURE_DIR, `${caseName}.input.json`);
  return fs.existsSync(json)
    ? fs.readFileSync(json, "utf8")
    : readFixtureText(`${caseName}.input.txt`);
}

interface LegacyMapJson {
  topics: { legacyId: string; topicId: string; legacySubtopicCount: number }[];
  subtopics: { legacyRef: string; topicId: string; subtopicId: string; text: string }[];
  checklist: { id: string; group: string }[];
}
export const legacyMapJson = JSON.parse(fs.readFileSync(LEGACY_MAP_PATH, "utf8")) as LegacyMapJson;

/** Conteúdo sintético com exatamente os ids do mapa (testa a lógica sem depender do texto). */
export function legacyContent(omit: string[] = []): ContentBundle {
  const byTopic = new Map<string, Topic>();
  for (const s of legacyMapJson.subtopics) {
    if (omit.includes(s.subtopicId)) continue;
    const t =
      byTopic.get(s.topicId) ??
      ({
        id: s.topicId,
        phase: "fase-1",
        track: "core",
        priority: "essencial",
        hours: 10,
        order: byTopic.size + 1,
        title: s.topicId,
        summary: "x",
        why: "x",
        subtopics: [],
        tools: [],
        resources: [],
        ai: { strategy: "x", prompt: "x" },
        challenge: "x",
        mastery: [],
        selfCheck: [],
        prerequisites: [],
      } satisfies Topic);
    t.subtopics.push({ id: s.subtopicId, text: s.text });
    byTopic.set(s.topicId, t);
  }
  return {
    tracks: [],
    phases: [],
    topics: [...byTopic.values()],
    projects: [],
    questions: [],
    glossary: [],
    roles: [],
    checklist: legacyMapJson.checklist.map((c) => ({
      id: c.id,
      group: c.group as "curriculo",
      text: c.id,
    })),
    revision: "test",
  };
}

export const byPathCode = (a: { path: string; code: string }, b: { path: string; code: string }) =>
  a.path < b.path ? -1 : a.path > b.path ? 1 : a.code < b.code ? -1 : a.code > b.code ? 1 : 0;

export function normIssues(issues: readonly ImportIssue[]) {
  return issues.map(({ path, code, severity }) => ({ path, code, severity })).sort(byPathCode);
}

export function deepFreeze<T>(o: T): T {
  if (o && typeof o === "object") {
    Object.freeze(o);
    for (const v of Object.values(o)) deepFreeze(v);
  }
  return o;
}
