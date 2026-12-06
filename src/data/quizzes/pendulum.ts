import type { QuizQuestion } from '../quiz-types';

export const pendulumQuiz: QuizQuestion[] = [
  {
    question: 'What is the period of a pendulum?',
    options: [
      'The distance the bob travels in one swing',
      'The time for one complete back-and-forth swing',
      'The highest angle the bob reaches',
      'The number of swings per second',
    ],
    answer: 1,
    explanation:
      'The period T is the time for one full cycle — out, back, and returning to the starting point. The number of swings per second is the frequency, f = 1/T.',
    difficulty: 'Basic',
  },
  {
    question: 'You double the mass of the bob and keep everything else the same. What happens to the period?',
    options: ['It doubles', 'It halves', 'It stays the same', 'It increases by about 41%'],
    answer: 2,
    explanation:
      'Mass does not appear in T = 2π√(L/g). A heavier bob feels a bigger gravitational force but also has more inertia, and the two effects cancel. Record trials at different masses to confirm.',
    difficulty: 'Basic',
  },
  {
    question: 'Which change makes a pendulum swing more slowly (longer period)?',
    options: ['A shorter string', 'A longer string', 'A heavier bob', 'Moving it to Jupiter'],
    answer: 1,
    explanation:
      'The period grows with the square root of length. A longer string means the bob travels a longer arc with a gentler restoring force. Stronger gravity, as on Jupiter, would shorten the period.',
    difficulty: 'Basic',
  },
  {
    question: 'To double the period of a pendulum, the length must be…',
    options: ['doubled', 'halved', 'multiplied by 4', 'multiplied by √2'],
    answer: 2,
    explanation:
      'Because T ∝ √L, doubling T requires √L to double, which means L must become four times longer.',
    difficulty: 'Intermediate',
  },
  {
    question: 'A pendulum clock is taken from Earth to the Moon, where g is about one-sixth as large. Its period becomes about…',
    options: ['6 times shorter', 'the same', '2.45 times longer', '6 times longer'],
    answer: 2,
    explanation:
      'T ∝ 1/√g. Dividing g by 6 multiplies T by √6 ≈ 2.45, so the clock would run much too slowly.',
    difficulty: 'Intermediate',
  },
  {
    question: 'Where in the swing is the bob moving fastest?',
    options: ['At the highest point on either side', 'At the lowest point', 'Halfway up', 'Its speed is constant'],
    answer: 1,
    explanation:
      'Energy is converted from gravitational potential energy to kinetic energy as the bob falls. At the lowest point potential energy is smallest, so kinetic energy — and speed — is greatest. Watch the energy bars.',
    difficulty: 'Intermediate',
  },
  {
    question: 'Released from 70° instead of 10°, the measured period is slightly longer than 2π√(L/g). Why?',
    options: [
      'Air resistance is stronger at large angles',
      'The formula assumes small angles, where sin θ ≈ θ; at large angles the restoring force is weaker than that approximation',
      'The string stretches more',
      'The mass increases at large angles',
    ],
    answer: 1,
    explanation:
      'The simple formula comes from approximating sin θ by θ (in radians). For large angles, sin θ is noticeably smaller than θ, so the restoring force is weaker than the approximation predicts and each swing takes a little longer — about 10% longer at 70°.',
    difficulty: 'Advanced',
  },
  {
    question: 'How long is a pendulum whose period is 2.0 s on Earth (g = 9.81 m/s²)?',
    options: ['About 0.5 m', 'About 1.0 m', 'About 2.0 m', 'About 4.0 m'],
    answer: 1,
    explanation: 'Rearranging T = 2π√(L/g) gives L = g (T / 2π)² = 9.81 × (2.0 / 6.28)² ≈ 0.99 m. This “seconds pendulum”, which takes one second for each one-way swing, was once proposed as the definition of the metre.',
    difficulty: 'Advanced',
  },
  {
    question: 'With air friction turned on, why does a heavy bob keep swinging longer than a light bob of the same size?',
    options: [
      'Gravity is weaker on heavy objects',
      'The same air resistance force slows a larger mass less',
      'Heavy bobs have a shorter period',
      'Air resistance only acts on light objects',
    ],
    answer: 1,
    explanation: 'Air resistance depends on the bob’s size and speed, not its mass. The same drag force gives a smaller deceleration to a heavier bob (a = F/m), so it loses its energy more slowly.',
    difficulty: 'Advanced',
  },
  {
    question: 'As the bob swings from its highest point to its lowest point, what energy change happens?',
    options: [
      'Kinetic energy turns into potential energy',
      'Gravitational potential energy turns into kinetic energy',
      'Both increase',
      'Energy is destroyed',
    ],
    answer: 1,
    explanation: 'At the top the bob is momentarily still and has the most gravitational potential energy. As it falls, that energy becomes kinetic energy, which is greatest at the bottom. Without friction the total stays constant.',
    difficulty: 'Basic',
  },
];
