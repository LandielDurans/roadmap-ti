// Permissões: chmod, chown, chgrp, ACL, capabilities e atributos do ext4.
import { type Cmd, type CommandFn, cq, q } from "../cmd";
import { type Acl, FsError, type Inode, join } from "../fs";
import { applyMode, octal, permString } from "./modes";

/** Percorre os alvos (e o que há dentro, com -R). */
function each(
  c: Cmd,
  paths: string[],
  recursive: boolean,
  act: (path: string, n: Inode) => void,
  access = "cannot access",
): boolean {
  let ok = true;
  const go = (path: string, top: boolean) => {
    let n: Inode;
    try {
      n = c.fs.stat(path, top);
    } catch (e) {
      c.warn(`${access} ${q(path)}: ${c.why(e)}`);
      ok = false;
      return;
    }
    // Link encontrado no meio da árvore não é seguido.
    if (!top && n.kind === "l") return;
    try {
      act(path, n);
    } catch (e) {
      if (!(e instanceof FsError)) throw e;
      ok = false;
    }
    if (recursive && n.kind === "d") {
      let names: string[] = [];
      try {
        names = c.fs.readdir(path);
      } catch (e) {
        c.warn(`cannot read directory ${q(path)}: ${c.why(e)}`);
        ok = false;
      }
      for (const name of names) go(join(path, name), false);
    }
  };
  for (const p of paths) go(p, true);
  return ok;
}

const chmod: CommandFn = (c: Cmd) => {
  // `-x`, `-rw`… são modos, não opções.
  const spec = c.args.findIndex((a) => /^-[rwxXstugo,=+-]+$/.test(a) && !/^-[Rcvf]+$/.test(a));
  let mode: string | undefined;
  if (spec >= 0) mode = c.args.splice(spec, 1)[0];
  const o = c.opts("Rvcf", {
    recursive: "R",
    verbose: "v",
    changes: "c",
    silent: "f",
    quiet: "f",
    "reference:": "ref",
    "preserve-root": "nada",
    "no-preserve-root": "nada",
  });
  const ref = o.get("ref");
  if (ref !== undefined) mode = octal(c.fs.stat(ref).mode & 0o7777);
  else mode ??= o.rest.shift();
  if (mode === undefined) c.usage("missing operand");
  if (o.rest.length === 0) c.usage(`missing operand after ${cq(mode)}`);
  const m = mode;
  if (applyMode(m, 0, false, 0) === undefined) c.usage(`invalid mode: ${cq(m)}`);
  const ok = each(c, o.rest, o.has("R"), (path, n) => {
    const old = n.mode & 0o7777;
    const next = applyMode(m, old, n.kind === "d", c.p.umask) as number;
    try {
      c.fs.chmod(path, next);
    } catch (e) {
      if (!o.has("f")) c.warn(`changing permissions of ${q(path)}: ${c.why(e)}`);
      throw e;
    }
    const now = n.mode & 0o7777;
    if (now !== old && (o.has("v") || o.has("c")))
      c.say(
        `mode of ${q(path)} changed from ${octal(old)} (${permString(old)}) to ${octal(now)} (${permString(now)})`,
      );
    else if (o.has("v")) c.say(`mode of ${q(path)} retained as ${octal(now)} (${permString(now)})`);
  });
  return ok ? 0 : 1;
};

