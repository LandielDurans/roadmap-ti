// A máquina padrão: um Ubuntu Server 24.04 pequeno, sempre igual. Tudo que uma aula não disser
// vem daqui. Os textos dos arquivos seguem os do sistema real, resumidos.
import { hashPassword } from "./accounts";
import { digest, rng, seedOf } from "./bytes";
import { dirname, Files, type Fs, type Inode } from "./fs";
import { makeKey, publicLine } from "./keys";
import { PACKAGES, type Pkg } from "./packages";
import type { System } from "./system";
import { ZONES } from "./time";
import { unitFiles } from "./units";

/** Terça-feira, 10 de março de 2026, 14:32:05 UTC. */
export const NOW = Date.UTC(2026, 2, 10, 14, 32, 5);
export const BOOT = NOW - (3 * 86400 + 5 * 3600 + 17 * 60 + 22) * 1000;
const BUILD = Date.UTC(2024, 7, 27, 15, 20, 11);
const SETUP = Date.UTC(2026, 1, 3, 11, 4, 37);
export const KERNEL = "6.8.0-45-generic";
export const DEFAULT_PASSWORD = "lab";
export const passwordHash = (password: string, salt: string) =>
  hashPassword(password, salt, (s) => digest("sha256", s));

export const elf = (name: string): string =>
  `\x7fELF\x02\x01\x01\0\0\0\0\0\0\0\0\0\x03\0>\0\x01\0\0\0lab:${name}\0`;
export const elfName = (data: string): string | undefined =>
  data.startsWith("\x7fELF") ? /lab:([^\0]+)\0/.exec(data)?.[1] : undefined;

const PASSWD = `root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
bin:x:2:2:bin:/bin:/usr/sbin/nologin
sys:x:3:3:sys:/dev:/usr/sbin/nologin
sync:x:4:65534:sync:/bin:/bin/sync
games:x:5:60:games:/usr/games:/usr/sbin/nologin
man:x:6:12:man:/var/cache/man:/usr/sbin/nologin
lp:x:7:7:lp:/var/spool/lpd:/usr/sbin/nologin
mail:x:8:8:mail:/var/mail:/usr/sbin/nologin
news:x:9:9:news:/var/spool/news:/usr/sbin/nologin
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
backup:x:34:34:backup:/var/backups:/usr/sbin/nologin
nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin
systemd-network:x:998:998:systemd Network Management:/:/usr/sbin/nologin
systemd-timesync:x:997:997:systemd Time Synchronization:/:/usr/sbin/nologin
messagebus:x:100:102::/nonexistent:/usr/sbin/nologin
systemd-resolve:x:992:992:systemd Resolver:/:/usr/sbin/nologin
sshd:x:101:65534::/run/sshd:/usr/sbin/nologin
syslog:x:102:104::/nonexistent:/usr/sbin/nologin
`;
const GROUP = `root:x:0:
daemon:x:1:
bin:x:2:
sys:x:3:
adm:x:4:syslog
tty:x:5:
disk:x:6:
lp:x:7:
mail:x:8:
news:x:9:
man:x:12:
kmem:x:15:
dialout:x:20:
cdrom:x:24:
sudo:x:27:
audio:x:29:
dip:x:30:
www-data:x:33:
backup:x:34:
shadow:x:42:
utmp:x:43:
video:x:44:
plugdev:x:46:
staff:x:50:
games:x:60:
users:x:100:
nogroup:x:65534:
systemd-journal:x:999:
systemd-network:x:998:
systemd-timesync:x:997:
input:x:996:
sgx:x:995:
kvm:x:994:
render:x:993:
messagebus:x:102:
systemd-resolve:x:992:
netdev:x:103:
syslog:x:104:
crontab:x:105:
_ssh:x:106:
`;
export const BASHRC = `# ~/.bashrc: executed by bash(1) for non-login shells.

# If not running interactively, don't do anything
case $- in
    *i*) ;;
      *) return;;
esac

# don't put duplicate lines or lines starting with space in the history.
HISTCONTROL=ignoreboth
HISTSIZE=1000
HISTFILESIZE=2000

PS1='\\[\\033[01;32m\\]\\u@\\h\\[\\033[00m\\]:\\[\\033[01;34m\\]\\w\\[\\033[00m\\]\\$ '

# enable color support of ls and also add handy aliases
alias ls='ls --color=auto'
alias grep='grep --color=auto'

# some more ls aliases
alias ll='ls -alF'
alias la='ls -A'
alias l='ls -CF'

# Alias definitions.
if [ -f ~/.bash_aliases ]; then
    . ~/.bash_aliases
fi
`;
const PROFILE = `# ~/.profile: executed by the command interpreter for login shells.

# if running bash
if [ -n "$BASH_VERSION" ]; then
    # include .bashrc if it exists
    if [ -f "$HOME/.bashrc" ]; then
	. "$HOME/.bashrc"
    fi
fi

# set PATH so it includes user's private bin if it exists
if [ -d "$HOME/bin" ] ; then
    PATH="$HOME/bin:$PATH"
fi

# set PATH so it includes user's private bin if it exists
if [ -d "$HOME/.local/bin" ] ; then
    PATH="$HOME/.local/bin:$PATH"
fi
`;
const LOGOUT = `# ~/.bash_logout: executed by bash(1) when login shell exits.
`;
const SSHD = `# This is the sshd server system-wide configuration file.  See
# sshd_config(5) for more information.

Include /etc/ssh/sshd_config.d/*.conf

#Port 22
#AddressFamily any
#ListenAddress 0.0.0.0
#ListenAddress ::

#HostKey /etc/ssh/ssh_host_rsa_key
#HostKey /etc/ssh/ssh_host_ecdsa_key
#HostKey /etc/ssh/ssh_host_ed25519_key

# Logging
#SyslogFacility AUTH
#LogLevel INFO

# Authentication:

#LoginGraceTime 2m
#PermitRootLogin prohibit-password
#StrictModes yes
#MaxAuthTries 6
#MaxSessions 10

#PubkeyAuthentication yes

# To disable tunneled clear text passwords, change to "no" here!
#PasswordAuthentication yes
#PermitEmptyPasswords no

KbdInteractiveAuthentication no

UsePAM yes

#AllowAgentForwarding yes
#AllowTcpForwarding yes
X11Forwarding yes
PrintMotd no
#ClientAliveInterval 0
#ClientAliveCountMax 3
#Banner none

# Allow client to pass locale environment variables
AcceptEnv LANG LC_*

# override default of no subsystems
Subsystem	sftp	/usr/lib/openssh/sftp-server
`;
const GRUB_CFG = `#
# DO NOT EDIT THIS FILE
#
# It is automatically generated by grub-mkconfig using templates
# from /etc/grub.d and settings from /etc/default/grub
#
set default="0"
set timeout=0
menuentry 'Ubuntu' --class ubuntu --class gnu-linux --class gnu --class os {
	linux	/boot/vmlinuz-${KERNEL} root=UUID=8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 ro  quiet splash
	initrd	/boot/initrd.img-${KERNEL}
}
`;
const crons = {
  "/etc/cron.daily/apt-compat":
    "#!/bin/sh\n\nset -e\n\n# Systemd systems use a systemd timer unit which is preferable to\n# run. We want to randomize the apt update and unattended-upgrade\n# runs as much as possible to avoid hitting the mirrors all at the\n# same time.\nif [ -d /run/systemd/system ]; then\n    exit 0\nfi\n",
  "/etc/cron.daily/dpkg":
    "#!/bin/sh\n\nset -e\n\n# Systemd systems use a systemd timer unit which is preferable to run.\nif [ -d /run/systemd/system ]; then\n    exit 0\nfi\n",
  "/etc/cron.daily/logrotate":
    "#!/bin/sh\n\n# skip in favour of systemd timer\nif [ -d /run/systemd/system ]; then\n    exit 0\nfi\n\n/usr/sbin/logrotate /etc/logrotate.conf\n",
  "/etc/cron.daily/man-db":
    "#!/bin/sh\n\nset -e\n\nif [ -d /run/systemd/system ]; then\n    # Skip in favour of systemd timer.\n    exit 0\nfi\n",
};

