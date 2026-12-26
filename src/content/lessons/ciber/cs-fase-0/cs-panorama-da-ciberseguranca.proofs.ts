import type { LessonProofs } from "../../proofs";

const FECHAR = "chmod 600 /srv/clinica/prontuarios.csv";
const COPIAR = "cp /srv/copia/precos.csv /srv/clinica/precos.csv";
const LIGAR = "sudo systemctl start agenda";

const CAMERA = "sudo systemctl disable --now camera-teste";
const LOCAL = "sudo sed -i 's/0.0.0.0/127.0.0.1/' /etc/systemd/system/agenda.service";
const RELER = "sudo systemctl daemon-reload && sudo systemctl restart agenda";

const linhas =
  <T extends Record<string, string>>(base: T) =>
  (troca: Partial<T> = {}) =>
    Object.values({ ...base, ...troca }).join("\n");

const risco = linhas({
  ativo: "Ativo: a agenda de consultas",
  ameaca: "Ameaça: ransomware no servidor",
  brecha: "Vulnerabilidade: o pendrive da cópia fica conectado o tempo todo",
  impacto: "Impacto: 40 clientes para remarcar por telefone",
  nivel: "Nível: médio, porque 40 consultas por dia dá para refazer em uma manhã",
});

const padaria = linhas({
  r1: "Risco 1: um funcionário com pressa explora o celular sem senha e causa a troca de endereço de um pedido",
  p1: "Previne 1: senha de tela com troca a cada saída de turno",
  d1: "Detecta 1: conferir no histórico quem respondeu cada pedido",
  r2: "Risco 2: um cliente curioso explora a rede única do Wi-Fi e causa a leitura das vendas do caixa",
  p2: "Previne 2: rede de visitantes separada da rede do caixa",
  d2: "Detecta 2: aviso do roteador quando um aparelho novo se conecta",
  primeiro: "Primeiro: 1, porque acontece todo dia e o conserto é de graça",
  vazia: "Função vazia: recuperar",
});

