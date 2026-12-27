// Registro fixo das 20 áreas: a branch de uma área só mexe em `lessons/<id>/`, onde o índice é gerado
// por `npm run lessons:index`.
import type { LessonLoaders } from "@/domain/lesson";
import * as analise from "./analise/loaders";
import * as backend from "./backend/loaders";
import * as banco from "./banco/loaders";
import * as ciber from "./ciber/loaders";
import * as ciencia from "./ciencia/loaders";
import * as design from "./design/loaders";
import * as devops from "./devops/loaders";
import * as engdados from "./engdados/loaders";
import * as engia from "./engia/loaders";
import * as fde from "./fde/loaders";
import * as frontend from "./frontend/loaders";
import * as fullstack from "./fullstack/loaders";
import * as hardware from "./hardware/loaders";
import * as ia from "./ia/loaders";
import * as infra from "./infra/loaders";
import * as linux from "./linux/loaders";
import * as pm from "./pm/loaders";
import * as prompts from "./prompts/loaders";
import * as redes from "./redes/loaders";
import * as ux from "./ux/loaders";

const AREAS = [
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
];

/** Aulas de cada fase, baixadas juntas. */
export const LESSON_LOADERS: LessonLoaders = Object.fromEntries(
  AREAS.flatMap((a) => Object.entries(a.LOADERS)),
);
/** Tópicos que já têm aula. */
export const LESSON_TOPICS: ReadonlySet<string> = new Set(AREAS.flatMap((a) => a.TOPICS));
