/**
 * Modelo de aula. Copie para dentro da unidade em /content/<idioma>/ e troque tudo.
 * O check.ts valida este arquivo com o mesmo validador do `content:build`, então ele sempre reflete o formato real.
 * É um exemplo: não faz parte do curso e não foi revisado por falante nativo.
 *
 * Decisões que o modelo mostra:
 *  - textos em pt-BR e en desde o início;
 *  - a mesma habilidade aparece em reconhecimento, escolha de registro e produção;
 *  - o último exercício é uma cena que não apareceu na aula (prova de transferência);
 *  - o gabarito aceita a omissão de 저는 e outro registro válido.
 */
import type { Lesson } from "@/modules/content/schema";

const t = (pt: string, en: string) => ({ "pt-BR": pt, en });

export const lessonTemplate: Lesson = {
  id: "ko.l1.u1.modelo",
  position: 99,
  title: t("Dizer a profissão a alguém novo", "Telling someone new what you do"),
  canDo: t(
    "Dizer sua profissão a alguém que acabou de conhecer, sem dica, com 이에요/예요 certo em 3 de 4 respostas.",
    "Tell someone you just met what you do, without hints, with 이에요/예요 right in 3 of 4 answers.",
  ),
  prerequisites: ["ko.l1.u1.6"],
  blocks: [
    {
      kind: "dialogue",
      lines: [
        { speaker: "민준", text: "저는 학생이에요.", romanization: "jeoneun haksaengieyo.", translation: t("Eu sou estudante.", "I'm a student.") },
        { speaker: "마리아", text: "저는 의사예요.", romanization: "jeoneun uisayeyo.", translation: t("Eu sou médica.", "I'm a doctor.") },
      ],
    },
    {
      kind: "grammar",
      title: t("이에요 ou 예요?", "이에요 or 예요?"),
      structure: "N + 이에요 / 예요",
      explanation: t(
        "Compare os dois no diálogo: 학생 termina em consoante e leva 이에요; 의사 termina em vogal e leva 예요.",
        "Compare the two in the dialogue: 학생 ends in a consonant and takes 이에요; 의사 ends in a vowel and takes 예요.",
      ),
      examples: [{ text: "선생님이에요.", translation: t("Sou professor(a).", "I'm a teacher."), register: "polite" }],
    },
    { kind: "exercises", exerciseIds: ["ko.l1.u1.modelo.e1", "ko.l1.u1.modelo.e2", "ko.l1.u1.modelo.e3"] },
    {
      kind: "summary",
      recap: t("Consoante final: 이에요. Vogal final: 예요.", "Final consonant: 이에요. Final vowel: 예요."),
      itemIds: ["ko.g.ieyo-yeyo"],
    },
  ],
  exercises: [
    {
      id: "ko.l1.u1.modelo.e1",
      type: "fill_blank",
      lang: "ko",
      prompt: t("Complete.", "Complete the sentence."),
      targets: [{ itemId: "ko.g.ieyo-yeyo", facet: "usage" }],
      payload: { before: "저는 의사", after: ".", translation: t("Eu sou médico(a).", "I'm a doctor."), options: ["이에요", "예요"] },
      answerKey: {
        accepted: ["예요"],
        model: "예요",
        explanation: t("의사 termina em vogal: 예요.", "의사 ends in a vowel: 예요."),
        knownErrors: [
          { pattern: "이에요", tag: "copula.ieyo_yeyo", feedback: t("이에요 vem depois de consoante, como em 학생이에요.", "이에요 follows a consonant, as in 학생이에요.") },
        ],
      },
    },
    {
      id: "ko.l1.u1.modelo.e2",
      type: "register_choice",
      lang: "ko",
      prompt: t("Qual forma usar?", "Which form fits?"),
      targets: [{ itemId: "ko.g.ieyo-yeyo", facet: "usage" }],
      payload: {
        speaker: t("Você", "You"),
        listener: t("Uma pessoa da sua idade que você acabou de conhecer", "Someone your age you just met"),
        situation: t("Num evento de intercâmbio", "At a language exchange event"),
        options: [
          { id: "a", text: "저는 학생이에요." },
          { id: "b", text: "나 학생이야." },
        ],
      },
      answerKey: {
        correct: "a",
        explanation: t(
          "No primeiro encontro, o mais seguro é o 해요체, mesmo com alguém da sua idade.",
          "At a first meeting, 해요체 is the safe choice, even with someone your age.",
        ),
        byOption: { b: t("É 반말: serve entre amigos que já combinaram falar assim.", "That is 반말: it works between friends who agreed to speak that way.") },
      },
    },
    {
      id: "ko.l1.u1.modelo.e3",
      type: "contextual_translation",
      lang: "ko",
      prompt: t("Responda em coreano.", "Answer in Korean."),
      targets: [{ itemId: "ko.g.ieyo-yeyo", facet: "usage" }],
      payload: {
        situation: t(
          "Cena nova: na recepção de um curso, perguntam sua profissão. Você é professor(a).",
          "New scene: at a school's front desk they ask what you do. You are a teacher.",
        ),
        source: t("Sou professor(a).", "I'm a teacher."),
      },
      answerKey: {
        accepted: ["(저는) {선생님이에요|선생님입니다}"],
        model: "저는 선생님이에요.",
        explanation: t(
          "선생님 termina em consoante: 이에요. 저는 pode ficar de fora, porque a pergunta já é sobre você.",
          "선생님 ends in a consonant: 이에요. You can drop 저는 because the question is already about you.",
        ),
        unnatural: [{ pattern: "나는 선생님이에요", note: t("Com 이에요, prefira 저는: 나 é casual.", "With 이에요, prefer 저는: 나 is casual.") }],
        knownErrors: [
          { pattern: "(저는) 선생님예요", tag: "copula.ieyo_yeyo", feedback: t("선생님 termina em ㅁ: 이에요.", "선생님 ends in ㅁ: 이에요.") },
        ],
      },
    },
  ],
};
