import type { Course } from "@/domain/content";

/** Site de quem oferece o curso. Vale só para cursos: não libera o domínio nos tópicos. */
export const COURSE_DOMAINS: readonly string[] = [];

/** Cursos, formações e certificações da área. Sem preço: a página oficial é a fonte. */
export const COURSES: Course[] = [];
