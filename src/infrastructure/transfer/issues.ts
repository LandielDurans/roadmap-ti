// Issues tipadas de importação/migração (ADR 0005). Mensagens em pt-BR, NUNCA com valores do usuário.

export type ImportIssueCode =
  | "muito_grande"
  | "json_invalido"
  | "nao_objeto"
  | "formato_desconhecido"
  | "versao_nao_suportada"
  | "chave_proibida"
  | "tipo_invalido"
  | "fora_do_dominio"
  | "id_desconhecido"
  | "texto_longo_truncado";

export type IssueSeverity = "erro" | "aviso";

export interface ImportIssue {
  path: string;
  code: ImportIssueCode;
  severity: IssueSeverity;
  message: string;
}

const MESSAGES: Record<ImportIssueCode, string> = {
  muito_grande: "O arquivo passa do limite de 16 MB e não foi lido.",
  json_invalido: "O texto não é um JSON válido (talvez tenha sido cortado ao copiar).",
  nao_objeto: "O conteúdo não é um objeto de progresso.",
  formato_desconhecido: "Formato não reconhecido: não parece um progresso deste roadmap.",
  versao_nao_suportada: "Este arquivo veio de uma versão mais nova do roadmap.",
  chave_proibida: "Uma chave perigosa foi descartada por segurança.",
  tipo_invalido: "Valor com tipo inesperado; foi usado o padrão ou uma conversão segura.",
  fora_do_dominio: "Valor fora do permitido; foi usado o padrão.",
  id_desconhecido: "Item que não existe nesta versão; foi guardado à parte, sem se perder.",
  texto_longo_truncado:
    "Anotação muito longa foi cortada em 20.000 caracteres (o original continua na fonte).",
};

export function makeIssue(
  path: string,
  code: ImportIssueCode,
  severity: IssueSeverity = "aviso",
): ImportIssue {
  const where = path && path !== "$" ? ` (em ${path})` : "";
  return { path, code, severity, message: `${MESSAGES[code]}${where}` };
}

/** Coletor que garante no máximo uma issue por caminho (03 §3.3 passo 9). */
export class IssueList {
  readonly items: ImportIssue[] = [];
  private readonly paths = new Set<string>();

  constructor(prior: readonly ImportIssue[] = []) {
    for (const i of prior) this.push(i);
  }

  push(issue: ImportIssue): void {
    if (this.paths.has(issue.path)) return;
    this.paths.add(issue.path);
    this.items.push(issue);
  }

  add(path: string, code: ImportIssueCode, severity: IssueSeverity = "aviso"): void {
    this.push(makeIssue(path, code, severity));
  }
}

export function joinPath(base: string, key: string | number): string {
  if (typeof key === "number") return `${base}[${key}]`;
  return base ? `${base}.${key}` : key;
}
