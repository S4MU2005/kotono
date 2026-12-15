/** Cenas de Viagem e de Estudos para exercícios de coreano (a cena base é a da trilha Cultura). */
import type { Scenes } from "../attach";

export const koreanScenes: Scenes = {
  // Unidade 1 (1.3.e2 já tinha variantes na própria aula)
  "ko.l1.u1.3.e6": {
    travel: { prompt: ["No avião, perguntam se você quer água. Você quer. O que responde?", "On the plane, you're asked if you want water. You do. What do you answer?"] },
    study: { prompt: ["A professora pergunta se você entendeu. Você entendeu. O que responde?", "The teacher asks if you understood. You did. What do you answer?"] },
  },
  "ko.l1.u1.6.e1": {
    travel: { prompt: ["No museu, você pede o desconto de estudante. 이에요 ou 예요?", "At the museum, you ask for the student discount. 이에요 or 예요?"] },
    study: { prompt: ["Na biblioteca, você diz que é estudante. 이에요 ou 예요?", "At the library, you say you're a student. 이에요 or 예요?"] },
  },
  "ko.l1.u1.6.e6": {
    travel: { prompt: ["Na imigração, perguntam o que você faz. Diga que é estudante.", "At immigration, they ask what you do. Say that you're a student."] },
    study: { prompt: ["Na secretaria da universidade, diga que você é estudante.", "At the university office, say that you're a student."] },
  },
  "ko.l1.u1.6.e8": {
    travel: { listener: ["A professora de uma aula de culinária", "The teacher of a cooking class"], situation: ["Você reservou a aula na sua viagem a Seul e acabou de chegar", "You booked the class for your trip to Seoul and have just arrived"] },
    study: { listener: ["A professora que vai avaliar o seu nível", "The teacher who will assess your level"], situation: ["Entrevista de nivelamento numa escola de coreano", "Placement interview at a Korean language school"] },
  },
  "ko.l1.u1.7.e1": {
    travel: { prompt: ["No avião, pedem um médico, e olham para você. 이 ou 가?", "On the plane, they call for a doctor and look at you. 이 or 가?"] },
    study: { prompt: ["No hospital da universidade, confundem você com um médico. 이 ou 가?", "At the university hospital, someone mistakes you for a doctor. 이 or 가?"] },
  },
  "ko.l1.u1.7.e2": {
    travel: { situation: ["Na bilheteria, perguntam se você é estudante. Você não é.", "At the ticket office, they ask if you're a student. You aren't."] },
    study: { situation: ["Na entrada da biblioteca da universidade, perguntam se você é estudante. Você não é.", "At the entrance to the university library, they ask if you're a student. You aren't."] },
  },
  "ko.l1.u1.7.e3": {
    travel: { prompt: ["Você conversa com alguém no albergue e quer saber o nome da pessoa. O que pergunta?", "You're talking with someone at the hostel and want to know their name. What do you ask?"] },
    study: { prompt: ["Você vai fazer um trabalho com alguém da turma e quer saber o nome da pessoa. O que pergunta?", "You're going to do a project with a classmate and want to know their name. What do you ask?"] },
  },
  "ko.l1.u1.7.e4": {
    travel: { scenario: ["No albergue em Seul, Minjun vem falar com você. Você é Maria, funcionária de empresa.", "At a hostel in Seoul, Minjun comes over to talk to you. You are Maria, and you work for a company."] },
    study: { scenario: ["No primeiro dia do curso noturno, Minjun vem falar com você. Você é Maria, funcionária de empresa.", "On the first day of an evening course, Minjun comes over to talk to you. You are Maria, and you work for a company."] },
  },
  "ko.l1.u1.7.e5": {
    travel: { prompt: ["Você se machucou na trilha, e alguém de jaleco aparece. Pergunte se a pessoa é médica.", "You got hurt on a hike, and someone in a white coat shows up. Ask whether the person is a doctor."] },
    study: { prompt: ["Uma palestrante da universidade está de jaleco. Pergunte se ela é médica.", "A guest speaker at the university is wearing a white coat. Ask whether they're a doctor."] },
  },
  "ko.l1.u1.7.e7": {
    travel: { situation: ["Vocês estão no mesmo passeio por Seul, e você quer saber o nome da pessoa", "You're on the same tour of Seoul, and you want to know the person's name"] },
    study: { situation: ["Vocês se sentaram lado a lado na primeira aula, e você quer saber o nome da pessoa", "You're sitting side by side in the first class, and you want to know the person's name"] },
  },
  // Unidade 2
  "ko.l1.u2.1.e8": {
    travel: { prompt: ["Numa loja de lembranças, você quer ver um relógio. Qual é a palavra?", "In a souvenir shop, you want to see a watch. Which word is it?"] },
    study: { prompt: ["Na sala de prova, você quer saber se há relógio. Qual é a palavra?", "In the exam room, you want to know if there's a clock. Which word is it?"] },
  },
  "ko.l1.u2.2.e2": {
    travel: { prompt: ["O vendedor segura uma lembrança, do outro lado do balcão. Como você pergunta o que é?", "The seller is holding a souvenir, across the counter. How do you ask what it is?"] },
    study: { prompt: ["O colega à sua frente mostra um aparelho que está na mão dele. Como você pergunta o que é?", "The classmate facing you shows a device he's holding. How do you ask what it is?"] },
  },
  "ko.l1.u2.2.e3": {
    travel: { prompt: ["Do ônibus, você e a guia veem algo ao longe. Complete.", "From the bus, you and the guide see something in the distance. Complete it."] },
    study: { prompt: ["Da janela da sala, você e uma colega veem algo do outro lado do campus. Complete.", "From the classroom window, you and a classmate see something across campus. Complete it."] },
  },
  "ko.l1.u2.2.e6": {
    travel: { situation: ["No hotel, você acha um objeto estranho no quarto e o leva à recepção.", "At the hotel, you find a strange object in your room and take it to the front desk."] },
    study: { situation: ["No laboratório, você pega um instrumento e o mostra à colega.", "In the lab, you pick up an instrument and show it to a classmate."] },
  },
  "ko.l1.u2.3.e5": {
    travel: { prompt: ["Está chovendo, e você pergunta na recepção do hotel. O que responderam?", "It's raining, and you ask at the hotel front desk. What did they answer?"] },
    study: { prompt: ["Na saída da biblioteca, você pede um guarda-chuva emprestado. O que responderam?", "Leaving the library, you ask to borrow an umbrella. What did they answer?"] },
  },
  "ko.l1.u2.3.e8": {
    travel: { situation: ["Você conheceu Jiwoo no albergue e quer convidá-la para um passeio.", "You met Jiwoo at the hostel and want to invite her on an outing."] },
    study: { situation: ["Você quer tirar uma dúvida com Jiwoo depois da aula.", "You want to ask Jiwoo a question after class."] },
  },
  "ko.l1.u2.4.e6": {
    travel: { situation: ["Você acabou de descer do trem e fala com um funcionário.", "You've just got off the train and speak to an employee."] },
    study: { situation: ["É o seu primeiro dia na universidade e você fala com alguém no corredor.", "It's your first day at university and you speak to someone in the hallway."] },
  },
  "ko.l1.u2.4.e9": {
    travel: { prompt: ["O motorista do transporte liga e pergunta onde você está.", "The shuttle driver calls and asks where you are."] },
    study: { prompt: ["O seu grupo de trabalho liga e pergunta onde você está.", "Your project group calls and asks where you are."] },
  },
  "ko.l1.u2.4.e3": {
    travel: { prompt: ["No aeroporto, você pergunta a alguém. 이 ou 가?", "At the airport, you ask someone. 이 or 가?"] },
    study: { prompt: ["No intervalo da prova, você pergunta ao fiscal. 이 ou 가?", "During the exam break, you ask the supervisor. 이 or 가?"] },
  },
  "ko.l1.u2.5.e2": {
    travel: { prompt: ["Você procura o guia de viagem, e a sua amiga responde assim. Onde ele está?", "You're looking for the travel guide, and your friend answers this. Where is it?"] },
    study: { prompt: ["Você procura o livro da aula, e o colega responde assim. Onde ele está?", "You're looking for the textbook, and your classmate answers this. Where is it?"] },
  },
  "ko.l1.u2.5.e8": {
    travel: { situation: ["Outra turista pergunta onde comprar água.", "Another tourist asks where to buy water."] },
    study: { situation: ["Uma aluna nova pergunta onde comprar um lanche antes da aula.", "A new student asks where to buy a snack before class."] },
  },
  "ko.l1.u2.5.e9": {
    travel: { prompt: ["No táxi, o seu amigo acha que perdeu o celular. Você está vendo onde está.", "In the taxi, your friend thinks he's lost his phone. You can see where it is."] },
    study: { prompt: ["Na biblioteca, o seu colega não acha o celular. Você está vendo onde está.", "In the library, your classmate can't find his phone. You can see where it is."] },
  },
  "ko.l1.u2.6.e4": {
    travel: { prompt: ["O guia começa a ditar o celular dele. O que você anota?", "The guide starts reading out his cell phone number. What do you write down?"] },
    study: { prompt: ["A secretaria da escola começa a ditar um celular. O que você anota?", "The school office starts reading out a cell phone number. What do you write down?"] },
  },
  "ko.l1.u2.6.e8": {
    travel: { situation: ["Você combina um passeio com Jiwoo, que conheceu no albergue.", "You're planning an outing with Jiwoo, whom you met at the hostel."] },
    study: { situation: ["Você e Jiwoo vão fazer um trabalho juntas.", "You and Jiwoo are doing a project together."] },
  },
  "ko.l1.u2.7.e6": {
    travel: { prompt: ["No albergue, dizem o número do seu quarto. Qual é?", "At the hostel, they tell you your room number. Which is it?"] },
    study: { prompt: ["Na secretaria, dizem o número da sala da prova. Qual é?", "At the office, they tell you the exam room number. Which is it?"] },
  },
  "ko.l1.u2.7.e7": {
    travel: { situation: ["Você entra no elevador do hotel com um funcionário que vai levar a sua mala.", "You get into the hotel elevator with an employee who's taking your suitcase."] },
    study: { situation: ["A colega sabe onde é a prova. Vocês estão no elevador.", "Your classmate knows where the exam is. You're in the elevator."] },
  },
  "ko.l1.u2.8.e1": {
    travel: { prompt: ["No restaurante, você precisa chamar quem atende. O que diz?", "At a restaurant, you need to call the server. What do you say?"] },
    study: { prompt: ["Na biblioteca, você precisa chamar uma funcionária. O que diz?", "At the library, you need to get an employee's attention. What do you say?"] },
  },
  "ko.l1.u2.8.e3": {
    travel: { listener: ["Uma pessoa na rua, perto do hotel", "Someone on the street near your hotel"], situation: ["Você está com a mala e procura a estação.", "You have your suitcase and you're looking for the station."] },
    study: { listener: ["Um funcionário da universidade", "A university employee"], situation: ["A aula acabou e você procura a estação.", "Class is over and you're looking for the station."] },
  },
  "ko.l1.u2.8.e5": {
    travel: { scenario: ["Você está num centro comercial em Seul e procura o banheiro.", "You're in a shopping center in Seoul, looking for the restroom."] },
    study: { scenario: ["É o dia da prova, num prédio que você não conhece. Você procura o banheiro.", "It's exam day, in a building you don't know. You're looking for the restroom."] },
  },
};
