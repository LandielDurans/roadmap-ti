// Registro fixo das 19 áreas com blueprint: a branch de uma área só mexe em `areas/<id>/spec.ts`.
import type { NewAreaId } from "@/domain/ids";
import { SPEC as analise } from "./analise/spec";
import { SPEC as backend } from "./backend/spec";
import { SPEC as banco } from "./banco/spec";
import type { AreaSpec } from "./blueprintKit";
import { SPEC as ciber } from "./ciber/spec";
import { SPEC as ciencia } from "./ciencia/spec";
import { SPEC as design } from "./design/spec";
import { SPEC as devops } from "./devops/spec";
import { SPEC as engdados } from "./engdados/spec";
import { SPEC as engia } from "./engia/spec";
import { SPEC as fde } from "./fde/spec";
import { SPEC as frontend } from "./frontend/spec";
import { SPEC as fullstack } from "./fullstack/spec";
import { SPEC as ia } from "./ia/spec";
import { SPEC as infra } from "./infra/spec";
import { SPEC as linux } from "./linux/spec";
import type { PublishedArea } from "./loaders";
import { SPEC as pm } from "./pm/spec";
import { SPEC as prompts } from "./prompts/spec";
import { SPEC as redes } from "./redes/spec";
import { SPEC as ux } from "./ux/spec";

export const SPECS: {
  readonly [K in NewAreaId]: K extends PublishedArea ? AreaSpec : AreaSpec | null;
} = {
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
