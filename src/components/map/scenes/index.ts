// Registro das cenas. A chave é texto, e não AreaId: a cena pode chegar antes da área.
import type { Scene } from "../scene";
import { backend } from "./Backend";
import { ciber } from "./Ciber";
import { frontend } from "./Frontend";
import { hardware } from "./Hardware";
import { ia } from "./Ia";
import { linux } from "./Linux";

export const SCENES: Readonly<Record<string, Scene>> = {
  hardware,
  backend,
  frontend,
  ia,
  ciber,
  linux,
};

export const sceneOf = (area: string): Scene => SCENES[area] ?? hardware;
