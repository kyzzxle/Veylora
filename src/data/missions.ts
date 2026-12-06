/**
 * Guided missions for the simulators. Each mission asks students to predict,
 * test with the simulator, then explain. The same missions make up the
 * printable worksheet, and their answers make up the answer key.
 *
 * Keys are "branch/topic". Topics without missions still get the class tools.
 */
export interface Mission {
  title: string;
  /** What students predict before they test. */
  predict: string;
  /** What to do in the simulator. */
  steps: string[];
  /** The question students answer after testing. */
  explain: string;
  /** A model answer for the answer key. */
  answer: string;
}

export const missions: Record<string, Mission[]> = {
  'biology/osmosis': [
    {
      title: 'A red blood cell in pure water',
      predict: 'A red blood cell is placed in distilled water. Will it swell, shrink or stay the same? Why?',
      steps: ['Choose Animal (red blood cell).', 'Press the Distilled water preset.', 'Watch the cell and the volume graph until something happens.'],
      explain: 'What happened to the cell, and why did water move the way it did?',
      answer:
        'The cell swelled and then burst (hemolysis). Distilled water has no solute (0 mOsm/L), while the cytoplasm has about 300 mOsm/L. More water moved into the cell than out by osmosis. An animal cell has no cell wall to stop it swelling, so the membrane eventually broke.',
    },
    {
      title: 'A red blood cell in seawater',
      predict: 'What will happen to a red blood cell in seawater, which has about 1,000 mOsm/L of solute?',
      steps: ['Press Reset, then choose Animal (red blood cell).', 'Press the Seawater preset.', 'Watch the cell state and the cell volume readouts.'],
      explain: 'Is seawater hypotonic, isotonic or hypertonic to the cell? Use the direction of water movement to explain your answer.',
      answer:
        'Seawater is hypertonic to the cell because it has a higher solute concentration. More water left the cell than entered, so the cell shrank and its membrane became wrinkled (crenated). It stopped shrinking when the concentrations inside and outside became equal.',
    },
    {
      title: 'Why plant cells don’t burst',
      predict: 'A plant cell is placed in distilled water. Will it burst like the red blood cell? Why or why not?',
      steps: ['Choose Plant cell.', 'Press the Distilled water preset and watch the cell state and turgor pressure.', 'Then press the Seawater preset and watch again.'],
      explain: 'Explain what the cell wall did in distilled water, and what happened to the plant cell in seawater.',
      answer:
        'In distilled water, water entered and the cell became turgid (firm), but it did not burst. Once the cell pressed against its rigid wall, the wall pushed back with turgor pressure and stopped further swelling. In seawater, water left, and the living contents pulled away from the wall. This is called plasmolysis.',
    },
    {
      title: 'Does a leakier membrane change the result?',
      predict: 'If water can cross the membrane three times as easily, will the cell end up a different size, or just get there faster?',
      steps: [
        'Press Reset and choose Animal (red blood cell).',
        'Set the outside solution to 200 mOsm/L and wait until the cell stops changing. Then press Save run & start new.',
        'Set the membrane water permeability to 3.0× and the outside solution to 200 mOsm/L again. Compare the two curves on the graph.',
      ],
      explain: 'What did changing the permeability change, and what stayed the same? Why?',
      answer:
        'The cell reached the same final volume (about 130%) in both runs, but it got there faster with higher permeability. Permeability only changes how quickly water crosses. The final size depends on the concentrations: water stops moving overall when the inside and outside concentrations are equal.',
    },
  ],
};
