import type { QuizQuestion } from '../quiz-types';

export const tropismsQuiz: QuizQuestion[] = [
  {
    question: 'What is a tropism?',
    options: [
      'A plant disease',
      'A growth response of a plant toward or away from a stimulus',
      'A type of flower',
      'The movement of water in a plant',
    ],
    answer: 1,
    explanation: 'Tropisms are directional growth responses. Phototropism responds to light, gravitropism (geotropism) to gravity.',
    difficulty: 'Basic',
  },
  {
    question: 'A shoot bends toward a window. This is…',
    options: ['negative phototropism', 'positive phototropism', 'positive gravitropism', 'not a tropism'],
    answer: 1,
    explanation: 'Growing toward a stimulus is a positive response. Bending toward light helps leaves capture more light for photosynthesis.',
    difficulty: 'Basic',
  },
  {
    question: 'Roots grow downward. This is…',
    options: ['positive gravitropism', 'negative gravitropism', 'positive phototropism', 'thigmotropism'],
    answer: 0,
    explanation: 'Roots grow toward the pull of gravity, which takes them into the soil to find water and anchor the plant.',
    difficulty: 'Basic',
  },
  {
    question: 'Which plant hormone is mainly responsible for phototropism in shoots?',
    options: ['Insulin', 'Auxin', 'Adrenaline', 'Chlorophyll'],
    answer: 1,
    explanation: 'Auxin is produced in the shoot tip. Light from one side causes auxin to move to the shaded side.',
    difficulty: 'Intermediate',
  },
  {
    question: 'How does auxin make a shoot bend toward the light?',
    options: [
      'It kills cells on the shaded side',
      'It collects on the shaded side and makes those cells elongate more, so the shoot curves toward the light',
      'It makes cells on the lit side grow faster',
      'It absorbs light',
    ],
    answer: 1,
    explanation: 'Cells on the shaded side lengthen more than those on the lit side, so the shoot curves toward the light source.',
    difficulty: 'Intermediate',
  },
  {
    question: 'A pot is tipped on its side. A few days later, how do the shoot and root look?',
    options: [
      'Both keep growing sideways',
      'The shoot curves upward and the root curves downward',
      'Both curve downward',
      'The plant stops growing',
    ],
    answer: 1,
    explanation: 'New growth re-orients: the shoot shows negative gravitropism and the root positive gravitropism. Only the growing regions bend, so the older parts stay sideways. Try tilting the pot to 90°.',
    difficulty: 'Intermediate',
  },
  {
    question: 'Why does a seedling on a slowly rotating clinostat grow straight in its original direction?',
    options: [
      'Rotation damages its hormones',
      'Because the plant keeps turning, gravity (and any side light) acts equally from all directions, so there is no one-sided stimulus',
      'Clinostats remove all gravity from the Earth',
      'The plant becomes too dizzy to grow',
    ],
    answer: 1,
    explanation:
      'Gravity still pulls on the plant, but its direction relative to the plant keeps changing, so the effects cancel out. Clinostats were used to show that gravity, not something else, causes gravitropism.',
    difficulty: 'Advanced',
  },
  {
    question: 'Why does the shoot bend towards the light even though only the tip detects the light?',
    options: ['The whole stem has eyes', 'Auxin made in the tip moves to the shaded side and travels down, making cells there grow longer', 'Light pushes the stem over', 'The roots pull the shoot'],
    answer: 1,
    explanation: 'The tip senses the light direction. Auxin moves to the shaded side and down the stem, so cells on that side elongate more and the shoot curves towards the light.',
    difficulty: 'Intermediate',
  },
  {
    question: 'What are statoliths?',
    options: ['Hormone molecules in the shoot', 'Dense starch grains that settle to the bottom of root cap cells, showing which way is down', 'Hairs on the root', 'Tiny stones in the soil'],
    answer: 1,
    explanation: 'Statoliths are heavy starch-filled plastids. Because they settle under gravity, they let root cap cells detect which way is down.',
    difficulty: 'Advanced',
  },
  {
    question: 'Why is positive gravitropism useful to a root?',
    options: ['It helps the root find light', 'It sends the root down towards water and minerals and anchors the plant', 'It makes the root grow faster in air', 'It stops the root from branching'],
    answer: 1,
    explanation: 'Growing downwards takes the root into moist soil where it can absorb water and mineral ions and hold the plant firmly.',
    difficulty: 'Basic',
  },
];
