import type { QuizQuestion } from '../quiz-types';

export const newtonQuiz: QuizQuestion[] = [
  {
    question: 'A crate is sliding on ice and you stop pushing. According to Newton’s first law, what happens if there is no friction at all?',
    options: ['It stops immediately', 'It slows down gradually', 'It keeps moving at the same velocity', 'It speeds up'],
    answer: 2,
    explanation: 'An object keeps its velocity unless a net force acts on it (inertia). On real ice, a tiny friction force slowly brings it to rest.',
    difficulty: 'Basic',
  },
  {
    question: 'A 10 kg crate experiences a net force of 20 N. What is its acceleration?',
    options: ['0.5 m/s²', '2 m/s²', '30 m/s²', '200 m/s²'],
    answer: 1,
    explanation: 'Newton’s second law: a = F_net / m = 20 N ÷ 10 kg = 2 m/s².',
    difficulty: 'Basic',
  },
  {
    question: 'You push a box with 30 N but it does not move. What is the friction force on it?',
    options: ['0 N', 'Less than 30 N', 'Exactly 30 N, opposite to your push', 'More than 30 N'],
    answer: 2,
    explanation: 'The box does not accelerate, so the net force is zero. Static friction adjusts to exactly cancel your push — up to its maximum value.',
    difficulty: 'Basic',
  },
  {
    question: 'The same push is applied to a 5 kg crate and a 20 kg crate on the same surface. Which accelerates more?',
    options: ['The 20 kg crate', 'The 5 kg crate', 'Both the same', 'Neither moves'],
    answer: 1,
    explanation: 'For the same net force, acceleration is inversely proportional to mass. Note that the heavier crate also has more friction, which reduces its net force further.',
    difficulty: 'Intermediate',
  },
  {
    question: 'A crate moves at a constant 3 m/s to the right. What is the net force on it?',
    options: ['A force to the right', 'A force to the left', 'Zero', 'It depends on the mass'],
    answer: 2,
    explanation: 'Constant velocity means zero acceleration, so the forces are balanced and the net force is zero. A force is needed to change motion, not to keep it going.',
    difficulty: 'Intermediate',
  },
  {
    question: 'You push a crate with 40 N. According to Newton’s third law, what does the crate do to you?',
    options: ['Nothing', 'Pushes back on you with 40 N in the opposite direction', 'Pushes back with less force because it moves', 'Pulls you forward'],
    answer: 1,
    explanation: 'Forces come in pairs that are equal in size and opposite in direction, acting on different objects. The crate moves because of the forces on the crate — the reaction force acts on you.',
    difficulty: 'Intermediate',
  },
  {
    question: 'A 10 kg crate on wood (μk = 0.2) is pushed with 40 N while moving. Using g = 9.8 m/s², what is its acceleration?',
    options: ['4.0 m/s²', 'About 2.0 m/s²', 'About 0.04 m/s²', '0 m/s²'],
    answer: 1,
    explanation: 'Friction = μk × N = 0.2 × (10 × 9.8) ≈ 19.6 N. Net force = 40 − 19.6 ≈ 20.4 N. a = 20.4 ÷ 10 ≈ 2.0 m/s².',
    difficulty: 'Advanced',
  },
  {
    question: 'A crate on wood has μs = 0.3 and weighs 98 N. What is the largest push it can take without moving?',
    options: ['9.8 N', 'About 29 N', '98 N', 'About 327 N'],
    answer: 1,
    explanation: 'Static friction can grow only up to μs × N = 0.3 × 98 ≈ 29 N. Any push up to that is matched exactly and the crate stays still; a bigger push makes it slide.',
    difficulty: 'Intermediate',
  },
  {
    question: 'Why does a crate need a bigger push to start sliding than to keep sliding?',
    options: [
      'Its mass increases when it moves',
      'The maximum static friction is larger than kinetic friction',
      'Gravity is stronger on objects at rest',
      'The normal force disappears when it moves',
    ],
    answer: 1,
    explanation: 'Surfaces at rest grip each other more firmly, so the maximum static friction (μs N) is larger than the kinetic friction (μk N) on a sliding object. Once the crate breaks free, less force is needed to keep it moving.',
    difficulty: 'Intermediate',
  },
  {
    question: 'Which law explains why you lurch forward when a bus brakes suddenly?',
    options: ['Newton’s first law (inertia)', 'Newton’s second law', 'Newton’s third law', 'The law of gravity'],
    answer: 0,
    explanation: 'Your body keeps moving at the bus’s old speed until a force (your seat belt or your feet) changes its motion. That tendency to keep moving is inertia, described by Newton’s first law.',
    difficulty: 'Basic',
  },
];
