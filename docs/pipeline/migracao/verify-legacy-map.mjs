#!/usr/bin/env node
// Conferência do contrato de migração (Agente 3). Node puro, sem dependências, somente leitura.
// Uso (na raiz do repo): node docs/pipeline/migracao/verify-legacy-map.mjs
// Opcional, depois que o conteúdo existir: passe um JSON com { topics: [{ id, subtopics: [{ id, legacyRef? }], legacyId? }], checklist: [{ id }] }
//   node docs/pipeline/migracao/verify-legacy-map.mjs caminho/para/content-dump.json
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const here = path.join(root, 'docs/pipeline/migracao');
const map = JSON.parse(fs.readFileSync(path.join(here, 'legacy-map.json'), 'utf8'));
const html = fs.readFileSync(path.join(root, 'referencias/roadmap-v1-legado.html'), 'utf8');
const errors = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); };

// 1) Textos e contagens reais da v1 (ROADMAP_TOPICS e ATS_CHECKLIST avaliados num contexto vm isolado)
const slice = (startTok, endTok) => {
  const s = html.indexOf(startTok); const e = html.indexOf(endTok, s);
  if (s < 0 || e < 0) throw new Error(`marcador não encontrado: ${startTok}`);
  return html.slice(s, e);
};
const ctx = vm.createContext({});
vm.runInContext(`${slice('const ROADMAP_TOPICS', 'const PROJECTS_DATA')}; this.T = ROADMAP_TOPICS;`, ctx, { timeout: 1000 });
vm.runInContext(`${slice('const ATS_CHECKLIST', 'const INTERVIEW_QA')}; this.A = ATS_CHECKLIST;`, ctx, { timeout: 1000 });
const v1Topics = ctx.T; const v1Ats = ctx.A;
ok(v1Topics.length === 23, `v1 tem ${v1Topics.length} tópicos (esperado 23)`);
const v1Subs = v1Topics.flatMap((t) => t.subtopics.map((text, i) => ({ ref: `${t.id}#${i}`, text })));
ok(v1Subs.length === 120, `v1 tem ${v1Subs.length} subtópicos (esperado 120)`);
ok(v1Ats.map((a) => a.id).join() === 'ats1,ats2,ats3,ats4,ats5,ats6,ats7', 'ATS v1 diferente de ats1..ats7');

// 2) Mapa x v1
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SUBTOPIC_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*--[a-z0-9]+(?:-[a-z0-9]+)*$/;
ok(map.topics.length === 23, 'mapa: topics != 23');
ok(new Set(map.topics.map((t) => t.topicId)).size === 23, 'mapa: sucessores de tópico não são 1:1');
for (const t of map.topics) {
  const v = v1Topics.find((x) => x.id === t.legacyId);
  ok(!!v, `mapa: ${t.legacyId} não existe na v1`);
  if (v) ok(v.subtopics.length === t.legacySubtopicCount, `mapa: contagem de ${t.legacyId} diverge da v1`);
  ok(SLUG_RE.test(t.topicId), `mapa: topicId inválido ${t.topicId}`);
}
ok(map.subtopics.length === 120, `mapa: ${map.subtopics.length} subtópicos (esperado 120)`);
ok(new Set(map.subtopics.map((s) => s.subtopicId)).size === 120, 'mapa: subtopicId duplicado');
ok(new Set(map.subtopics.map((s) => s.legacyRef)).size === 120, 'mapa: legacyRef duplicado');
for (const s of map.subtopics) {
  const v = v1Subs.find((x) => x.ref === s.legacyRef);
  ok(!!v, `mapa: ${s.legacyRef} não existe na v1`);
  if (v) ok(v.text === s.legacyText, `mapa: legacyText de ${s.legacyRef} diverge do HTML v1`);
  ok(SUBTOPIC_ID_RE.test(s.subtopicId), `mapa: id fora do padrão ${s.subtopicId}`);
  ok(s.subtopicId.startsWith(`${s.topicId}--`), `mapa: ${s.subtopicId} não nasce com o prefixo do tópico ${s.topicId}`);
  ok(s.legacyRef === `${s.legacyTopicId}#${s.legacyIndex}`, `mapa: legacyRef inconsistente ${s.legacyRef}`);
  ok(typeof s.text === 'string' && s.text.length > 0, `mapa: texto v2 vazio em ${s.legacyRef}`);
}
ok(map.checklist.map((c) => c.id).join() === 'ats1,ats2,ats3,ats4,ats5,ats6,ats7', 'mapa: checklist != ats1..ats7');

// 3) Fixtures: todo id citado nos expected existe no mapa (ou é órfão "v1:")
const fx = path.join(here, 'fixtures');
const subIds = new Set(map.subtopics.map((s) => s.subtopicId));
const topicIds = new Set([...map.topics.map((t) => t.topicId), ...map.subtopics.map((s) => s.topicId)]);
for (const f of fs.readdirSync(fx).filter((n) => n.endsWith('.expected.json'))) {
  const e = JSON.parse(fs.readFileSync(path.join(fx, f), 'utf8'));
  const st = e.migrateV1?.state;
  if (!st) continue;
  for (const [tid, tp] of Object.entries(st.topics)) {
    ok(topicIds.has(tid), `${f}: tópico ${tid} fora do mapa`);
    for (const id of tp.checked) ok(subIds.has(id), `${f}: subtópico ${id} fora do mapa`);
    ok(JSON.stringify(tp.checked) === JSON.stringify([...tp.checked].sort()), `${f}: checked não ordenado em ${tid}`);
    ok(!('startedAt' in tp) && !('completedAt' in tp), `${f}: migração não deve gravar startedAt/completedAt (${tid})`);
  }
  if (e.sensitiveMarker) {
    const rep = JSON.stringify({ report: e.migrateV1.report, issues: e.migrateV1.issues });
    ok(!rep.includes(e.sensitiveMarker), `${f}: marcador de nota aparece no relatório`);
  }
}

// 4) Opcional: dump do conteúdo real (depois do E11)
const dumpPath = process.argv[2];
if (dumpPath) {
  const dump = JSON.parse(fs.readFileSync(dumpPath, 'utf8'));
  const contentSub = new Map();
  for (const t of dump.topics) for (const s of t.subtopics) contentSub.set(s.id, { topicId: t.id, legacyRef: s.legacyRef });
  for (const s of map.subtopics) {
    const c = contentSub.get(s.subtopicId);
    ok(!!c, `conteúdo: falta ${s.subtopicId}`);
    if (c) ok(c.legacyRef === s.legacyRef, `conteúdo: ${s.subtopicId} com legacyRef ${c.legacyRef} (esperado ${s.legacyRef})`);
    if (c) ok(c.topicId === s.topicId, `conteúdo: ${s.subtopicId} está em ${c.topicId} (esperado ${s.topicId})`);
  }
  const refsInContent = [...contentSub.values()].filter((c) => c.legacyRef).length;
  ok(refsInContent === 120, `conteúdo: ${refsInContent} legacyRef (esperado 120)`);
  for (const t of map.topics) ok(dump.topics.some((x) => x.id === t.topicId && x.legacyId === t.legacyId), `conteúdo: ${t.topicId} sem legacyId ${t.legacyId}`);
  for (const c of map.checklist) ok(dump.checklist.some((x) => x.id === c.id), `conteúdo: checklist sem ${c.id}`);
}

if (errors.length) { console.error(`FALHOU (${errors.length}):\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log(`OK: 23/23 tópicos, 120/120 subtópicos, 7/7 ATS; fixtures coerentes${dumpPath ? '; conteúdo conferido' : ''}.`);
