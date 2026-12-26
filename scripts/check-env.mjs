#!/usr/bin/env node
// `npm run check` é o portão da entrega: as variáveis que afrouxam os testes de conteúdo durante a
// escrita não podem estar ligadas aqui (uma delas herdada do shell deixaria a suíte verde à toa).
const LOOSE = ["AREA", "AREA_PARTIAL", "CONTENT_PARTIAL", "FREEZE_IDS", "GOLDEN", "TOPIC"];
const on = LOOSE.filter((name) => process.env[name] !== undefined);
if (on.length > 0) {
  console.error(
    `check: remova ${on.join(", ")} do ambiente. A verificação completa é sempre estrita.`,
  );
  process.exit(1);
}