/** caminho → conteúdo dos arquivos de texto comuns (0644 root:root). */
const TEXT: Record<string, string> = {
  "/etc/hostname": "lab\n",
  "/etc/hosts":
    "127.0.0.1 localhost\n127.0.1.1 lab\n\n# The following lines are desirable for IPv6 capable hosts\n::1     ip6-localhost ip6-loopback\nfe00::0 ip6-localnet\nff00::0 ip6-mcastprefix\nff02::1 ip6-allnodes\nff02::2 ip6-allrouters\n",
  "/etc/fstab":
    "# /etc/fstab: static file system information.\n#\n# <file system> <mount point>   <type>  <options>       <dump>  <pass>\nUUID=8c2f0d1e-5b7a-4c39-9d84-2f6a1be07c55 / ext4 defaults 0 1\n",
  "/usr/lib/os-release":
    'PRETTY_NAME="Ubuntu 24.04.1 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nVERSION="24.04.1 LTS (Noble Numbat)"\nVERSION_CODENAME=noble\nID=ubuntu\nID_LIKE=debian\nHOME_URL="https://www.ubuntu.com/"\nSUPPORT_URL="https://help.ubuntu.com/"\nBUG_REPORT_URL="https://bugs.launchpad.net/ubuntu/"\nPRIVACY_POLICY_URL="https://www.ubuntu.com/legal/terms-and-policies/privacy-policy"\nUBUNTU_CODENAME=noble\nLOGO=ubuntu-logo\n',
  "/etc/lsb-release":
    'DISTRIB_ID=Ubuntu\nDISTRIB_RELEASE=24.04\nDISTRIB_CODENAME=noble\nDISTRIB_DESCRIPTION="Ubuntu 24.04.1 LTS"\n',
  "/etc/debian_version": "trixie/sid\n",
  "/etc/issue": "Ubuntu 24.04.1 LTS \\n \\l\n\n",
  "/etc/issue.net": "Ubuntu 24.04.1 LTS\n",
  "/etc/profile":
    '# /etc/profile: system-wide .profile file for the Bourne shell (sh(1))\n# and Bourne compatible shells (bash(1), ksh(1), ash(1), ...).\n\nif [ -d /etc/profile.d ]; then\n  for i in /etc/profile.d/*.sh; do\n    if [ -r $i ]; then\n      . $i\n    fi\n  done\n  unset i\nfi\n\nif [ "$PS1" ] && [ -r /etc/bash.bashrc ]; then\n  . /etc/bash.bashrc\nfi\n',
  "/etc/profile.d/01-locale-fix.sh": "# Make sure the locale variables are set to valid values.\n",
  "/etc/bash.bashrc":
    "# System-wide .bashrc file for interactive bash(1) shells.\n\n# If not running interactively, don't do anything\n[ -z \"$PS1\" ] && return\n\nshopt -s checkwinsize\nPS1='\\u@\\h:\\w\\$ '\n",
  "/etc/environment":
    'PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games:/usr/local/games:/snap/bin"\n',
  "/etc/shells":
    "# /etc/shells: valid login shells\n/bin/sh\n/usr/bin/sh\n/bin/bash\n/usr/bin/bash\n/bin/rbash\n/usr/bin/rbash\n/usr/bin/dash\n",
  "/etc/ssh/sshd_config": SSHD,
  "/etc/ssh/ssh_config":
    "# This is the ssh client system-wide configuration file.  See\n# ssh_config(5) for more information.\n\nInclude /etc/ssh/ssh_config.d/*.conf\n\nHost *\n    SendEnv LANG LC_*\n    HashKnownHosts yes\n    GSSAPIAuthentication yes\n",
  "/etc/crontab":
    "# /etc/crontab: system-wide crontab\n# Unlike any other crontab you don't have to run the `crontab'\n# command to install the new version when you edit this file\n# and files in /etc/cron.d. These files also have username fields,\n# that none of the other crontabs do.\n\nSHELL=/bin/sh\n\n# Example of job definition:\n# .---------------- minute (0 - 59)\n# |  .------------- hour (0 - 23)\n# |  |  .---------- day of month (1 - 31)\n# |  |  |  .------- month (1 - 12) OR jan,feb,mar,apr ...\n# |  |  |  |  .---- day of week (0 - 6) (Sunday=0 or 7) OR sun,mon,tue,wed,thu,fri,sat\n# |  |  |  |  |\n# *  *  *  *  * user-name command to be executed\n17 *\t* * *\troot\tcd / && run-parts --report /etc/cron.hourly\n25 6\t* * *\troot\ttest -x /usr/sbin/anacron || { cd / && run-parts --report /etc/cron.daily; }\n47 6\t* * 7\troot\ttest -x /usr/sbin/anacron || { cd / && run-parts --report /etc/cron.weekly; }\n52 6\t1 * *\troot\ttest -x /usr/sbin/anacron || { cd / && run-parts --report /etc/cron.monthly; }\n#\n",
  "/etc/cron.d/e2scrub_all":
    "30 3 * * 0 root test -e /run/systemd/system || SERVICE_MODE=1 /usr/lib/x86_64-linux-gnu/e2fsprogs/e2scrub_all_cron\n10 3 * * * root test -e /run/systemd/system || SERVICE_MODE=1 /sbin/e2scrub_all -A -r\n",
  "/etc/logrotate.conf":
    '# see "man logrotate" for details\n\n# global options do not affect preceding include directives\n\n# rotate log files weekly\nweekly\n\n# use the adm group by default, since this is the owning group\n# of /var/log/.\nsu root adm\n\n# keep 4 weeks worth of backlogs\nrotate 4\n\n# create new (empty) log files after rotating old ones\ncreate\n\n# use date as a suffix of the rotated file\n#dateext\n\n# uncomment this if you want your log files compressed\n#compress\n\n# packages drop log rotation information into this directory\ninclude /etc/logrotate.d\n\n# system-specific logs may also be configured here.\n',
  "/etc/logrotate.d/rsyslog":
    "/var/log/syslog\n/var/log/mail.log\n/var/log/kern.log\n/var/log/auth.log\n/var/log/user.log\n/var/log/cron.log\n{\n\trotate 4\n\tweekly\n\tmissingok\n\tnotifempty\n\tcompress\n\tdelaycompress\n\tsharedscripts\n\tpostrotate\n\t\t/usr/lib/rsyslog/rsyslog-rotate\n\tendscript\n}\n",
  "/etc/logrotate.d/apt":
    "/var/log/apt/term.log {\n  rotate 12\n  monthly\n  compress\n  missingok\n  notifempty\n}\n\n/var/log/apt/history.log {\n  rotate 12\n  monthly\n  compress\n  missingok\n  notifempty\n}\n",
  "/etc/logrotate.d/dpkg":
    "/var/log/dpkg.log {\n\tmonthly\n\trotate 12\n\tcompress\n\tdelaycompress\n\tmissingok\n\tnotifempty\n\tcreate 644 root root\n}\n",
  "/etc/logrotate.d/ufw":
    "/var/log/ufw.log\n{\n\trotate 4\n\tweekly\n\tmissingok\n\tnotifempty\n\tcompress\n\tdelaycompress\n}\n",
  "/etc/rsyslog.conf":
    '# /etc/rsyslog.conf configuration file for rsyslog\n\nmodule(load="imuxsock") # provides support for local system logging\nmodule(load="imklog" permitnonkernelfacility="on")\n\n$FileOwner syslog\n$FileGroup adm\n$FileCreateMode 0640\n$DirCreateMode 0755\n$Umask 0022\n\n$WorkDirectory /var/spool/rsyslog\n\n$IncludeConfig /etc/rsyslog.d/*.conf\n',
  "/etc/rsyslog.d/50-default.conf":
    "#  Default rules for rsyslog.\n\nauth,authpriv.*\t\t\t/var/log/auth.log\n*.*;auth,authpriv.none\t\t-/var/log/syslog\n#cron.*\t\t\t\t/var/log/cron.log\nkern.*\t\t\t\t-/var/log/kern.log\nmail.*\t\t\t\t-/var/log/mail.log\n",
  "/etc/apt/sources.list":
    "# Ubuntu sources have moved to the /etc/apt/sources.list.d/ubuntu.sources\n# file, which uses the deb822 format.\n",
  "/etc/apt/sources.list.d/ubuntu.sources":
    "Types: deb\nURIs: http://archive.ubuntu.com/ubuntu/\nSuites: noble noble-updates noble-backports\nComponents: main universe restricted multiverse\nSigned-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\n\nTypes: deb\nURIs: http://security.ubuntu.com/ubuntu/\nSuites: noble-security\nComponents: main universe restricted multiverse\nSigned-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\n",
  "/etc/apt/apt.conf.d/20auto-upgrades":
    'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n',
  "/etc/apt/apt.conf.d/50unattended-upgrades": `Unattended-Upgrade::Allowed-Origins {\n\t"\${distro_id}:\${distro_codename}";\n\t"\${distro_id}:\${distro_codename}-security";\n\t"\${distro_id}ESMApps:\${distro_codename}-apps-security";\n\t"\${distro_id}ESM:\${distro_codename}-infra-security";\n//\t"\${distro_id}:\${distro_codename}-updates";\n};\n\nUnattended-Upgrade::Package-Blacklist {\n};\n\n//Unattended-Upgrade::Automatic-Reboot "false";\n`,
  "/etc/default/useradd":
    "# Default values for useradd(8)\nSHELL=/bin/sh\n# GROUP=100\n# HOME=/home\n# INACTIVE=-1\n# EXPIRE=\n# SKEL=/etc/skel\n# CREATE_MAIL_SPOOL=no\n",
  "/etc/default/grub": `# If you change this file, run 'update-grub' afterwards to update\n# /boot/grub/grub.cfg.\n\nGRUB_DEFAULT=0\nGRUB_TIMEOUT_STYLE=hidden\nGRUB_TIMEOUT=0\nGRUB_DISTRIBUTOR=\`( . /etc/os-release; echo \${NAME:-Ubuntu} ) 2>/dev/null || echo Ubuntu\`\nGRUB_CMDLINE_LINUX_DEFAULT="quiet splash"\nGRUB_CMDLINE_LINUX=""\n`,
  "/etc/default/ufw":
    '# /etc/default/ufw\n#\nIPV6=yes\nDEFAULT_INPUT_POLICY="DROP"\nDEFAULT_OUTPUT_POLICY="ACCEPT"\nDEFAULT_FORWARD_POLICY="DROP"\nDEFAULT_APPLICATION_POLICY="SKIP"\nMANAGE_BUILTINS=no\n',
  "/etc/default/cron":
    '# This file has been deprecated. Please add custom options for cron to\n# /etc/cron.d\nREADENV="yes"\n',
  "/etc/default/locale": "LANG=C.UTF-8\n",
  "/etc/default/ssh":
    "# Default settings for openssh-server. This file is sourced by /bin/sh from\n# /etc/init.d/ssh.\n\n# Options to pass to sshd\nSSHD_OPTS=\n",
  "/etc/login.defs":
    "#\n# /etc/login.defs - Configuration control definitions for the login package.\n#\nMAIL_DIR        /var/mail\nFAILLOG_ENAB\t\tyes\nLOG_UNKFAIL_ENAB\tno\nSYSLOG_SU_ENAB\t\tyes\nSYSLOG_SG_ENAB\t\tyes\nENV_SUPATH\tPATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\nENV_PATH\tPATH=/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games\nUMASK\t\t022\nHOME_MODE\t0750\nPASS_MAX_DAYS\t99999\nPASS_MIN_DAYS\t0\nPASS_WARN_AGE\t7\nUID_MIN\t\t\t 1000\nUID_MAX\t\t\t60000\nSYS_UID_MIN\t\t  100\nSYS_UID_MAX\t\t  999\nGID_MIN\t\t\t 1000\nGID_MAX\t\t\t60000\nLOGIN_RETRIES\t\t5\nLOGIN_TIMEOUT\t\t60\nUSERGROUPS_ENAB yes\nENCRYPT_METHOD YESCRYPT\n",
  "/etc/adduser.conf":
    "# /etc/adduser.conf: `adduser' configuration.\n\n#DSHELL=/bin/bash\n#DHOME=/home\n#SKEL=/etc/skel\n#FIRST_UID=1000\n#LAST_UID=59999\n#DIR_MODE=0750\n",
  "/etc/pam.d/common-auth":
    "auth\t[success=1 default=ignore]\tpam_unix.so nullok\nauth\trequisite\t\t\tpam_deny.so\nauth\trequired\t\t\tpam_permit.so\n",
  "/etc/pam.d/common-password":
    "password\t[success=1 default=ignore]\tpam_unix.so obscure yescrypt\npassword\trequisite\t\t\tpam_deny.so\npassword\trequired\t\t\tpam_permit.so\n",
  "/etc/pam.d/common-account":
    "account\t[success=1 new_authtok_reqd=done default=ignore]\tpam_unix.so\naccount\trequisite\t\t\tpam_deny.so\naccount\trequired\t\t\tpam_permit.so\n",
  "/etc/pam.d/common-session":
    "session\t[default=1]\t\t\tpam_permit.so\nsession\trequisite\t\t\tpam_deny.so\nsession\trequired\t\t\tpam_permit.so\nsession\toptional\t\t\tpam_umask.so\nsession\trequired\tpam_unix.so\nsession\toptional\tpam_systemd.so\n",
  "/etc/pam.d/sshd":
    "@include common-auth\naccount    required     pam_nologin.so\n@include common-account\n@include common-session\nsession    optional     pam_motd.so  motd=/run/motd.dynamic\nsession    required     pam_limits.so\n@include common-password\n",
  "/etc/pam.d/sudo":
    "#%PAM-1.0\n\nsession    required   pam_limits.so\n\n@include common-auth\n@include common-account\n@include common-session-noninteractive\n",
  "/etc/pam.d/su":
    "auth       sufficient pam_rootok.so\n# auth       required   pam_wheel.so\n@include common-auth\n@include common-account\n@include common-session\n",
  "/etc/security/limits.conf":
    "# /etc/security/limits.conf\n#\n#<domain>      <type>  <item>         <value>\n#\n\n#*               soft    core            0\n#root            hard    core            100000\n#*               hard    rss             10000\n\n# End of file\n",
  "/etc/sysctl.conf":
    "#\n# /etc/sysctl.conf - Configuration file for setting system variables\n# See /etc/sysctl.d/ for additional system variables.\n#\n\n# Uncomment the next line to enable packet forwarding for IPv4\n#net.ipv4.ip_forward=1\n\n# Do not accept ICMP redirects (prevent MITM attacks)\n#net.ipv4.conf.all.accept_redirects = 0\n",
  "/etc/sysctl.d/10-network-security.conf":
    "# Turn on Source Address Verification in all interfaces to\n# prevent some spoofing attacks.\nnet.ipv4.conf.default.rp_filter=2\nnet.ipv4.conf.all.rp_filter=2\n",
  "/etc/sysctl.d/10-ptrace.conf":
    "# The PTRACE system is used for debugging.\nkernel.yama.ptrace_scope = 1\n",
  "/etc/sysctl.d/10-kernel-hardening.conf":
    "# These settings are specific to hardening the kernel itself from attack\n# from userspace.\nkernel.kptr_restrict = 1\n",
  "/etc/systemd/journald.conf":
    "#  This file is part of systemd.\n#\n# See journald.conf(5) for details.\n\n[Journal]\n#Storage=auto\n#Compress=yes\n#SystemMaxUse=\n#MaxRetentionSec=0\n#ForwardToSyslog=yes\n",
  "/etc/systemd/resolved.conf":
    "#  This file is part of systemd.\n\n[Resolve]\n#DNS=\n#FallbackDNS=\n#Domains=\n#DNSSEC=no\n#DNSStubListener=yes\n",
  "/etc/systemd/timesyncd.conf":
    "#  This file is part of systemd.\n\n[Time]\n#NTP=\n#FallbackNTP=ntp.ubuntu.com\n",
  "/etc/systemd/system.conf":
    "#  This file is part of systemd.\n\n[Manager]\n#LogLevel=info\n#DefaultTimeoutStartSec=90s\n#DefaultTimeoutStopSec=90s\n",
  "/etc/netplan/50-cloud-init.yaml":
    "network:\n    version: 2\n    ethernets:\n        eth0:\n            addresses:\n            - 192.168.56.10/24\n            nameservers:\n                addresses:\n                - 192.168.56.1\n            routes:\n            -   to: default\n                via: 192.168.56.1\n",
  "/var/lib/logrotate/status": "logrotate state -- version 2\n",
  "/usr/share/unattended-upgrades/unattended-upgrade-shutdown": "#!/usr/bin/python3\n",
  "/etc/ufw/ufw.conf":
    "# /etc/ufw/ufw.conf\n#\n\n# Set to yes to start on boot. If setting this remotely, be sure to add a rule\n# to allow your remote connection before starting ufw. Eg: 'ufw allow 22/tcp'\nENABLED=no\n\nLOGLEVEL=low\n",
  "/etc/ufw/applications.d/openssh-server":
    "[OpenSSH]\ntitle=Secure shell server, an rshd replacement\ndescription=OpenSSH is a free implementation of the Secure Shell protocol.\nports=22/tcp\n",
  "/etc/nsswitch.conf":
    "# /etc/nsswitch.conf\n\npasswd:         files systemd\ngroup:          files systemd\nshadow:         files systemd\ngshadow:        files systemd\n\nhosts:          files dns\nnetworks:       files\n\nprotocols:      db files\nservices:       db files\n",
  "/etc/services":
    "# Network services, Internet style\n\nftp-data\t20/tcp\nftp\t\t21/tcp\nssh\t\t22/tcp\t\t\t\t# SSH Remote Login Protocol\ntelnet\t\t23/tcp\nsmtp\t\t25/tcp\t\tmail\ndomain\t\t53/tcp\ndomain\t\t53/udp\nbootps\t\t67/udp\ntftp\t\t69/udp\nhttp\t\t80/tcp\t\twww\t\t# WorldWideWeb HTTP\nkerberos\t88/tcp\npop3\t\t110/tcp\nntp\t\t123/udp\nimap2\t\t143/tcp\nsnmp\t\t161/tcp\nldap\t\t389/tcp\nhttps\t\t443/tcp\nsubmission\t587/tcp\nldaps\t\t636/tcp\nimaps\t\t993/tcp\npop3s\t\t995/tcp\nmysql\t\t3306/tcp\npostgresql\t5432/tcp\tpostgres\nredis\t\t6379/tcp\nhttp-alt\t8080/tcp\twebcache\n",
  "/etc/protocols":
    "ip\t0\tIP\t\t# internet protocol, pseudo protocol number\nicmp\t1\tICMP\t\t# internet control message protocol\ntcp\t6\tTCP\t\t# transmission control protocol\nudp\t17\tUDP\t\t# user datagram protocol\n",
  "/etc/timezone": "Etc/UTC\n",
  "/etc/modules": "# /etc/modules: kernel modules to load at boot time.\n",
  "/etc/inputrc":
    "# /etc/inputrc - global inputrc for libreadline\nset input-meta on\nset output-meta on\n",
  "/etc/nanorc":
    '## Sample initialization file for GNU nano.\ninclude "/usr/share/nano/*.nanorc"\n',
  "/root/.bashrc": BASHRC,
  "/root/.profile": PROFILE,
  "/etc/skel/.bashrc": BASHRC,
  "/etc/skel/.profile": PROFILE,
  "/etc/skel/.bash_logout": LOGOUT,
  "/etc/apparmor.d/usr.sbin.rsyslogd":
    "#include <tunables/global>\n\nprofile rsyslogd /usr/sbin/rsyslogd {\n  #include <abstractions/base>\n  capability syslog,\n  /var/log/** rw,\n  /etc/rsyslog.conf r,\n  /etc/rsyslog.d/ r,\n  /etc/rsyslog.d/** r,\n}\n",
  "/etc/apparmor.d/usr.bin.man":
    "#include <tunables/global>\n\n/usr/bin/man {\n  #include <abstractions/base>\n  /usr/share/man/** r,\n  /var/cache/man/** rw,\n  /usr/bin/less ix,\n}\n",
  "/etc/apparmor.d/usr.bin.tcpdump":
    "#include <tunables/global>\n\nprofile tcpdump /usr/bin/tcpdump {\n  #include <abstractions/base>\n  capability net_raw,\n  capability setuid,\n  /**.pcap rw,\n}\n",
  "/etc/apparmor.d/tunables/global": "#include <tunables/home>\n#include <tunables/proc>\n",
  "/etc/motd": "",
  "/boot/grub/grub.cfg": GRUB_CFG,
  "/usr/share/common-licenses/GPL-3":
    "                    GNU GENERAL PUBLIC LICENSE\n                       Version 3, 29 June 2007\n",
  // O arquivo guarda o nome do fuso: copiado para o /etc/localtime, ele continua valendo.
  ...Object.fromEntries(
    ZONES.map((z) => [`/usr/share/zoneinfo/${z}`, `TZif2${"\0".repeat(15)}${z}\n`]),
  ),
};
const DIRS: [string, number, string?, string?][] = [
  ["/boot/grub", 0o755],
  ["/etc/cron.hourly", 0o755],
  ["/etc/cron.weekly", 0o755],
  ["/etc/cron.monthly", 0o755],
  ["/etc/ssh/sshd_config.d", 0o755],
  ["/etc/ssh/ssh_config.d", 0o755],
  ["/etc/ssl/certs", 0o755],
  ["/etc/ssl/private", 0o710, "root", "root"],
  ["/etc/systemd/system", 0o755],
  ["/etc/apparmor.d/local", 0o755],
  ["/etc/apt/keyrings", 0o755],
  ["/etc/apt/trusted.gpg.d", 0o755],
  ["/home", 0o755],
  ["/lost+found", 0o700],
  ["/media", 0o755],
  ["/mnt", 0o755],
  ["/opt", 0o755],
  ["/root", 0o700],
  ["/root/.ssh", 0o700],
  ["/run/lock", 0o1777],
  ["/run/sshd", 0o755],
  ["/run/user", 0o755],
  ["/run/systemd/resolve", 0o755, "systemd-resolve", "systemd-resolve"],
  ["/run/systemd/system", 0o755],
  ["/srv", 0o755],
  ["/tmp", 0o1777],
  ["/usr/games", 0o755],
  ["/usr/include", 0o755],
  ["/usr/local/bin", 0o755],
  ["/usr/local/sbin", 0o755],
  ["/usr/local/etc", 0o755],
  ["/usr/local/lib", 0o755],
  ["/usr/local/share", 0o755],
  ["/usr/local/src", 0o755],
  ["/usr/share/doc", 0o755],
  ["/usr/share/man/man1", 0o755],
  ["/usr/src", 0o755],
  ["/usr/lib/systemd/system", 0o755],
  ["/var/backups", 0o755],
  ["/var/cache/apt/archives/partial", 0o700],
  ["/var/crash", 0o1777],
  ["/var/lib/apt/lists", 0o755],
  ["/var/lib/dpkg/info", 0o755],
  ["/var/lib/systemd/timers", 0o755],
  ["/var/lib/logrotate", 0o755],
  ["/var/cache/man", 0o755],
  ["/var/log/apt", 0o755],
  ["/var/log/unattended-upgrades", 0o750, "root", "adm"],
  ["/var/log/journal", 0o2755, "root", "systemd-journal"],
  ["/var/mail", 0o2775, "root", "mail"],
  ["/var/opt", 0o755],
  ["/var/spool/cron", 0o755],
  ["/var/spool/cron/crontabs", 0o1730, "root", "crontab"],
  ["/var/spool/rsyslog", 0o755, "syslog", "adm"],
  ["/var/tmp", 0o1777],
];
/** Programas com bit especial, como num Ubuntu recém-instalado. */
const SPECIAL: Record<string, [number, string]> = {
  "/usr/bin/sudo": [0o4755, "root"],
  "/usr/bin/su": [0o4755, "root"],
  "/usr/bin/passwd": [0o4755, "root"],
  "/usr/bin/chsh": [0o4755, "root"],
  "/usr/bin/chfn": [0o4755, "root"],
  "/usr/bin/newgrp": [0o4755, "root"],
  "/usr/bin/gpasswd": [0o4755, "root"],
  "/usr/bin/mount": [0o4755, "root"],
  "/usr/bin/umount": [0o4755, "root"],
  "/usr/bin/chage": [0o2755, "shadow"],
  "/usr/bin/expiry": [0o2755, "shadow"],
  "/usr/bin/crontab": [0o2755, "crontab"],
  "/usr/bin/ssh-agent": [0o2755, "_ssh"],
};
/** Fora do PATH ou sem comando no simulador. O pacote de cada um está em `EXTRA_PATHS`. */
export const EXTRA_BINS: [string, number, string][] = [
  ["/usr/lib/openssh/ssh-keysign", 0o4755, "root"],
  ["/usr/lib/dbus-1.0/dbus-daemon-launch-helper", 0o4754, "messagebus"],
  ["/usr/lib/openssh/sftp-server", 0o755, "root"],
  ["/usr/sbin/unix_chkpwd", 0o2755, "shadow"],
  ["/usr/lib/rsyslog/rsyslog-rotate", 0o755, "root"],
  ["/usr/lib/systemd/systemd", 0o755, "root"],
  ["/usr/lib/systemd/systemd-journald", 0o755, "root"],
  ["/usr/lib/systemd/systemd-logind", 0o755, "root"],
  ["/usr/lib/systemd/systemd-networkd", 0o755, "root"],
  ["/usr/lib/systemd/systemd-resolved", 0o755, "root"],
  ["/usr/lib/systemd/systemd-timesyncd", 0o755, "root"],
  ["/usr/lib/systemd/systemd-udevd", 0o755, "root"],
  ["/usr/bin/dash", 0o755, "root"],
  ["/usr/bin/dbus-daemon", 0o755, "root"],
  ["/usr/sbin/getty", 0o755, "root"],
];

