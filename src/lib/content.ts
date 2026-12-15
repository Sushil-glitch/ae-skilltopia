/**
 * All editable copy lives here. Nothing below states partnerships, statistics,
 * dates or fees — confirm official competition details before adding them.
 */

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'competition', label: 'Competition' },
  { id: 'quiz', label: 'Try a quiz' },
  { id: 'benefits', label: 'Benefits' },
  { id: 'process', label: 'Process' },
] as const

export const MANIFESTO =
  'Skilltopia is an educational initiative that brings quiz competitions to schools. We believe the best learning begins with a good question — one that makes a student lean forward, think fast, and discover they know more than they thought.'

export const VALUES = ['Curiosity', 'Competition', 'Confidence', 'Character', 'Collaboration']

export const COMPETITION = {
  // TODO: replace with the official competition name once confirmed
  title: 'The Skilltopia School Quiz',
  intro:
    'A competition built to be hosted at your school — from a first round that welcomes every participant to a finale that puts your sharpest minds in the spotlight.',
  note: 'Format overview. Rounds, dates, grade bands, eligibility and any fees are confirmed with each school during planning.',
  facts: [
    { label: 'Hosted at', value: 'Your campus' },
    { label: 'Open to', value: 'Grade bands agreed with you' },
    { label: 'Format', value: 'Written & stage rounds' },
  ],
  stages: [
    {
      kicker: 'Stage 01',
      title: 'The opening round',
      body: 'A written round open to every registered student, designed to reward reasoning — not rote memory.',
      glyph: 'pen',
    },
    {
      kicker: 'Stage 02',
      title: 'Category challenges',
      body: 'Qualifiers take on themed rounds spanning science, maths, language, heritage and the world around them.',
      glyph: 'grid',
    },
    {
      kicker: 'Stage 03',
      title: 'Rapid fire',
      body: 'Quick-thinking rounds on stage, where timing, nerve and teamwork matter as much as the answer.',
      glyph: 'bolt',
    },
    {
      kicker: 'Stage 04',
      title: 'The grand finale',
      body: 'Finalists compete in front of their school community, followed by recognition for every achievement.',
      glyph: 'crown',
    },
  ],
} as const

export type QuizQuestion = {
  category: string
  question: string
  options: string[]
  answer: number
  fact: string
}

export const QUIZ: QuizQuestion[] = [
  {
    category: 'Space',
    question: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Mercury'],
    answer: 1,
    fact: 'Iron oxide — rust — in its surface dust gives Mars its reddish colour.',
  },
  {
    category: 'Science',
    question: 'Which gas do plants take in from the air to make their food?',
    options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'],
    answer: 2,
    fact: 'During photosynthesis, plants use carbon dioxide and sunlight, and release oxygen.',
  },
  {
    category: 'Heritage',
    question: 'Who wrote “Jana Gana Mana”, India’s national anthem?',
    options: ['Bankim Chandra Chatterjee', 'Sarojini Naidu', 'Rabindranath Tagore', 'Subramania Bharati'],
    answer: 2,
    fact: 'Tagore also wrote “Amar Shonar Bangla”, the national anthem of Bangladesh.',
  },
  {
    category: 'Maths',
    question: 'What is the smallest prime number?',
    options: ['0', '1', '2', '3'],
    answer: 2,
    fact: '2 is the only even prime number — every other even number is divisible by 2.',
  },
  {
    category: 'Geography',
    question: 'Which is the largest ocean on Earth?',
    options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'],
    answer: 3,
    fact: 'The Pacific covers roughly a third of Earth’s surface — more than all its land combined.',
  },
  {
    category: 'Nature',
    question: 'How many sides does each cell of a honeybee’s honeycomb have?',
    options: ['Four', 'Five', 'Six', 'Eight'],
    answer: 2,
    fact: 'Hexagons tile without gaps and use the least wax for the space they enclose.',
  },
]

export const BENEFITS = {
  students: [
    { title: 'Curiosity beyond the syllabus', body: 'Questions that connect classroom ideas to the wider world, so learning feels like discovery.' },
    { title: 'Confidence under the lights', body: 'Stage rounds help students think clearly and speak up in front of an audience.' },
    { title: 'Quicker, sharper thinking', body: 'Timed rounds build recall, reasoning and decision-making under gentle pressure.' },
    { title: 'Teamwork that counts', body: 'Team rounds reward listening, trust and playing to each other’s strengths.' },
  ],
  schools: [
    { title: 'A showcase for your culture', body: 'Celebrate a school community that values curiosity and intellectual ambition.' },
    { title: 'A memorable calendar event', body: 'A high-energy occasion that students, teachers and families look forward to.' },
    { title: 'Planned around your school', body: 'Dates, grade bands and format are agreed with your team to fit your timetable.' },
    { title: 'Recognition for achievers', body: 'Give deserving students a moment of recognition in front of their peers.' },
  ],
} as const

export const PROCESS = [
  { title: 'Connect', body: 'Send an enquiry. Our team reaches out to understand your school and goals.' },
  { title: 'Plan', body: 'Together we agree the date, grade bands, format and logistics.' },
  { title: 'Prepare', body: 'Students register and receive a briefing on rounds and rules.' },
  { title: 'Compete', body: 'Skilltopia conducts the competition on your campus, round by round.' },
  { title: 'Celebrate', body: 'Results are shared and achievers are recognised in front of the school.' },
] as const