const chown: CommandFn = (c: Cmd) => {
  const onlyGroup = c.name === "chgrp";
  const o = c.opts("RvcfhHLP", {
    recursive: "R",
    verbose: "v",
    changes: "c",
    silent: "f",
    quiet: "f",
    "reference:": "ref",
    "no-dereference": "h",
    "from:": "from",
    dereference: "nada",
    "preserve-root": "nada",
    "no-preserve-root": "nada",
  });
  const ref = o.get("ref");
  let uid: number | undefined;
  let gid: number | undefined;
  if (ref !== undefined) {
    const n = c.fs.stat(ref);
    [uid, gid] = [onlyGroup ? undefined : n.uid, n.gid];
  } else {
    const spec = o.rest.shift();
    if (spec === undefined) c.usage("missing operand");
    if (o.rest.length === 0) c.usage(`missing operand after ${cq(spec)}`);
    const [u, g] = onlyGroup
      ? ["", spec]
      : (spec.includes(":")
          ? spec
          : spec.replace(/^([a-z_][\w-]*)\.([a-z_][\w-]*)$/, "$1:$2")
        ).split(":");
    const acc = c.k.accounts;
    if (u) {
      const found = acc.user(u);
      uid = found?.uid ?? (/^\d+$/.test(u) ? Number(u) : undefined);
      if (uid === undefined) c.fail(`invalid user: ${cq(spec)}`);
      // "ana:" usa o grupo primário dela.
      if (g === "" && spec.includes(":")) gid = found?.gid;
    }
    if (g) {
      gid = acc.group(g)?.gid ?? (/^\d+$/.test(g) ? Number(g) : undefined);
      if (gid === undefined) c.fail(`invalid group: ${cq(spec)}`);
    }
  }
  const acc = c.k.accounts;
  const from = o.get("from");
  const ok = each(c, o.rest, o.has("R"), (path, n) => {
    const was = onlyGroup
      ? acc.groupName(n.gid)
      : `${acc.userName(n.uid)}${gid !== undefined ? `:${acc.groupName(n.gid)}` : ""}`;
    if (from !== undefined) {
      const [fu, fg] = from.split(":");
      if (
        (fu && acc.userName(n.uid) !== fu && String(n.uid) !== fu) ||
        (fg && acc.groupName(n.gid) !== fg)
      )
        return;
    }
    const same = (uid === undefined || uid === n.uid) && (gid === undefined || gid === n.gid);
    try {
      c.fs.chown(path, uid, gid, !o.has("h"));
    } catch (e) {
      if (!o.has("f"))
        c.warn(
          `changing ${onlyGroup || uid === undefined ? "group" : "ownership"} of ${q(path)}: ${c.why(e)}`,
        );
      throw e;
    }
    const now = onlyGroup
      ? acc.groupName(n.gid)
      : `${acc.userName(n.uid)}${gid !== undefined ? `:${acc.groupName(n.gid)}` : ""}`;
    const what = onlyGroup || uid === undefined ? "group" : "ownership";
    if (!same && (o.has("v") || o.has("c")))
      c.say(`changed ${what} of ${q(path)} from ${was} to ${now}`);
    else if (o.has("v")) c.say(`${what} of ${q(path)} retained as ${now}`);
  });
  return ok ? 0 : 1;
};

