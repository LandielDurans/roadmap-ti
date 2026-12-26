// Catálogo de pacotes da máquina (o que o `apt` enxerga). Versões fixas e plausíveis: são cenário,
// não referência.
export interface Pkg {
  name: string;
  version: string;
  desc: string;
  section: string;
  /** Tamanho instalado, em kB. */
  size: number;
  bins: string[];
  sbins: string[];
  deps: string[];
  /** Já vem na imagem. */
  base: boolean;
  /** Versão nova disponível em `apt update` + `upgrade`. */
  newer?: string;
  /** Serviço que sobe na instalação. */
  service?: string;
  files?: Record<string, string>;
}

/** nome|versão|seção|kB|descrição|bins|sbins|dependências */
const BASE = `
acl|2.3.2-1build1|utils|192|access control list - utilities|chacl getfacl setfacl
bash|5.2.21-2ubuntu4|shells|1864|GNU Bourne Again SHell|bash rbash
dash|0.5.12-6ubuntu5|shells|210|POSIX-compliant shell|dash sh
coreutils|9.4-3ubuntu6|utils|7232|GNU core utilities|[ arch b2sum base32 base64 basename cat chgrp chmod chown cksum comm cp csplit cut date dd df dir dircolors dirname du echo env expand expr factor false fmt fold groups head hostid id install join link ln logname ls md5sum mkdir mkfifo mknod mktemp mv nice nl nohup nproc numfmt od paste pathchk pinky pr printenv printf ptx pwd readlink realpath rm rmdir seq sha1sum sha224sum sha256sum sha384sum sha512sum shred shuf sleep sort split stat stdbuf stty sum sync tac tail tee test timeout touch tr true truncate tsort tty uname unexpand uniq unlink users vdir wc who whoami yes|chroot
grep|3.11-4build1|utils|496|GNU grep, egrep and fgrep|egrep fgrep grep
sed|4.9-2build1|utils|792|GNU stream editor for filtering/transforming text|sed
mawk|1.3.4.20240123-1build1|interpreters|289|Pattern scanning and text processing language|awk
findutils|4.9.0-5build1|utils|768|utilities for finding files--find, xargs|find xargs
diffutils|1:3.10-1build1|utils|1639|File comparison utilities|cmp diff diff3 sdiff
patch|2.7.6-7build3|vcs|246|Apply a diff file to an original|patch
tar|1.35+dfsg-3build1|utils|3180|GNU version of the tar archiving utility|tar
gzip|1.12-1ubuntu3|utils|252|GNU compression utilities|gunzip gzip zcat zgrep zless zmore
bzip2|1.0.8-5.1build0.1|utils|117|high-quality block-sorting file compressor - utilities|bunzip2 bzcat bzip2
xz-utils|5.6.1+really5.4.5-1build0.1|utils|612|XZ-format compression utilities|unxz xz xzcat
util-linux|2.39.3-9ubuntu6|utils|4520|miscellaneous system utilities|chrt fallocate dmesg findmnt flock getopt ionice last lastb logger lsblk lscpu lsfd lsipc lslocks lslogins lsmem lsns mcookie more mountpoint namei renice rev setpriv setsid su taskset unshare uuidgen wdctl whereis|agetty blkdiscard blkid blockdev fdisk findfs fsck fsfreeze fstrim hwclock losetup mkfs mkswap nologin pivot_root runuser sfdisk sulogin swaplabel swapoff swapon switch_root wipefs zramctl
mount|2.39.3-9ubuntu6|admin|396|tools for mounting and manipulating filesystems|mount umount
bsdextrautils|2.39.3-9ubuntu6|utils|375|extra utilities from 4.4BSD-Lite|col colcrt colrm column hd hexdump look ul
bsdutils|1:2.39.3-9ubuntu6|utils|336|basic utilities from 4.4BSD-Lite|script wall
e2fsprogs|1.47.0-2.4~exp1ubuntu4|admin|1527|ext2/ext3/ext4 file system utilities|chattr lsattr|badblocks dumpe2fs e2fsck e2label fsck.ext4 mke2fs mkfs.ext2 mkfs.ext3 mkfs.ext4 resize2fs tune2fs
xfsprogs|6.6.0-1ubuntu2|admin|3904|Utilities for managing the XFS filesystem||mkfs.xfs xfs_growfs xfs_repair
dosfstools|4.2-1.1build1|otherosfs|266|utilities for making and checking MS-DOS FAT filesystems||fsck.vfat mkfs.fat mkfs.vfat
parted|3.6-4build1|admin|146|disk partition manipulator||parted partprobe
lvm2|2.03.16-3ubuntu3|admin|4012|Linux Logical Volume Manager||lvchange lvcreate lvdisplay lvextend lvreduce lvremove lvrename lvresize lvs lvscan pvchange pvcreate pvdisplay pvmove pvremove pvresize pvs pvscan vgcfgbackup vgchange vgcreate vgdisplay vgextend vgreduce vgremove vgrename vgs vgscan
procps|2:4.0.4-4ubuntu3|admin|1396|/proc file system utilities|free kill pgrep pidof pkill pmap ps pwdx skill slabtop snice tload top uptime vmstat w watch|sysctl
psmisc|23.7-1build1|admin|343|utilities that use the proc file system|fuser killall peekfd prtstat pslog pstree
passwd|1:4.13+dfsg1-4ubuntu3|admin|2412|change and administer password and group data|chage chfn chsh expiry gpasswd passwd|chgpasswd chpasswd groupadd groupdel groupmems groupmod grpck newusers pwck pwconv useradd userdel usermod vigr vipw
adduser|3.137ubuntu1|admin|449|add and remove users and groups||addgroup adduser delgroup deluser
login|1:4.13+dfsg1-4ubuntu3|admin|888|system login tools|faillog lastlog login newgrp sg
sudo|1.9.15p5-3ubuntu5|admin|3492|Provide limited super user privileges to specific users|sudo sudoedit sudoreplay|visudo
libc-bin|2.39-0ubuntu8|libs|2027|GNU C Library: Binaries|getconf getent iconv ldd locale localedef tzselect|ldconfig
systemd|255.4-1ubuntu8|admin|11112|system and service manager|busctl hostnamectl journalctl localectl loginctl networkctl systemctl systemd-analyze systemd-cat systemd-notify systemd-cgls systemd-cgtop systemd-escape systemd-resolve systemd-run systemd-tmpfiles timedatectl|halt init poweroff reboot runlevel shutdown telinit
dbus|1.14.10-4ubuntu4|admin|154|simple interprocess messaging system (system message bus)|
dbus-daemon|1.14.10-4ubuntu4|admin|402|simple interprocess messaging system (reference message bus)|
libpam-modules-bin|1.5.3-5ubuntu5|admin|212|Pluggable Authentication Modules for PAM - helper binaries|
systemd-resolved|255.4-1ubuntu8|admin|758|systemd DNS resolver|resolvectl
systemd-timesyncd|255.4-1ubuntu8|admin|205|minimalistic service to synchronize local time with NTP servers|
udev|255.4-1ubuntu8|admin|11564|/dev/ and hotplug management daemon|udevadm
init-system-helpers|1.66ubuntu1|admin|133|helper tools for all init systems||invoke-rc.d service update-rc.d
apt|2.7.14build2|admin|4212|commandline package manager|apt apt-cache apt-config apt-get apt-key apt-mark
dpkg|1.22.6ubuntu6|admin|6518|Debian package management system|dpkg dpkg-deb dpkg-query dpkg-split update-alternatives
debconf|1.5.86ubuntu1|admin|520|Debian configuration management system|debconf|dpkg-preconfigure dpkg-reconfigure
debianutils|5.17build1|utils|219|Miscellaneous utilities specific to Debian|ischroot run-parts savelog tempfile which
software-properties-common|0.99.48|admin|216|manage the repositories that you install software from (common)|add-apt-repository apt-add-repository
unattended-upgrades|2.9.1+nmu4ubuntu1|admin|448|automatic installation of security upgrades|unattended-upgrade
iproute2|6.1.0-1ubuntu6|net|2981|networking and traffic control tools|ss ip|arpd bridge genl tc
iputils-ping|3:20240117-1build1|net|116|Tools to test the reachability of network hosts|ping ping4 ping6
iputils-tracepath|3:20240117-1build1|net|56|Tools to trace the network path to a remote host|tracepath
bind9-dnsutils|1:9.18.24-0ubuntu5|net|501|Clients provided with BIND 9|delv dig mdig nslookup nsupdate
bind9-host|1:9.18.24-0ubuntu5|net|155|DNS Lookup Utility|host
netcat-openbsd|1.226-1ubuntu2|net|116|TCP/IP swiss army knife|nc netcat
hostname|3.23+nmu2ubuntu2|admin|46|utility to set/show the host name or domain name|dnsdomainname domainname hostname nisdomainname
netplan.io|1.0-2ubuntu1|net|352|Declarative network configuration for various backends||netplan
ufw|0.36.2-6|admin|868|program for managing a Netfilter firewall||ufw
iptables|1.8.10-3ubuntu2|net|2438|administration tools for packet filtering and NAT||ip6tables iptables iptables-restore iptables-save
nftables|1.0.9-1build1|net|177|Program to control packet filtering rules by Netfilter project||nft
ca-certificates|20240203|misc|381|Common CA certificates||update-ca-certificates
curl|8.5.0-2ubuntu10|web|534|command line tool for transferring data with URL syntax|curl
wget|1.21.4-1ubuntu4|web|1023|retrieves files from the web|wget
openssh-client|1:9.6p1-3ubuntu13|net|4308|secure shell (SSH) client, for secure access to remote machines|scp sftp ssh ssh-add ssh-agent ssh-copy-id ssh-keygen ssh-keyscan
openssh-server|1:9.6p1-3ubuntu13|net|2010|secure shell (SSH) server, for secure access from remote machines||sshd
openssl|3.0.13-0ubuntu3|utils|1978|Secure Sockets Layer toolkit - cryptographic utility|c_rehash openssl
rsync|3.2.7-1ubuntu1|net|794|fast, versatile, remote (and local) file-copying tool|rsync
cron|3.0pl1-184ubuntu2|admin|269|process scheduling daemon|crontab|cron
logrotate|3.21.0-2build1|admin|150|Log rotation utility||logrotate
rsyslog|8.2312.0-3ubuntu9|admin|1911|reliable system and kernel logging daemon||rsyslogd
nano|7.2-2build1|editors|880|small, friendly text editor inspired by Pico|editor nano pico rnano
vim|2:9.1.0016-1ubuntu7|editors|4128|Vi IMproved - enhanced vi editor|vi vim vimdiff
less|590-2ubuntu2|text|324|pager program similar to more|less lesskey pager
man-db|2.12.0-4build2|doc|2989|tools for reading manual pages|apropos man mandb manpath whatis
file|1:5.45-3build1|utils|82|Recognize the type of data in a file using "magic" numbers|file
ncurses-bin|6.4+20240113-1ubuntu2|utils|656|terminal-related programs and man pages|clear infocmp reset tput
kmod|31+20240202-2ubuntu7|admin|270|tools for managing Linux kernel modules|kmod lsmod|depmod insmod modinfo modprobe rmmod
libcap2-bin|1:2.66-5ubuntu2|utils|107|POSIX 1003.1e capabilities (utilities)||capsh getcap setcap
apparmor|4.0.0-beta3-0ubuntu3|admin|3148|user-space parser utility for AppArmor|aa-enabled aa-exec|aa-status apparmor_parser apparmor_status
initramfs-tools|0.142ubuntu25|utils|96|generic modular initramfs generator (automation)|lsinitramfs|mkinitramfs update-initramfs
grub-common|2.12-1ubuntu7|admin|12612|GRand Unified Bootloader (common files)|grub-editenv grub-file|grub-install grub-mkconfig grub-set-default update-grub
linux-image-6.8.0-45-generic|6.8.0-45.45|kernel|14556|Signed kernel image generic|
time|1.9-0.2build1|utils|129|GNU time program for measuring CPU resource usage|time
lsof|4.95.0-1build3|utils|460|utility to list open files|lsof
bash-completion|1:2.11-8|shells|1478|programmable completion for the bash shell|
python3|3.12.3-0ubuntu1|python|91|interactive high-level object-oriented language (default python3 version)|py3versions python3
python3.12|3.12.3-1|python|645|Interactive high-level object-oriented language (version 3.12)|
python3.12-minimal|3.12.3-1|python|9240|Minimal subset of the Python language (version 3.12)|python3.12
perl-base|5.38.2-3.2build2|perl|7785|minimal Perl system|perl
git|1:2.43.0-1ubuntu7|vcs|21979|fast, scalable, distributed revision control system|git
xxd|2:9.1.0016-1ubuntu7|editors|65|tool to make (or reverse) a hex dump|xxd
tzdata|2024a-2ubuntu1|localization|3276|time zone and daylight-saving time data|
ubuntu-server|1.539|metapackages|52|Ubuntu Server system|
`;
const EXTRA = `
apparmor-utils|4.0.0-beta3-0ubuntu3|admin|243|utilities for controlling AppArmor||aa-complain aa-disable aa-enforce aa-genprof aa-logprof aa-unconfined
binutils|2.42-4ubuntu2|devel|14600|GNU assembler, linker and binary utilities|ar as ld nm objcopy objdump ranlib readelf size strings strip
ncal|12.1.8|utils|60|display a calendar and the date of Easter|cal ncal
tree|2.1.1-2ubuntu3|universe/utils|111|displays an indented directory tree, in color|tree
htop|3.3.0-4build1|utils|434|interactive processes viewer|htop
jq|1.7.1-3build1|universe/utils|110|lightweight and flexible command-line JSON processor|jq
zip|3.0-13build1|utils|560|Archiver for .zip files|zip zipnote zipsplit
unzip|6.0-28ubuntu4|utils|384|De-archiver for .zip files|funzip unzip zipinfo
net-tools|2.10-0.1ubuntu4|net|812|NET-3 networking toolkit|netstat|arp ifconfig route
traceroute|1:2.1.5-1|universe/net|190|Traces the route taken by packets over an IPv4/IPv6 network|traceroute
nginx|1.24.0-2ubuntu7|web|146|small, powerful, scalable web/proxy server||nginx
nginx-common|1.24.0-2ubuntu7|web|230|small, powerful, scalable web/proxy server - common files|
apache2|2.4.58-1ubuntu8|web|531|Apache HTTP Server|ab htpasswd|a2dismod a2dissite a2enmod a2ensite apache2 apache2ctl apachectl
postgresql|16+257build1|database|68|object-relational SQL database (supported version)|createdb createuser pg_dump pg_restore psql
mysql-server|8.0.39-0ubuntu0.24.04.2|database|79|MySQL database server (metapackage)|mysql mysqldump
redis-server|5:7.0.15-1build2|universe/database|186|Persistent key-value database with network interface|redis-cli|redis-server
fail2ban|1.0.2-3ubuntu0.1|universe/net|2263|ban hosts that cause multiple authentication errors|fail2ban-client fail2ban-regex fail2ban-server
auditd|1:3.1.2-2.1build1|admin|850|User space tools for security auditing||auditctl aureport ausearch auditd
lynis|3.0.9-1|universe/utils|1723|security auditing tool for Unix based systems||lynis
debsums|3.0.2.1|universe/admin|112|tool for verification of installed package files against MD5 checksums|debsums
nmap|7.94+git20230807.3be01efb1+dfsg-3build2|universe/net|4481|The Network Mapper|ncat nmap nping
tcpdump|4.99.4-3ubuntu4|net|1341|command-line network traffic analyzer|tcpdump
strace|6.8-0ubuntu2|utils|2184|System call tracer|strace
tmux|3.4-1build1|admin|1128|terminal multiplexer|tmux
docker.io|24.0.7-0ubuntu4|universe/admin|105324|Linux container runtime|docker
ansible|9.2.0+dfsg-0ubuntu5|universe/admin|189834|Configuration management, deployment, and task execution system|ansible ansible-playbook
build-essential|12.10ubuntu1|devel|21|Informational list of build-essential packages|
gcc|4:13.2.0-7ubuntu1|devel|51|GNU C compiler|gcc
g++|4:13.2.0-7ubuntu1|devel|14|GNU C++ compiler|g++
make|4.3-4.1build2|devel|412|utility for directing compilation|make
ssl-cert|1.1.2ubuntu1|misc|65|simple debconf wrapper for OpenSSL|
mysql-server-8.0|8.0.39-0ubuntu0.24.04.2|database|1668|MySQL database server binaries and system database setup|
postgresql-16|16.4-0ubuntu0.24.04.2|database|44823|The World's Most Advanced Open Source Relational Database|
nodejs|18.19.1+dfsg-6ubuntu5|universe/javascript|209|evented I/O for V8 javascript - runtime executable|node
certbot|2.9.0-1|universe/web|51|automatically configure HTTPS using Let's Encrypt|certbot
sysstat|12.6.1-2|admin|1519|system performance tools for Linux|iostat mpstat pidstat sar
ncdu|1.19-0.1|universe/admin|105|ncurses disk usage viewer|ncdu
bc|1.07.1-3ubuntu4|math|201|GNU bc arbitrary precision calculator language|bc
at|3.2.5-2.1ubuntu3|admin|136|Delayed job execution and batch processing|at atq atrm batch
nfs-kernel-server|1:2.6.4-3ubuntu5|net|492|support for NFS kernel server||exportfs
smartmontools|7.4-2build1|utils|2239|control and monitor storage systems using S.M.A.R.T.||smartctl
mdadm|4.3-1ubuntu2|admin|1249|Tool for managing Linux software RAID||mdadm
stress|1.0.7-1|universe/devel|58|tool to impose load on and stress test a computer system|stress
cowsay|3.03+dfsg2-8|universe/games|90|configurable talking cow|cowsay
sl|5.02-1|universe/games|60|Correct you if you type \`sl' by mistake|sl
nano-tiny|7.2-2build1|editors|220|small, friendly text editor inspired by Pico - tiny build|
`;
const DEPS: Record<string, string[]> = {
  nginx: ["nginx-common"],
  apache2: ["ssl-cert"],
  "mysql-server": ["mysql-server-8.0"],
  postgresql: ["postgresql-16"],
  "build-essential": ["gcc", "g++", "make"],
};
const NEWER: Record<string, string> = {
  curl: "8.5.0-2ubuntu10.4",
  openssl: "3.0.13-0ubuntu3.4",
  "openssh-server": "1:9.6p1-3ubuntu13.5",
  "openssh-client": "1:9.6p1-3ubuntu13.5",
  sudo: "1.9.15p5-3ubuntu5.24.04.1",
};
const SERVICES: Record<string, string> = {
  nginx: "nginx",
  apache2: "apache2",
  postgresql: "postgresql",
  "mysql-server": "mysql",
  "redis-server": "redis-server",
  fail2ban: "fail2ban",
  auditd: "auditd",
  "docker.io": "docker",
  at: "atd",
};

function parse(text: string, base: boolean): Pkg[] {
  return text
    .trim()
    .split("\n")
    .map((line) => {
      const [name = "", version = "", section = "", size = "0", desc = "", bins = "", sbins = ""] =
        line.split("|");
      return {
        name,
        version,
        section,
        size: Number(size),
        desc,
        bins: bins.split(" ").filter(Boolean),
        sbins: sbins.split(" ").filter(Boolean),
        deps: DEPS[name] ?? [],
        base,
        newer: NEWER[name],
        service: SERVICES[name],
      };
    });
}
export const PACKAGES: readonly Pkg[] = [...parse(BASE, true), ...parse(EXTRA, false)];
export const pkgByName = (name: string) =>
  PACKAGES.find((p) => p.name === name.replace(/:amd64$/, ""));
/** Pacote ainda não instalado que traria este comando. */
export const packageOf = (cmd: string): string | undefined => {
  const p = PACKAGES.find((x) => !x.base && (x.bins.includes(cmd) || x.sbins.includes(cmd)));
  return p?.name;
};
