/** Cenas de Viagem e de Estudos para exercícios de japonês (a cena base é a da trilha Cultura). */
import type { Scenes } from "../attach";

export const japaneseScenes: Scenes = {
  // Unidade 1 (1.3.e3 já tinha variantes na própria aula)
  "ja.l1.u1.3.e4": {
    travel: { prompt: ["São 20h e você volta ao hotel. O recepcionista olha para você. O que diz?", "It's 8 p.m. and you get back to your hotel. The receptionist looks at you. What do you say?"] },
    study: { prompt: ["São 20h e a sua aula noturna vai começar. O que você diz ao entrar?", "It's 8 p.m. and your evening class is about to start. What do you say as you walk in?"] },
  },
  "ja.l1.u1.3.e6": {
    travel: { prompt: ["À tarde, você cumprimenta o dono de uma lojinha. Complete.", "In the afternoon, you greet the owner of a small shop. Complete it."] },
    study: { prompt: ["À tarde, você cumprimenta a secretaria da escola. Complete.", "In the afternoon, you greet the school office staff. Complete it."] },
  },
  "ja.l1.u1.4.e5": {
    travel: { scenario: ["Tanaka, que está no mesmo albergue, se apresenta para você.", "Tanaka, who's staying at the same hostel, introduces themselves to you."] },
    study: { scenario: ["Tanaka senta ao seu lado no primeiro dia de aula e se apresenta.", "Tanaka sits next to you on the first day of class and introduces themselves."] },
  },
  "ja.l1.u1.4.e7": {
    travel: { prompt: ["Você é Tanaka e encontra o grupo do passeio. Apresente-se.", "You are Tanaka, meeting your tour group. Introduce yourself."] },
    study: { prompt: ["Você é Tanaka, no primeiro dia do curso. Apresente-se à turma.", "You are Tanaka, on the first day of the course. Introduce yourself to the class."] },
  },
  "ja.l1.u1.4.e8": {
    travel: { listener: ["O professor de uma oficina de caligrafia", "The teacher of a calligraphy workshop"], situation: ["Você reservou a oficina na sua viagem e acabou de chegar", "You booked the workshop for your trip and have just arrived"] },
    study: { listener: ["O professor que vai avaliar o seu nível", "The teacher who will assess your level"], situation: ["Entrevista de nivelamento numa escola de japonês", "Placement interview at a Japanese language school"] },
  },
  "ja.l1.u1.5.e6": {
    travel: { prompt: ["Num restaurante, perguntam de onde você é. Diga que é brasileiro(a).", "At a restaurant, someone asks where you're from. Say that you're Brazilian."] },
    study: { prompt: ["Na roda de apresentação da turma, diga que você é brasileiro(a).", "As the class introduces itself, say that you're Brazilian."] },
  },
  "ja.l1.u1.6.e2": {
    travel: { prompt: ["No albergue, você quer saber se Maria é estudante. Transforme em pergunta.", "At the hostel, you want to know if Maria is a student. Turn it into a question."] },
    study: { prompt: ["Na biblioteca, você quer saber se Maria é estudante. Transforme em pergunta.", "At the library, you want to know if Maria is a student. Turn it into a question."] },
  },
  "ja.l1.u1.6.e5": {
    travel: { situation: ["No trem, alguém vê o seu livro de japonês e pergunta se você é professor(a). Você não é.", "On the train, someone sees your Japanese book and asks if you're a teacher. You aren't."] },
    study: { situation: ["No corredor da escola, um aluno novo pergunta se você é professor(a). Você não é.", "In the school hallway, a new student asks if you're a teacher. You aren't."] },
  },
  "ja.l1.u1.6.e7": {
    travel: { scenario: ["No ônibus do passeio, Tanaka quer saber o que você faz. Você é estudante.", "On the tour bus, Tanaka wants to know what you do. You're a student."] },
    study: { scenario: ["Numa feira de universidades, Tanaka quer saber o que você faz. Você é estudante.", "At a university fair, Tanaka wants to know what you do. You're a student."] },
  },
  "ja.l1.u1.7.e1": {
    travel: { scenario: ["No café da manhã do albergue, Yamada vem falar com você.", "At breakfast in the hostel, Yamada comes over to talk to you."] },
    study: { scenario: ["No intervalo do curso, Yamada vem falar com você.", "During a break in your course, Yamada comes over to talk to you."] },
  },
  "ja.l1.u1.7.e5": {
    travel: { prompt: ["Você pergunta a Yamada, no trem, o que ele faz. O que ele quer dizer?", "On the train, you ask Yamada what they do. What do they mean?"] },
    study: { prompt: ["Yamada se apresenta na secretaria da escola. O que ele quer dizer?", "Yamada introduces themselves at the school office. What do they mean?"] },
  },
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