// ---------- ACL ----------
const rwx = (n: number) => `${n & 4 ? "r" : "-"}${n & 2 ? "w" : "-"}${n & 1 ? "x" : "-"}`;
const getfacl: CommandFn = (c: Cmd) => {
  const o = c.opts(
    "aceEdRpn",
    {
      access: "a",
      "omit-header": "c",
      "all-effective": "e",
      "no-effective": "E",
      default: "d",
      recursive: "R",
      "absolute-names": "p",
      numeric: "n",
    },
    "-sLPt --tabular --skip-base --logical --physical",
  );
  if (o.rest.length === 0) {
    c.err(
      "Usage: getfacl [-aceEsRLPtpndvh] file ...\nTry `getfacl --help' for more information.\n",
    );
    return 2;
  }
  let told = false;
  const acc = c.k.accounts;
  const uname = (u: number) => (o.has("n") ? String(u) : acc.userName(u));
  const gname = (g: number) => (o.has("n") ? String(g) : acc.groupName(g));
  let code = 0;
  const show = (path: string) => {
    let n: Inode;
    try {
      n = c.fs.stat(path);
    } catch (e) {
      c.warn(`${path}: ${c.why(e)}`);
      code = 1;
      return;
    }
    let shown = path;
    if (path.startsWith("/") && !o.has("p")) {
      if (!told) c.warn("Removing leading '/' from absolute path names");
      told = true;
      shown = path.replace(/^\/+/, "") || ".";
    }
    if (!o.has("c")) {
      c.say(`# file: ${shown}\n# owner: ${uname(n.uid)}\n# group: ${gname(n.gid)}`);
      if (n.mode & 0o7000)
        c.say(
          `# flags: ${n.mode & 0o4000 ? "s" : "-"}${n.mode & 0o2000 ? "s" : "-"}${n.mode & 0o1000 ? "t" : "-"}`,
        );
    }
    const mask = (n.mode >> 3) & 7;
    const entries = (acl: Acl, user: number, other: number, m: number | undefined, pre: string) => {
      const eff = (label: string, bits: number) => {
        const line = `${pre}${label}${rwx(bits)}`;
        const lost = m !== undefined && (bits & m) !== bits;
        c.say(
          lost && !o.has("E")
            ? `${line}${"\t".repeat(Math.max(1, 4 - Math.floor(line.length / 8)))}#effective:${rwx(bits & m)}`
            : line,
        );
      };
      c.say(`${pre}user::${rwx(user)}`);
      for (const [u, b] of [...acl.users].sort((a, b) => a[0] - b[0])) eff(`user:${uname(u)}:`, b);
      eff("group::", acl.group);
      for (const [g, b] of [...acl.groups].sort((a, b) => a[0] - b[0]))
        eff(`group:${gname(g)}:`, b);
      if (m !== undefined) c.say(`${pre}mask::${rwx(m)}`);
      c.say(`${pre}other::${rwx(other)}`);
    };
    if (!o.has("d"))
      entries(
        n.acl ?? { users: new Map(), groups: new Map(), group: mask },
        (n.mode >> 6) & 7,
        n.mode & 7,
        n.acl ? mask : undefined,
        "",
      );
    if (n.dacl) {
      const all = [...n.dacl.users.values(), ...n.dacl.groups.values(), n.dacl.group].reduce(
        (a, b) => a | b,
        0,
      );
      entries(
        n.dacl,
        n.dacl.user,
        n.dacl.other,
        n.dacl.users.size + n.dacl.groups.size > 0 ? all : undefined,
        o.has("d") ? "" : "default:",
      );
    }
    c.say("");
    if (o.has("R") && n.kind === "d")
      for (const k of c.fs.readdir(path))
        if (c.fs.look(join(path, k), false)?.kind !== "l") show(join(path, k));
  };
  for (const p of o.rest) show(p);
  return code;
};
const setfacl: CommandFn = (c: Cmd) => {
  const o = c.opts(
    "m:x:bkRdn",
    {
      "modify:": "m",
      "remove:": "x",
      "remove-all": "b",
      "remove-default": "k",
      recursive: "R",
      default: "d",
      "no-mask": "n",
    },
    "-MXLPst --set --set-file --restore --test --modify-file --remove-file --mask",
  );
  if (o.rest.length === 0) {
    c.err(
      "Usage: setfacl [-bkndRLP] { -m|-M|-x|-X ... } file ...\nTry `setfacl --help' for more information.\n",
    );
    return 2;
  }
  const acc = c.k.accounts;
  interface Entry {
    def: boolean;
    kind: "u" | "g" | "o" | "m";
    id?: number;
    bits?: number | "X";
    raw: string;
  }
  const parse = (text: string, remove: boolean): Entry[] =>
    text.split(",").map((raw, i) => {
      const parts = raw.split(":");
      const def = parts[0] === "d" || parts[0] === "default" || o.has("d");
      if (parts[0] === "d" || parts[0] === "default") parts.shift();
      const bad = (why: string): never => {
        c.warn(
          `Option -${remove ? "x" : "m"}: ${why} near character ${text.split(",").slice(0, i).join(",").length + (i > 0 ? 2 : 1) + (why === "Invalid argument" ? 2 : 0)}`,
        );
        throw new FsError("EINVAL");
      };
      let kind = (
        { u: "u", user: "u", g: "g", group: "g", o: "o", other: "o", m: "m", mask: "m" } as const
      )[parts[0] ?? ""];
      // "bob:rw" é o mesmo que "u:bob:rw".
      if (!kind && acc.user(parts[0] ?? "")) {
        kind = "u";
        parts.unshift("u");
      }
      if (!kind) return bad("Invalid argument");
      if ((kind === "o" || kind === "m") && parts.length === 2) parts.splice(1, 0, "");
      const who = parts[1] ?? "";
      let id: number | undefined;
      if (who !== "") {
        id = /^\d+$/.test(who)
          ? Number(who)
          : kind === "u"
            ? acc.user(who)?.uid
            : acc.group(who)?.gid;
        if (id === undefined) return bad("Invalid argument");
      }
      const perms = parts[2];
      if (remove) return { def, kind, id, raw };
      if (perms === undefined || !/^([rwxX-]{1,4}|[0-7])$/.test(perms))
        return bad("Invalid argument");
      const bits = /^[0-7]$/.test(perms)
        ? Number(perms)
        : perms.includes("X")
          ? "X"
          : (perms.includes("r") ? 4 : 0) |
            (perms.includes("w") ? 2 : 0) |
            (perms.includes("x") ? 1 : 0);
      return {
        def,
        kind,
        id,
        bits:
          bits === "X" ? (perms.includes("r") ? 4 : 0) | (perms.includes("w") ? 2 : 0) | 8 : bits,
        raw,
      };
    });
  let add: Entry[];
  let drop: Entry[];
  try {
    add = o.all("m").flatMap((t) => parse(t, false));
    drop = o.all("x").flatMap((t) => parse(t, true));
  } catch (e) {
    if (e instanceof FsError) return 2;
    throw e;
  }
  let code = 0;
  const go = (path: string) => {
    let n: Inode;
    try {
      n = c.fs.stat(path);
      c.fs.owner(path);
    } catch (e) {
      c.warn(`${path}: ${c.why(e)}`);
      code = 1;
      return;
    }
    if (o.has("b") && n.acl) {
      n.mode = (n.mode & ~0o070) | (n.acl.group << 3);
      n.acl = undefined;
    }
    if (o.has("b") || o.has("k")) n.dacl = undefined;
    const real = (b: number) => (b & 8 ? (b & 6) | (n.kind === "d" || n.mode & 0o111 ? 1 : 0) : b);
    let setMask: number | undefined;
    for (const e of [...add, ...drop.map((d) => ({ ...d, bits: undefined }))]) {
      const bits = e.bits === undefined ? undefined : real(e.bits as number);
      if (e.def) {
        if (n.kind !== "d") {
          c.warn(`${path}: Only directories can have default ACLs`);
          code = 1;
          return;
        }
        n.dacl ??= {
          users: new Map(),
          groups: new Map(),
          user: (n.mode >> 6) & 7,
          group: n.acl?.group ?? (n.mode >> 3) & 7,
          other: n.mode & 7,
        };
        const map = e.kind === "u" ? n.dacl.users : n.dacl.groups;
        if (e.id !== undefined) {
          if (bits === undefined) map.delete(e.id);
          else map.set(e.id, bits);
        } else if (bits !== undefined) {
          if (e.kind === "u") n.dacl.user = bits;
          else if (e.kind === "g") n.dacl.group = bits;
          else if (e.kind === "o") n.dacl.other = bits;
        }
        continue;
      }
      if (e.kind === "o" && bits !== undefined) n.mode = (n.mode & ~7) | bits;
      else if (e.kind === "u" && e.id === undefined && bits !== undefined)
        n.mode = (n.mode & ~0o700) | (bits << 6);
      else if (e.kind === "g" && e.id === undefined && bits !== undefined) {
        if (n.acl) n.acl.group = bits;
        else n.mode = (n.mode & ~0o070) | (bits << 3);
      } else if (e.kind === "m") setMask = bits;
      else if (e.id !== undefined) {
        n.acl ??= { users: new Map(), groups: new Map(), group: (n.mode >> 3) & 7 };
        const map = e.kind === "u" ? n.acl.users : n.acl.groups;
        if (bits === undefined) {
          if (!map.delete(e.id)) continue;
        } else map.set(e.id, bits);
      }
    }
    if (setMask !== undefined)
      n.acl ??= { users: new Map(), groups: new Map(), group: (n.mode >> 3) & 7 };
    if (n.acl) {
      // A máscara acompanha a maior permissão, a menos que a pessoa a defina.
      const all = [...n.acl.users.values(), ...n.acl.groups.values(), n.acl.group].reduce(
        (a, b) => a | b,
        0,
      );
      if (!o.has("n") || setMask !== undefined)
        n.mode = (n.mode & ~0o070) | ((setMask ?? all) << 3);
      if (n.acl.users.size + n.acl.groups.size === 0 && setMask === undefined) {
        n.mode = (n.mode & ~0o070) | (n.acl.group << 3);
        n.acl = undefined;
      }
    }
    n.ctime = c.now;
    if (o.has("R") && n.kind === "d")
      for (const k of c.fs.readdir(path))
        if (c.fs.look(join(path, k), false)?.kind !== "l") go(join(path, k));
  };
  for (const p of o.rest) go(p);
  return code;
};

