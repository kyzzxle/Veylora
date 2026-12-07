import type { QuizQuestion } from '../quiz-types';

export const neuronQuiz: QuizQuestion[] = [
  {
    question: 'What is the typical resting membrane potential of a neuron?',
    options: ['About +40 mV', 'About 0 mV', 'About −70 mV', 'About −200 mV'],
    answer: 2,
    explanation: 'At rest, the inside of a neuron is negative compared with the outside — about −65 to −70 mV. The simulator uses −65 mV, the value in the classic Hodgkin–Huxley model.',
    difficulty: 'Basic',
  },
  {
    question: 'Which ions rush into the neuron during the rising phase (depolarization) of an action potential?',
    options: ['Potassium (K⁺)', 'Sodium (Na⁺)', 'Chloride (Cl⁻)', 'Calcium in the axon'],
    answer: 1,
    explanation: 'Voltage-gated sodium channels open, and Na⁺ flows in down its concentration gradient, making the inside positive. Watch the orange channels open first.',
    difficulty: 'Basic',
  },
  {
    question: 'What does “all-or-none” mean for an action potential?',
    options: [
      'A bigger stimulus makes a bigger spike',
      'Once threshold is reached, a full-size spike fires; below threshold, no spike fires',
      'All neurons fire at once',
      'Every stimulus produces a spike',
    ],
    answer: 1,
    explanation:
      'Spikes have the same size whatever the stimulus strength, as long as threshold is reached. The nervous system encodes stronger stimuli by firing spikes more often — try a steady current at different strengths.',
    difficulty: 'Basic',
  },
  {
    question: 'What causes the repolarization (falling phase) of the action potential?',
    options: [
      'Na⁺ channels opening wider',
      'Na⁺ channels inactivating and K⁺ channels opening, so K⁺ flows out',
      'The sodium–potassium pump working instantly',
      'Chloride rushing in',
    ],
    answer: 1,
    explanation:
      'Sodium channels close (inactivate) on their own, while slower potassium channels open. K⁺ leaving the cell makes the inside negative again. Block K⁺ channels with TEA and see how the membrane stays depolarized instead of coming back down.',
    difficulty: 'Intermediate',
  },
  {
    question: 'Why can’t a second action potential be triggered immediately after the first?',
    options: [
      'The neuron has run out of sodium',
      'During the refractory period, Na⁺ channels are inactivated and K⁺ channels are still open',
      'The axon is too hot',
      'Neurons can only fire once',
    ],
    answer: 1,
    explanation:
      'In the absolute refractory period, inactivated Na⁺ channels cannot reopen. In the relative refractory period, a stronger-than-normal stimulus is needed. This is also why signals travel in only one direction along the axon.',
    difficulty: 'Intermediate',
  },
  {
    question: 'Tetrodotoxin (TTX), found in puffer fish, blocks voltage-gated Na⁺ channels. What does it do to action potentials?',
    options: ['Makes them larger', 'Prevents them from firing', 'Makes them faster', 'Has no effect'],
    answer: 1,
    explanation:
      'Without Na⁺ channels, the rising phase cannot happen, so no action potential fires however strong the stimulus. This is why TTX is extremely dangerous — it can stop the nerves that control breathing.',
    difficulty: 'Advanced',
  },
  {
    question: 'How does myelin speed up the signal?',
    options: [
      'It adds more sodium channels everywhere',
      'It insulates the axon so the signal jumps between gaps (nodes of Ranvier) — saltatory conduction',
      'It makes the axon shorter',
      'It raises the resting potential',
    ],
    answer: 1,
    explanation:
      'Myelin prevents current leaking out, so the electrical signal spreads quickly under the insulated sections and only needs to regenerate at the nodes. Myelinated axons can conduct at up to about 100 m/s, compared with around 1 m/s for thin unmyelinated ones.',
    difficulty: 'Advanced',
  },
  {
    question: 'In the simulator, a 1 ms pulse of strength 6.5 does nothing, but a pulse of 7 fires an action potential. What does this show?',
    options: ['The neuron is broken', 'There is a threshold that must be reached', 'Bigger stimuli make bigger spikes', 'Myelin is needed to fire'],
    answer: 1,
    explanation:
      'Below threshold the membrane only wobbles and returns to rest. Once threshold is reached, voltage-gated Na⁺ channels open in a runaway loop and the full spike always follows.',
    difficulty: 'Basic',
  },
  {
    question: 'A steady current makes a neuron fire again and again. What happens when the current is made stronger?',
    options: ['The spikes get taller', 'The spikes come more often', 'The resting potential becomes positive', 'It stops firing completely'],
    answer: 1,
    explanation:
      'Spikes are all-or-none, so their size cannot carry information. A stronger stimulus makes the neuron fire more frequently, which is how nerves signal strength.',
    difficulty: 'Intermediate',
  },
  {
    question: 'With K⁺ channels blocked by TEA in the simulator, why does the membrane stay at about −15 mV after a spike?',
    options: ['Na⁺ channels stay open forever', 'K⁺ cannot flow out to bring the inside back to negative', 'The cell runs out of ATP immediately', 'Chloride ions rush in'],
    answer: 1,
    explanation:
      'Repolarisation depends on K⁺ leaving the cell through voltage-gated K⁺ channels. With them blocked, the Na⁺ channels inactivate but nothing pulls the membrane back down, so it stays depolarized and cannot fire again.',
    difficulty: 'Advanced',
  },
];
