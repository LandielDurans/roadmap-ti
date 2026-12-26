// Todos os programas que o simulador executa, por nome.
import type { CommandFn } from "../cmd";
import { ARCHIVE } from "./archive";
import { awk } from "./awk";
import { diff, patch } from "./diff";
import { FILES } from "./files";
import { find, xargs } from "./find";
import { grep } from "./grep";
import { lab } from "./lab";
import { MISC } from "./misc";
import { NETWORK } from "./network";
import { PERMS } from "./perms";
import { PKG } from "./pkg";
import { PROCS } from "./procs";
import { REMOTE_TOOLS } from "./remote";
import { sed } from "./sed";
import { SERVICES } from "./services";
import { TEXT } from "./text";
import { USERS } from "./users";

export const COMMANDS: Record<string, CommandFn> = {
  ...FILES,
  ...PERMS,
  ...TEXT,
  ...ARCHIVE,
  ...MISC,
  ...USERS,
  ...PROCS,
  ...SERVICES,
  ...NETWORK,
  ...REMOTE_TOOLS,
  ...PKG,
  grep,
  egrep: grep,
  fgrep: grep,
  sed,
  awk,
  find,
  xargs,
  diff,
  patch,
  lab,
};
