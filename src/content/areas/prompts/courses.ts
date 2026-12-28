import type { Course } from "@/domain/content";

/** Sites de quem oferece os cursos: valem só para cursos (ADR 0010). */
export const COURSE_DOMAINS: readonly string[] = [
  "aiforgood.itu.int", // AI for Good, da União Internacional de Telecomunicações: curso em português para servidor público.
  "deeplearning.ai", // DeepLearning.AI: curso curto de prompt para quem programa.
];

export const COURSES: Course[] = [];
