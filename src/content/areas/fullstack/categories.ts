import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "fs-caminho-do-pedido", label: "Caminho de um pedido" },
  { id: "fs-tipos-e-contrato", label: "Tipos, esquema e contrato" },
  { id: "fs-modelo-e-consulta", label: "Modelo de dados e consulta" },
  { id: "fs-concorrencia", label: "Duas pessoas ao mesmo tempo" },
  { id: "fs-servidor-e-navegador", label: "Servidor e navegador" },
  { id: "fs-formulario-e-erro", label: "Formulário, erro e desfazer" },
  { id: "fs-sessao-e-permissao", label: "Sessão, papéis e vários clientes" },
  { id: "fs-cache-e-aviso", label: "Cache e tempo real" },
  { id: "fs-fila-e-integracao", label: "Fila, webhook e serviço de fora" },
  { id: "fs-testes-que-valem", label: "Testes" },
  { id: "fs-publicar-e-voltar", label: "Publicar e voltar atrás" },
  { id: "fs-investigar", label: "Investigar um defeito entre camadas" },
  { id: "fs-evoluir", label: "Evoluir e escolher tecnologia" },
  { id: "fs-comportamental", label: "Comportamental" },
];
