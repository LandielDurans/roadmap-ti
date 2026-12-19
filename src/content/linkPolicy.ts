// Política de links (ADR 0007): só https e só os domínios abaixo (e seus subdomínios).
// Classes: documentação oficial de projetos/linguagens; fabricantes de silício e ferramentas;
// organismos de norma e governo; instituições educacionais com material aberto.
// Proibidos: blogs, Medium, YouTube de terceiros, lojas, encurtadores.
// Ampliar a lista exige justificativa de uma linha (comentário ao lado do domínio).

export const ALLOWED_DOMAINS: readonly string[] = [
  // --- Lista inicial do arquiteto (02 §5.1) ---
  "developer.arm.com",
  "st.com",
  "docs.espressif.com",
  "espressif.com",
  "raspberrypi.com",
  "datasheets.raspberrypi.com",
  "nordicsemi.com",
  "docs.nordicsemi.com",
  "nxp.com",
  "ti.com",
  "analog.com",
  "microchip.com",
  "freertos.org",
  "docs.zephyrproject.org",
  "zephyrproject.org",
  "kernel.org",
  "docs.kernel.org",
  "bootlin.com",
  "buildroot.org",
  "docs.yoctoproject.org",
  "docs.u-boot.org",
  "openocd.org",
  "sourceware.org",
  "gcc.gnu.org",
  "gnu.org",
  "cmake.org",
  "git-scm.com",
  "docs.github.com",
  "docs.python.org",
  "pyserial.readthedocs.io",
  "docs.pytest.org",
  "numpy.org",
  "matplotlib.org",
  "scikit-learn.org",
  "pytorch.org",
  "tensorflow.org",
  "ai.google.dev",
  "docs.edgeimpulse.com",
  "onnxruntime.ai",
  "opencv.org",
  "kicad.org",
  "docs.kicad.org",
  "ngspice.sourceforge.io",
  "falstad.com",
  "sigrok.org",
  "wireshark.org",
  "docs.wokwi.com",
  "wokwi.com",
  "renode.io",
  "qemu.org",
  "riscv.org",
  "rust-lang.org",
  "docs.rust-embedded.org",
  "embassy.dev",
  "probe.rs",
  "throwtheswitch.org",
  "en.cppreference.com",
  "open-std.org",
  "mqtt.org",
  "docs.oasis-open.org",
  "rfc-editor.org",
  "datatracker.ietf.org",
  "bluetooth.com",
  "lora-alliance.org",
  "developer.mozilla.org",
  "postgresql.org",
  "sqlite.org",
  "fastapi.tiangolo.com",
  "owasp.org",
  "nist.gov",
  "csrc.nist.gov",
  "cve.org",
  "etsi.org",
  "eur-lex.europa.eu",
  "gov.br",
  "planalto.gov.br",
  "anatel.gov.br",
  "iso.org",
  "iec.ch",
  "ipc.org",
  "misra.org.uk",
  "ocw.mit.edu",
  "khanacademy.org",
  // --- Ampliações do executor (Agente 4), cada uma com justificativa ---
  "developers.google.com", // Google oficial: Machine Learning Crash Course gratuito e docs LiteRT.
  "man7.org", // Projeto oficial Linux man-pages (manuais do kernel/glibc).
  "pubs.opengroup.org", // Especificação POSIX oficial (The Open Group).
  "docs.docker.com", // Documentação oficial do Docker (broker local em contêiner).
  "mosquitto.org", // Site oficial do broker Eclipse Mosquitto.
  "docs.scipy.org", // Documentação oficial do SciPy (scipy.signal).
  "pandas.pydata.org", // Documentação oficial do pandas.
  "jupyter.org", // Site oficial do Project Jupyter.
  "semver.org", // Especificação oficial do Versionamento Semântico.
  "conventionalcommits.org", // Especificação oficial do Conventional Commits.
  "developer.nvidia.com", // Fabricante: documentação oficial Jetson.
  "code.visualstudio.com", // Documentação oficial do VS Code.
  "llvm.org", // Projeto oficial LLVM/Clang (clang-tidy, sanitizers).
  "cppcheck.sourceforge.io", // Site oficial do Cppcheck.
  "valgrind.org", // Site oficial do Valgrind.
  "godbolt.org", // Compiler Explorer (ferramenta oficial, aberta).
  "pythontutor.com", // Ferramenta educacional aberta de visualização de memória.
  "docs.mcuboot.com", // Documentação oficial do MCUboot.
  "trustedfirmware.org", // Projeto oficial Trusted Firmware (TF-M, Mbed TLS).
  "mbed-tls.readthedocs.io", // Documentação oficial do Mbed TLS.
  "openssl.org", // Documentação oficial do OpenSSL.
  "spdx.dev", // Especificação oficial SPDX (SBOM, licenças).
  "cyclonedx.org", // Especificação oficial CycloneDX (SBOM).
  "usb.org", // USB-IF: especificações oficiais USB.
  "can-cia.org", // CAN in Automation: organização oficial do CAN.
  "modbus.org", // Modbus Organization: especificações oficiais.
  "semtech.com", // Fabricante dos transceptores LoRa.
  "thethingsnetwork.org", // Rede comunitária LoRaWAN com documentação aberta oficial.
  "cs50.harvard.edu", // Curso aberto oficial de Harvard (CS50).
  "missing.csail.mit.edu", // Curso aberto oficial do MIT ("The Missing Semester").
  "pages.cs.wisc.edu", // Livro livre OSTEP (Univ. de Wisconsin), sistemas operacionais.
  "micropython.org", // Documentação oficial do MicroPython.
  "docs.rs", // Documentação oficial de crates Rust (infraestrutura do projeto Rust).
  "systemd.io", // Documentação oficial do systemd.
  "freedesktop.org", // Manuais oficiais do systemd (freedesktop.org).
  "rauc.readthedocs.io", // Documentação oficial do RAUC (atualização A/B).
  "ubuntu.com", // Documentação oficial do Ubuntu.
  "debian.org", // Documentação oficial do Debian.
  "learn.microsoft.com", // Documentação oficial (WSL, VS Code em Windows).
  "apps.ankiweb.net", // Site oficial do Anki (repetição espaçada).
  "json-schema.org", // Especificação oficial JSON Schema (saídas estruturadas).
  "huggingface.co", // Documentação oficial das bibliotecas Hugging Face.
  "digital-strategy.ec.europa.eu", // Comissão Europeia: página oficial do Cyber Resilience Act.
  "fcc.gov", // Regulador oficial dos EUA (equipamentos de RF).
  "standards.ieee.org", // IEEE: páginas oficiais de normas (ex.: IEEE 754, 802.15.4).
  "docs.platformio.org", // Documentação oficial do PlatformIO.
  "arm-software.github.io", // Documentação oficial da Arm (CMSIS) publicada pela própria Arm.
  "protobuf.dev", // Documentação oficial do Protocol Buffers.
  "grafana.com", // Documentação oficial do Grafana.
  "docs.influxdata.com", // Documentação oficial do InfluxDB.
  "zeromq.org", // Site oficial do ZeroMQ.
  "lwip.nongnu.org", // Site oficial da pilha TCP/IP lwIP.
  "bosch-sensortec.com", // Fabricante de sensores (BME280, BMI270): datasheets oficiais.
  "infineon.com", // Fabricante de semicondutores (MOSFETs, PSoC): notas de aplicação.
  "onsemi.com", // Fabricante de semicondutores: notas de aplicação oficiais.
  "vishay.com", // Fabricante de componentes passivos/discretos: documentação oficial.
  "renesas.com", // Fabricante de MCUs: documentação oficial.
  "silabs.com", // Fabricante de MCUs/rádios: documentação oficial.
  "nvlpubs.nist.gov", // Publicações oficiais do NIST (FIPS/SP em PDF).
  "cisa.gov", // Agência oficial dos EUA (SBOM, avisos de vulnerabilidade).
  "first.org", // FIRST: especificação oficial do CVSS.
  "keepachangelog.com", // Convenção aberta de changelog (referência de documentação).
  "diataxis.fr", // Framework aberto de documentação técnica (Diátaxis).
  "opensource.org", // Open Source Initiative: definições e licenças oficiais.
  "choosealicense.com", // Guia oficial do GitHub para escolha de licença.
  "contributor-covenant.org", // Código de conduta padrão para projetos abertos.
  "linuxfoundation.org", // Linux Foundation: cursos introdutórios gratuitos oficiais.
  "elinux.org", // Wiki do Embedded Linux (Linux Foundation CE Working Group).
];

/** Verdadeiro se a URL é https e o host está na lista (ou é subdomínio de um item). */
export function isAllowedUrl(raw: string): boolean {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  if (url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  return ALLOWED_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
}
