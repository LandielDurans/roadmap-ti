// Chaves SSH e certificados de treino: o formato de fora é o verdadeiro, os números são sorteados.
import { base64, byteLen, digest, fromBytes, rng, seedOf, toBytes, unbase64 } from "./bytes";

const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const str = (b: ArrayLike<number>): number[] => [...u32(b.length), ...Array.from(b)];
const text = (s: string) => str(toBytes(s));
const unhex = (h: string) => (h.match(/../g) ?? []).map((x) => Number.parseInt(x, 16));

export type KeyType = "ed25519" | "rsa" | "ecdsa";
const NAME: Record<KeyType, string> = {
  ed25519: "ssh-ed25519",
  rsa: "ssh-rsa",
  ecdsa: "ecdsa-sha2-nistp256",
};
export interface SshKey {
  type: KeyType;
  bits: number;
  blob: Uint8Array;
  comment: string;
}

function publicBlob(type: KeyType, bits: number, seed: string): Uint8Array {
  const r = rng(seedOf(seed));
  const bytes = (n: number) => Array.from({ length: n }, () => Math.floor(r() * 256));
  if (type === "ed25519") return new Uint8Array([...text(NAME.ed25519), ...str(bytes(32))]);
  if (type === "ecdsa")
    return new Uint8Array([...text(NAME.ecdsa), ...text("nistp256"), ...str([4, ...bytes(64)])]);
  const n = bytes(bits / 8);
  n[0] = (n[0] as number) | 128;
  n[n.length - 1] = (n[n.length - 1] as number) | 1;
  return new Uint8Array([...text(NAME.rsa), ...str([1, 0, 1]), ...str([0, ...n])]);
}
export const publicLine = (k: SshKey): string =>
  `${NAME[k.type]} ${base64(k.blob)}${k.comment ? ` ${k.comment}` : ""}\n`;
/** `SHA256:…` ou `MD5:…`, como o `ssh-keygen -l`. */
export function fingerprint(blob: Uint8Array, algo: "sha256" | "md5" = "sha256"): string {
  const h = digest(algo, fromBytes(blob));
  return algo === "md5"
    ? `MD5:${(h.match(/../g) ?? []).join(":")}`
    : `SHA256:${base64(new Uint8Array(unhex(h))).replace(/=+$/, "")}`;
}
const lock = (blob: Uint8Array, pass: string) => digest("sha256", base64(blob) + pass);

export function makeKey(
  type: KeyType,
  bits: number,
  comment: string,
  pass: string,
  seed: string,
  /** Parte pública de uma chave que já existe (troca de senha). */
  blob = publicBlob(type, bits, seed),
): { key: SshKey; priv: string } {
  const key: SshKey = { type, bits, comment, blob };
  const r = rng(seedOf(`${seed}:priv`));
  const noise = (n: number) => Array.from({ length: n }, () => Math.floor(r() * 256));
  const kdf = pass ? [...str(unhex(lock(key.blob, pass)).slice(0, 16)), ...u32(16)] : [];
  const secret = pass
    ? noise(Math.ceil((key.blob.length * 1.6 + 32) / 16) * 16)
    : [...noise(4), ...key.blob, ...noise(64), ...text(comment), 1, 2, 3];
  const all = [
    ...toBytes("openssh-key-v1\0"),
    ...text(pass ? "aes256-ctr" : "none"),
    ...text(pass ? "bcrypt" : "none"),
    ...str(kdf),
    ...u32(1),
    ...str(key.blob),
    ...str(secret),
  ];
  const body = base64(new Uint8Array(all)).replace(/(.{70})/g, "$1\n");
  return {
    key,
    priv: `-----BEGIN OPENSSH PRIVATE KEY-----\n${body}\n-----END OPENSSH PRIVATE KEY-----\n`,
  };
}
const bitsOf = (blob: Uint8Array, type: KeyType) => (type === "rsa" ? (blob.length - 23) * 8 : 256);
/** Linha de `.pub` ou de `authorized_keys`, com ou sem opções na frente. */
export function readPublic(line: string): SshKey | undefined {
  const m =
    /(?:^|\s)(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp256) +([A-Za-z0-9+/=]{20,})(?: +(.*))?$/.exec(
      line.trim(),
    );
  const blob = m && unbase64(m[2] as string);
  if (!m || !blob) return undefined;
  const type = (Object.keys(NAME) as KeyType[]).find((t) => NAME[t] === m[1]) as KeyType;
  return { type, blob, comment: (m[3] ?? "").trim(), bits: bitsOf(blob, type) };
}
/** Lê a chave privada: a parte pública vai aberta dentro dela. */
export function readPrivate(
  s: string,
): { key: SshKey; locked: boolean; opens: (pass: string) => boolean } | undefined {
  const m = /-----BEGIN OPENSSH PRIVATE KEY-----([\s\S]+?)-----END/.exec(s);
  const b = m && unbase64((m[1] as string).replace(/\s/g, ""));
  if (!b || fromBytes(b.slice(0, 14)) !== "openssh-key-v1") return undefined;
  let at = 15;
  const next = () => {
    const n =
      ((b[at] ?? 0) << 24) | ((b[at + 1] ?? 0) << 16) | ((b[at + 2] ?? 0) << 8) | (b[at + 3] ?? 0);
    at += 4;
    const part = b.slice(at, at + n);
    at += n;
    return part;
  };
  const cipher = fromBytes(next());
  next();
  const kdf = next();
  at += 4;
  const blob = next();
  const name = fromBytes(blob.slice(4, 4 + (blob[3] ?? 0)));
  const type = (Object.keys(NAME) as KeyType[]).find((t) => NAME[t] === name);
  if (!type) return undefined;
  const salt = kdf.slice(4, 20);
  const locked = cipher !== "none";
  let comment = "";
  if (!locked) {
    const secret = next();
    const from = 4 + blob.length + 64;
    comment = fromBytes(secret.slice(from + 4, from + 4 + (secret[from + 3] ?? 0)));
  }
  return {
    key: { type, blob, comment, bits: bitsOf(blob, type) },
    locked,
    opens: (pass) =>
      !locked ||
      unhex(lock(blob, pass))
        .slice(0, 16)
        .every((x, i) => x === salt[i]),
  };
}
/** O desenho do `ssh-keygen`: o "bispo bêbado" do OpenSSH. */
export function randomart(k: SshKey): string {
  const [w, h] = [17, 9];
  const f = Array.from({ length: h }, () => new Array<number>(w).fill(0));
  let [x, y] = [8, 4];
  for (const byte of unhex(digest("sha256", fromBytes(k.blob))))
    for (let i = 0; i < 4; i++) {
      const d = (byte >> (2 * i)) & 3;
      x = Math.max(0, Math.min(w - 1, x + (d & 1 ? 1 : -1)));
      y = Math.max(0, Math.min(h - 1, y + (d & 2 ? 1 : -1)));
      const row = f[y] as number[];
      row[x] = Math.min((row[x] as number) + 1, 14);
    }
  const title = `[${k.type.toUpperCase()} ${k.bits}]`;
  const edge = (s: string) => {
    const left = Math.floor((w - s.length) / 2);
    return `+${"-".repeat(left)}${s}${"-".repeat(w - s.length - left)}+`;
  };
  const rows = f.map(
    (row, j) =>
      `|${row.map((n, i) => (i === 8 && j === 4 ? "S" : i === x && j === y ? "E" : (" .o+=*BOX@%&#/^"[n] as string))).join("")}|`,
  );
  return [edge(title), ...rows, edge("[SHA256]")].join("\n");
}