export interface Builder {
  fs: Fs;
  files: Files;
  uid(name: string): number;
  gid(name: string): number;
  /** Cria (ou troca) um arquivo, com as pastas do caminho. */
  put(
    path: string,
    data: string,
    mode?: number,
    owner?: string,
    group?: string,
    at?: number,
  ): Inode;
  dir(path: string, mode?: number, owner?: string, group?: string, at?: number): Inode;
  link(path: string, target: string): Inode;
  dev(
    path: string,
    kind: "c" | "b",
    mode: number,
    rdev: [number, number],
    name: string,
    group?: string,
  ): Inode;
}
export function builder(fs: Fs): Builder {
  const files = new Files(fs, () => ({ cwd: "/", uid: 0, gid: 0, groups: [], umask: 0 }));
  const id = (file: string, name: string): number => {
    if (/^\d+$/.test(name)) return Number(name);
    for (const l of files.look(file)?.data.split("\n") ?? [])
      if (l.startsWith(`${name}:`)) return Number(l.split(":")[2]);
    throw new Error(`${name} não existe em ${file}`);
  };
  const b: Builder = {
    fs,
    files,
    uid: (n) => (n === "root" ? 0 : id("/etc/passwd", n)),
    gid: (n) => (n === "root" ? 0 : id("/etc/group", n)),
    dir(path, mode, owner = "root", group = "root", at = SETUP) {
      let n = files.look(path);
      if (!n) {
        const up = dirname(path);
        const parent = files.look(up);
        if (!parent) b.dir(up, 0o755, owner, group, at);
        n = files.mkdir(path, mode ?? 0o755);
        n.uid = b.uid(owner);
        n.gid = b.gid(group);
      } else if (mode !== undefined) {
        n.mode = mode;
        n.uid = b.uid(owner);
        n.gid = b.gid(group);
      }
      n.mtime = n.ctime = n.atime = at;
      return n;
    },
    put(path, data, mode = 0o644, owner = "root", group = "root", at = SETUP) {
      if (!files.look(dirname(path))) b.dir(dirname(path), 0o755, owner, group, at);
      const n = files.write(path, data);
      Object.assign(n, {
        mode,
        uid: b.uid(owner),
        gid: b.gid(group),
        mtime: at,
        ctime: at,
        atime: at,
      });
      return n;
    },
    link(path, target) {
      if (!files.look(dirname(path))) b.dir(dirname(path));
      const old = files.look(path, false);
      if (old) files.unlink(path);
      const n = files.symlink(target, path);
      n.mtime = n.ctime = n.atime = SETUP;
      return n;
    },
    dev(path, kind, mode, rdev, name, group = "root") {
      if (!files.look(dirname(path))) b.dir(dirname(path));
      const n = files.node(path, kind, mode, rdev);
      n.data = name;
      n.gid = b.gid(group);
      n.mtime = n.ctime = n.atime = BOOT;
      return n;
    },
  };
  return b;
}

