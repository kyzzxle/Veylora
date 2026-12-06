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
  'biology/cell-structure': [
    {
      title: 'Follow a protein out of the cell',
      predict: 'A cell makes a protein hormone to send out of the cell. Which organelles do you think it passes through, and in what order?',
      steps: ['Choose Ribosomes from the list and read what they do.', 'Then choose Rough endoplasmic reticulum, Golgi apparatus and Vesicles in turn.', 'Finally, choose Cell membrane.'],
      explain: 'Write the route a secreted protein takes, and say what happens to it at each stop.',
      answer:
        'Ribosomes on the rough ER make the protein, which enters the rough ER to be folded. It is carried in a vesicle to the Golgi apparatus, which modifies and packages it. A vesicle then carries it to the cell membrane, where the vesicle fuses with the membrane and releases the protein outside the cell (exocytosis).',
    },
    {
      title: 'Energy organelles',
      predict: 'Which two organelles in a plant cell are involved in energy? Does an animal cell have both?',
      steps: ['Choose Mitochondria and read about them.', 'Open the plant cell on the Plant Cell Structure page (Botany), and choose Chloroplasts.'],
      explain: 'What does each organelle do with energy? Which cells have each one?',
      answer:
        'Chloroplasts capture light energy and store it in glucose (photosynthesis). Mitochondria release energy from glucose as ATP (aerobic respiration). Plant cells have both, because they also need to respire. Animal cells have mitochondria but no chloroplasts.',
    },
    {
      title: 'Inside the cut-away',
      predict: 'Which large structure do you expect to find near the middle of an animal cell, and what is the dark ball inside it?',
      steps: ['Turn Cut away part of the cell on, and rotate the cell to look inside.', 'Click the purple structure near the middle, then the dark ball inside it.'],
      explain: 'Name both structures and give the job of each.',
      answer:
        'The large structure is the nucleus, which contains the DNA and controls the cell’s activities. The dark ball inside it is the nucleolus, where the parts of ribosomes are made.',
    },
    {
      title: 'Test yourself',
      predict: 'How many organelles do you think you can find on the first try, out of ten?',
      steps: ['Choose the Find it activity.', 'Click the organelle named in each question, then press Next organelle.', 'Play ten questions and read your score under the simulator.'],
      explain: 'Which organelles were hardest to find, and how could you tell them apart next time?',
      answer:
        'Answers will vary. Useful clues: mitochondria are bean-shaped, the Golgi apparatus is a stack of curved sacs, rough ER is studded with ribosomes, and lysosomes and peroxisomes are small round vesicles with different jobs.',
    },
  ],
  'biology/photosynthesis': [
    {
      title: 'Turn up the light',
      predict: 'If you keep making the light brighter, will the rate of photosynthesis keep rising forever?',
      steps: ['Press Typical day, then set Graph the rate against to Light.', 'Move Light intensity slowly from 0 to 2000 and watch the rate and the Limiting factor readout.'],
      explain: 'Describe the shape of the graph. Why does the rate stop rising at high light?',
      answer:
        'The rate rises steeply at first, then levels off. At high light, light is no longer the limiting factor. Something else, usually the CO₂ supply to the Calvin cycle, now limits the rate, so extra light makes little difference.',
    },
    {
      title: 'Feed the Calvin cycle',
      predict: 'In bright light, what will happen to the rate if you increase the carbon dioxide in the air?',
      steps: ['Press CO₂-limited.', 'Raise Carbon dioxide in the air and watch the rate and the Limiting factor readout.'],
      explain: 'Explain the result using the Calvin cycle.',
      answer:
        'The rate increased, because CO₂ is fixed in the Calvin cycle. When CO₂ was low, the light reactions could make more ATP and NADPH than the Calvin cycle could use. Eventually, light or temperature becomes the limiting factor instead.',
    },
    {
      title: 'Too hot to work',
      predict: 'Will photosynthesis be faster at 45 °C than at 25 °C?',
      steps: ['Press Typical day, then set Graph the rate against to Temp.', 'Move Temperature from 0 to 50 °C.'],
      explain: 'At what temperature was the rate highest, and what happened above about 40 °C? Why?',
      answer:
        'The rate rose to a peak at about 27 °C, then fell, and dropped sharply above about 40 °C. Warmth speeds up enzyme-controlled reactions, but too much heat damages the enzymes and membranes, so photosynthesis slows down.',
    },
    {
      title: 'A thirsty leaf',
      predict: 'A leaf runs short of water. Will this slow photosynthesis mainly because there is too little water for the reactions?',
      steps: ['Press Drought.', 'Watch the Stomata open readout and the Limiting factor readout.', 'Then raise Water availability and compare.'],
      explain: 'What did the leaf do to save water, and how did that affect photosynthesis?',
      answer:
        'The leaf closed its stomata to reduce water loss. With the stomata nearly closed, little CO₂ could enter the leaf, so the Calvin cycle was starved of CO₂ and photosynthesis slowed. Water shortage mainly acts through the stomata, not by running out of water for the light reactions.',
    },
  ],
  'biology/dna-replication': [
    {
      title: 'Two strands, two ways',
      predict: 'Will both new strands be built in one continuous piece?',
      steps: ['In the Replication fork view, press Start and watch the top and bottom new strands.', 'Click the enzymes as they work to read what they do.'],
      explain: 'Which strand is built continuously and which in fragments? Why?',
      answer:
        'The leading strand is built continuously and the lagging strand in short Okazaki fragments. DNA polymerase can only add nucleotides in the 5′→3′ direction. On one template that means following the fork, but on the other it means working away from the fork, one fragment at a time.',
    },
    {
      title: 'The helpers',
      predict: 'Apart from helicase and DNA polymerase, what problems do you think a replication fork must solve?',
      steps: ['Press Reset, then Start.', 'Click the topoisomerase ahead of the fork, a single-strand binding protein, and the sliding clamp ring around DNA polymerase.'],
      explain: 'For each of the three proteins, explain what would go wrong without it.',
      answer:
        'Without topoisomerase, the DNA ahead of the fork would twist too tightly (supercoil) and the fork would stall. Without single-strand binding proteins, the separated strands could re-pair or fold up before being copied. Without the sliding clamp, DNA polymerase would fall off the DNA after adding only a few bases.',
    },
    {
      title: 'Sealing the gaps',
      predict: 'After an Okazaki fragment is made, is the lagging strand finished?',
      steps: ['Watch the lagging strand closely, or lower the Speed.', 'Look for the pink RNA primers, then DNA polymerase I and DNA ligase.'],
      explain: 'What two jobs must happen before neighbouring fragments are one strand?',
      answer:
        'The RNA primer at the start of each fragment must be removed and replaced with DNA (DNA polymerase I in bacteria). Then DNA ligase must seal the nick, joining the sugar-phosphate backbones of the neighbouring fragments.',
    },
    {
      title: 'Test the hypotheses',
      predict: 'If DNA copied itself conservatively (the old molecule staying whole), what would the bands look like after one generation in light nitrogen?',
      steps: ['Choose the Meselson–Stahl experiment view.', 'Try each hypothesis at generations 1 and 2, and compare the two tubes.'],
      explain: 'Which hypothesis matches the observations at both generations? How was each of the others ruled out?',
      answer:
        'Only semi-conservative copying matches both generations. Conservative copying predicts a heavy and a light band after one generation, but only a hybrid band was seen. Dispersive copying predicts a single band at every generation, but after two generations there were two bands (hybrid and light).',
    },
  ],
  'biology/natural-selection': [
    {
      title: 'Be the bird',
      predict: 'If birds hunt on light, lichen-covered bark, which moths will become more common?',
      steps: ['Choose Be the bird and keep the bark light (Clean forest).', 'Play at least four rounds, catching every moth you can spot.', 'Watch the percentage of dark moths on the graph.'],
      explain: 'What happened to the dark moths, and why? Which part of natural selection were you acting out?',
      answer:
        'The dark moths became less common, because they were easier to see on the light bark, so more of them were caught. The pale moths survived and passed on their light alleles. This is differential survival: the variation already existed, and the environment (the hunter) decided which variants survived to breed.',
    },
    {
      title: 'The industrial revolution',
      predict: 'Starting with only 2% dark alleles, how will the population change when soot blackens the trees?',
      steps: ['Choose Watch evolution and press Reset.', 'Press Industrial pollution, then Start, and watch the graph for 100 generations.'],
      explain: 'Describe how quickly the dark form spread, and explain the shape of the curve.',
      answer:
        'The dark form spread slowly at first, then very quickly, then levelled off near 100%. Dark moths were better camouflaged, so they survived and bred more. The rise is slow at first because the dark allele is rare, and it slows again at the end because the light allele survives in heterozygotes.',
    },
    {
      title: 'No hunting, no selection?',
      predict: 'If there are no birds, will the moth population stay exactly the same?',
      steps: ['Choose Watch evolution, set Bird predation to 0% and Population size to 20.', 'Press Save run & restart a few times, running each for about 100 generations.'],
      explain: 'What happened to the dark allele frequency in the small population, and why?',
      answer:
        'It still changed, wandering up and down at random, and in some runs one allele was lost. This is genetic drift: in a small population, chance alone changes allele frequencies, even without selection.',
    },
  ],
  'biology/cellular-respiration': [
    {
      title: 'Sprint!',
      predict: 'When a muscle sprints, can its mitochondria make all the ATP it needs?',
      steps: ['In the Inside the cell view, press Resting, then Sprinting muscle.', 'Compare the ATP bars and watch for lactate.'],
      explain: 'Where did the extra ATP come from during the sprint, and what was the cost?',
      answer:
        'The mitochondria could not supply all the ATP needed, so glycolysis sped up and made extra ATP without oxygen. The extra pyruvate was turned into lactate. Anaerobic respiration is fast but gives far less ATP per glucose (2 instead of about 30–32).',
    },
    {
      title: 'Count the products',
      predict: 'Which stage of aerobic respiration do you think makes the most ATP?',
      steps: ['Choose Stage by stage.', 'Step through glycolysis, the link reaction, the Krebs cycle and the electron transport chain, noting the running tally.'],
      explain: 'Which stage made the most ATP, and what was the job of the NADH made earlier?',
      answer:
        'The electron transport chain made most of the ATP. NADH and FADH₂ from the earlier stages carry electrons to it. Their energy pumps hydrogen ions across the inner mitochondrial membrane, and ATP synthase uses the flow of ions back to make ATP.',
    },
    {
      title: 'Muscle or yeast',
      predict: 'Do yeast and muscle cells make the same products when there is no oxygen?',
      steps: ['Choose Aerobic vs anaerobic.', 'Switch Anaerobic pathway between Animal muscle (lactate) and Yeast (ethanol).'],
      explain: 'Compare the products of the two anaerobic pathways and the ATP they make.',
      answer:
        'Muscle makes lactate, while yeast makes ethanol and carbon dioxide. Both pathways make only the 2 ATP from glycolysis per glucose. Their job is to turn NADH back into NAD⁺, so that glycolysis can keep going.',
    },
  ],
  'biology/mitosis': [
    {
      title: 'Count the chromosomes',
      predict: 'During S phase the DNA is copied. Does the number of chromosomes double too?',
      steps: ['Use Next stage to move from G1 through S phase and G2.', 'Read the chromosome and DNA readouts at each stage.'],
      explain: 'What doubled in S phase, and what stayed the same? When does the chromosome number double?',
      answer:
        'The amount of DNA doubled, because each chromosome was copied into two sister chromatids. The chromosome number stayed the same, because the sisters are still joined. The chromosome number doubles only in anaphase, when the sister chromatids separate.',
    },
    {
      title: 'Line up and split',
      predict: 'What has to happen before the chromosomes can be pulled into two identical sets?',
      steps: ['Step to metaphase, then anaphase, with Show labels on.', 'Watch the spindle fibres and the centrosomes.'],
      explain: 'Describe what happens in metaphase and anaphase.',
      answer:
        'In metaphase, the chromosomes line up at the middle of the cell, each attached to spindle fibres from both poles. In anaphase, the sister chromatids are pulled apart to opposite poles, so each daughter cell gets one copy of every chromosome.',
    },
    {
      title: 'When it goes wrong',
      predict: 'What will happen to the daughter cells if one chromosome fails to separate?',
      steps: ['Turn on Simulate a mistake: one chromosome fails to separate.', 'Step through anaphase to the two daughter cells and count their chromosomes.'],
      explain: 'How many chromosomes does each daughter cell have? Why does this matter?',
      answer:
        'One daughter cell has an extra chromosome (2n + 1) and the other is missing one (2n − 1). This is non-disjunction. Cells with the wrong number of chromosomes often do not work properly.',
    },
    {
      title: 'Mostly waiting',
      predict: 'In a 24-hour cell cycle, which part do you think takes the longest?',
      steps: ['Look at the cell-cycle wheel while moving through the stages.'],
      explain: 'Which phase is longest, and how long is mitosis itself?',
      answer:
        'Interphase takes most of the time. G1 is usually the longest phase (about 11 hours in a typical human cell), while mitosis itself takes only about an hour. This is why most cells seen under a microscope are in interphase.',
    },
  ],
  'biology/meiosis': [
    {
      title: 'From one cell to four',
      predict: 'How many cells will meiosis make from one diploid cell, and how many chromosomes will each have?',
      steps: ['In Meiosis step by step, use Next stage to go through meiosis I and II.', 'Count the cells and chromosomes at the end.'],
      explain: 'Compare the end of meiosis with the start.',
      answer:
        'Meiosis made four cells. Each is haploid, with one chromosome from each pair (half the original number), and they are genetically different from each other and from the parent cell.',
    },
    {
      title: 'Swap the ends',
      predict: 'When during meiosis can homologous chromosomes swap pieces?',
      steps: ['Step to prophase I and watch the homologous pairs.', 'Look for the place where a maternal and a paternal chromatid exchange their ends.'],
      explain: 'What is crossing over, and why does it increase variation?',
      answer:
        'In prophase I, homologous chromosomes pair up and non-sister chromatids exchange matching sections (crossing over). Each resulting chromatid has a new mix of maternal and paternal alleles, so the gametes can carry combinations that neither parent chromosome had.',
    },
    {
      title: 'How many kinds of gamete?',
      predict: 'With 3 pairs of chromosomes and no crossing over, how many different gametes can be made?',
      steps: ['Choose Genetic variation lab, set 3 pairs (2n = 6) and turn Crossing over off.', 'Press New random meiosis and Make 4 gametes many times, counting the different types.'],
      explain: 'How many types did you find? Use this to explain independent assortment.',
      answer:
        'There are 2³ = 8 possible types. Each pair lines up independently in metaphase I, so each pair can send either its maternal or its paternal chromosome to a given gamete. With 23 pairs in humans, that gives 2²³ (about 8.4 million) combinations, even before crossing over.',
    },
  ],
  'biology/mendelian-genetics': [
    {
      title: 'Hide and return',
      predict: 'If a pure-breeding purple plant (PP) is crossed with a white plant (pp), what colour will the offspring be?',
      steps: ['Choose One trait (monohybrid) and press Pure-breeding parents.', 'Read the Punnett square, then press Breed 10.'],
      explain: 'What colour were all the offspring, and what is their genotype? Why?',
      answer:
        'All offspring were purple, with the genotype Pp. Each received P from one parent and p from the other. P is dominant, so one copy is enough to give purple flowers. The white allele is still there, hidden.',
    },
    {
      title: 'The 3 : 1 ratio',
      predict: 'If two Pp plants are crossed, what fraction of the offspring will be white?',
      steps: ['Press Two hybrids (3 : 1).', 'Press Breed 10, then Breed 100, and compare the bred numbers with the predicted ratio.'],
      explain: 'Were the results exactly 3 : 1? Why do larger numbers match the prediction more closely?',
      answer:
        'About a quarter were white (pp). The results were close to 3 : 1 but rarely exact, because each offspring inherits its alleles by chance. With more offspring, random differences average out, so the results get closer to the predicted ratio.',
    },
    {
      title: 'Find a hidden allele',
      predict: 'A purple plant could be PP or Pp. How could crossing it with a white plant tell you which?',
      steps: ['Press Test cross (1 : 1) and breed 100 offspring.', 'Then set Parent 1 to PP and breed again.'],
      explain: 'What results would show that the purple parent is Pp, and what results would show that it is PP?',
      answer:
        'If the purple parent is Pp, about half the offspring are white. If it is PP, all offspring are purple, because every offspring gets a dominant P from that parent. This is called a test cross.',
    },
    {
      title: 'Two traits at once',
      predict: 'Crossing two plants that are both RrYy, how many different kinds of seed will appear, and in what ratio?',
      steps: ['Choose Two traits (dihybrid) and press Two hybrids (9 : 3 : 3 : 1).', 'Breed 100 offspring and compare with the predicted ratio.'],
      explain: 'Which ratio did you get, and what does it tell you about how the two genes are inherited?',
      answer:
        'About 9 round yellow : 3 round green : 3 wrinkled yellow : 1 wrinkled green. This ratio appears when the two genes are inherited independently (independent assortment), which happens when they are on different chromosomes.',
    },
  ],
  'biology/ecosystem-energy-flow': [
    {
      title: 'Where does the energy go?',
      predict: 'What percentage of the energy captured by plants do you think reaches the herbivores?',
      steps: ['In Food web and energy, press Balanced and Start.', 'Read Energy captured by plants, Reaching herbivores and Reaching carnivores.'],
      explain: 'What share of the energy passed to each level? Where did the rest go?',
      answer:
        'In this model, about 18% of plant production reached the herbivores and about 7% of herbivore production reached the carnivores. Most of the energy at each level was lost as heat from respiration, or passed to decomposers in dead matter and waste. This is why food chains rarely have more than four or five levels.',
    },
    {
      title: 'A world without decomposers',
      predict: 'If all the decomposers disappeared, would the plants be affected?',
      steps: ['Press No decomposers and run the simulation for a while.', 'Watch Soil nutrients, Dead matter and Energy captured by plants.'],
      explain: 'What happened to the dead matter, the soil and the plants? Why?',
      answer:
        'Dead matter piled up, soil nutrients fell to almost nothing, and the plants captured far less energy. Decomposers break down dead matter and return nutrients such as nitrogen to the soil. Without them, nutrients stay locked in dead matter, and the plants cannot grow.',
    },
    {
      title: 'Less sunlight',
      predict: 'If the meadow got only half the sunlight, which levels of the food web would be affected?',
      steps: ['Press Half sunlight and run the simulation for a while.', 'Compare the readouts with the Balanced scenario.'],
      explain: 'How did halving the sunlight affect plants, herbivores and carnivores?',
      answer:
        'The plants captured about half as much energy, so less energy passed to the herbivores, and even less to the carnivores. Every level depends on the energy that plants capture from sunlight.',
    },
    {
      title: 'Follow the carbon',
      predict: 'Do carbon atoms flow one way through an ecosystem like energy does, or are they recycled?',
      steps: ['Choose Nutrient cycles and the Carbon cycle.', 'Compare Carbon taken from the air with Carbon returned to the air, then press No decomposers.'],
      explain: 'How is carbon different from energy in an ecosystem?',
      answer:
        'Carbon is recycled. Plants take CO₂ from the air in photosynthesis, and respiration by all organisms, including decomposers, returns it to the air. Energy flows only one way and leaves as heat. Without decomposers, carbon builds up in dead matter instead of returning to the air.',
    },
  ],
};
