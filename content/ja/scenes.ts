/** Cenas de Viagem e de Estudos para exercícios de japonês (a cena base é a da trilha Cultura). */
import type { Scenes } from "../attach";

export const japaneseScenes: Scenes = {
  // Unidade 2
  "ja.l1.u2.5.e6": {
    travel: { prompt: ["O vendedor segura uma lembrança, do outro lado do balcão. Como você pergunta?", "The seller is holding a souvenir, across the counter. How do you ask?"] },
    study: { prompt: ["A colega à sua frente mostra um livro que está na mão dela. Como você pergunta?", "The classmate facing you shows a book she's holding. How do you ask?"] },
  },
  "ja.l1.u2.7.e1": {
    travel: { prompt: ["Na estação, você quer saber o preço de uma marmita. O que diz?", "At the station, you want to know the price of a boxed lunch. What do you say?"] },
    study: { prompt: ["Na papelaria, você quer saber o preço de um caderno. O que diz?", "At the stationery shop, you want to know the price of a notebook. What do you say?"] },
  },
  "ja.l1.u2.8.e4": {
    travel: { listener: ["Quem atende no carrinho do trem", "The person with the drinks cart on the train"], situation: ["O carrinho para ao lado do seu assento. Você quer um café.", "The cart stops next to your seat. You want a coffee."] },
    study: { listener: ["Quem atende na cantina da universidade", "The person serving at the university cafeteria"], situation: ["Você tem dez minutos entre as aulas e quer um café.", "You have ten minutes between classes and want a coffee."] },
  },
  "ja.l1.u2.8.e6": {
    travel: { situation: ["Numa loja de conveniência, antes de pegar o ônibus.", "At a convenience store, before catching the bus."] },
    study: { situation: ["Na cantina, antes da primeira aula.", "At the cafeteria, before your first class."] },
  },
};
