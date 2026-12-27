// Registro fixo das 20 áreas. Desce na primeira carga: a escolha de roadmap mostra todos.
import type { AreaRegistry, CompanionDraw } from "@/components/area/visual";
import { COMPANION as analise } from "./analise/Companion";
import { COMPANION as backend } from "./backend/Companion";
import { COMPANION as banco } from "./banco/Companion";
import { COMPANION as ciber } from "./ciber/Companion";
import { COMPANION as ciencia } from "./ciencia/Companion";
import { COMPANION as design } from "./design/Companion";
import { COMPANION as devops } from "./devops/Companion";
import { COMPANION as engdados } from "./engdados/Companion";
import { COMPANION as engia } from "./engia/Companion";
import { COMPANION as fde } from "./fde/Companion";
import { COMPANION as frontend } from "./frontend/Companion";
import { COMPANION as fullstack } from "./fullstack/Companion";
import { COMPANION as hardware } from "./hardware/Companion";
import { COMPANION as ia } from "./ia/Companion";
import { COMPANION as infra } from "./infra/Companion";
import { COMPANION as linux } from "./linux/Companion";
import { COMPANION as pm } from "./pm/Companion";
import { COMPANION as prompts } from "./prompts/Companion";
import { COMPANION as redes } from "./redes/Companion";
import { COMPANION as ux } from "./ux/Companion";

export const COMPANIONS: AreaRegistry<CompanionDraw> = {
  hardware,
  backend,
  frontend,
  ia,
  ciber,
  linux,
  engia,
  fullstack,
  devops,
  analise,
  engdados,
  ciencia,
  redes,
  infra,
  design,
  banco,
  ux,
  pm,
  fde,
  prompts,
};