export const proofs: LessonProofs = {
  "tres-falhas-tres-letras": {
    accept: [
      {
        answer: [
          "chmod go-rwx /srv/clinica/prontuarios.csv",
          "sed -i 's/vacina;9$/vacina;90/' /srv/clinica/precos.csv",
          "sudo systemctl restart agenda",
        ],
      },
      { answer: ["chmod 400 /srv/clinica/prontuarios.csv", `sudo ${COPIAR}`, LIGAR] },
    ],
    reject: [
      {
        why: "fecha a pasta inteira, e a recepção perde os preços",
        answer: ["chmod 700 /srv/clinica", COPIAR, LIGAR],
      },
      { why: "fecha os dois arquivos", answer: ["chmod 600 /srv/clinica/*.csv", COPIAR, LIGAR] },
      {
        why: "tira a leitura de todos, inclusive a sua",
        answer: ["chmod 000 /srv/clinica/prontuarios.csv", COPIAR, LIGAR],
      },
      {
        why: "tira só a gravação, e a visita continua lendo",
        answer: ["chmod 444 /srv/clinica/prontuarios.csv", COPIAR, LIGAR],
      },
      { why: "não volta o preço", answer: [FECHAR, LIGAR] },
      {
        why: "copia no sentido contrário e estraga a cópia boa",
        answer: [FECHAR, "sudo cp /srv/clinica/precos.csv /srv/copia/precos.csv", LIGAR],
      },
      { why: "deixa a agenda parada", answer: [FECHAR, COPIAR] },
      {
        why: "apaga os prontuários",
        answer: ["rm -f /srv/clinica/prontuarios.csv", COPIAR, LIGAR],
      },
    ],
  },
  "complete-o-risco": {
    accept: [
      { answer: risco() },
      {
        answer:
          "- Ativo: os horários marcados dos próximos meses\n- Ameaça: um cano estourado que molha o balcão\n- Vulnerabilidade: servidor e cópia no mesmo lugar\n- Impacto: um dia inteiro de ligações\n- Nível: baixo. Nunca entrou água ali, embora a agenda dependa disso",
      },
      {
        answer: risco({
          ameaca: "Ameaca: visitante mal-intencionado leva o equipamento",
          brecha: "Vulnerabilidade: tudo à vista de quem entra, embaixo do balcão",
          nivel: "Nivel: ALTO pois o servidor e a cópia somem juntos",
        }),
      },
    ],
    reject: [
      {
        why: "a ameaça é o equipamento",
        answer: risco({ ameaca: "Ameaça: o pendrive no servidor" }),
      },
      { why: "a ameaça é a consequência", answer: risco({ ameaca: "Ameaça: perda de dados" }) },
      { why: "a ameaça repete a queixa", answer: risco({ ameaca: "Ameaça: backup ruim" }) },
      { why: "o ativo é o pendrive", answer: risco({ ativo: "Ativo: o pendrive" }) },
      {
        why: "a vulnerabilidade é vaga",
        answer: risco({ brecha: "Vulnerabilidade: falta de segurança" }),
      },
      {
        why: "o impacto serve para qualquer risco",
        answer: risco({ impacto: "Impacto: prejuízo grande" }),
      },
      { why: "o nível vem sem motivo", answer: risco({ nivel: "Nível: alto" }) },
      {
        why: "o motivo do nível não usa dado nenhum",
        answer: risco({ nivel: "Nível: alto, porque é muito perigoso" }),
      },
    ],
  },
  "encolha-a-superficie": {
    accept: [
      {
        answer: [
          "sudo systemctl stop camera-teste",
          "sudo systemctl disable camera-teste",
          LOCAL,
          RELER,
        ],
      },
      {
        answer: [
          "sudo mkdir -p /etc/systemd/system/agenda.service.d",
          "printf '[Service]\\nExecStart=\\nExecStart=/usr/bin/python3 -m http.server 8080 --bind 127.0.0.1\\n' | sudo tee /etc/systemd/system/agenda.service.d/override.conf",
          RELER,
          CAMERA,
          "sudo rm /etc/systemd/system/camera-teste.service",
          "sudo systemctl daemon-reload",
        ],
      },
    ],
    reject: [
      {
        why: "para a câmera só até o próximo início",
        answer: ["sudo systemctl stop camera-teste", LOCAL, RELER],
      },
      {
        why: "impede a volta e deixa a câmera no ar",
        answer: ["sudo systemctl disable camera-teste", LOCAL, RELER],
      },
      {
        why: "edita e não reinicia a agenda",
        answer: [CAMERA, LOCAL, "sudo systemctl daemon-reload"],
      },
      {
        why: "derruba a agenda em vez de restringir",
        answer: [CAMERA, "sudo systemctl disable --now agenda"],
      },
      { why: "leva o site junto", answer: [CAMERA, LOCAL, RELER, "sudo systemctl stop nginx"] },
      { why: "para o SSH", answer: [CAMERA, LOCAL, RELER, "sudo systemctl disable --now ssh"] },
      { why: "não mexe na agenda", answer: [CAMERA] },
    ],
  },
  "uma-pagina-para-a-padaria": {
    accept: [
      { answer: padaria() },
      {
        answer: padaria({
          r1: "Risco 1: Alguém que acha o notebook perdido no ônibus aproveita que ele não pede senha e provoca o vazamento dos endereços dos clientes",
          p1: "Previne 1: deixar a planilha na nuvem, e nada no notebook",
          d1: "Detecta 1: e-mail automático a cada acesso de aparelho desconhecido, com alerta",
          d2: "Detecta 2: câmera virada para o balcão, e o dono confere quem ficou perto do caixa",
          primeiro: "Primeiro: o risco 2, já que qualquer pessoa na calçada alcança o caixa",
          vazia: "Função vazia: governar e responder. Ninguém decide nem sabe o que fazer",
        }),
      },
      {
        answer: `**Risco 1:** quem senta à mesa explora a senha de fábrica do roteador e causa um caixa parado no sábado
**Previne 1:** senha nova e atualização do roteador
**Detecta 1:** olhar a lista de aparelhos toda segunda
**Risco 2:** a queda do notebook no ônibus explora a falta de cópia da planilha e causa a perda de 900 clientes
**Previne 2:** guardar uma cópia semanal em outro lugar
**Detecta 2:** teste mensal de abrir a cópia e contar as linhas
**Primeiro:** 2, porque sem a lista a padaria não entrega
**Função vazia:** Responder`,
      },
    ],
    reject: [
      {
        why: "o risco 1 é só a vulnerabilidade",
        answer: padaria({ r1: "Risco 1: o celular do balcão não tem senha de tela" }),
      },
      {
        why: "o risco 2 não diz o impacto",
        answer: padaria({ r2: "Risco 2: um cliente curioso explora a rede única do Wi-Fi" }),
      },
      {
        why: "risco genérico, que não fala da padaria",
        answer: padaria({
          r1: "Risco 1: hackers exploram falhas de segurança e causam prejuízo enorme",
        }),
      },
      {
        why: "a detecção repete a prevenção",
        answer: padaria({ d1: "Detecta 1: senha de tela com troca a cada saída de turno" }),
      },
      {
        why: "a detecção é outra prevenção",
        answer: padaria({ d2: "Detecta 2: senha mais forte no roteador" }),
      },
      { why: "falta a detecção do risco 2", answer: padaria({ d2: "Detecta 2:" }) },
      { why: "não previne o risco 2", answer: padaria({ p2: "Previne 2:" }) },
      { why: "a prioridade não tem motivo", answer: padaria({ primeiro: "Primeiro: 1" }) },
      {
        why: "aponta como vazia uma função que os controles cobrem",
        answer: padaria({ vazia: "Função vazia: detectar" }),
      },
      { why: "não aponta função nenhuma", answer: padaria({ vazia: "Função vazia: nenhuma" }) },
    ],
  },
};
