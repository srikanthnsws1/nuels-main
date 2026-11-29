/**
 * Question sets for the automatic mock interview. When an admin assigns one, a random selection
 * from the chosen set is fixed on the interview, so the student and the reviewer see the same questions.
 */
export type InterviewSet = { id: string; label: string; questions: string[] };

export const interviewSets: InterviewSet[] = [
  {
    id: "primary",
    label: "School – Class 1 to 5",
    questions: [
      "Tell me your name, your class and the name of your school.",
      "What is your favourite subject, and why do you like it?",
      "Tell me about your family.",
      "What do you like to do after school?",
      "Who is your best friend? What do you like about them?",
      "What do you want to become when you grow up? Why?",
      "Tell me about a festival you enjoy and how you celebrate it.",
      "What did you learn in school this week?",
      "What is your favourite game or sport? How do you play it?",
      "Tell me about a book or story you liked.",
      "How do you help at home?",
      "What makes you happy?",
      "Tell me about your favourite teacher.",
      "What would you do if you saw a friend who was sad?",
      "Describe the place where you live.",
    ],
  },
  {
    id: "middle",
    label: "School – Class 6 to 10",
    questions: [
      "Introduce yourself: your name, class, school and interests.",
      "Which subject do you find the most interesting, and which the most difficult? How do you handle the difficult one?",
      "How do you plan your study time on a normal school day?",
      "Tell me about something you achieved that you are proud of.",
      "What are your strengths, and what would you like to improve in yourself?",
      "What do you want to do after Class 10, and why?",
      "Describe a time you worked in a team. What was your role?",
      "How do you prepare for exams?",
      "Tell me about a book, programme or person that inspired you.",
      "How do you use the internet or a mobile phone for learning?",
      "What would you do if you did not understand something the teacher explained?",
      "What is a current event you have read about recently? What do you think about it?",
      "How do you deal with stress or a bad result?",
      "If you were the school leader for a day, what would you change?",
      "Why is it important to protect the environment? What do you do about it?",
    ],
  },
  {
    id: "navodaya",
    label: "Navodaya (JNVST)",
    questions: [
      "Introduce yourself and tell me why you want to study at Jawahar Navodaya Vidyalaya.",
      "Navodaya is a residential school. How will you manage living away from home?",
      "What do you know about Navodaya Vidyalaya?",
      "How have you been preparing for the entrance test?",
      "Which part of the test do you find easiest: mental ability, arithmetic or language? Why?",
      "Tell me about your village or town.",
      "What will you do if you miss your family at the hostel?",
      "How do you spend a normal day?",
      "What do you want to become in the future?",
      "Tell me about a time you helped someone.",
      "How do you solve a puzzle or a question you find difficult?",
      "What games do you like to play with your friends?",
    ],
  },
  {
    id: "inter",
    label: "Intermediate / NEET / EAMCET",
    questions: [
      "Introduce yourself and the stream you have chosen.",
      "Why did you choose this group (MPC / BiPC / other)?",
      "What is your goal after Intermediate, and what is your plan to reach it?",
      "How are you preparing for your entrance exam alongside board exams?",
      "Which topic in your subjects do you find hardest, and how are you working on it?",
      "Tell me about a time you failed at something and what you learned.",
      "How do you manage your time between college, coaching and self-study?",
      "What do you do when you lose motivation?",
      "Explain a concept you recently learned, in simple words.",
      "Where do you see yourself five years from now?",
      "What are your hobbies, and how do they help you?",
      "How do you handle pressure from exams or from family expectations?",
      "Why should a top college select you?",
      "Tell me about a scientist, doctor or engineer you admire.",
    ],
  },
  {
    id: "hr",
    label: "Job – HR & general",
    questions: [
      "Tell me about yourself.",
      "Why do you want to work with us?",
      "What are your greatest strengths?",
      "What is a weakness you are working on?",
      "Describe a challenge you faced and how you handled it.",
      "Tell me about a time you worked in a team and there was a disagreement.",
      "Where do you see yourself in five years?",
      "Why should we hire you?",
      "How do you handle deadlines and pressure?",
      "Describe a project you are proud of. What was your role?",
      "How do you keep learning new skills?",
      "Tell me about a mistake you made and what you did about it.",
      "Are you comfortable with relocation, shifts or travel?",
      "What are your salary expectations?",
      "Do you have any questions for us?",
    ],
  },
  {
    id: "tech",
    label: "Job – IT / programming",
    questions: [
      "Walk me through a project you built. What technologies did you use and why?",
      "Explain the difference between a list and a tuple (or an array and an object) in a language you know.",
      "What happens when you type a website address in the browser and press Enter?",
      "How would you find and fix a bug that only happens sometimes?",
      "Explain object-oriented programming with a real-life example.",
      "What is an API? Give an example of one you have used.",
      "How do you keep your code clean and easy for others to read?",
      "Explain SQL JOINs: when would you use an INNER JOIN and when a LEFT JOIN?",
      "What is version control? How do you use Git in a team?",
      "How would you make a slow web page load faster?",
      "Describe how you would design a simple login system.",
      "What is the difference between frontend and backend development?",
      "Tell me about something new in technology you learned recently.",
      "How do you test your code before submitting it?",
      "What would you do if you were stuck on a task for a whole day?",
    ],
  },
  {
    id: "english",
    label: "Spoken English & communication",
    questions: [
      "Introduce yourself in English for one minute.",
      "Describe your hometown to someone who has never been there.",
      "Talk about your favourite film or book and why you liked it.",
      "Describe a memorable day in your life.",
      "What are the advantages and disadvantages of mobile phones for students?",
      "If you could travel anywhere in the world, where would you go and why?",
      "Explain how to make your favourite dish, step by step.",
      "Talk about a person who has influenced you.",
      "Do you prefer studying alone or in a group? Why?",
      "Describe your daily routine.",
      "What would you change about your town or city?",
      "Tell me about a skill you would like to learn.",
    ],
  },
];

export const setById = (id?: string) => interviewSets.find((s) => s.id === id);

/** A sensible question set for a student's class. */
export function defaultSetFor(studyClass?: string) {
  if (!studyClass) return "hr";
  if (/^C[1-5]$/.test(studyClass)) return "primary";
  if (/^C(6|7|8|9|10)/.test(studyClass)) return "middle";
  if (studyClass === "NAV") return "navodaya";
  if (studyClass.startsWith("INT") || studyClass === "NEET" || studyClass === "EAMCET") return "inter";
  if (["BT-CSE", "BT-AIML", "BT-IT", "DEG-CMP", "MCA"].includes(studyClass)) return "tech";
  return "hr";
}

/** `count` random questions from a set, in random order. */
export function pickQuestions(setId: string, count: number) {
  const all = [...(setById(setId)?.questions ?? [])];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, Math.max(1, Math.min(count, all.length)));
}
