import type { Course } from "../src/modules/content/schema";
import { japaneseUnit1 } from "./ja/unit-01";
import { japaneseRhythm } from "./ja/rhythm";
import { koreanUnit1 } from "./ko/unit-01";
import { koreanRhythm } from "./ko/rhythm";
import { withRhythm } from "./rhythm";

/** Todos os cursos publicados, já no ritmo "aprender fazendo". Acrescente aqui cada arquivo novo de conteúdo. */
export const courses: Course[] = [withRhythm(japaneseUnit1, japaneseRhythm), withRhythm(koreanUnit1, koreanRhythm)];