/** Programas que são link para outro do mesmo pacote e mudam de papel pelo nome. */
const ALIASES: Record<string, string> = { sudoedit: "sudo" };

/** Programas de um pacote: cada arquivo guarda o nome do comando que ele executa. */
export function installFiles(b: Builder, p: Pkg, at: number) {
  for (const [dir, list] of [
    ["/usr/bin", p.bins],
    ["/usr/sbin", p.sbins],
  ] as const)
    for (const name of list) {
      const path = `${dir}/${name}`;
      const real = ALIASES[name];
      if (real) {
        const n = b.link(path, real);
        n.mtime = n.ctime = n.atime = at;
        continue;
      }
      const [mode, group] = SPECIAL[path] ?? [0o755, "root"];
      const n = b.put(path, elf(name), mode, "root", group, at);
      n.size = 14_000 + Math.floor(rng(seedOf(name))() * 220_000);
    }
}

export function buildImage(fs: Fs, sys: System) {
  const b = builder(fs);
  fs.now = SETUP;
  fs.root.mtime = fs.root.ctime = SETUP;
  for (const d of ["bin", "sbin", "lib"]) b.dir(`/usr/${d}`, 0o755, "root", "root", BUILD);
  for (const d of ["bin", "sbin", "lib"]) b.link(`/${d}`, `usr/${d}`);
  b.dir("/usr/lib64");
  b.link("/lib64", "usr/lib64");
  b.put("/etc/passwd", PASSWD);
  b.put("/etc/group", GROUP);
  b.put(
    "/etc/shadow",
    PASSWD.split("\n")
      .filter(Boolean)
      .map((l) => `${l.split(":")[0]}:*:20062:0:99999:7:::\n`)
      .join(""),
    0o640,
    "root",
    "shadow",
  );
  b.put(
    "/etc/gshadow",
    GROUP.split("\n")
      .filter(Boolean)
      .map((l) => `${l.split(":")[0]}:*::${l.split(":")[3]}\n`)
      .join(""),
    0o640,
    "root",
    "shadow",
  );
  for (const [path, mode, owner, group] of DIRS) b.dir(path, mode, owner, group);
  for (const [path, text] of Object.entries(TEXT)) b.put(path, text);
  for (const [path, text] of Object.entries(crons)) b.put(path, text, 0o755);
  b.put(
    "/etc/sudoers",
    '#\n# This file MUST be edited with the \'visudo\' command as root.\n#\nDefaults\tenv_reset\nDefaults\tmail_badpass\nDefaults\tsecure_path="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/snap/bin"\nDefaults\tuse_pty\n\n# User privilege specification\nroot\tALL=(ALL:ALL) ALL\n\n# Members of the admin group may gain root privileges\n%admin ALL=(ALL) ALL\n\n# Allow members of group sudo to execute any command\n%sudo\tALL=(ALL:ALL) ALL\n\n# See sudoers(5) for more information on "@include" directives:\n\n@includedir /etc/sudoers.d\n',
    0o440,
  );
  b.dir("/etc/sudoers.d", 0o750);
  b.put(
    "/etc/sudoers.d/README",
    "#\n# The default /etc/sudoers file created on installation of the\n# sudo package now includes the directive:\n#\n# \t@includedir /etc/sudoers.d\n#\n# This will cause sudo to read and parse any files in the /etc/sudoers.d\n# directory that do not end in '~' or contain a '.' character.\n",
    0o440,
  );
  b.link("/etc/os-release", "../usr/lib/os-release");
  b.link("/etc/localtime", "/usr/share/zoneinfo/Etc/UTC");
  b.link("/etc/resolv.conf", "../run/systemd/resolve/stub-resolv.conf");
  b.put(
    "/run/systemd/resolve/stub-resolv.conf",
    "# This is /run/systemd/resolve/stub-resolv.conf managed by man:systemd-resolved(8).\n# Do not edit.\n\nnameserver 127.0.0.53\noptions edns0 trust-ad\nsearch .\n",
    0o644,
    "systemd-resolve",
    "systemd-resolve",
  );
  b.link("/var/run", "/run");
  b.link("/var/lock", "/run/lock");
  b.link("/var/spool/mail", "../mail");
  b.link("/usr/lib/cron", "/usr/bin");
  for (const kind of ["rsa", "ecdsa", "ed25519"] as const) {
    const made = makeKey(kind, kind === "rsa" ? 3072 : 256, "root@lab", "", `host-${kind}`);
    b.put(`/etc/ssh/ssh_host_${kind}_key`, made.priv, 0o600);
    b.put(`/etc/ssh/ssh_host_${kind}_key.pub`, publicLine(made.key));
  }
  for (const [name, size] of [
    [`vmlinuz-${KERNEL}`, 14_928_264],
    [`initrd.img-${KERNEL}`, 71_303_168],
    [`System.map-${KERNEL}`, 9_047_110],
    [`config-${KERNEL}`, 287_562],
  ] as const) {
    const n = b.put(
      `/boot/${name}`,
      "",
      name.startsWith("System") || name.startsWith("vmlinuz") ? 0o600 : 0o644,
      "root",
      "root",
      BUILD,
    );
    n.size = size;
  }
  b.link("/boot/vmlinuz", `vmlinuz-${KERNEL}`);
  b.link("/boot/initrd.img", `initrd.img-${KERNEL}`);
  for (const lib of [
    "libc.so.6",
    "libm.so.6",
    "libselinux.so.1",
    "libpcre2-8.so.0.11.2",
    "libcrypto.so.3",
    "libpam.so.0.85.1",
  ])
    b.put(`/usr/lib/x86_64-linux-gnu/${lib}`, elf(lib), 0o755, "root", "root", BUILD).size =
      2_125_328;
  b.put("/usr/lib64/ld-linux-x86-64.so.2", elf("ld.so"), 0o755, "root", "root", BUILD).size =
    236_616;
  for (const m of [
    "kernel/fs/xfs/xfs.ko.zst",
    "kernel/drivers/net/dummy.ko.zst",
    "kernel/net/netfilter/nf_tables.ko.zst",
    "modules.dep",
  ])
    b.put(`/usr/lib/modules/${KERNEL}/${m}`, "", 0o644, "root", "root", BUILD).size = 48_213;

  for (const p of PACKAGES)
    if (p.base) {
      installFiles(b, p, BUILD);
      sys.packages.set(p.name, {
        version: p.version,
        auto: !["ubuntu-server", "openssh-server", "nano"].includes(p.name),
      });
    }
  b.link("/usr/bin/sh", "dash");
  b.link("/usr/sbin/init", "../lib/systemd/systemd");
  for (const [path, mode, group] of EXTRA_BINS) {
    const n = b.put(path, elf(path.slice(path.lastIndexOf("/") + 1)), mode, "root", group, BUILD);
    n.size = 14_488 + path.length * 911;
  }
  const ping = b.files.look("/usr/bin/ping");
  if (ping) ping.caps = "cap_net_raw=ep";
  const mtr = b.put(
    "/usr/lib/x86_64-linux-gnu/gstreamer1.0/gst-ptp-helper",
    elf("gst-ptp-helper"),
    0o755,
    "root",
    "root",
    BUILD,
  );
  mtr.size = 14_672;
  mtr.caps = "cap_net_bind_service,cap_net_admin,cap_sys_nice=ep";

  for (const [path, text] of Object.entries(unitFiles()))
    b.put(path, text, 0o644, "root", "root", BUILD);
  devices(b);
  b.dir("/proc", 0o555);
  b.dir("/sys", 0o555);
  fs.now = NOW;
}

function devices(b: Builder) {
  for (const [name, minor, mode] of [
    ["null", 3, 0o666],
    ["zero", 5, 0o666],
    ["full", 7, 0o666],
    ["random", 8, 0o666],
    ["urandom", 9, 0o666],
  ] as const)
    b.dev(`/dev/${name}`, "c", mode, [1, minor], name === "urandom" ? "random" : name);
  b.dev("/dev/tty", "c", 0o666, [5, 0], "tty", "tty");
  b.dev("/dev/ptmx", "c", 0o666, [5, 2], "tty", "tty");
  b.dev("/dev/tty1", "c", 0o620, [4, 1], "tty", "tty");
  b.dev("/dev/pts/0", "c", 0o620, [136, 0], "tty", "tty");
  b.dir("/dev/shm", 0o1777);
  b.dir("/dev/mapper");
  b.dev("/dev/loop0", "b", 0o660, [7, 0], "loop0", "disk");
  b.link("/dev/fd", "/proc/self/fd");
  b.link("/dev/stdin", "/proc/self/fd/0");
  b.link("/dev/stdout", "/proc/self/fd/1");
  b.link("/dev/stderr", "/proc/self/fd/2");
}