// ---------- Certificados ----------
export interface Cert {
  subject: string;
  issuer: string;
  from: number;
  to: number;
  names: string[];
  serial: string;
  bits: number;
  ca: boolean;
  /** Impressão da chave pública: casa o certificado com a chave privada. */
  key: string;
}
const pem = (kind: string, bytes: Uint8Array) =>
  `-----BEGIN ${kind}-----\n${base64(bytes)
    .replace(/(.{64})/g, "$1\n")
    .replace(/\n$/, "")}\n-----END ${kind}-----\n`;
/** Enche até o tamanho que o arquivo verdadeiro teria. */
const packed = (tag: string, body: string, size: number, seed: string) => {
  const r = rng(seedOf(seed));
  const head = [0x30, 0x82, ...toBytes(`lab:${tag}:${body}\0`)];
  while (head.length < size) head.push(Math.floor(r() * 256));
  return new Uint8Array(head);
};
const unpack = (s: string, tag: string): string | undefined => {
  const m = /-----BEGIN [A-Z ]+-----([\s\S]+?)-----END/.exec(s);
  const b = m && unbase64((m[1] as string).replace(/\s/g, ""));
  if (!b) return undefined;
  const at = fromBytes(b.slice(2));
  const lead = `lab:${tag}:`;
  return at.startsWith(lead) ? at.slice(lead.length, at.indexOf("\0")) : undefined;
};
export const makeRsa = (bits: number, seed: string) => {
  const id = digest("sha256", `${seed}:${bits}`);
  return {
    id,
    pem: pem("PRIVATE KEY", packed("key", `${bits}:${id}`, bits === 4096 ? 2374 : 1216, seed)),
  };
};
export const readRsa = (s: string): { bits: number; id: string } | undefined => {
  const m = /^(\d+):(\w+)$/.exec(unpack(s, "key") ?? "");
  return m ? { bits: Number(m[1]), id: m[2] as string } : undefined;
};
export const makeCert = (c: Cert): string =>
  pem("CERTIFICATE", packed("cert", JSON.stringify(c), 840 + byteLen(c.subject), c.serial));
export const makeRequest = (c: Cert): string =>
  pem("CERTIFICATE REQUEST", packed("csr", JSON.stringify(c), 640, c.serial));
export const readCert = (s: string, request = false): Cert | undefined => {
  const j = unpack(s, request ? "csr" : "cert");
  return j ? (JSON.parse(j) as Cert) : undefined;
};