// ---------- Capabilities e atributos ----------
const getcap: CommandFn = (c: Cmd) => {
  const o = c.opts("rvn", {});
  if (o.rest.length === 0) {
    c.err("usage: getcap [-h] [-l] [-n] [-r] [-v] <filename> [<filename> ...]\n");
    return 1;
  }
  const go = (path: string, top: boolean) => {
    const n = c.fs.look(path, false);
    if (!n) {
      if (top) c.err(`${path} (No such file or directory)\n`);
      return;
    }
    if (n.caps) c.say(`${path} ${n.caps}`);
    else if (o.has("v")) c.say(path);
    if (o.has("r") && n.kind === "d" && !n.dyn) {
      try {
        for (const k of c.fs.readdir(path)) go(join(path, k), false);
      } catch (e) {
        if (!(e instanceof FsError)) throw e;
      }
    }
  };
  for (const p of o.rest) go(p, true);
};
const CAPS = [
  "chown",
  "dac_override",
  "dac_read_search",
  "fowner",
  "fsetid",
  "kill",
  "setgid",
  "setuid",
  "setpcap",
  "net_bind_service",
  "net_broadcast",
  "net_admin",
  "net_raw",
  "ipc_lock",
  "sys_module",
  "sys_rawio",
  "sys_chroot",
  "sys_ptrace",
  "sys_admin",
  "sys_boot",
  "sys_nice",
  "sys_resource",
  "sys_time",
  "audit_write",
  "audit_control",
  "setfcap",
  "mac_admin",
  "syslog",
  "bpf",
  "perfmon",
];
const setcap: CommandFn = (c: Cmd) => {
  const args = c.args.filter((a) => a !== "-q" && a !== "-v");
  const remove = args[0] === "-r";
  const [caps, path] = remove ? ["", args[1]] : [args[0], args[1]];
  if (path === undefined || caps === undefined) {
    c.err(
      "usage: setcap [-h] [-q] [-v] [-n <rootid>] (-r|-|<caps>) <filename> [ ... (-r|-|<capsN>) <filenameN> ]\n",
    );
    return 1;
  }
  const m = /^((?:cap_\w+,?)+)([=+])\+?([eip]+)$/i.exec(caps);
  if (
    !remove &&
    (!m ||
      (m[1] as string).split(",").some((x) => !CAPS.includes(x.toLowerCase().replace(/^cap_/, ""))))
  ) {
    c.err(
      `fatal error: Invalid argument\nusage: setcap [-h] [-q] [-v] [-n <rootid>] (-r|-|<caps>) <filename> [ ... (-r|-|<capsN>) <filenameN> ]\n`,
    );
    return 1;
  }
  if (!c.root) {
    c.err("unable to set CAP_SETFCAP effective capability: Operation not permitted\n");
    return 1;
  }
  const n = c.fs.look(path);
  if (!n) {
    c.err(`Failed to set capabilities on file '${path}': No such file or directory\n`);
    return 1;
  }
  n.caps = m
    ? `${(m[1] as string).toLowerCase()}=${[..."eip"].filter((x) => (m[3] as string).includes(x)).join("")}`
    : undefined;
};
const chattr: CommandFn = (c: Cmd) => {
  const recursive = c.args.includes("-R");
  const args = c.args.filter((a) => a !== "-R" && a !== "-V" && a !== "-f");
  const spec = args.filter((a) => /^[-+=][a-zA-Z]+$/.test(a));
  const paths = args.filter((a) => !/^[-+=][a-zA-Z]+$/.test(a));
  if (spec.length === 0 || paths.length === 0) {
    c.err("Usage: chattr [-pRVf] [-+=aAcCdDeijPsStTuFx] [-v version] files...\n");
    return 1;
  }
  const ok = each(
    c,
    paths,
    recursive,
    (path, n) => {
      if (!c.root) {
        c.warn(`Operation not permitted while setting flags on ${path}`);
        throw new FsError("EPERM");
      }
      const cur = new Set(n.attrs ?? "");
      for (const s of spec) {
        if (s[0] === "=") cur.clear();
        for (const f of s.slice(1))
          if (s[0] === "-") cur.delete(f);
          else cur.add(f);
      }
      cur.delete("e");
      n.attrs = [...cur].join("") || undefined;
    },
    "stat of",
  );
  return ok ? 0 : 1;
};
const lsattr: CommandFn = (c: Cmd) => {
  const o = c.opts("adRlvp", {});
  const show = (path: string, n: Inode) => {
    const flags = [..."suSDiadAcEjItTeCxFNPVm"]
      .map((f) => (f === "e" || n.attrs?.includes(f) ? f : "-"))
      .join("");
    c.say(`${flags} ${path}`);
  };
  const go = (path: string, top: boolean) => {
    const n = c.fs.look(path, false);
    if (!n) {
      c.warn(`No such file or directory while trying to stat ${path}`);
      return;
    }
    if (n.kind === "d" && !o.has("d") && (top || o.has("R"))) {
      for (const k of c.fs.readdir(path)) {
        if (k.startsWith(".") && !o.has("a")) continue;
        const p = join(path, k);
        const kid = c.fs.look(p, false);
        if (!kid || kid.kind === "l") continue;
        show(p, kid);
        if (o.has("R") && kid.kind === "d") {
          c.say(`\n${p}:`);
          go(p, false);
          c.say("");
        }
      }
    } else show(path, n);
  };
  for (const p of o.rest.length > 0 ? o.rest : ["."]) go(p, true);
};

export const PERMS: Record<string, CommandFn> = {
  chmod,
  chown,
  chgrp: chown,
  getfacl,
  setfacl,
  getcap,
  setcap,
  chattr,
  lsattr,
};
