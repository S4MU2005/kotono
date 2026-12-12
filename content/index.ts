import type { Course } from "../src/modules/content/schema";
import { japaneseUnit1 } from "./ja/unit-01";
import { koreanUnit1 } from "./ko/unit-01";

/** Todos os cursos publicados. Acrescente aqui cada arquivo novo de conteúdo. */
export const courses: Course[] = [japaneseUnit1, koreanUnit1];
