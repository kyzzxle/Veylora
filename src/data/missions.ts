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
  'chemistry/atomic-structure': [
    {
      title: 'What decides the element?',
      predict: 'You start with a carbon atom (6 protons, 6 neutrons, 6 electrons). Which particle would you change to turn it into a different element: protons, neutrons or electrons?',
      steps: ['Press the Carbon-12 preset.', 'Add one neutron and watch the element tile, then remove it.', 'Add one electron and watch the tile, then remove it.', 'Add one proton and watch the tile.'],
      explain: 'Which change made a new element, and what did the other two changes make instead?',
      answer:
        'Only adding a proton changed the element: 7 protons is nitrogen. Adding a neutron kept it carbon but made a different isotope (carbon-13, mass number 13). Adding an electron kept it carbon but gave it a charge of −1, making a negative ion. The number of protons (the atomic number) decides the element.',
    },
    {
      title: 'Isotopes of carbon',
      predict: 'Carbon-12 and carbon-14 are both carbon. What do you think is different about them, and will both be stable?',
      steps: ['Press the Carbon-12 preset and read the Nucleus and Mass number readouts.', 'Press the Carbon-14 preset and read the same readouts.'],
      explain: 'Compare the two atoms. What is the same, what is different, and what does this tell you about isotopes?',
      answer:
        'Both have 6 protons and 6 electrons, so both are carbon and behave the same in chemical reactions. Carbon-12 has 6 neutrons and is stable. Carbon-14 has 8 neutrons, mass number 14, and is radioactive. Isotopes are atoms of the same element with different numbers of neutrons; too many or too few neutrons makes a nucleus unstable.',
    },
    {
      title: 'Making ions',
      predict: 'Sodium has 1 electron in its outer shell and chlorine has 7. Will sodium gain or lose electrons to get a full outer shell? What about chlorine?',
      steps: ['Build sodium: 11 protons, 12 neutrons, 11 electrons. Note the electron shells and subshells.', 'Press the Sodium ion Na⁺ preset and compare.', 'Press the Chloride ion Cl⁻ preset and read the shells and charge.'],
      explain: 'Explain why sodium forms a 1+ ion and chlorine forms a 1− ion, using the shell readouts.',
      answer:
        'A sodium atom has shells 2, 8, 1 (1s² 2s² 2p⁶ 3s¹). Losing its single outer electron leaves 2, 8, a full outer shell, with 11 protons and 10 electrons: charge +1. A chlorine atom has 2, 8, 7. Gaining one electron gives 2, 8, 8, a full outer shell, with 17 protons and 18 electrons: charge −1.',
    },
  ],
  'chemistry/acids-and-bases': [
    {
      title: 'Strong acid or weak acid?',
      predict: 'Stomach acid (a strong acid) and vinegar (a weak acid) are each diluted 100 times. Which one will change pH more?',
      steps: ['Choose Stomach acid and note the pH.', 'Move Dilute with water to 100× and note the new pH.', 'Repeat with Vinegar.'],
      explain: 'How much did each pH rise? Explain the difference.',
      answer:
        'Stomach acid rose from pH 1.5 to 3.5, exactly 2 units for a 100× dilution, because a strong acid is fully ionized and [H₃O⁺] simply falls 100 times. Vinegar rose only about 1 unit, from 2.4 to about 3.4. Acetic acid is a weak acid: as it is diluted, a bigger share of its molecules ionize, which partly replaces the lost H₃O⁺.',
    },
    {
      title: 'Buffers resist change',
      predict: 'Blood and black coffee are both diluted 1,000 times. Which one do you think will hold its pH better?',
      steps: ['Choose Blood and dilute it 1,000×. Note the pH change shown in the Neutralization readout.', 'Do the same for Black coffee.', 'Try Baking soda solution as well.'],
      explain: 'Which solutions barely changed? What is a buffer, and why is it important in blood?',
      answer:
        'Blood barely moved (about 7.40 to 7.34) and baking soda solution also stayed close to 8.3, while coffee rose from 5.0 to about 6.3. Blood is buffered by carbonic acid and hydrogencarbonate ions: a weak acid and its conjugate base that mop up added H⁺ or OH⁻. This keeps blood between pH 7.35 and 7.45, which your enzymes and proteins need.',
    },
    {
      title: 'Choosing an indicator for a titration',
      predict: 'You titrate ethanoic acid with sodium hydroxide. Will the equivalence point be at pH 7, below 7 or above 7?',
      steps: ['Switch to Titration and choose Ethanoic (acetic) acid.', 'Add NaOH to 12.5 mL and read the pH.', 'Add NaOH up to 25.0 mL and read the pH.', 'Compare the jump with the HCl titration, then try methyl orange and phenolphthalein near 25 mL.'],
      explain: 'What was the pH half-way and at equivalence? Which indicator should you use, and why?',
      answer:
        'Half-way (12.5 mL) the pH was 4.74, equal to the pKa of ethanoic acid. At equivalence (25.0 mL) it was about 8.7, above 7, because the ethanoate ions left behind are slightly basic. Phenolphthalein changes colour at pH 8.2–10, inside the jump, so it marks the end point. Methyl orange changes at 3.1–4.4, long before equivalence, so it would give a wrong result.',
    },
  ],
  'chemistry/balancing-equations': [
    {
      title: 'Why not change the formula?',
      predict: 'To balance H₂ + O₂ → H₂O, a student writes H₂O₂ on the right. Why is this wrong?',
      steps: ['Choose Making water.', 'Use the + and − buttons to change only the coefficients until every bar matches.', 'Look at the molecules drawn on each side.'],
      explain: 'Write the balanced equation and explain why you may change coefficients but not subscripts.',
      answer:
        '2H₂ + O₂ → 2H₂O. Changing a subscript makes a different substance: H₂O₂ is hydrogen peroxide, not water. Coefficients only change how many molecules there are, so the substances stay the same while the atom counts on both sides become equal (4 H and 2 O on each side).',
    },
    {
      title: 'Burning propane',
      predict: 'Propane (C₃H₈) burns in oxygen to make carbon dioxide and water. Which element should you balance first, and which last?',
      steps: ['Choose Burning propane.', 'Balance carbon first, then hydrogen, then oxygen, checking the bars after each change.', 'Use Hint if you get stuck.'],
      explain: 'Write the balanced equation and explain why oxygen is best left until last.',
      answer:
        'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O. Carbon and hydrogen each appear in only one substance on each side, so they set the coefficients of CO₂ (3) and H₂O (4). Oxygen appears in both products and on its own as O₂, so it is balanced last: 3 × 2 + 4 × 1 = 10 oxygen atoms, which needs 5 O₂.',
    },
    {
      title: 'The odd-oxygen problem',
      predict: 'Ethane (C₂H₆) burns to CO₂ and H₂O. If you balance C and H first, how many oxygen atoms will the right side need, and can O₂ provide that number?',
      steps: ['Choose Burning ethane (challenge).', 'Balance carbon and hydrogen with 1 C₂H₆ and count the oxygen atoms on the right.', 'Find whole-number coefficients that balance everything.'],
      explain: 'What problem did you meet with oxygen, and how did you solve it?',
      answer:
        'With 1 C₂H₆ you need 2CO₂ + 3H₂O, which has 7 oxygen atoms. O₂ comes in pairs, so you would need 3½ O₂, which is not a whole number. Doubling everything fixes it: 2C₂H₆ + 7O₂ → 4CO₂ + 6H₂O, with 4 C, 12 H and 14 O on each side.',
    },
  ],
  'chemistry/chemical-bonding': [
    {
      title: 'Polar bonds, polar molecules',
      predict: 'Water (H₂O) and carbon dioxide (CO₂) both contain polar bonds to oxygen. Will both molecules be polar?',
      steps: ['Choose Water and read the shape, bond angle and polarity.', 'Turn on Show charges and rotate the model.', 'Choose Carbon dioxide and compare.'],
      explain: 'Why is water polar but carbon dioxide non-polar?',
      answer:
        'Water is bent (104.5°) because of the two lone pairs on oxygen, so its two polar O–H bonds do not cancel: the oxygen end is δ− and the hydrogen side is δ+. Carbon dioxide is linear (180°), so its two polar C=O bonds point in opposite directions and cancel out, giving a non-polar molecule.',
    },
    {
      title: 'Lone pairs change the shape',
      predict: 'Methane (CH₄), ammonia (NH₃) and water (H₂O) each have four pairs of electrons around the central atom. Will they all have the same bond angle?',
      steps: ['Choose Methane, then Ammonia, then Water.', 'For each, read the shape and angle readout and count the lone pairs.'],
      explain: 'How does the number of lone pairs affect the bond angle? Explain why.',
      answer:
        'Methane has 0 lone pairs and is tetrahedral (109.5°), ammonia has 1 lone pair and is trigonal pyramidal (107°), and water has 2 lone pairs and is bent (104.5°). Lone pairs repel more strongly than bonding pairs, so each extra lone pair squeezes the bonds a little closer together.',
    },
    {
      title: 'Three kinds of giant structure',
      predict: 'Sodium chloride, diamond and copper are all giant structures. Which do you think conducts electricity as a solid?',
      steps: ['Choose Sodium chloride and read the bonds readout.', 'Choose Diamond and read the bonds readout.', 'Choose Copper and watch the blue particles. Click one.'],
      explain: 'Describe the bonding in each and explain why only copper conducts as a solid.',
      answer:
        'Sodium chloride is ionic: Na⁺ and Cl⁻ ions held by electrostatic attraction. Diamond is giant covalent: every carbon shares electrons in 4 strong covalent bonds. Copper is metallic: positive ions in a sea of delocalised electrons. Only copper has charged particles free to move through the solid, so only copper conducts. Sodium chloride conducts only when melted or dissolved, when its ions can move.',
    },
  ],
  'chemistry/reaction-rates': [
    {
      title: 'Hotter means faster, but why?',
      predict: 'If you raise the temperature from 300 K to 400 K, do you think the rate will go up a little or a lot?',
      steps: ['Press Reset and Start at 300 K. Let the run finish, then press Save run & restart.', 'Set the Temperature to 400 K and run again.', 'Watch the Energy of particles graph and the percentage at the top left as you change the temperature.'],
      explain: 'Use the energy graph to explain why the rate increased.',
      answer:
        'The reaction was much faster at 400 K. At 300 K only about 10% of particles have energy above the activation energy; at 400 K about 20% do. Particles also collide more often because they move faster, but the main reason is that a much larger share of collisions have enough energy to react: the shaded tail of the energy curve beyond Eₐ grows.',
    },
    {
      title: 'Lump or powder?',
      predict: 'The same mass of solid is used as one lump or as a powder. Which will react faster?',
      steps: ['Choose One lump and run to the end. Save the run.', 'Choose Powder and run again.', 'Compare the Exposed solid atoms readout and the two curves on the graph.'],
      explain: 'Explain the difference using collision theory.',
      answer:
        'The powder reacted much faster. Breaking the solid into small pieces exposes many more atoms on the surface, so acid particles hit reactive atoms more often. Only surface atoms can be reached, so more surface area means more collisions per second and a higher rate. The total amount of product is the same in both runs.',
    },
    {
      title: 'What a catalyst does',
      predict: 'A catalyst speeds up a reaction without being used up. Will it make the particles faster?',
      steps: ['At 300 K, read the percentage of particles with enough energy and look at the Eₐ line on the energy graph.', 'Turn on Add a catalyst and look again.', 'Run with and without the catalyst and compare.'],
      explain: 'How did the catalyst change the energy graph, and why did that speed up the reaction?',
      answer:
        'The catalyst did not change the particles’ speeds: the energy curve stayed the same. It moved the activation energy line to a lower energy, so the share of particles with enough energy rose from about 10% to about 38%. More collisions succeed, so the rate increases, and the catalyst itself is not used up.',
    },
  ],
  'chemistry/states-of-matter': [
    {
      title: 'Melting from the inside',
      predict: 'As a solid is heated, what happens to its particles before it melts? Do they speed up, move apart, or both?',
      steps: ['Press the Solid preset.', 'Press Melting and watch the particles, the thermometer and the energy bars.', 'Note the Close neighbours per particle readout before and after melting.'],
      explain: 'Describe what happens to the particles as the solid melts.',
      answer:
        'At first the particles vibrate faster about fixed positions in the lattice. At the melting point they gain enough energy to break out of fixed positions, but they still touch: the number of close neighbours falls only a little. The liquid particles slide past each other, so a liquid flows but has almost the same density as the solid.',
    },
    {
      title: 'Evaporation and boiling',
      predict: 'Evaporation and boiling both turn liquid into gas. What do you think is different about them?',
      steps: ['Press the Liquid preset.', 'Press Evaporation and watch which particles escape.', 'Press the Liquid preset again, then press Boiling and compare.'],
      explain: 'Explain the difference between evaporation and boiling in terms of particles.',
      answer:
        'In evaporation, only the fastest particles at the surface escape, at any temperature below the boiling point, so the liquid slowly turns to gas. In boiling, the whole liquid is hot enough that particles throughout it break free from their neighbours, so it turns to gas quickly at a fixed temperature.',
    },
    {
      title: 'Where does the energy go?',
      predict: 'While a substance is melting or boiling, does its temperature keep rising?',
      steps: ['Press Solid, then Melting. Watch the Motion energy and Separation energy bars.', 'Repeat with Liquid, then Boiling.'],
      explain: 'Which energy bar changes during the change of state? What does this tell you about the temperature?',
      answer:
        'During melting and boiling the energy goes mainly into separating the particles (the separation energy bar grows) rather than making them move faster, so the temperature stays nearly constant until the change of state is complete. This energy is called latent heat.',
    },
  ],
  'chemistry/gas-laws': [
    {
      title: 'Squeezing a gas (Boyle’s law)',
      predict: 'If you halve the volume of a gas at constant temperature, what will happen to its pressure?',
      steps: ['Choose Boyle.', 'Set Volume to 2.5 L and record a point.', 'Set Volume to 1.25 L (as close as you can) and record another point.'],
      explain: 'How did the pressure change? Explain using the particles.',
      answer:
        'The pressure doubled, from about 200 kPa to about 400 kPa, so P × V stayed constant. With half the volume, the same number of particles hit each part of the wall twice as often, so the force on the walls per unit area doubles.',
    },
    {
      title: 'Heating a gas in a fixed container',
      predict: 'A sealed, rigid container of gas is heated from 300 K to 600 K. What will happen to the pressure?',
      steps: ['Choose P–T.', 'Record a point at 300 K.', 'Raise the heater to 600 K, wait for the gas temperature to reach it, and record another point.'],
      explain: 'How did pressure depend on the kelvin temperature? Why must you use kelvin, not °C?',
      answer:
        'The pressure doubled when the kelvin temperature doubled, because the particles move faster and hit the walls harder and more often. Pressure is proportional to absolute temperature, which starts at absolute zero (0 K). In °C the numbers would go from 27 to 327, which is not a doubling, so the law only works in kelvin.',
    },
    {
      title: 'Adding more gas',
      predict: 'If you pump in twice as much gas at the same volume and temperature, what happens to the pressure?',
      steps: ['Choose Explore. Set Volume 2.5 L and Temperature 300 K.', 'Set Amount of gas to 0.20 mol and read the pressure.', 'Set Amount of gas to 0.40 mol and read the pressure again.'],
      explain: 'Use PV = nRT to explain your result.',
      answer:
        'The pressure doubled, from about 200 kPa to about 400 kPa. With V and T fixed, PV = nRT means P is proportional to n. Twice as many particles hit the walls twice as often. Check: P = 0.40 × 8.314 × 300 / 2.5 ≈ 399 kPa.',
    },
  ],
  'chemistry/solutions-and-solubility': [
    {
      title: 'Does temperature always help?',
      predict: 'Will heating the water let much more table salt dissolve, as it does for potassium nitrate?',
      steps: ['Choose Potassium nitrate and read the solubility at 20 °C and at 80 °C.', 'Choose Table salt and read its solubility at 20 °C and at 80 °C.', 'Look at the solubility curve for each.'],
      explain: 'Compare the two salts. What does a solubility curve tell you?',
      answer:
        'Potassium nitrate rises steeply, from about 32 g to about 169 g per 100 g of water between 20 °C and 80 °C. Table salt barely changes, from about 36 g to 38 g. A solubility curve shows the most solute that can dissolve at each temperature; each substance has its own curve, so heating helps some solutes a lot and others hardly at all.',
    },
    {
      title: 'Growing crystals by cooling',
      predict: 'A hot saturated solution of potassium nitrate is cooled from 70 °C to 20 °C. What will happen?',
      steps: ['Choose Potassium nitrate and press Hot saturated solution (70 °C).', 'Lower the Temperature slowly to 20 °C and watch the saturation meter.', 'If no crystals form, press Drop in a seed crystal.'],
      explain: 'Explain what happened, and estimate how much solid came out of the solution.',
      answer:
        'As it cooled, the solubility fell below the amount dissolved, so the solution became supersaturated and then crystals formed. About 138 g dissolves at 70 °C but only about 32 g at 20 °C, so roughly 106 g of crystals came out. Without a seed crystal a clean solution can stay supersaturated for a while, until something starts crystallization.',
    },
    {
      title: 'Concentration and dilution',
      predict: 'If you add more water to a solution without adding solute, what happens to its concentration?',
      steps: ['Choose Table salt at 20 °C with 100 mL of water and add 10 g. Read the concentration readouts.', 'Increase the Water (solvent) to 200 mL and read them again.'],
      explain: 'How did the concentration change, and what stayed the same?',
      answer:
        'The concentration halved, from about 100 g/L to about 50 g/L, because the same 10 g of salt is spread through twice as much water. The amount of dissolved salt stayed the same; only the volume changed.',
    },
  ],
  'chemistry/redox-reactions': [
    {
      title: 'Zinc in copper(II) sulfate',
      predict: 'Zinc metal is placed in blue copper(II) sulfate solution. Which substance will lose electrons and which will gain them?',
      steps: ['Choose Zinc in copper(II) sulfate.', 'Step through 1 Reactants, 2 Electron transfer and 3 Products.', 'Read the oxidation states and the half-equations.'],
      explain: 'Which species was oxidized and which was reduced? What did the sulfate ions do?',
      answer:
        'Zinc atoms lost two electrons each (oxidation state 0 → +2), so zinc was oxidized and is the reducing agent. Copper(II) ions gained those electrons (+2 → 0), so they were reduced and Cu²⁺ is the oxidizing agent. The sulfate ions did not change: they are spectator ions. Remember OIL RIG: Oxidation Is Loss, Reduction Is Gain.',
    },
    {
      title: 'Halogen displacement',
      predict: 'Chlorine water is added to potassium bromide solution. Will chlorine take electrons from bromide ions?',
      steps: ['Choose Chlorine and potassium bromide.', 'Step through the three stages.', 'Turn on Test yourself and answer all four questions, then press Check.'],
      explain: 'Explain which element was oxidized and why this reaction happens.',
      answer:
        'Bromide ions were oxidized (−1 → 0) to bromine, and chlorine was reduced (0 → −1) to chloride ions. Chlorine is the oxidizing agent. It happens because chlorine is more reactive than bromine: it attracts electrons more strongly, so it pulls them from bromide ions. Potassium ions are spectators.',
    },
    {
      title: 'Redox without ions',
      predict: 'When hydrogen burns in oxygen to form water, are electrons fully transferred from one atom to another?',
      steps: ['Choose Hydrogen burning in oxygen.', 'Step through the stages and watch the shared electrons.', 'Read the oxidation states of H and O before and after.'],
      explain: 'Is this a redox reaction? Explain using oxidation states.',
      answer:
        'Yes. No ions form and no electrons fully jump; instead the shared electrons in the O–H bonds are pulled towards the more electronegative oxygen. Oxidation states treat this as if they were transferred: hydrogen goes from 0 to +1 (oxidized) and oxygen from 0 to −2 (reduced). Oxidation states are a bookkeeping tool that lets us spot redox even in covalent reactions.',
    },
  ],
  'chemistry/electrochemistry': [
    {
      title: 'Building a battery',
      predict: 'A zinc half-cell and a copper half-cell are joined. Which metal will be the negative electrode (anode), and what voltage do you expect?',
      steps: ['Choose Galvanic with zinc on the left and copper on the right, both solutions at 1 mol/L.', 'Read the voltmeter and the anode and cathode labels.', 'Watch which way the electrons move in the wire.'],
      explain: 'Explain which metal is the anode, and how the cell voltage is calculated.',
      answer:
        'Zinc is the anode, the negative electrode, because it has the more negative reduction potential (−0.76 V) and is oxidized: Zn → Zn²⁺ + 2e⁻. Electrons flow through the wire to copper, the cathode, where Cu²⁺ + 2e⁻ → Cu. The cell voltage is E(cathode) − E(anode) = 0.34 − (−0.76) = 1.10 V.',
    },
    {
      title: 'Picking the best pair',
      predict: 'Which pair of metals from the list will give the largest voltage?',
      steps: ['Try several pairs of metals in the galvanic cell, keeping both solutions at 1 mol/L.', 'Record the voltage for each pair.'],
      explain: 'Which pair gave the largest voltage, and what rule did you find?',
      answer:
        'Magnesium and silver gave the largest voltage: 0.80 − (−2.37) = 3.17 V. The further apart two metals are in the reactivity series (the bigger the difference in their reduction potentials), the larger the voltage. The more reactive metal is always the anode.',
    },
    {
      title: 'Electrolysis of water',
      predict: 'If you pass electricity through water with a little sulfuric acid, which gases form, and in what ratio?',
      steps: ['Choose Electrolytic and Water (with dilute sulfuric acid).', 'Set the Power supply voltage to 1.0 V and watch, then raise it to 4 V.', 'Compare the amounts of gas at each electrode.'],
      explain: 'Why did nothing happen at low voltage? Which gas formed at each electrode and in what ratio?',
      answer:
        'The reaction is not spontaneous: it needs at least 1.23 V in theory, and in practice extra voltage (about 1.7 V in total in this model) before current flows. So at 1.0 V nothing happened. At 4 V, hydrogen formed at the negative electrode (cathode) and oxygen at the positive electrode (anode), with twice as much hydrogen as oxygen by volume, matching 2H₂O → 2H₂ + O₂.',
    },
  ],
  'physics/projectile-motion': [
    {
      title: 'The best launch angle',
      predict: 'Without air resistance, which launch angle sends a ball the furthest: 30°, 45° or 60°?',
      steps: ['Keep the speed at 20 m/s on Earth with no air resistance.', 'Fire at 30°, 45° and 60°, noting the Range each time.'],
      explain: 'Which angle went furthest? What do you notice about 30° and 60°?',
      answer:
        '45° gave the longest range, 40.77 m. 30° and 60° both landed at about 35.3 m: angles that add up to 90° give the same range, because range = v² sin(2θ) / g and sin 60° = sin 120°. The 60° shot goes higher and stays up longer but moves forward more slowly.',
    },
    {
      title: 'Equal steps across',
      predict: 'As the ball flies, does it move the same distance sideways in each second? What about up and down?',
      steps: ['Fire at 45° and 20 m/s.', 'Look at the ghost balls, drawn at equal time intervals, and the dotted lines below them.', 'Watch the velocity graph under the simulator.'],
      explain: 'Describe the horizontal and the vertical motion separately.',
      answer:
        'The ghost balls are equally spaced sideways, because with no air resistance there is no horizontal force, so vₓ stays constant (14.1 m/s). Vertically they bunch together near the top and spread out again, because gravity changes v_y by 9.81 m/s every second: it falls from +14.1 m/s to 0 at the top and to −14.1 m/s at landing.',
    },
    {
      title: 'Throwing on other worlds',
      predict: 'How far would the same 45°, 20 m/s throw go on the Moon, where gravity is about 1/6 of Earth’s?',
      steps: ['Fire at 45° and 20 m/s on Earth and note the range and flight time.', 'Choose Moon and fire again.', 'Turn on Air resistance and try both worlds again.'],
      explain: 'Compare the results. Why did air resistance change nothing on the Moon?',
      answer:
        'On the Moon the ball went about 247 m in 17.5 s, about 6 times further and longer than on Earth (40.8 m in 2.9 s), because range and flight time are both proportional to 1/g. With air resistance on Earth the ball landed much shorter, but on the Moon nothing changed, because the Moon has no air to push against the ball.',
    },
  ],
  'physics/pendulum': [
    {
      title: 'What sets the period?',
      predict: 'Which of these will change how long one swing takes: the bob’s mass, the string length, or both?',
      steps: ['Measure the period with L = 1.0 m and mass 1.0 kg at 20°.', 'Change the mass to 5.0 kg and measure again.', 'Set the mass back and change the length to 2.0 m.'],
      explain: 'Which change affected the period, and how does the formula explain it?',
      answer:
        'The mass made no difference: both periods were about 2.02 s. Doubling the length raised the period to about 2.85 s, √2 times longer. T = 2π√(L/g) contains the length and gravity but not the mass, because a heavier bob needs more force to accelerate but gravity pulls it harder by the same factor.',
    },
    {
      title: 'Big swings take longer',
      predict: 'Does a pendulum released from 60° take the same time per swing as one released from 10°?',
      steps: ['Set L = 1.0 m and the starting angle to 10°. Read the measured period and both formula readouts.', 'Change the starting angle to 60° and read them again.'],
      explain: 'How close is the simple formula at each angle? Why does it fail for big swings?',
      answer:
        'At 10° the measured period (2.010 s) is within 0.2% of the simple formula (2.006 s). At 60° it is 2.153 s, 7.3% longer, matching the exact-period readout. The simple formula assumes sin θ ≈ θ, which is only true for small angles; at large angles the restoring force is weaker than that, so the swing is slower.',
    },
    {
      title: 'A pendulum on the Moon',
      predict: 'Would a 1 m pendulum clock run fast or slow on the Moon?',
      steps: ['Measure the period of a 1.0 m pendulum on Earth.', 'Switch Gravity to Moon and measure again.'],
      explain: 'Explain the change, and say what it would mean for a pendulum clock.',
      answer:
        'The period rose from about 2.0 s to about 4.9 s, because T = 2π√(L/g) and the Moon’s gravity (1.62 m/s²) is about 1/6 of Earth’s. Each swing takes √6 ≈ 2.5 times longer, so a pendulum clock built on Earth would run slow on the Moon.',
    },
  ],
  'physics/newtons-laws': [
    {
      title: 'Friction that holds',
      predict: 'You push a 10 kg crate on wood with 25 N. Will it move?',
      steps: ['Set the mass to 10 kg and the surface to Wood.', 'Set the applied push to 25 N and press Start.', 'Increase the push in 5 N steps until the crate moves.'],
      explain: 'Why did the crate stay still at 25 N, and at what push did it start to move?',
      answer:
        'At 25 N the crate stayed still: static friction matched the push exactly, so the net force was 0 (Newton’s first law). Static friction can only reach μs × N = 0.3 × 98 ≈ 29 N on wood, so the crate started to move at 30 N. Once it slides, the friction drops to the kinetic value, 0.2 × 98 ≈ 20 N.',
    },
    {
      title: 'Force, mass and acceleration',
      predict: 'If you double the crate’s mass but keep the same push, what happens to the acceleration on ice?',
      steps: ['Choose Ice, a 10 kg crate and a 40 N push. Read the acceleration.', 'Change the mass to 20 kg and read it again.', 'Save each run and compare the velocity graphs.'],
      explain: 'Use F = ma to explain your results.',
      answer:
        'With 10 kg the acceleration was about 3.8 m/s²; with 20 kg it fell to about 1.8 m/s². The net force is the push minus a small amount of friction (40 − 2 ≈ 38 N, and 40 − 3.9 ≈ 36 N), and a = F_net / m, so doubling the mass roughly halves the acceleration. The velocity graph is less steep for the heavier crate.',
    },
    {
      title: 'Action and reaction',
      predict: 'When you push the crate with 40 N, how hard does the crate push back on you?',
      steps: ['Turn on Show action–reaction pair.', 'Try pushes of 20 N, 40 N and −40 N.'],
      explain: 'State Newton’s third law and explain why the two forces do not cancel out.',
      answer:
        'The crate always pushes back on the person with a force of the same size in the opposite direction: 40 N for a 40 N push. This is Newton’s third law. The two forces do not cancel because they act on different objects: one on the crate and one on the person. Only forces on the same object add up to its net force.',
    },
  ],
  'physics/circuits': [
    {
      title: 'Series vs parallel brightness',
      predict: 'Three identical bulbs are connected to a 12 V battery, first in series and then in parallel. In which circuit will each bulb be brighter?',
      steps: ['Choose Series with 12 V and all bulbs at 10 Ω. Read the bulb readouts.', 'Choose Parallel and read them again.'],
      explain: 'Compare the voltage, current and power for each bulb. Why are the parallel bulbs brighter?',
      answer:
        'In series each bulb gets 4 V and 0.4 A (1.6 W), because the 12 V is shared and the total resistance is 30 Ω. In parallel each bulb gets the full 12 V and 1.2 A (14.4 W), nine times the power, so they are much brighter. The battery supplies 3.6 A in parallel, so it would also run down faster.',
    },
    {
      title: 'When one bulb breaks',
      predict: 'If one bulb’s switch is opened, what happens to the other bulbs in a series circuit? In a parallel circuit?',
      steps: ['Choose Series and open Switch 2.', 'Choose Parallel and open Switch 2 again.'],
      explain: 'Explain the difference. Which type of circuit is used for the lights in a house, and why?',
      answer:
        'In series, opening any switch breaks the only path, so all the bulbs go out. In parallel, each bulb has its own path to the battery, so the other two stay on at the same brightness. Houses are wired in parallel so that every appliance gets the full voltage and can be switched on and off on its own.',
    },
    {
      title: 'A combination circuit',
      predict: 'In the combination circuit, bulb 1 is in series with bulbs 2 and 3 in parallel. Which bulb will be brightest?',
      steps: ['Choose Combination with 12 V and all bulbs at 10 Ω.', 'Read the current, voltage and power of each bulb, and the total resistance.'],
      explain: 'Explain the readings using the rules for series and parallel circuits.',
      answer:
        'Bulbs 2 and 3 in parallel act like 5 Ω, so the total resistance is 10 + 5 = 15 Ω and the battery current is 12 / 15 = 0.8 A. All of it goes through bulb 1 (8 V, 6.4 W), so bulb 1 is brightest. The current then splits equally: 0.4 A through each of bulbs 2 and 3, each with 4 V and 1.6 W.',
    },
  ],
  'physics/wave-interference': [
    {
      title: 'Adding two waves',
      predict: 'Two identical waves meet. What will the sum look like if they are in phase? If they are 180° out of phase?',
      steps: ['Use Waves on a string with both amplitudes 1.00 and equal frequencies.', 'Press the In phase (0°) preset and read the resultant amplitude.', 'Press Opposite (180°).'],
      explain: 'Describe constructive and destructive interference using the readouts.',
      answer:
        'In phase, the crests line up and the sum has amplitude 2.00: constructive interference. At 180°, every crest meets a trough and the sum is flat, amplitude 0: destructive interference. At each point the displacements simply add (the principle of superposition).',
    },
    {
      title: 'Standing waves',
      predict: 'What happens when two identical waves travel in opposite directions along a string?',
      steps: ['Choose Wave 2 travels: Opposite way.', 'Press Start and watch the Sum. Look at the N and A markers.', 'Change both frequencies to 1.00 Hz and watch the markers again.'],
      explain: 'Describe the pattern and how far apart the nodes are.',
      answer:
        'The sum no longer travels: it is a standing wave. Nodes (N) never move and antinodes (A) swing between +2 and −2. The nodes are half a wavelength apart: 2.00 units at 0.5 Hz (λ = 4 units) and 1.00 unit at 1.00 Hz (λ = 2 units). Standing waves like this form on guitar strings and in organ pipes.',
    },
    {
      title: 'Fringes in a ripple tank',
      predict: 'Two sources make ripples. Where will the water be calm, and where will it move the most?',
      steps: ['Choose Two-source ripple tank and turn on average intensity.', 'Click a bright band and a dark band to read the path difference.', 'Change the source separation from 3 λ to 5 λ.'],
      explain: 'Explain the bright and dark bands using path difference. What happened when the sources moved apart?',
      answer:
        'Bright bands are where the path difference is a whole number of wavelengths (0, 1λ, 2λ…), so the waves arrive in phase and add. Dark bands are where it is a half number (½λ, 1½λ…), so a crest meets a trough and they cancel. Moving the sources apart made more, narrower bands, because the path difference changes faster across the tank.',
    },
  ],
  'physics/inclined-planes': [
    {
      title: 'When does the block slip?',
      predict: 'A block rests on a ramp with μs = 0.50. At what angle do you think it will start to slide?',
      steps: ['Set μs to 0.50 and the angle to 10°. Watch the State readout.', 'Raise the angle slowly, or press Go to the critical angle.'],
      explain: 'At what angle did it start to slide, and how does that relate to μs?',
      answer:
        'It started to slide at about 26.6°. A block stays still while W∥ ≤ μs N, which means mg sin θ ≤ μs mg cos θ, or tan θ ≤ μs. So the critical angle is tan⁻¹(0.50) = 26.6°. The mass cancels out, so a heavier block slips at the same angle.',
    },
    {
      title: 'Frictionless slide',
      predict: 'On a frictionless 30° slope, will a 20 kg block accelerate faster than a 1 kg block?',
      steps: ['Press Frictionless and set the angle to 30°.', 'Read the acceleration with a mass of 1 kg, then 20 kg.'],
      explain: 'What was the acceleration, and why did mass not matter?',
      answer:
        'Both accelerated at 4.9 m/s² down the slope. The only force along the slope is W∥ = mg sin θ, so a = mg sin θ / m = g sin 30° = 9.81 × 0.5 = 4.9 m/s². A heavier block has a bigger force on it but also more mass to accelerate, by the same factor.',
    },
    {
      title: 'Friction slows the slide',
      predict: 'With friction, will the block slide down a 45° slope faster or slower than without friction?',
      steps: ['Press Wood and set the angle to 45°.', 'Turn on Compare with a frictionless block and run it.'],
      explain: 'Compare the two blocks and explain the difference using the forces.',
      answer:
        'The block with friction slid more slowly. Kinetic friction μk N acts up the slope against the motion, so the net force is mg sin θ − μk mg cos θ and the acceleration is g (sin θ − μk cos θ), less than the frictionless g sin θ.',
    },
  ],
  'physics/fluids-buoyancy': [
    {
      title: 'Float or sink?',
      predict: 'Which will float in water: cork, wood, ice, aluminium? Which will float highest?',
      steps: ['Select object A and try the Cork, Wood, Ice and Aluminium materials in water.', 'Read the State and how much of the object is under the surface.'],
      explain: 'What decides whether an object floats, and how much of it sits under the water?',
      answer:
        'Cork, wood and ice floated; aluminium sank. An object floats if its average density is less than the fluid’s (1,000 kg/m³ for water). The fraction under water equals object density ÷ fluid density: wood at 500 kg/m³ floats half under, while ice at about 917 kg/m³ floats with about 92% under, which is why most of an iceberg is hidden.',
    },
    {
      title: 'Archimedes’ principle',
      predict: 'A 1 L block of aluminium is fully under water. How big is the upward buoyant force on it?',
      steps: ['Give object B a volume of 1.0 L and the Aluminium material, in water.', 'Read the buoyant force, the weight and the displaced volume.'],
      explain: 'How is the buoyant force related to the displaced water? Why does the block still sink?',
      answer:
        'The block displaces 1.0 L of water, which weighs about 9.8 N, and the buoyant force is exactly that: 9.8 N (Archimedes’ principle, B = ρ g V). The block weighs about 26.5 N, so the weight is bigger than the buoyant force and it sinks, although it feels lighter in water.',
    },
    {
      title: 'Pressure increases with depth',
      predict: 'How does the water pressure change as you go deeper? Does the shape of the tank matter?',
      steps: ['Drag the pressure probe to different depths and read the gauge pressure.', 'Change the fluid to Sea water, then Honey, and compare.'],
      explain: 'State the rule you found and explain it.',
      answer:
        'Gauge pressure rose steadily with depth: about 0.98 kPa for every 10 cm in water, following p = ρ g h. Denser fluids give more pressure at the same depth, so sea water and honey gave higher readings. Pressure depends only on depth and density, not on the shape of the container, because it is caused by the weight of fluid above.',
    },
  ],
  'physics/geometric-optics': [
    {
      title: 'Bending into glass',
      predict: 'A ray enters glass from air at 40° to the normal. Will it bend towards or away from the normal?',
      steps: ['Choose Snell’s law with air on top and glass below.', 'Set the angle of incidence to 40° and read the refracted angle.'],
      explain: 'Which way did the ray bend, and how does Snell’s law predict the angle?',
      answer:
        'It bent towards the normal, to about 25.4°, because light slows down in glass. Snell’s law: n₁ sin θ₁ = n₂ sin θ₂, so 1.00 × sin 40° = 1.50 × sin θ₂, giving sin θ₂ = 0.43 and θ₂ ≈ 25.4°.',
    },
    {
      title: 'Total internal reflection',
      predict: 'Light travels from glass into air. What happens if it hits the surface at a very shallow angle?',
      steps: ['Choose Snell’s law and press Swap the media so glass is on top.', 'Increase the angle of incidence slowly from 30° to 60°.'],
      explain: 'At what angle did the light stop leaving the glass? Where is this used?',
      answer:
        'Above the critical angle, about 41.8° for glass (sin θc = 1/1.5), no light leaves: it is all reflected back into the glass. This is total internal reflection. It keeps light trapped inside optical fibres for internet cables, and makes diamonds sparkle, since diamond’s critical angle is only about 24°.',
    },
    {
      title: 'Images in a convex lens',
      predict: 'An object moves closer to a magnifying glass. Will its image get bigger or smaller? Will it ever be upright?',
      steps: ['Choose Lenses with the Converging (convex) lens and a focal length of 15 cm.', 'Press the object distance presets 45 cm, 20 cm and 8 cm in turn.'],
      explain: 'Describe the image each time. Why does a magnifying glass only work close up?',
      answer:
        'At 45 cm the image is real, inverted and half the size, 22.5 cm behind the lens (like a camera). At 20 cm it is real, inverted and 3 times bigger, 60 cm away (like a projector). At 8 cm, inside the focal length, the image is virtual, upright and about 2.1 times bigger: a magnifying glass. Only objects closer than the focal length give an upright, enlarged image.',
    },
  ],
  'physics/momentum-collisions': [
    {
      title: 'Newton’s cradle on ice',
      predict: 'A moving puck hits an identical puck at rest, head-on, in an elastic collision. What will each puck do?',
      steps: ['Choose Elastic and press Hit a still puck.', 'Press Start and read the speeds and the momentum before and after.'],
      explain: 'What happened, and which quantities were conserved?',
      answer:
        'The moving puck stopped dead and the second puck moved off at the same speed, 2 m/s. Total momentum stayed 2.00 kg·m/s and kinetic energy stayed 2.00 J, so both were conserved. With equal masses, the only way to conserve both is for the pucks to swap velocities.',
    },
    {
      title: 'Sticking together',
      predict: 'A 2 kg puck at 2 m/s meets a 1 kg puck coming the other way at 1 m/s, and they stick together. Which way will they move afterwards, and how fast?',
      steps: ['Press Stick together.', 'Run it and read the momentum and kinetic energy before and after.'],
      explain: 'Explain the final speed using momentum, and where did the lost kinetic energy go?',
      answer:
        'Total momentum before is 2 × 2 + 1 × (−1) = 3 kg·m/s, so afterwards the 3 kg pair moves at 1 m/s in the heavy puck’s direction. Kinetic energy fell from 4.5 J to 1.5 J: two-thirds was turned into heat, sound and the work of deforming the pucks. Momentum is conserved in every collision, but kinetic energy only in elastic ones.',
    },
    {
      title: 'Heavy hits light',
      predict: 'A heavy puck hits a light puck at rest. Will the light puck move faster or slower than the heavy one did?',
      steps: ['Choose Elastic and press Heavy hits light.', 'Run it and compare the speeds before and after.'],
      explain: 'Describe what happened and explain it using momentum.',
      answer:
        'The 4 kg puck kept moving forward, slowing only from 1.5 to about 1.17 m/s, while the 0.5 kg puck shot off at about 2.67 m/s, faster than the heavy puck had been going (it can never be more than twice as fast). The momentum the heavy puck loses goes to a much lighter mass, so the light puck needs a high speed to carry it.',
    },
  ],
  'physics/rotational-motion': [
    {
      title: 'Opening a door',
      predict: 'Where should you push on a door to open it most easily: near the hinges or at the handle?',
      steps: ['Choose Torque with a disk. Keep the force at 10 N and φ at 90°.', 'Set r to 0.10 m and read the torque, then r to 0.50 m.', 'Try φ = 45° at r = 0.50 m.'],
      explain: 'How did the torque depend on r and on the angle? Explain why door handles are far from the hinges.',
      answer:
        'At r = 0.10 m the torque was 1.0 N·m; at 0.50 m it was 5.0 N·m, five times more. At 45° it fell to about 3.5 N·m. Torque τ = r F sin φ, so a force far from the axis and at right angles to the radius gives the biggest turning effect. That is why door handles are on the edge, far from the hinges.',
    },
    {
      title: 'Where the mass is matters',
      predict: 'A disk and a ring have the same mass and size. Which will speed up faster with the same torque?',
      steps: ['Choose a Disk and apply the force for a few seconds; note the angular acceleration α.', 'Choose a Ring with the same mass and repeat.'],
      explain: 'Which one had the larger α, and why?',
      answer:
        'The disk sped up twice as fast. The ring has all its mass at the rim, so its moment of inertia I = MR² is twice the disk’s ½MR². Since α = τ / I, the same torque gives the ring half the angular acceleration. Mass far from the axis is harder to spin.',
    },
    {
      title: 'The spinning skater',
      predict: 'A person spins on a stool with arms out, then pulls them in. What happens to the spin?',
      steps: ['Choose Angular momentum and press Give a spin with Arms out.', 'Press Arms in and watch ω and L.', 'Turn on Holding 2 kg dumbbells and repeat.'],
      explain: 'What happened to the spin speed and to the angular momentum? Why?',
      answer:
        'Pulling the arms in made the person spin much faster, while the angular momentum L stayed the same. No outside torque acts, so L = I ω is conserved: bringing mass closer to the axis reduces I, so ω must increase. The dumbbells make the effect bigger, because they move more mass in and out. Figure skaters and divers use exactly this.',
    },
  ],
  'physics/speed-distance-time': [
    {
      title: 'Read the slope',
      predict: 'A walk goes forward at 2 m/s, then stops, then walks back at 1 m/s. Sketch what you think its position–time graph looks like.',
      steps: ['Choose Plan a walk.', 'Set part 1 to 2 m/s, part 2 to 0 m/s and part 3 to −1 m/s.', 'Press Start and compare the graph with your sketch.'],
      explain: 'How does the graph show fast, stopped and going back?',
      answer:
        'The line rises steeply for 4 s (8 m in 4 s, a slope of 2 m/s), is flat for the next 4 s (no change in position) and then slopes down gently (4 m back in 4 s). Steepness is speed, a flat line means standing still, and a line going down means moving back toward the start. The graph is not a picture of the path.',
    },
    {
      title: 'Solve the mystery',
      predict: 'Mystery graph 2 rises, goes flat, then rises more gently. What speeds made it?',
      steps: ['Choose Match the mystery graph and press New mystery graph once.', 'Count how many metres the orange line rises in each 4-second part.', 'Set the three velocities and press Start to check.'],
      explain: 'How did you turn the graph into speeds?',
      answer:
        'It rises 8 m in the first 4 s (2 m/s), is flat for 4 s (0 m/s) and rises 4 m in the last 4 s (1 m/s). Speed is the slope: change in position ÷ change in time. Reading slopes is how scientists get speeds from any position–time graph.',
    },
    {
      title: 'Will A catch B?',
      predict: 'B starts 50 m ahead at 4 m/s and A runs at 6 m/s. Does A win the 100 m race?',
      steps: ['Choose Race: who catches up?', 'Set A to 6 m/s, B to 4 m/s and the head start to 50 m.', 'Press a prediction button and watch where the lines would cross.'],
      explain: 'Why does B win even though A is faster?',
      answer:
        'A gains 6 − 4 = 2 m every second, so closing a 50 m gap takes 25 s. By then A would have run 150 m, but the race is only 100 m. B finishes after (100 − 50) ÷ 4 = 12.5 s and A after 100 ÷ 6 ≈ 16.7 s, so B wins. The lines would only cross beyond the finish line.',
    },
  ],
  'physics/free-fall': [
    {
      title: 'Heavy versus light',
      predict: 'A bowling ball (6 kg) and a feather (3 g) are dropped from 20 m with no air. Which lands first?',
      steps: ['Choose Drop race and set A to Bowling ball and B to Feather.', 'Turn Air resistance off.', 'Press your prediction button and watch.'],
      explain: 'Why does mass not matter without air?',
      answer:
        'They land together after about 2.02 s. Gravity pulls 2,000 times harder on the bowling ball, but it is also 2,000 times harder to speed up, so both gain 9.81 m/s of speed every second. Astronaut David Scott showed this on the airless Moon in 1971 with a hammer and a feather.',
    },
    {
      title: 'It is the air, not the mass',
      predict: 'Turn the air back on and race the flat paper against the crumpled paper. They have exactly the same mass. Which lands first?',
      steps: ['Turn Air resistance on.', 'Set A to Flat paper and B to Crumpled paper.', 'Make your prediction and watch the blue air-push arrows.'],
      explain: 'What makes the difference if the masses are equal?',
      answer:
        'The crumpled paper lands far sooner. Both have the same weight, but the flat sheet has a much bigger area, so the air pushes up on it much harder. Its air push soon equals its weight and it stops speeding up (terminal speed). Differences in falling come from air resistance, which depends on shape and size.',
    },
    {
      title: 'The top of the throw',
      predict: 'A ball is thrown straight up at 20 m/s. At the very top, what are its velocity and its acceleration?',
      steps: ['Choose Throw it straight up and set the throwing speed to 20 m/s.', 'Press Start and pause near the top.', 'Look at the velocity readout, the arrows and the velocity graph.'],
      explain: 'Why does the ball not stay at the top?',
      answer:
        'At the top (after about 2.04 s, 20.4 m up) the velocity is 0, but the acceleration is still 9.81 m/s² downward: the red gravity arrow never changes. The velocity graph is one straight line crossing zero. If the acceleration were zero too, the ball would hang in the air.',
    },
  ],
  'physics/kinetic-potential-energy': [
    {
      title: 'Watch the total',
      predict: 'As the ball rolls down the valley with no friction, what happens to the total energy?',
      steps: ['Choose Valley, start height 6 m, friction none.', 'Press Start and watch the four bars.', 'Pause at the bottom and at the far side.'],
      explain: 'Where did the height energy go at the bottom?',
      answer:
        'The total stays at 2,943 J (for 50 kg from 6 m). At the bottom almost all of it is movement energy; at the far side it is all height energy again, and the ball reaches 6 m. Energy is transferred between forms, never created or destroyed.',
    },
    {
      title: 'Does mass change the speed?',
      predict: 'Will a 100 kg ball be faster at the bottom than a 10 kg ball from the same height?',
      steps: ['Set the mass to 10 kg, press Start and note the speed at the bottom.', 'Set the mass to 100 kg and repeat.'],
      explain: 'Why are the speeds the same when the energies are not?',
      answer:
        'Both reach about √(2 × 9.81 × 6) ≈ 10.8 m/s. The heavier ball has 10 times the height energy, but it also needs 10 times the movement energy for each speed, so the mass cancels: mgh = ½mv² gives v = √(2gh).',
    },
    {
      title: 'Over the hill',
      predict: 'The ball starts at 6 m and the hill is 5.5 m. With friction 0.06, will it get over?',
      steps: ['Choose Over the hill, start height 6 m, hill height 5.5 m.', 'Set friction to 0.06.', 'Press It gets over or It rolls back.'],
      explain: 'Why can starting higher than the hill still fail?',
      answer:
        'It rolls back. Friction turns some energy into heat on the way down and along the flat, so by the time it reaches the hill it has less than the 6 m worth of energy it started with: not enough to climb 5.5 m. That is why a roller coaster’s first hill is the tallest, and why later hills must be lower.',
    },
  ],
  'physics/simple-machines': [
    {
      title: 'The heavier side goes down?',
      predict: 'A 30 kg load is 2 m from the pivot and a 20 kg load is 3 m away on the other side. Which side goes down?',
      steps: ['Choose Seesaw and keep the starting values.', 'Press your prediction button.'],
      explain: 'Why does the lighter load balance the heavier one?',
      answer:
        'It balances. The turning effect is weight × distance: 30 × 2 = 60 on the left and 20 × 3 = 60 on the right. Distance matters as much as weight, which is why a small child sitting at the far end can balance an adult sitting near the middle.',
    },
    {
      title: 'Move the fulcrum',
      predict: 'With a Class 1 lever and a 200 kg rock, where should the fulcrum go to make lifting easiest?',
      steps: ['Choose Lever, Class 1, rock 200 kg.', 'Move the fulcrum from 1.5 m down to 0.3 m.', 'Press Start at each position and compare how far each end moves.'],
      explain: 'What do you give up for the smaller force?',
      answer:
        'The closer the fulcrum is to the rock, the smaller the effort: at 0.3 m the effort arm is 9 times the load arm, so you need about 218 N instead of 1,962 N. But your end of the lever moves 9 times as far as the rock. Effort × distance stays equal to load × distance.',
    },
    {
      title: 'More ropes, more rope',
      predict: 'With 4 supporting ropes, how much rope do you pull to lift a 120 kg crate by 1 m?',
      steps: ['Choose Pulleys, crate 120 kg.', 'Try 1, 2 and 4 supporting ropes, pressing Start each time.', 'Compare the pull and the rope bars.'],
      explain: 'Why does the pull fall while the rope pulled grows?',
      answer:
        'With 4 ropes you pull 4 m of rope with a force of 1,177 ÷ 4 ≈ 294 N. Each of the 4 rope sections holds a quarter of the weight, but each must also shorten by 1 m. Work in (294 N × 4 m) equals work out (1,177 N × 1 m): a machine trades force for distance.',
    },
  ],
  'physics/heat-temperature': [
    {
      title: 'Toward absolute zero',
      predict: 'What will happen to the particles as you lower the temperature to −273 °C?',
      steps: ['Choose What temperature really is and press Start.', 'Slowly drag the temperature down from 200 °C to −273 °C.', 'Watch the particles and the average speed readout.'],
      explain: 'Why can nothing be colder than −273 °C?',
      answer:
        'The particles slow down as the temperature falls (their speed is proportional to the square root of the kelvin temperature), and at −273 °C, which is 0 K, the model’s particles stop. (Real particles keep a tiny, unavoidable jiggle, but they have the least energy they can possibly have.) Temperature measures particle movement energy, and there is no less than the least, so absolute zero is the lowest possible temperature.',
    },
    {
      title: 'Not always halfway',
      predict: '100 g of water at 80 °C is poured into 300 g at 20 °C. Predict the final temperature.',
      steps: ['Choose Mix hot and cold water.', 'Set hot water to 100 g at 80 °C and cold water to 300 g at 20 °C.', 'Set your prediction, then press Start.'],
      explain: 'Why is the answer closer to 20 °C?',
      answer:
        'It settles at 35 °C. The heat lost by the hot water equals the heat gained by the cold water: 100 × 45 = 300 × 15. There is three times as much cold water, so it only needs to warm a third as much as the hot water cools. The final temperature is a weighted average.',
    },
    {
      title: 'Sand versus sea',
      predict: 'Equal masses of water and sand get exactly the same heat. Which gets hotter?',
      steps: ['Choose Heat different materials.', 'Press Start and watch the four thermometers and the graph.', 'Compare the slopes of the water and sand lines.'],
      explain: 'What does this tell you about a beach on a sunny day?',
      answer:
        'The sand warms about 5 times as much as the water, because water’s specific heat capacity (4.18 J/g°C) is about 5 times sand’s (0.83 J/g°C). In the same sunshine, beach sand gets hot quickly while the sea stays cool, and at night the sand cools quickly while the sea stays warm.',
    },
  ],
  'astronomy/orbits-gravity': [
    {
      title: 'Just fast enough to escape',
      predict: 'A planet launched at 140% of circular speed and one launched at 142%: will both fly away, will both come back, or will they do different things?',
      steps: ['Press the “Like a comet” preset (140%) and press Start. Watch the orbit type and period readouts.', 'Press Reset, choose the “Escape” preset (142%) and press Start again.'],
      explain: 'Why does a 2% difference in speed matter so much?',
      answer:
        'At 140% the planet swings far away (about 49 AU) but is still bound: it comes back every 125 years, like a comet. At 142% it escapes for ever. Escape speed is √2 ≈ 141.4% of circular speed: below it the planet’s energy is negative and gravity always wins in the end; above it gravity can only bend its path.',
    },
    {
      title: 'Test Kepler’s third law',
      predict: 'A circular orbit at 1 AU takes 1 year. How long will a circular orbit at 2 AU take: 2 years, about 2.8 years or 4 years?',
      steps: ['Choose the “Circular” preset with the starting distance at 1.0 AU and read the orbital period and the Kepler’s 3rd law readout.', 'Change the starting distance to 2.0 AU and read them again.'],
      explain: 'What pattern links the period and the size of the orbit?',
      answer:
        'At 2 AU the period is 2.83 years, not 2. The readout shows T² = 8.00 and a³ = 8.00: the square of the period equals the cube of the distance (for a Sun-mass star). The farther planet has farther to go and also moves more slowly, so its year is much longer. Mars, at 1.52 AU, takes 1.88 years.',
    },
    {
      title: 'Fast when close, slow when far',
      predict: 'On a stretched orbit, will the planet move at the same speed all the way round?',
      steps: ['Press the “Like Mercury” preset (110%) and make sure “Show equal areas” is on.', 'Press Start and watch the planet and the speed graph for two orbits.', 'Read the speed at the closest and farthest points.'],
      explain: 'How do the speeds and the coloured wedges show Kepler’s second law?',
      answer:
        'The planet moves at about 33 km/s at its closest point (1.00 AU) and only about 21 km/s at its farthest (1.53 AU). Each wedge is swept out in the same time, 1/12 of an orbit, and all wedges have the same area: short and wide near the star, long and thin far away. Equal areas in equal times means faster when closer.',
    },
  ],
  'astronomy/moon-phases': [
    {
      title: 'Half lit, always',
      predict: 'At first quarter we see half a disc. How much of the whole Moon is lit by the Sun at that moment?',
      steps: ['Press the “First quarter” preset.', 'Compare the top-down view with the sky view and read “Lit portion we see”.'],
      explain: 'Why does a half-lit Moon in the sky not mean the Moon is “half lit”?',
      answer:
        'The Sun always lights exactly half of the Moon, the half facing it, as the top-down view shows. At first quarter the Moon is at a right angle to the Sun, so from Earth we see half of that lit half: 50% of the disc we see is bright. Phases come from our viewing angle, not from Earth’s shadow.',
    },
    {
      title: 'When does the Moon rise?',
      predict: 'Does a full moon rise in the evening, at midnight or in the morning?',
      steps: ['Press the “New”, “First quarter”, “Full” and “Third quarter” presets in turn.', 'Write down the “Rises around” and “Best seen” readouts for each.'],
      explain: 'Why does the rise time move later through the month?',
      answer:
        'New moon rises about 6 a.m. with the Sun, first quarter about noon, full moon about 6 p.m. (opposite the Sun, so it rises at sunset and is up all night) and third quarter about midnight. The Moon moves about 12° a day along its orbit, so it rises roughly 50 minutes later each day.',
    },
    {
      title: 'The Moon down under',
      predict: 'Someone in Australia looks at a waxing crescent on the same evening as someone in Canada. Will they see the same shape?',
      steps: ['Set the Moon’s position to about 40° (waxing crescent).', 'Switch the observer’s hemisphere between Northern and Southern and compare the sky view, including the bright crater Tycho.'],
      explain: 'What changes, and why?',
      answer:
        'In the north the crescent is lit on the right; in the south it is lit on the left, and the whole Moon looks upside down (Tycho moves from the bottom to the top). Both people see the same face of the Moon, but they stand “upside down” relative to each other on the round Earth. The amount lit, about 12%, is the same for both.',
    },
  ],
  'astronomy/eclipses': [
    {
      title: 'Why not every month?',
      predict: 'There is a new moon every month. Will every new moon cause a solar eclipse?',
      steps: ['Press the “New moon” preset and the “Side-on (no eclipses)” node preset. Read “Eclipse now” and “Moon’s height”.', 'Now press “Lined up (eclipse season)” and read them again.'],
      explain: 'What has to line up for an eclipse?',
      answer:
        'With the nodes side-on, the new moon passes about 5° above or below the Sun and there is no eclipse. When the line of nodes points at the Sun, the new moon is on Earth’s orbital plane and its shadow hits Earth. The Moon’s orbit is tilted 5.1°, so eclipses only happen in two “eclipse seasons” a year, when a node lines up with the Sun.',
    },
    {
      title: 'Total or ring of fire?',
      predict: 'If the Moon is at its farthest from Earth during a central solar eclipse, will the Sun be completely covered?',
      steps: ['Press “New moon” and “Lined up (eclipse season)”.', 'Set the Moon’s distance to Near and read “Eclipse now” and “Moon’s apparent width”.', 'Change it to Far and read them again.'],
      explain: 'Why can the same alignment give two different kinds of eclipse?',
      answer:
        'When the Moon is near, it looks slightly wider than the Sun (about 0.55° against 0.53°), so it covers the Sun completely: a total eclipse. When it is far, it looks smaller (about 0.49°), so a bright ring of Sun is left around it: an annular, “ring of fire” eclipse. The Moon’s orbit is an ellipse, so its distance changes by about 11%.',
    },
    {
      title: 'A red Moon',
      predict: 'During a total lunar eclipse the Moon is inside Earth’s shadow. Will it vanish completely?',
      steps: ['Press the “Full moon” preset and “Lined up (eclipse season)”.', 'Read “Eclipse now”, then slowly move the Moon’s position a few degrees either side of 180°.'],
      explain: 'What kind of eclipse happens, and why does the Moon still glow?',
      answer:
        'A total lunar eclipse: the full moon passes through Earth’s dark central shadow (the umbra), with partial and penumbral stages either side. It does not vanish, because Earth’s atmosphere bends some sunlight into the shadow, and the air scatters away blue light first, so the Moon glows a coppery red. It is lit by every sunrise and sunset on Earth at once.',
    },
  ],
  'astronomy/seasons': [
    {
      title: 'Is it the distance?',
      predict: 'Is Earth closer to the Sun in the northern summer or in the northern winter?',
      steps: ['Press the “Jun solstice” preset and read the Earth–Sun distance.', 'Press the “Dec solstice” preset and read it again.'],
      explain: 'What does this tell you about the cause of the seasons?',
      answer:
        'Earth is farthest from the Sun in early July (about 152 million km) and closest in early January (about 147 million km), during the northern winter. The 3% change in distance only changes sunlight by about 7%. The seasons are caused by the tilt of Earth’s axis, which is why the two hemispheres have opposite seasons.',
    },
    {
      title: 'Long days, short days',
      predict: 'At latitude 50°N, how much longer is the longest day than the shortest?',
      steps: ['Set the latitude to compare to 50°.', 'Press “Jun solstice” and read the day length and the noon Sun height.', 'Press “Dec solstice” and read them again.'],
      explain: 'Which two effects make summer warmer?',
      answer:
        'In June the day lasts about 16 h 9 min and the noon Sun reaches 63° high; in December the day is only about 7 h 52 min and the Sun reaches just 17°. Longer days give more hours of sunshine, and a higher Sun spreads the same beam over a smaller area. Together they give about 480 W/m² of daily sunlight in June but only about 86 W/m² in December.',
    },
    {
      title: 'A world with no tilt',
      predict: 'If Earth’s axis were not tilted at all, would there still be seasons?',
      steps: ['Press the “No tilt” preset.', 'Press Start and watch the day length and noon Sun height through a whole year.'],
      explain: 'What happens, and what does this show?',
      answer:
        'With no tilt, every place has 12-hour days all year and the noon Sun stays at the same height (40° at latitude 50°). Only the small change in distance remains, so there are almost no seasons. The 23.4° tilt is what causes them: it points each hemisphere toward the Sun for half the year and away for the other half.',
    },
  ],
  'astronomy/tides': [
    {
      title: 'Spring and neap tides',
      predict: 'Will the tides be bigger when the Moon and Sun line up (new and full moon) or when they are at right angles (quarter moons)?',
      steps: ['Press the “Full” preset and read the tidal range.', 'Press “First quarter” and read it again.', 'Try “New” and “Third quarter” too.'],
      explain: 'Why does the alignment matter?',
      answer:
        'At new and full moon the range is about 78 cm (spring tides); at the quarters it is only about 29 cm (neap tides). When the Sun and Moon line up their bulges add together; at right angles the Sun’s bulge partly fills in the Moon’s low tide. “Spring” here means “springing up”, not the season.',
    },
    {
      title: 'Two tides a day',
      predict: 'The Moon passes overhead once a day. How many high tides does the town get each day?',
      steps: ['Choose “Moon only”.', 'Move the time of day at the town through 24 hours and note when the water level is highest.'],
      explain: 'Why are there two high tides, not one?',
      answer:
        'There are two high tides about 12 hours apart: one when the town faces the Moon and one when it faces directly away. Tides come from the difference in the Moon’s pull across Earth: the near side is pulled more than Earth’s centre, and the centre more than the far side, so the oceans stretch into two bulges. (Because the Moon also moves along its orbit, real high tides come every 12 h 25 min.)',
    },
    {
      title: 'Big pull, small tide',
      predict: 'The Sun pulls on Earth about 180 times harder than the Moon does. Is the Sun’s tide bigger or smaller than the Moon’s?',
      steps: ['Choose “Sun only” and read the Sun’s tidal effect.', 'Change the Moon’s distance between Near and Far and watch the tidal range.'],
      explain: 'Why does the much stronger pull make the smaller tide?',
      answer:
        'The Sun’s tidal effect is only about 46% of the Moon’s. Tides depend on how much the pull changes across Earth, which falls off as 1/distance³. The Sun is 389 times farther away, so although it is 27 million times more massive, its pull hardly changes from one side of Earth to the other. The same 1/d³ rule makes a near Moon raise tides about 18% bigger than average.',
    },
  ],
  'astronomy/solar-system': [
    {
      title: 'Mostly empty space',
      predict: 'If you drew the solar system with the planets at their true sizes and distances on one screen, would you still see the planets?',
      steps: ['Look at the “Fit everything” view.', 'Switch to “True scale” and look for the planets.', 'Switch to “Compare sizes”.'],
      explain: 'Why does every poster of the solar system have to cheat?',
      answer:
        'At true scale the planets become specks far smaller than a pixel, so only the markers show where they are; even the Sun is a dot. Earth is about 12,700 km across but 150 million km from the Sun, nearly 12,000 times its own width. Posters enlarge the planets and squash the distances so both fit, which is what “Fit everything” does.',
    },
    {
      title: 'Mercury’s changing distance',
      predict: 'Do the planets stay at the same distance from the Sun all the way round their orbits?',
      steps: ['Choose Mercury under “Follow a planet” and read “Distance from the Sun on this date”.', 'Set the time speed to about 10 days per second, let time run and watch the distance for a few Mercury years.'],
      explain: 'What shape are the orbits?',
      answer:
        'Mercury’s distance swings between about 0.31 AU and 0.47 AU every 88 days, because its orbit is an ellipse with eccentricity 0.21. All planets move on ellipses (Kepler’s first law), but most are nearly circles: Earth’s distance only changes from 0.983 to 1.017 AU. Mars and Mercury have the most stretched orbits.',
    },
    {
      title: 'How old is the light?',
      predict: 'Sunlight takes about 8 minutes to reach Earth. How long does it take to reach Neptune?',
      steps: ['Select Earth and read the average distance readout, including the light travel time.', 'Select Jupiter and then Neptune and read it again.'],
      explain: 'What does this mean for controlling a spacecraft far away?',
      answer:
        'Light takes about 8.3 minutes to reach Earth, about 43 minutes to reach Jupiter and about 4.2 hours to reach Neptune, 30 AU away. Radio signals travel at the speed of light too, so a command to a probe near Neptune takes over 4 hours to arrive and the reply another 4. Spacecraft there have to look after themselves.',
    },
  ],
  'astronomy/stellar-life-cycle': [
    {
      title: 'Big stars die young',
      predict: 'A star 30 times the Sun’s mass has 30 times more fuel. Will it live longer or shorter than the Sun?',
      steps: ['Press “The Sun” and read the time on the main sequence.', 'Press “5 Suns”, then “30 Suns”, and read it each time.'],
      explain: 'Why does more fuel mean a shorter life?',
      answer:
        'The Sun lasts about 10 billion years, a 5-Sun star about 180 million years and a 30-Sun star only about 2 million years. Brightness rises far faster than mass (roughly as M^3.5), so a massive star burns its fuel thousands of times faster. Lifetime falls roughly as M^−2.5.',
    },
    {
      title: 'How it ends',
      predict: 'Will the Sun end its life in a supernova?',
      steps: ['Press “The Sun” and use “Skip to next stage” to follow its whole life. Read “How it ends”.', 'Do the same for “12 Suns” and “30 Suns”.'],
      explain: 'What decides a star’s fate?',
      answer:
        'The Sun becomes a red giant, puffs off a planetary nebula and leaves a white dwarf: no supernova. A 12-Sun star becomes a red supergiant, explodes as a supernova and leaves a neutron star. A 30-Sun star also explodes but its core collapses into a black hole. The starting mass decides everything; the dividing lines are roughly 8 and 20 Suns.',
    },
    {
      title: 'The stars that never die',
      predict: 'Has any red dwarf in the universe ever died of old age?',
      steps: ['Press “Red dwarf” (0.3 Suns) and read the time on the main sequence and “How it ends”.', 'Compare it with the age of the universe, about 13.8 billion years.'],
      explain: 'What does this tell you about red dwarfs?',
      answer:
        'A 0.3-Sun red dwarf stays on the main sequence for about 200 billion years, more than 14 times the age of the universe. So no red dwarf has ever run out of fuel: every one ever born is still shining. They are also the most common stars, about three out of every four in our galaxy.',
    },
  ],
  'astronomy/exoplanet-transits': [
    {
      title: 'Finding a Jupiter or an Earth',
      predict: 'How much dimmer does a Sun-like star get when a Jupiter-sized planet passes in front of it? And an Earth-sized one?',
      steps: ['Choose the Sun-like star and set the planet radius to 11 (about Jupiter). Read the transit depth.', 'Set the planet radius to 1 (Earth) and read it again.'],
      explain: 'Why are Earth-sized planets so hard to find?',
      answer:
        'A Jupiter-sized planet blocks about 1% of the light; an Earth-sized one only about 0.008% (84 parts per million). Depth goes as (planet radius ÷ star radius)², so a planet 11 times smaller blocks 121 times less light. Only space telescopes such as Kepler and TESS can measure such tiny dips.',
    },
    {
      title: 'Small stars help',
      predict: 'Will an Earth-sized planet make a bigger or smaller dip in front of a red dwarf than in front of a Sun-like star?',
      steps: ['Set the planet radius to 1 and choose the red dwarf. Read the transit depth and orbital period.', 'Switch the measurement noise to “Ground telescope” and then “Space telescope” and watch the light curve.'],
      explain: 'Why do astronomers like small stars for finding small planets?',
      answer:
        'The dip is about 11 times deeper (about 0.09%) because the red dwarf is only 0.3 times the Sun’s width. Planets close to red dwarfs also orbit in days, so transits repeat often. Even so, a ground telescope’s noise of about 0.2% hides the dip, while a space telescope can see it: that is how planets such as those around TRAPPIST-1 were found.',
    },
    {
      title: 'Seen edge-on or not at all',
      predict: 'If a planet’s orbit is tilted just a few degrees from edge-on, will we still see it transit?',
      steps: ['Choose the Sun-like star with the default distance (0.05 AU).', 'Lower the orbital inclination from 90° a degree at a time and watch “Seen from Earth?” and the closest approach readout.'],
      explain: 'Why do we miss most planets with this method?',
      answer:
        'The transits stop at about 84°: below that the planet passes above or below the star. A planet is only seen to transit if its orbit is lined up almost edge-on. The chance is roughly the star’s radius divided by the orbit size: about 9% at 0.05 AU but only 0.5% for an Earth-like orbit at 1 AU, so the transit method misses most planets.',
    },
  ],
  'astronomy/cosmic-expansion': [
    {
      title: 'From ultraviolet to blue',
      predict: 'Hydrogen’s Lyman-α line is ultraviolet (121.6 nm). Could we ever see it with visible-light telescopes?',
      steps: ['Choose the Lyman-α line and the “z ≈ 3” preset.', 'Move the light’s journey from 0% to 100% and watch the wavelength and the spectrum.'],
      explain: 'What happened to the light, and why?',
      answer:
        'By the time it arrives the wavelength has stretched about four times to roughly 500 nm, which is visible blue-green light. Space expanded by a factor of 1 + z ≈ 4 while the light travelled, and the light’s waves stretched with it. Astronomers use this to find very distant galaxies: their ultraviolet light arrives as visible light.',
    },
    {
      title: 'How far is “far”?',
      predict: 'Light from a galaxy took 7.8 billion years to reach us. Is the galaxy 7.8 billion light-years away?',
      steps: ['Press the “z ≈ 1” preset.', 'Read the light travel time and “Distance then → today”.'],
      explain: 'Why are there several different “distances”?',
      answer:
        'The light travelled for about 7.8 billion years, but the galaxy was only about 5.4 billion light-years away when the light left and is about 10.9 billion light-years away today. Space kept expanding during the journey, so the distance the light covered is longer than the starting distance, and the galaxy has moved farther away since.',
    },
    {
      title: 'Expansion or motion?',
      predict: 'If a galaxy were simply flying away through space, would its light stretch the same way on its journey?',
      steps: ['Choose a preset and play the light’s journey in “Expanding space”, watching the wavelength.', 'Switch to “Motion through space” and play it again.'],
      explain: 'What is the difference between the two pictures?',
      answer:
        'In expanding space the wavelength stretches gradually, all the way along the journey, in step with space itself. For a galaxy moving through space (the Doppler effect), the light is shifted once when it is emitted and then keeps the same wavelength. Cosmological redshift is the stretching of space, which is why very distant galaxies can have redshifts far above 1.',
    },
  ],
  'astronomy/black-holes': [
    {
      title: 'One star, many images',
      predict: 'What will you see when a black hole passes in front of a distant galaxy?',
      steps: ['Choose “A distant galaxy” and drag the black hole across it.', 'Switch “Lensing on” off and then on again.'],
      explain: 'Where do the extra images come from?',
      answer:
        'With lensing on, the galaxy appears as two distorted images or stretched arcs, and as a full ring when it is exactly behind the black hole. With lensing off you see the real sky: one galaxy. Gravity bends the paths of light passing near the black hole, so light from the same object reaches us along more than one path.',
    },
    {
      title: 'Bigger mass, bigger ring',
      predict: 'If the black hole’s mass is four times larger, will the Einstein ring be four times larger?',
      steps: ['Switch on “Show the Einstein radius”. Set the mass to 5 Suns and read the real Einstein radius.', 'Set the mass to 20 Suns and read it again. Note the Schwarzschild radius too.'],
      explain: 'How do the two sizes grow with mass?',
      answer:
        'The Einstein radius only doubles, from about 6.0 to 11.9 milliarcseconds, because it grows as the square root of the mass. The Schwarzschild radius (the event horizon) grows in direct proportion: from about 15 km to 59 km. Both are tiny: a ring 12 milliarcseconds wide is like a coin seen from 300 km away.',
    },
    {
      title: 'A star that brightens',
      predict: 'If a black hole drifts exactly in front of a single background star, will the star look dimmer or brighter?',
      steps: ['Choose “A single star”.', 'Drag the black hole slowly towards the star and watch the brightness readout and graph.'],
      explain: 'How can astronomers use this to find dark objects?',
      answer:
        'The star gets brighter, not dimmer: about 1.34 times brighter when it is at the Einstein radius and much more when it is almost exactly behind. Lensing focuses extra light toward us. As a dark object drifts past, a background star brightens and fades in a smooth, symmetric curve. This “microlensing” has revealed lone black holes and planets that give off no light.',
    },
  ],
  'mathematics/solving-equations': [
    {
      title: 'Keep it balanced',
      predict: 'On the scale for 2x + 3 = 11, what will happen if you take one cube off the left pan only?',
      steps: ['Choose puzzle 3 · 2x + 3 = 11.', 'Drag one cube off the left pan and watch the scale.', 'Press Undo, then press “− 1 from both” instead.'],
      explain: 'Why must every move be done to both sides?',
      answer:
        'Taking a cube from one side only leaves 2x + 2 on the left and 11 on the right, so the scale tips and the two sides are no longer equal. Taking one from both sides gives 2x + 2 = 10, which is still balanced. An equation is a balanced scale: any move that keeps it balanced is allowed, and that is why we “do the same to both sides”.',
    },
    {
      title: 'The fewest moves',
      predict: 'How few moves do you need to solve 4x + 1 = 2x + 7?',
      steps: ['Choose puzzle 4 · 4x + 1 = 2x + 7.', 'Press “− x from both” twice, then “− 1 from both” once.', 'Choose 2 and press “Divide both sides by”.'],
      explain: 'Why does removing the bags from both sides come first?',
      answer:
        'Three moves are enough. Taking 2 bags from both sides gives 2x + 1 = 7, so all the unknowns are on one side. Taking 1 cube from both sides gives 2x = 6, and dividing both sides by 2 gives x = 3. Check: 4 × 3 + 1 = 13 and 2 × 3 + 7 = 13. Collecting the unknowns on one side first means you only have to divide once at the end.',
    },
    {
      title: 'Guess and check',
      predict: 'For 3x + 2 = x + 12, will x = 4 balance the scale?',
      steps: ['Choose puzzle 5 · 3x + 2 = x + 12.', 'Turn on “Test a guess for x” and set the weight in every bag to 4.', 'Try 5, then solve the puzzle with the buttons to confirm.'],
      explain: 'Why is solving with moves better than guessing?',
      answer:
        'With x = 4 the left pan holds 3 × 4 + 2 = 14 and the right 4 + 12 = 16, so the right side is heavier. With x = 5 both sides hold 17 and the scale balances. Guessing can work for whole numbers, but the moves (− x from both, − 2 from both, divide by 2) find any answer, including fractions, and show why it is the only one.',
    },
  ],
  'mathematics/fractions': [
    {
      title: 'Bigger number, bigger fraction?',
      predict: 'Which is bigger, 1/3 or 1/8? Make your prediction before the models appear.',
      steps: ['Choose the Compare two fractions activity.', 'Set fraction A to 1/3 and fraction B to 1/8.', 'Press A, B or Equal to make your prediction.'],
      explain: 'Why can a bigger denominator mean a smaller fraction?',
      answer:
        '1/3 is bigger. The denominator says how many equal pieces the whole is cut into: cutting a bar into 8 pieces makes each piece much smaller than cutting it into 3. With the same numerator, the fraction with the smaller denominator is always bigger.',
    },
    {
      title: 'The tempting mistake',
      predict: 'A classmate says 1/2 + 1/3 = 2/5. Does that look right?',
      steps: ['Choose Add and subtract and set 1/2 + 1/3.', 'Press Start and watch both bars cut into sixths.', 'Turn on “Show the common mistake”.'],
      explain: 'How can you tell 2/5 is wrong without any rules?',
      answer:
        'The correct answer is 3/6 + 2/6 = 5/6. The mistake gives 2/5 = 0.4, which is less than 1/2 on its own, but adding 1/3 must make the answer bigger. Adding the tops and the bottoms adds pieces of different sizes as if they were the same.',
    },
    {
      title: 'Many names, one point',
      predict: 'If you cut every piece of 2/3 into 4 smaller pieces, what fraction is shaded? Is it a different amount?',
      steps: ['Choose Equivalent fractions and set the fraction to 2/3.', 'Set “Cut every piece into” to 4 and watch the cut.', 'Read the Equivalent and Simplest form readouts.'],
      explain: 'Why do 2/3 and 8/12 land on the same point of the number line?',
      answer:
        'There are 4 times as many pieces, each 4 times smaller, so 2/3 becomes 8/12. The shaded length never changes, so both names mark the same point on the number line. Simplifying 8/12 means dividing the top and bottom by their greatest common factor, 4, which gives 2/3 again.',
    },
  ],
  'mathematics/area-formulas': [
    {
      title: 'Lean it over',
      predict: 'A parallelogram has base 6 and height 4. If you lean it further (more slant), will its area change?',
      steps: ['Choose the parallelogram with base 6 and height 4.', 'Move the slant from 0 to 4 and watch the area and perimeter readouts.', 'Press Start to watch the cut and slide.'],
      explain: 'Why does the area stay the same when the perimeter grows?',
      answer:
        'The area stays 24 square units at every slant, while the perimeter grows from 20 to about 23.3. Cutting the triangle off one end and sliding it to the other always makes the same 6 × 4 rectangle. The slanted sides get longer, but the height, measured straight up, does not change.',
    },
    {
      title: 'Half of what?',
      predict: 'A triangle has base 6 and height 4. Is its area 24, 12 or 10?',
      steps: ['Choose the triangle with base 6 and height 4.', 'Press Start to watch the copy turn.', 'Move the top corner with the slant slider and watch the area.'],
      explain: 'Why is the area half of base × height?',
      answer:
        'The area is 12. The copy, turned half a turn, fits against the triangle to make a parallelogram of area 6 × 4 = 24, and the triangle is exactly half of it. Moving the top corner sideways keeps the same base and height, so the area stays 12.',
    },
    {
      title: 'The best fence',
      predict: 'You have 24 m of fence for a rectangular pen. Which shape holds the most area?',
      steps: ['Choose Challenge: same fence, different areas.', 'Move the width from 1 to 11, or press Start to try them all.'],
      explain: 'Does the same perimeter always give the same area?',
      answer:
        'No. A 1 × 11 pen holds 11 m², a 2 × 10 pen 20 m², and the 6 × 6 square holds the most: 36 m². For a fixed perimeter, the closer a rectangle is to a square, the more area it encloses.',
    },
  ],
  'mathematics/pythagorean-theorem': [
    {
      title: 'Break the theorem',
      predict: 'For a 3-4 triangle, a² + b² = 25. If the angle between a and b is 120° instead of 90°, will c² be more or less than 25?',
      steps: ['Choose Squares on the sides and press 3-4-5.', 'Set the angle to 120°, then to 60°.', 'Compare a² + b² with c² each time.'],
      explain: 'What does this tell you about the converse of the theorem?',
      answer:
        'At 120° the hypotenuse is longer and c² is 37, more than 25. At 60° it is shorter and c² is 13, less than 25. Only at exactly 90° is a² + b² = c². So the comparison works as a test: equal means a right angle, a² + b² bigger means acute, smaller means obtuse.',
    },
    {
      title: 'Count the squares',
      predict: 'For a triangle with legs 5 and 12, how long is the hypotenuse?',
      steps: ['Choose Squares on the sides and press 5-12-13.', 'With “Show unit squares” on, compare the three square areas.'],
      explain: 'How do the areas give the length of c?',
      answer:
        'The squares on the legs hold 25 and 144 unit squares, 169 in total, which is exactly the square on the hypotenuse. The side of a square of area 169 is √169 = 13. The theorem is really about areas: you square, add, and then take the square root.',
    },
    {
      title: 'How high does it reach?',
      predict: 'A 5 m ladder stands with its foot 3 m from a wall. How high does it reach?',
      steps: ['Choose Ladder against a wall and set the length to 5 m.', 'Set the foot distance to 3 m, then to 1.5 m, and read the height and angle.'],
      explain: 'Which position is safer, and why?',
      answer:
        'With the foot 3 m out, the ladder reaches √(25 − 9) = 4 m at an angle of about 53°, too shallow: the foot could slide. With the foot 1.5 m out, it reaches about 4.77 m at about 73°, close to the safe angle of about 75°. The ladder is always the hypotenuse, so the height is found by subtracting squares.',
    },
  ],
  'mathematics/algebra-tiles': [
    {
      title: 'Where does 5x come from?',
      predict: '(x + 3)(x + 2) = x² + ?x + 6. What goes in the middle, and why?',
      steps: ['Choose Expand and set the factors to (x + 3) and (x + 2).', 'Press Start and count the x strips as they appear.'],
      explain: 'Why is the middle number the sum and the last number the product?',
      answer:
        'The rectangle holds 2 strips from the x row and 3 strips from the unit rows, 5x in total, so (x + 3)(x + 2) = x² + 5x + 6. The strips come from two separate edges of the rectangle, so their numbers add; the unit squares fill a 3 × 2 corner, so their numbers multiply.',
    },
    {
      title: 'The vanishing middle',
      predict: 'Expand (x + 3)(x − 3). How many x strips will be left at the end?',
      steps: ['Choose Expand and set a = 3 and b = −3.', 'Press Start and watch the end of the animation.'],
      explain: 'What happened to the x terms?',
      answer:
        'None. There are 3 green strips (+3x) and 3 red strips (−3x), which cancel as 3 zero pairs, leaving x² − 9. Any product (x + a)(x − a) gives x² − a², a difference of two squares.',
    },
    {
      title: 'Find the rectangle',
      predict: 'x² + 7x + 12 can be written as (x + m)(x + n). Which two numbers are m and n?',
      steps: ['Choose Factor and the expression x² + 7x + 12.', 'Change m and n until the needed and yours columns match.'],
      explain: 'How do the unit squares narrow down the choices?',
      answer:
        'm and n are 3 and 4 (in either order). The 12 unit squares must form the corner of the rectangle, so m × n = 12: 1 × 12, 2 × 6 or 3 × 4. Only 3 + 4 gives the 7 strips needed, so x² + 7x + 12 = (x + 3)(x + 4).',
    },
  ],
  'mathematics/graphing-functions': [
    {
      title: 'Move the vertex',
      predict: 'In y = (x − 2)² − 3, where will the lowest point (the vertex) of the parabola be?',
      steps: ['Choose the quadratic parent function.', 'Set h = 2 and k = −3 and read the key feature, intercepts and equation.', 'Follow the dashed arrow from the parent’s vertex to the new one.'],
      explain: 'Why does “x − 2” move the graph to the right, not the left?',
      answer:
        'The vertex moves from (0, 0) to (2, −3), the graph now crosses the y-axis at (0, 1) and the x-axis at about 0.27 and 3.73 (2 ± √3). Inside the brackets, x has to be 2 bigger to give the same value as before, so every point slides 2 to the right. k is added outside, so it moves the graph straight down by 3.',
    },
    {
      title: 'Slopes of a parabola',
      predict: 'For y = x², is the slope the same everywhere, or does it change as x grows?',
      steps: ['Reset, then set the trace point to x = 1, 2 and 3 in turn.', 'Read the slope at the trace point each time and look at the orange tangent line.', 'Try x = −2 as well.'],
      explain: 'What rule links the slope to x?',
      answer:
        'The slopes are 2, 4 and 6, and −4 at x = −2: the slope is always 2x. The tangent gets steeper as you move away from the vertex, where it is flat (slope 0). This rule, “the derivative of x² is 2x”, is the starting point of calculus.',
    },
    {
      title: 'Growth that feeds on itself',
      predict: 'For y = 2ˣ, how does the steepness change as the graph climbs?',
      steps: ['Choose the exponential parent function.', 'Set the trace point to x = 1, then 2, then 3, reading the y-value and the slope each time.', 'Divide each slope by its y-value.'],
      explain: 'What is special about exponential growth?',
      answer:
        'At x = 1, 2 and 3 the heights are 2, 4 and 8 and the slopes are about 1.39, 2.77 and 5.55. The slope divided by the height is always about 0.69 (the natural log of 2): the bigger it gets, the faster it grows. That is why savings with compound interest, and populations with plenty of food, grow faster and faster.',
    },
  ],
  'mathematics/probability': [
    {
      title: 'Luck evens out (slowly)',
      predict: 'If you flip a fair coin 10 times, will you always get 5 heads? What about 1,000 flips?',
      steps: ['Reset, then press +10 and read the experimental probability.', 'Press +1000 and read it again.', 'Look at the running proportion graph and the dotted band.'],
      explain: 'What happens to the gap between experiment and theory as the trials pile up?',
      answer:
        'After 10 flips the proportion of heads is often far from 0.5 (0.3 or 0.7 are common). After 1,000 flips it is usually within about 0.03 of 0.5. The band shows where 95% of runs land: its width shrinks like 1/√n, so 100 times more trials makes the typical error 10 times smaller. This is the law of large numbers.',
    },
    {
      title: 'Why 7 is lucky',
      predict: 'When you roll two dice, are all the totals from 2 to 12 equally likely?',
      steps: ['Choose “Roll two dice” and track the sum 7. Look at the grid of 36 pairs.', 'Press +1000 and compare the bar for 7 with the bars for 2 and 12.', 'Change the sum to track to 2 and read the theoretical probability.'],
      explain: 'Why is 7 the most common total?',
      answer:
        'Six of the 36 equally likely pairs add to 7 (1+6, 2+5, 3+4, 4+3, 5+2, 6+1), so P(7) = 6/36 ≈ 0.167. Only one pair (1+1) gives 2, so P(2) = 1/36 ≈ 0.028. Each die is fair, but the totals are not: the middle totals can be made in more ways. Board games are designed around this.',
    },
    {
      title: 'Spot the unfair coin',
      predict: 'A coin lands heads 70% of the time. After 1,000 flips, how many heads would you expect?',
      steps: ['Choose “Flip a coin” and set the chance of heads to 0.70.', 'Press +1000 and read the expected count, the tracked outcome and the band on the graph.'],
      explain: 'How could you tell a biased coin from a fair one?',
      answer:
        'You expect about 700 heads; most runs give between about 670 and 730. A fair coin would give 470 to 530 almost every time, so 700 heads in 1,000 flips is overwhelming evidence of bias. With only 10 flips, 7 or more heads happens with a fair coin about 1 time in 6, so you could not tell. More data makes the decision clear.',
    },
  ],
  'mathematics/vector-addition': [
    {
      title: 'The 3-4-5 walk',
      predict: 'Walk 3 units east and then 4 units north. How far are you from the start: 7 units or less?',
      steps: ['Set A to magnitude 3, direction 0°, and B to magnitude 4, direction 90°.', 'Read the resultant, its direction and the dot product.'],
      explain: 'Why is the answer not 3 + 4?',
      answer:
        'The resultant is 5 units at about 53°. The two walks are at right angles, so they form a right triangle and Pythagoras applies: √(3² + 4²) = 5. Magnitudes only add up directly when the vectors point the same way. The dot product is 0, which is the sign of two perpendicular vectors.',
    },
    {
      title: 'Same, opposite, sideways',
      predict: 'Two forces of 5 N and 4 N act on a box. What is the largest and smallest total force possible?',
      steps: ['Set A to magnitude 5 and B to magnitude 4.', 'Press “Same direction”, then “Opposite”, then “Perpendicular”, reading |R| each time.'],
      explain: 'What range of totals is possible, and why?',
      answer:
        'Same direction gives 9, opposite gives 1 and perpendicular gives √41 ≈ 6.40. Any angle gives a total between 1 and 9. The total is |A|² + |B|² + 2A·B under a square root, and the dot product A·B goes from +20 (same way) to −20 (opposite), so the angle between the forces decides how much they help or cancel.',
    },
    {
      title: 'Subtracting a vector',
      predict: 'For the starting vectors (A = 5 at 30°, B = 4 at 120°), is A − B longer or shorter than A + B?',
      steps: ['Press Reset and read |R| for A + B.', 'Switch the method to A − B and read |R| again, watching the faint original B.'],
      explain: 'What does subtracting B actually do?',
      answer:
        'Both have length about 6.40, but they point in different directions (about 69° for A + B and about 351°, which is the same as −9°, for A − B). Subtracting B means adding −B, the same arrow turned round. Here A and B are at right angles, so A + B and A − B are the two diagonals of a rectangle, which are always equal in length.',
    },
  ],
  'mathematics/geometry-3d': [
    {
      title: 'Three cones fill a cylinder',
      predict: 'A cone and a cylinder have the same radius and height. How many cones of water would fill the cylinder?',
      steps: ['Choose the cylinder, set r = 3 cm and h = 6 cm and read the volume.', 'Choose the cone with the same r and h and read its volume.'],
      explain: 'What is the ratio, and where does it appear in the formulas?',
      answer:
        'The cylinder holds about 169.6 cm³ and the cone about 56.5 cm³, exactly one third. It takes 3 cones to fill the cylinder, which is the ⅓ in V = ⅓πr²h. The same ⅓ appears for every pyramid compared with the prism it fits in, because the cross-sections shrink steadily to a point.',
    },
    {
      title: 'Euler’s magic number',
      predict: 'For a cube, work out faces − edges + vertices. Will a pyramid give the same answer?',
      steps: ['Choose the cube and read the faces, edges and vertices readout.', 'Do the same for the square-based pyramid, the triangular prism and the tetrahedron.'],
      explain: 'What do you notice?',
      answer:
        'Every one gives F − E + V = 2: cube 6 − 12 + 8, pyramid 5 − 8 + 5, prism 5 − 9 + 6, tetrahedron 4 − 6 + 4. Leonhard Euler showed this holds for every polyhedron without holes. Curved shapes such as spheres and cylinders are not polyhedra, so the rule does not apply to them in the same way.',
    },
    {
      title: 'Double the size',
      predict: 'If you double the side of a cube, does its volume double?',
      steps: ['Choose the cube and set a = 2 cm. Read the volume, surface area and surface per volume.', 'Set a = 4 cm and read them again.'],
      explain: 'Why do big animals and small animals need different body shapes?',
      answer:
        'The volume goes from 8 to 64 cm³ (8 times) and the surface area from 24 to 96 cm² (4 times), so the surface per volume halves from 3 to 1.5. Volume grows as length³ but area only as length². Small animals lose heat fast through their large surface for their size, and elephants need big ears to get rid of heat.',
    },
  ],
  'mathematics/data-visualization': [
    {
      title: 'Pick the right chart',
      predict: 'For monthly rainfall, which chart will show the pattern through the year best: pie, histogram or line?',
      steps: ['Choose the monthly rainfall dataset.', 'Try the pie, histogram and line charts in turn and read the verdict each time.'],
      explain: 'What makes a chart right for a dataset?',
      answer:
        'The line graph (and the bar chart) work; the pie and histogram do not. Rainfall is a sequence over time, so the chart must keep the months in order: a line shows the wet winter and drier summer at a glance. Pies are only for parts of a whole, and histograms throw away the order. Match the chart to the kind of data.',
    },
    {
      title: 'One strange value',
      predict: 'One student scores 3 out of 100. Will the mean or the median change more?',
      steps: ['Choose the test scores dataset and the histogram. Read the average and range.', 'Switch on “Add an unusual value (outlier)” and read them again.'],
      explain: 'Which average is more trustworthy when there are outliers?',
      answer:
        'The mean drops by about 2 marks and the range jumps, but the median hardly moves. The mean uses the size of every value, so one extreme value pulls it; the median only depends on the middle value. That is why house prices and incomes are usually reported as medians.',
    },
    {
      title: 'How to lie with a chart',
      predict: 'Can the same data be made to look dramatic just by changing the axis?',
      steps: ['Choose the monthly rainfall dataset with a bar chart.', 'Switch “Start the y-axis at zero” off and on, comparing the bars for the wettest and driest months.'],
      explain: 'Why does cutting off the bottom of the axis mislead?',
      answer:
        'With the axis starting above zero, the wettest month can look many times wetter than the driest, even though the real difference is only about double. The length of a bar is what our eyes compare, so bar charts must start at zero. Always check the axis before believing a dramatic chart.',
    },
  ],
  'mathematics/calculus': [
    {
      title: 'From secant to tangent',
      predict: 'For f(x) = x³ − 3x, what is the slope of the curve at x = 2?',
      steps: ['Choose the Derivative view with the cubic x³ − a·x and a = 3.', 'Put P at x = 2 and switch on the secant line.', 'Shrink the secant gap h from 1 towards 0 and watch the secant slope.'],
      explain: 'What does the derivative really measure?',
      answer:
        'The secant slope gets closer and closer to 9 as h shrinks (it is 13 at h = 1). The derivative f′(x) = 3x² − 3 gives f′(2) = 9 exactly. A derivative is the limit of the slope between two points as they move together: the slope of the tangent, or the rate of change at one instant.',
    },
    {
      title: 'Rectangles under a curve',
      predict: 'Using rectangles to estimate the area under y = x² from 0 to 3, which is closer: left ends, right ends or midpoints?',
      steps: ['Choose the Integral view with the quadratic (a = 1, b = 0). Set the bounds to a = 0 and b = 3.', 'With n = 4, try the left end, right end and midpoint rules and read the sums.', 'Increase n to 50.'],
      explain: 'How does the estimate approach the exact area?',
      answer:
        'With 4 rectangles the left sum is about 5.91 (too small), the right sum about 12.66 (too big) and the midpoint sum about 8.86, close to the exact area of 9. As n grows, all three approach 9. The integral is the limit of these sums; here ∫₀³ x² dx = 3³/3 = 9.',
    },
    {
      title: 'A hole in the graph',
      predict: 'f(x) = (x² − 1)/(x − 1) cannot be calculated at x = 1 (it would be 0/0). Does it still have a limit there?',
      steps: ['Choose the Limits view and the removable hole function.', 'Set the target to x = 1 and shrink the distance h, watching the values from the left and from the right.'],
      explain: 'What is the difference between a limit and a value?',
      answer:
        'From both sides the values approach 2, so the limit is 2 even though f(1) is undefined. Away from x = 1 the function equals x + 1, with a single missing point. A limit describes where a function is heading, not what happens exactly at the point, which is the key idea behind derivatives.',
    },
  ],
  'mathematics/differential-equations': [
    {
      title: 'Doubling time',
      predict: 'A population grows with k = 0.1 per year. How long until it doubles?',
      steps: ['Choose exponential growth and set N₀ = 10 and k = 0.1.', 'Run it and find when N reaches 20, then when it reaches 40.'],
      explain: 'Why is the doubling time always the same?',
      answer:
        'It doubles about every 6.9 years: 10 → 20 at t ≈ 6.9 and 20 → 40 at t ≈ 13.9. The solution is N = N₀e^(kt), so doubling needs e^(kt) = 2, t = ln 2 ÷ k ≈ 0.693 ÷ 0.1. Because the growth rate is proportional to the amount, every doubling takes the same time. The slope field shows the steepness growing with N.',
    },
    {
      title: 'The best shock absorber',
      predict: 'A car’s suspension is a damped spring. Which settles fastest without bouncing: light, medium or heavy damping?',
      steps: ['Choose the damped spring.', 'Press Underdamped, then Critically damped, then Overdamped, and watch each graph return to zero.'],
      explain: 'Why do engineers aim for critical damping?',
      answer:
        'Underdamped springs overshoot and bounce several times; overdamped ones creep back slowly. Critical damping (b² = 4mk) returns to rest fastest without overshooting. Car shock absorbers and door closers are tuned close to it, slightly underdamped for comfort.',
    },
    {
      title: 'Smaller steps, smaller errors',
      predict: 'Euler’s method follows the slope in small straight steps. If you halve the step size, what happens to the error?',
      steps: ['Choose “Euler’s method and step size” and the decay equation.', 'Set h = 0.5 and read the error at the end, then h = 0.25, then h = 0.1.'],
      explain: 'Why do computers use better methods than Euler’s?',
      answer:
        'Halving h roughly halves the error: Euler’s method is “first order”. Each straight step misses the curve a little, and the misses add up. To get 10 times more accuracy you need 10 times more steps. The other views use RK4, which is fourth order: halving h makes its error about 16 times smaller.',
    },
  ],
  'mathematics/fractals': [
    {
      title: 'Infinite coastline, finite area',
      predict: 'Each step of the Koch snowflake adds more bumps. Will its perimeter and its area both grow for ever?',
      steps: ['Choose the Koch snowflake and set the iteration n from 0 up to 7, reading the perimeter and area each time.', 'Switch on “Mark the bumps added in the last step”.'],
      explain: 'How can a shape have a finite area but an infinite edge?',
      answer:
        'Each step multiplies the perimeter by 4/3, so after 7 steps it is about 7.5 times longer and it grows without limit. The area only adds smaller and smaller triangles and settles at 8/5 of the starting triangle. Real coastlines behave like this: the more finely you measure, the longer they get.',
    },
    {
      title: 'Order from chaos',
      predict: 'Jump halfway towards a randomly chosen corner of a triangle, over and over. Will the dots make a random mess?',
      steps: ['Choose the Sierpinski triangle with the Recursion method and note its shape.', 'Switch to the Chaos game and let the points build up.'],
      explain: 'Why does randomness give the same perfect pattern?',
      answer:
        'The chaos game draws exactly the same Sierpinski triangle. Each jump shrinks the picture by half towards a corner, and those three shrinking maps have only one shape that stays unchanged under all of them. At recursion depth n the triangle has 3ⁿ small triangles covering (3/4)ⁿ of the original area, which tends to zero.',
    },
    {
      title: 'Connected or dust',
      predict: 'Julia sets come from z → z² + c. Will every choice of c give one connected shape?',
      steps: ['Choose Julia sets and try the Rabbit, Dendrite and San Marco presets, looking at the small Mandelbrot map.', 'Try the Dust preset.'],
      explain: 'What does the Mandelbrot set tell you about Julia sets?',
      answer:
        'When c lies inside the Mandelbrot set, the Julia set is one connected piece (Rabbit, San Marco, Dendrite). When c lies outside it, the Julia set shatters into disconnected “dust”. The Mandelbrot set is a map of all the Julia sets: it is exactly the set of c values whose Julia set is connected.',
    },
  ],
  'mathematics/matrices': [
    {
      title: 'Area and the determinant',
      predict: 'A matrix stretches the unit square. Can you predict the new area from the four numbers?',
      steps: ['Open the Area view with the default matrix and read the area and determinant.', 'Set a = 1, b = 2, c = 1.5, d = 3 and watch the square.'],
      explain: 'What does the determinant measure?',
      answer:
        'The default matrix (2, 1; 0, 1.5) has determinant 2 × 1.5 − 1 × 0 = 3, and the square’s area becomes 3. With (1, 2; 1.5, 3) the determinant is 3 − 3 = 0: the square collapses onto a line with no area, and the matrix has no inverse. The determinant is the area scale factor; a negative one also flips the shape over.',
    },
    {
      title: 'Order matters',
      predict: 'Rotating then reflecting a shape: is it the same as reflecting then rotating?',
      steps: ['Open the 2D view and choose a rotation for T₁ and a reflection for T₂.', 'Switch the order between “T₁ first” and “T₂ first” and compare the results.'],
      explain: 'What does this say about multiplying matrices?',
      answer:
        'The two orders usually give different final positions. Applying T₁ then T₂ means multiplying T₂ × T₁, and matrix multiplication is not commutative: AB is usually not equal to BA. In computer graphics and robotics, getting the order of transformations right is essential.',
    },
    {
      title: 'Vectors that keep their direction',
      predict: 'Most vectors change direction when multiplied by a matrix. Are there any that do not?',
      steps: ['Open the Eigen view and set the matrix to a = 2, b = 1, c = 1, d = 2.', 'Move the test vector around and look for directions where it stays on its own line.'],
      explain: 'What are eigenvectors and eigenvalues?',
      answer:
        'Vectors along the line y = x are stretched by 3, and vectors along y = −x keep their length (factor 1); all others are turned. These special directions are the eigenvectors and the stretch factors 3 and 1 are the eigenvalues. Google’s original PageRank, vibration analysis and quantum mechanics all rely on them.',
    },
  ],
  'mathematics/optimization': [
    {
      title: 'The best corner',
      predict: 'In the textbook example, will the best value of Z = 3x + 2y be found inside the shaded region, on an edge, or at a corner?',
      steps: ['Choose the Linear programming lab and press “Textbook example”.', 'Press Start to sweep the level line, or check the corners one by one.'],
      explain: 'Why do linear programs always have a best corner?',
      answer:
        'The best value is Z = 10 at the corner (2, 2); the other corners give 0, 6, 9 and 6. Z grows steadily in one direction, so the last point the sliding level line touches is a corner of the region. That is why only the corners need to be checked: the corner-point method.',
    },
    {
      title: 'What is one more worth?',
      predict: 'If the limit in x + y ≤ 4 is raised to 5, how much does the best Z increase?',
      steps: ['Open “Sensitivity and binding constraints” with the textbook example.', 'Select C1 and raise its limit from 4 to 5, reading the best Z.', 'Try raising C3 (y ≤ 3) instead.'],
      explain: 'What is a shadow price?',
      answer:
        'Raising C1 to 5 moves the best corner to (2, 3) and Z rises from 10 to 12: each extra unit of that resource is worth 2. This is its shadow price. C3 is not binding at the best corner (y = 2 < 3), so loosening it adds nothing: its shadow price is 0. Businesses use this to decide which resources are worth buying more of.',
    },
    {
      title: 'The biggest field',
      predict: 'With 40 m of fence, which rectangle encloses the most area?',
      steps: ['Choose “Fenced field” in the geometric optimization view, with P = 40 m.', 'Move the width x and watch the area graph, or let the search find the top.'],
      explain: 'How does calculus find the answer?',
      answer:
        'The best field is a 10 m × 10 m square with 100 m²; a 5 m × 15 m field only gives 75 m². The area is A = x(20 − x), and its derivative 20 − 2x is zero at x = 10, the top of the curve. A can of fixed volume works the same way: the least metal is used when its height equals its diameter.',
    },
  ],
  'anatomy-physiology/digestive-system': [
    {
      title: 'Where does the energy get in?',
      predict: 'A balanced meal passes through the mouth, stomach, small intestine and large intestine. In which part will most of its energy be absorbed into the blood?',
      steps: ['Choose “Balanced meal” and press Start.', 'Watch the nutrient bars and “Energy absorbed so far” as the food reaches each part of the tract.'],
      explain: 'Why is the small intestine so good at absorbing food?',
      answer:
        'Almost nothing is absorbed in the mouth or stomach. The energy readout jumps in the small intestine and ends at about 463 kcal: 98 % of the carbohydrate and 95 % of the protein and fat get in. Enzymes there finish breaking food into glucose, amino acids, fatty acids and glycerol, and millions of villi give a huge surface for absorbing them.',
    },
    {
      title: 'Why fatty food fills you up',
      predict: 'Will bread or olive oil stay longer in the stomach?',
      steps: ['Choose “Bread”, press Start and read “Time since eating” just as the food enters the small intestine.', 'Press Reset, choose “Olive oil” and repeat.'],
      explain: 'What does fat do to the stomach?',
      answer:
        'Bread leaves the stomach after about 2 h 7 min; olive oil stays until about 3 h 55 min. Fat slows down how fast the stomach empties, so a fatty meal sits there longer and keeps you feeling full. It also has more than twice the energy per gram (9 kcal against 4).',
    },
    {
      title: 'The fibre puzzle',
      predict: 'Human enzymes cannot digest fibre. What do you think happens to the fibre in a slice of bread?',
      steps: ['Choose “Bread” and press Start.', 'Watch the green fibre bar in the small intestine, then in the large intestine.'],
      explain: 'If we cannot digest fibre, why is it good for us?',
      answer:
        'Fibre passes through the small intestine completely intact. In the large intestine, gut bacteria ferment about 30 % of it, and the rest leaves in the faeces. Fibre adds bulk that helps food move along, and it feeds the helpful bacteria in the colon.',
    },
  ],
  'anatomy-physiology/endocrine-system': [
    {
      title: 'Iodine and the goitre',
      predict: 'Without enough iodine the thyroid cannot make thyroxine (T4). Will TSH from the pituitary go up or down?',
      steps: ['Choose the “Thyroid feedback” view.', 'Choose “Iodine deficiency” and press Start. Let a few weeks pass and read T4 and TSH.'],
      explain: 'Why does the thyroid swell?',
      answer:
        'T4 falls to about 62 % of normal while TSH more than doubles, to about 208 %. Low T4 removes the negative feedback brake, so the hypothalamus and pituitary keep calling for more. TSH also makes the thyroid grow, so it swells into a goitre. Adding iodine to salt has made this rare in many countries.',
    },
    {
      title: 'Feedback fights back',
      predict: 'A healthy person takes thyroxine tablets equal to a whole day’s normal output. Will their T4 double?',
      steps: ['Choose the “Thyroid feedback” view with the healthy situation.', 'Set “Thyroxine tablets” to 100 % and press Start. Wait a few weeks and read T4 and TSH.'],
      explain: 'Why does T4 rise less than you might expect?',
      answer:
        'T4 rises to only about 143 %, not 200 %, because TSH drops to about 43 %, so the thyroid makes less of its own. This is negative feedback: the system pushes back against any change. It still cannot fully cancel a large dose, which is why doctors check TSH to fine-tune thyroid tablets.',
    },
    {
      title: 'Two kinds of diabetes',
      predict: 'After the same meal, whose blood glucose will go highest: no diabetes, type 1 or type 2?',
      steps: ['Choose the “Blood glucose” view and press Start.', 'For each person, press “Eat a meal” and watch the graph for about two hours.', 'With type 1 diabetes, press “Inject insulin”.'],
      explain: 'How are type 1 and type 2 different?',
      answer:
        'Without diabetes, glucose peaks just under 8 mmol/L and is back below 6 within two hours. Type 2 starts at about 7 and climbs to about 13, falling back slowly, because cells respond weakly to insulin and the pancreas cannot make enough extra. Type 1 starts higher still and keeps climbing, to about 15, because almost no insulin is made. Only an insulin injection brings it down.',
    },
  ],
  'anatomy-physiology/heart-circulation': [
    {
      title: 'How much blood does the heart pump?',
      predict: 'Asleep, resting or running: how many litres of blood does the heart pump each minute?',
      steps: ['Press Asleep, Resting and Running in turn.', 'Read the heart rate and “Cardiac output” each time.'],
      explain: 'How does the heart pump more when you exercise?',
      answer:
        'Asleep: 55 beats × 75 mL = about 4.1 L per minute. Resting: 72 × 70 mL = 5.0 L. Running: 150 × 110 mL = about 16.5 L, more than three times as much. Cardiac output = heart rate × stroke volume, and during exercise both rise. At rest, your whole blood volume (about 5 L) goes round your body about once a minute.',
    },
    {
      title: 'Follow one blood cell',
      predict: 'Starting in the body, how many times does a red blood cell pass through the heart before it returns to the body?',
      steps: ['Turn on “Follow one blood cell” and “Slow motion”.', 'Watch the ringed cell and read “Tracked cell is in” as it moves.'],
      explain: 'Why do we have a double circulation?',
      answer:
        'Twice. Vena cava → right atrium → right ventricle → pulmonary artery → lungs → pulmonary vein → left atrium → left ventricle → aorta → body. The right side pumps blood gently to the lungs to collect oxygen; the left side then pumps it hard enough to reach the whole body. That is why the left ventricle has the thickest wall.',
    },
    {
      title: 'Valves in slow motion',
      predict: 'When the ventricles squeeze, which valves will be open and which closed?',
      steps: ['Turn on “Slow motion”.', 'Watch the valves and read “Phase of the heartbeat” through several beats.'],
      explain: 'What makes the “lub-dub” sound?',
      answer:
        'When the ventricles squeeze, the tricuspid and mitral valves shut so blood cannot go back into the atria, and the pulmonary and aortic valves open to let it out. When the ventricles relax, it is the other way round. The “lub” is the tricuspid and mitral valves closing, and the “dub” is the pulmonary and aortic valves closing.',
    },
  ],
  'anatomy-physiology/immune-system': [
    {
      title: 'The first line and the second',
      predict: 'When bacteria get into a cut, which cells arrive first: phagocytes or antibody-making B cells?',
      steps: ['Choose “Fight an infection” with bacteria at the starting dose of 20.', 'Press “Introduce pathogen” and read the notes and readouts each day.'],
      explain: 'Why do we need both kinds of immunity?',
      answer:
        'Phagocytes arrive within hours (innate immunity), causing inflammation and a slight fever, and they hold the bacteria back. Antibodies only build up after several days, because the few B and T cells that recognise this pathogen must first multiply (adaptive immunity). The infection is cleared around day 12. Innate immunity is fast but general; adaptive immunity is slow the first time but precisely targeted.',
    },
    {
      title: 'Why vaccines work',
      predict: 'If the same bacteria get in a second time, how much sooner will they be cleared?',
      steps: ['After the first infection clears, press “Introduce pathogen” again (memory cells are now present).', 'Compare the day it is cleared and the highest pathogen count with the first time.'],
      explain: 'What do memory cells change?',
      answer:
        'The second infection is cleared in about 3 days instead of about 12, and the bacteria only reach about a quarter of their first peak. Memory B and T cells are ready from the start, so antibodies rise within days. A vaccine gives you these memory cells without having to catch the disease first.',
    },
    {
      title: 'Primary and secondary responses',
      predict: 'Compared with the first exposure, will the second antibody response be bigger, faster, or both?',
      steps: ['Open “Primary vs secondary”.', 'Read the antibody peaks and how much higher and sooner the second one is. Try the virus too.'],
      explain: 'Why does the graph look like this in textbooks?',
      answer:
        'Both. For bacteria, the first antibody peak comes about 12 days after exposure; the second comes about 6 days after, and is about 20 times higher. Memory cells start the second response from a much larger number of ready cells, which also multiply faster. The pathogen barely gets a chance to multiply, so you usually do not even feel ill.',
    },
  ],
  'anatomy-physiology/muscular-system': [
    {
      title: 'Muscles only pull',
      predict: 'Which muscle straightens your elbow, if the biceps bends it?',
      steps: ['Choose the Movements view and the elbow.', 'Press Start and watch the red working muscles and the blue opposing muscles swap as the arm bends and straightens.'],
      explain: 'Why do muscles work in pairs?',
      answer:
        'The triceps (with the small anconeus) straightens the elbow, while the biceps, brachialis and brachioradialis bend it. A muscle can only shorten and pull; it cannot push. So every joint needs muscles on opposite sides: an antagonistic pair. When one works, the other relaxes and is stretched.',
    },
    {
      title: 'A heavy lever',
      predict: 'You hold a 5 kg weight (about 49 N) with your elbow bent at 90°. How hard must your biceps and its partners pull?',
      steps: ['In the Movements view, choose the elbow and set the weight in the hand to 5 kg.', 'Move the joint to 90° and read “Flexor pull needed to hold still”.'],
      explain: 'Why is the pull so large?',
      answer:
        'About 455 N, roughly 9 times the weight. The flexors attach only about 4 cm from the elbow, while the weight is about 33 cm away in the hand. The forearm is a third-class lever: the muscle pays with a much bigger force, but a small shortening gives the hand a large, fast movement.',
    },
    {
      title: 'Twitches, tetanus and rigor',
      predict: 'A single nerve impulse gives a quick twitch. What happens when impulses come 50 times a second?',
      steps: ['Open “Inside a fibre” and press “Single stimulus”.', 'Turn on repeated stimulation, press Start and raise the rate from 5 to 50.', 'Finally, turn off “ATP available”.'],
      explain: 'What is ATP needed for?',
      answer:
        'At 5 per second you see separate twitches; faster impulses add together (summation) until, at about 30 per second and above, the force is smooth and maximal: fused tetanus. Without ATP, myosin heads cannot let go of actin and calcium cannot be pumped away, so the fibre locks: rigor. This is the cause of rigor mortis after death.',
    },
  ],
  'anatomy-physiology/neuron-firing': [
    {
      title: 'All or nothing',
      predict: 'If you double the stimulus, will the action potential be twice as tall?',
      steps: ['Set a single pulse of 1 ms and press Stimulate at a strength of 6.5, then 7.', 'Try a strength of 20 and compare the height of the spike.'],
      explain: 'What does “threshold” mean?',
      answer:
        'At 6.5 nothing happens; at 7 the neuron fires, peaking at about +35 mV. At 20 the spike peaks at about +41 mV: almost exactly the same. Once the membrane reaches threshold, Na⁺ channels open in a runaway loop and the spike always runs its full course. Neurons signal stronger stimuli by firing more often, not by firing bigger spikes.',
    },
    {
      title: 'Blocking the channels',
      predict: 'Tetrodotoxin (TTX, the pufferfish poison) blocks Na⁺ channels. Can the neuron still fire?',
      steps: ['Turn on “Block Na⁺ channels (TTX)” and press Stimulate with a strong pulse.', 'Turn TTX off, turn on “Block K⁺ channels (TEA)” and stimulate again.'],
      explain: 'What does each ion do in an action potential?',
      answer:
        'With TTX there is no spike at all: the inrush of Na⁺ is what makes the membrane shoot up to positive values. With TEA the spike still rises, but the membrane cannot get back down: it stays stuck at about −15 mV, because K⁺ flowing out is what brings it back to rest. Turn TEA off and it recovers. TTX is so dangerous because it stops nerves, including those to the breathing muscles, from firing.',
    },
    {
      title: 'Myelin speeds it up',
      predict: 'How much faster does a signal travel along a myelinated axon?',
      steps: ['Press Start and Stimulate, and watch the signal travel along the axon.', 'Turn on “Myelinated axon” and repeat, reading the conduction speed each time.'],
      explain: 'Why does myelin help?',
      answer:
        'About 2 m/s without myelin and about 60 m/s with it, roughly 30 times faster. Myelin insulates the axon, so the signal jumps from one gap (node of Ranvier) to the next instead of travelling continuously: saltatory conduction. In multiple sclerosis myelin is damaged, which slows or blocks signals.',
    },
  ],
  'anatomy-physiology/reproductive-system': [
    {
      title: 'The trigger for ovulation',
      predict: 'Which hormone is highest just as the egg is released on day 14?',
      steps: ['Open the “Menstrual cycle” view.', 'Move the day to 3, 12, 14 and 21, reading “Highest hormone now” and the phase each time.'],
      explain: 'How do the hormones take turns?',
      answer:
        'FSH is highest on day 3, helping a follicle grow. That follicle makes oestrogen, which is highest by day 12. High oestrogen then triggers a sudden surge of LH, the highest hormone on day 14, which makes the follicle release the egg. By day 21 the empty follicle (corpus luteum) is making lots of progesterone.',
    },
    {
      title: 'Keeping the lining',
      predict: 'If an embryo implants, what has to happen to progesterone for the uterine lining to stay?',
      steps: ['In the “Menstrual cycle” view, press Start and watch the lining and progesterone through days 21–28.', 'Turn on “A fertilised egg implants (pregnancy)” and watch again.'],
      explain: 'What does hCG do?',
      answer:
        'Without a pregnancy, the corpus luteum breaks down, progesterone falls and the lining is shed as a period. With a pregnancy, the embryo releases hCG, which keeps the corpus luteum making progesterone, so the lining stays thick and no period happens. Pregnancy tests detect hCG.',
    },
    {
      title: 'The first ten days',
      predict: 'How many days after fertilisation does the embryo start to implant in the uterus?',
      steps: ['Open the “Fertilisation” view and press Start.', 'Read the stage, number of cells and where it is on days 1, 4, 5 and 6.'],
      explain: 'Why does the embryo need to reach the uterus first?',
      answer:
        'Day 1: two cells. Day 4: a morula of about 16–32 cells reaches the uterus. Day 5: a hollow blastocyst of about 100 cells. Implantation begins around day 6. The embryo divides without growing as it moves along the fallopian tube; it must reach the thick uterine lining, which supplies it with food and later forms the placenta with it.',
    },
  ],
  'anatomy-physiology/respiratory-system': [
    {
      title: 'How breathing in works',
      predict: 'When the diaphragm contracts, does the pressure inside the lungs go up or down?',
      steps: ['Turn on “Control the diaphragm yourself”.', 'Slowly raise “Diaphragm contraction” and watch the diaphragm, the lung volume and the pressure in the lungs.'],
      explain: 'Why does air flow in?',
      answer:
        'Down. The diaphragm flattens and moves down, the chest gets bigger and the lungs expand, so the pressure inside drops slightly below the outside air. Air flows from high pressure to low, so it rushes in. When the diaphragm relaxes the lungs spring back, the pressure rises above outside and air flows out.',
    },
    {
      title: 'Breathing during exercise',
      predict: 'During exercise your muscles use about eight times more oxygen. Will your blood oxygen level fall?',
      steps: ['Choose “Resting” and wait a few breaths, reading Ventilation, blood oxygen saturation and carbon dioxide.', 'Choose “Exercise” and wait for the readings to settle.'],
      explain: 'How does the body keep the blood gases steady?',
      answer:
        'Ventilation rises from about 6 to about 36 L per minute, because breaths get faster and deeper. Blood oxygen stays at about 96–97 % and carbon dioxide at about 42 mmHg. The brain senses carbon dioxide and adjusts breathing to match how much the muscles make, so the blood gases hardly change.',
    },
    {
      title: 'Thin air and narrow airways',
      predict: 'At 4,000 m the air is still 21 % oxygen. Will your blood oxygen saturation still be about 97 %?',
      steps: ['Choose “High altitude” and wait for the readings to settle.', 'Then choose “Asthma attack” and compare the air moved per breath.'],
      explain: 'Why does each situation lower oxygen in a different way?',
      answer:
        'At altitude saturation falls to about 85 %, even though you breathe more: the air pressure is lower, so each breath holds less oxygen. Breathing harder blows off carbon dioxide (about 25 mmHg). In asthma, the muscles try to draw in 700 mL, but narrowed airways let only about 390 mL move. Saturation falls to about 94 %, because some parts of the lungs get little air.',
    },
  ],
  'anatomy-physiology/skeletal-system': [
    {
      title: 'Two skeletons in one',
      predict: 'The skull, spine, ribs and sternum form the axial skeleton. Does it have more bones than the limbs and their girdles?',
      steps: ['Set “Colour the bones” to “By division”.', 'Rotate the skeleton and click bones in each colour, reading their division.'],
      explain: 'What does each division do?',
      answer:
        'No: the axial skeleton has 80 bones and the appendicular skeleton (arms, legs, shoulder girdles and pelvis) has 126, making 206. The hands and feet alone contain 106 of them. The axial skeleton protects the brain, spinal cord, heart and lungs; the appendicular skeleton lets us move and handle things.',
    },
    {
      title: 'Shoulder against hip',
      predict: 'The shoulder and hip are both ball-and-socket joints. Which is more mobile?',
      steps: ['Choose the Joints activity.', 'Select the shoulder, then the hip, and read about each one.'],
      explain: 'Why is there a trade-off?',
      answer:
        'The shoulder is more mobile because its socket is shallow, but that also makes it the large joint that dislocates most often; muscles and ligaments have to hold it together. The hip’s socket is deep, so it is very stable for carrying body weight but moves less. Mobility and stability pull in opposite directions.',
    },
    {
      title: 'Hinge or pivot?',
      predict: 'Bending your elbow and turning your palm both happen near the elbow. Are they the same kind of joint?',
      steps: ['Choose the Move activity.', 'Use “Bend the elbow”, then “Turn the palm”, watching the radius and ulna.'],
      explain: 'How can two different movements happen at one place?',
      answer:
        'No. Bending the elbow uses a hinge joint, where the ulna moves in one plane only. Turning the palm uses pivot joints: the radius rotates around the ulna at both ends of the forearm. The two forearm bones make both movements possible.',
    },
  ],
  'anatomy-physiology/urinary-system': [
    {
      title: 'Thirsty or full of water',
      predict: 'Will the kidneys filter less blood when you are dehydrated?',
      steps: ['Press “Dehydrated” and read the urine produced, its concentration, the filtration rate and ADH.', 'Press “Drank a lot” and compare.'],
      explain: 'How do the kidneys save water?',
      answer:
        'The filtration rate stays at 125 mL/min (180 L a day) either way. What changes is reabsorption. Dehydrated: ADH is at 100 %, so the collecting ducts reabsorb almost all the water, giving only about 0.6 L of dark urine a day at 1,200 mOsm/kg. After drinking a lot, ADH falls to about 16 %, giving about 4 L of pale urine at about 175 mOsm/kg.',
    },
    {
      title: 'Sugar in the urine',
      predict: 'Normally no glucose appears in urine. Will it appear when blood glucose is high?',
      steps: ['Press “Normal day” and read “Glucose in urine”.', 'Press “High blood sugar” (16 mmol/L) and read it again, with the urine volume.'],
      explain: 'Why does high blood sugar make people thirsty?',
      answer:
        'Yes: about 194 g of glucose a day, and urine rises to about 5.1 L a day. The tubules can only reabsorb glucose up to a limit, reached at about 10 mmol/L. Above that, glucose stays in the urine and pulls water with it. Glucose in the urine, lots of urine and thirst are classic signs of diabetes.',
    },
    {
      title: 'Pressure and filtering',
      predict: 'If mean blood pressure falls from 93 to 80 mmHg, will the kidneys filter less?',
      steps: ['Press “Normal day”, then move “Blood pressure (mean)” to 80 and read the filtration rate.', 'Press “Low blood pressure” (60 mmHg) and read it again.'],
      explain: 'What is autoregulation?',
      answer:
        'At 80 mmHg the filtration rate barely changes (about 123 mL/min), because the kidney’s small arteries widen or narrow to keep the pressure in the glomeruli steady (autoregulation). At 60 mmHg this can no longer keep up, and filtration falls to about 61 mL/min. This is why very low blood pressure, as in severe blood loss, can damage the kidneys.',
    },
  ],
  'zoology/animal-adaptations': [
    {
      title: 'Built for the Arctic',
      predict: 'The starting animal (medium fur, large ears, brown coat, eats seeds) has about a 1 % chance of surviving a year on the tundra. Which change will help it most?',
      steps: ['Press Reset and read the four bars and “Survive the year”.', 'Change one trait at a time: Fur to Thick, Ears to Small, Coat colour to White, Diet to Meat. Watch which bar each change fixes.', 'Press “Show a well-adapted animal” and read the survival chance.'],
      explain: 'Why does a successful Arctic animal need several adaptations at once?',
      answer:
        'At first the animal is far too cold (about 10 %), finds little food (13 %) and stands out to predators (60 %), so survival is only about 1 %. Thick fur and small ears fix the temperature, a white coat fixes hiding, and a meat diet fixes food. The well-adapted animal survives about 70 % of years. Survival is the product of all four scores, so one weak area drags the whole animal down: like an Arctic fox, it needs all its adaptations together.',
    },
    {
      title: 'Big ears in the desert',
      predict: 'In a hot desert by day, will large ears help or hurt?',
      steps: ['Choose Desert, press “Show a well-adapted animal”, then turn off “Active at night”.', 'Read the temperature bar with Ears set to Large.', 'Switch Ears to Small and read it again.'],
      explain: 'How do large ears help a fennec fox?',
      answer:
        'With large ears the temperature score is about 90 %; with small ears it falls to about 51 %, and survival drops from about 34 % to 19 %. Large, thin ears are full of blood vessels and give the body a bigger surface to lose heat from. This is Allen’s rule: animals in hot places tend to have longer ears and limbs, while Arctic animals have small ones to save heat.',
    },
    {
      title: 'Sleep through the winter',
      predict: 'Hibernation saves energy in a cold winter. Is it still a good idea when the winter is mild?',
      steps: ['Choose Forest and press “Show a well-adapted animal” (it hibernates). Read the food bar and survival.', 'Turn off “Hibernates in winter” and read them again.', 'Turn hibernation back on, set Temperature to 15 °C, and compare with and without hibernation.'],
      explain: 'When does hibernating pay off?',
      answer:
        'At 8 °C hibernating helps: food rises from about 64 % to 75 % and survival from about 58 % to 68 %, because the animal sleeps through the lean winter instead of searching for scarce food. At 15 °C there is no hard winter, so hibernating wastes feeding time: survival is about 44 % with it and 52 % without. An adaptation helps only in the conditions it evolved for.',
    },
  ],
  'zoology/animal-behavior': [
    {
      title: 'Time to fly south',
      predict: 'What will make the songbirds migrate: cold weather or shorter days?',
      steps: ['Choose Habitat. Set Temperature to 18 °C and lower Daylight hours to 10.', 'Watch what the flock does, then raise Daylight hours to 14 again.', 'Now keep the days at 14 hours and lower the Temperature to 0 °C.'],
      explain: 'Why do many animals use day length as a cue?',
      answer:
        'At 10 hours of daylight (10.5 or less) the birds migrate south, even though it is still warm. At 14 hours they return and breed again. Cold alone at 0 °C does not make them leave. Day length changes in exactly the same way every year, so it is a reliable calendar, while the weather can change from day to day. In the model only severe cold with very little food also triggers migration.',
    },
    {
      title: 'Body clock in the dark',
      predict: 'If a mouse lives in constant darkness, will it keep to a 24-hour day?',
      steps: ['Choose Rhythms and the Nocturnal activity pattern. Let several days build up on the record.', 'Turn on “Constant darkness (no light cue)” and watch the actogram for about 10 days.'],
      explain: 'What does the drift show?',
      answer:
        'The mouse keeps a daily rhythm, but its activity starts a little earlier each day: its body clock runs at about 23.6 hours, so it drifts about 0.4 hours earlier per day, around 4 hours in 10 days. The rhythm continues without light, which proves there is an internal biological clock. Normally daylight resets it slightly each morning to keep it in step with the real day.',
    },
    {
      title: 'Learning to avoid stripes',
      predict: 'How many bad-tasting striped caterpillars will a young bird need before it learns?',
      steps: ['Choose Learning and the “Trial & error” experiment.', 'Offer a striped caterpillar, then a plain one. Repeat a few times and read the log.', 'Press “New young bird” and try again.'],
      explain: 'Why do many poisonous animals have bright warning colours?',
      answer:
        'A young bird attacks striped caterpillars about 90 % of the time at first. After one bad-tasting attack this falls to about 27 %, and after two to about 8 %, while it keeps eating plain ones. This is trial-and-error learning. Bright, easy-to-remember patterns (warning colouration) help predators learn quickly, so fewer of the poisonous prey get attacked.',
    },
  ],
  'zoology/animal-classification': [
    {
      title: 'A mammal in the sea',
      predict: 'A dolphin lives in water and has fins. Will the key call it a fish?',
      steps: ['Choose Dolphin as the animal to classify.', 'Answer each question truthfully: it has a backbone, no feathers, and it has hair (a few whiskers at birth) and feeds its young milk.'],
      explain: 'Which feature decides that a dolphin is a mammal?',
      answer:
        'The key reaches Mammals at the “Hair or fur?” question, before it ever asks about gills. Dolphins breathe air with lungs, have a few hairs at birth and feed their calves milk. Living in water and having a streamlined shape are adaptations, not signs of being a fish: this is convergent evolution.',
    },
    {
      title: 'Counting legs',
      predict: 'Spiders, crabs and ants all have jointed legs. Will they end up in the same group?',
      steps: ['Classify the Ant, then the Spider, then the Crab.', 'At each “Six legs?” and “Eight legs?” question, count the legs carefully.'],
      explain: 'What do the three groups have in common, and how do they differ?',
      answer:
        'All three are arthropods: jointed legs and a hard exoskeleton. Ants have six legs (insects), spiders eight (arachnids) and crabs ten, including their claws (crustaceans). Counting legs and body parts is a quick way to split the largest animal phylum.',
    },
    {
      title: 'Not a fish at all',
      predict: 'A jellyfish and a starfish both have “fish” in their names. Where will they end up?',
      steps: ['Classify the Jellyfish, then the Starfish (sea star).', 'Watch which questions they answer “no” to, and read the notes when they appear.'],
      explain: 'Why can a name be misleading?',
      answer:
        'Neither has a backbone, so neither is a fish. The jellyfish has no jointed legs, no shell or muscular foot and no segments, but it has stinging tentacles: it is a cnidarian. The starfish answers “no” to every question down the key and lands in echinoderms: spiny skin, five-part symmetry and tube feet. Everyday names often came before scientific classification.',
    },
  ],
  'zoology/animal-locomotion': [
    {
      title: 'Holding level flight',
      predict: 'The pigeon starts with lift at about 94 % of its weight, so it slowly sinks. How fast must it fly to stay level?',
      steps: ['Press Reset (pigeon, 0.4 kg, 12 m/s, 6°).', 'Raise Air speed in 0.5 m/s steps and watch “Lift compared with weight”.'],
      explain: 'Why does a small increase in speed help so much?',
      answer:
        'At about 12.5 m/s lift reaches about 103 % of weight and the readout shows level flight. Lift grows with the square of speed: 12.5 m/s is only 4 % faster than 12 m/s, but gives about 9 % more lift. That is why birds must fly faster, or flap harder, when they carry a heavy load.',
    },
    {
      title: 'Stall!',
      predict: 'Tilting the wing up gives more lift. Is there a limit?',
      steps: ['Press Reset. Raise “Angle of attack” to 15° and read the lift and drag.', 'Raise it to 15.5° or more and read them again.'],
      explain: 'What happens to the air over the wing?',
      answer:
        'At 15° lift is about 236 % of the bird’s weight, so it climbs steeply. Just past 15° the wing stalls: lift falls back to about 94 % of weight and drag more than doubles, to about 0.74 N. The air can no longer follow the curved upper surface, so it breaks away in eddies. Birds land by deliberately stalling just above the ground.',
    },
    {
      title: 'Streamlined or boxy',
      predict: 'Two 40 cm fish beat their tails 3 times a second. How much faster will the streamlined one swim than the boxy one?',
      steps: ['Choose Swimming. Press Reset, then read the speed and drag for the Streamlined shape.', 'Switch Body shape to Boxy and read them again.', 'Switch back and turn off the swim bladder.'],
      explain: 'Why are fast fish like tuna shaped like torpedoes?',
      answer:
        'The streamlined fish swims about 0.9 m/s (2.25 body lengths a second); the boxy one only about 0.48 m/s, while facing more drag (0.69 N against 0.24 N). Water is about 800 times denser than air, so shape matters enormously. Without its swim bladder, the fish feels a sinking force of about 0.49 N and must keep swimming to stay up, as sharks do.',
    },
  ],
  'zoology/animal-vs-plant-cell': [
    {
      title: 'Spot the differences',
      predict: 'How many structures do you think only plant cells have?',
      steps: ['Turn on “Highlight the differences”.', 'Click each highlighted structure in the plant cell and read where it is found.'],
      explain: 'What do the plant-only structures have in common?',
      answer:
        'Four: the cell wall, chloroplasts, the large central vacuole and starch grains. They support the cell and make or store food. A plant cannot move to find food or shelter, so it makes its own sugar by photosynthesis and keeps its shape with a rigid wall and a vacuole full of cell sap.',
    },
    {
      title: 'Both kinds have power stations',
      predict: 'Plant cells make sugar in chloroplasts. Do they still need mitochondria?',
      steps: ['Click the mitochondria in the animal cell and read where they are found.', 'Find the mitochondria in the plant cell too.'],
      explain: 'Why does a plant cell need both chloroplasts and mitochondria?',
      answer:
        'Yes: mitochondria are in both kinds of cell. Chloroplasts store the Sun’s energy in glucose, but cells need that energy released by respiration, which happens in the mitochondria, day and night. Roots and other cells that never see light rely on sugar made in the leaves.',
    },
    {
      title: 'Sorting challenge',
      predict: 'Which will be hardest to sort: the cell membrane, the centrioles or the starch grains?',
      steps: ['Press “New question” in the sorting challenge.', 'Answer Animal only, Both or Plant only, and read the explanation each time. Aim for 10 correct.'],
      explain: 'Why do both kinds of cell have a cell membrane, even though plant cells also have a wall?',
      answer:
        'Many people say “plant only” for the cell membrane, but every cell has one: the wall is a tough outer layer that lets most substances through, while the membrane controls what enters and leaves. Centrioles are found in animal cells (absent from most plant cells), and starch grains are a plant store: animals store glycogen instead.',
    },
  ],
  'zoology/circulatory-systems': [
    {
      title: 'Single or double',
      predict: 'Will a fish or a mammal send blood to its body at higher pressure?',
      steps: ['Choose Fish and read the pressure bars and the “Circulation” readout.', 'Choose Mammal and compare.', 'Click “Follow one blood cell” for each animal and count how many times it passes through the heart in one circuit.'],
      explain: 'Why does a double circulation give higher pressure?',
      answer:
        'The fish pushes blood to its body at about 28 mmHg; the mammal at about 93 mmHg. In a fish, blood passes through the heart once and loses much of its pressure squeezing through the gill capillaries before it reaches the body. In a mammal it passes through the heart twice: after the lungs, the left ventricle pumps it again at full pressure.',
    },
    {
      title: 'Three chambers',
      predict: 'A frog has one ventricle shared by both circuits. Will its body get blood as rich in oxygen as a mammal’s?',
      steps: ['Choose Frog at rest and read “Oxygen in blood going to the body”.', 'Choose Mammal and compare.'],
      explain: 'Why is the frog’s blood less oxygen-rich?',
      answer:
        'The frog sends blood about 81 % saturated to its body; the mammal about 97 %. In the single ventricle some oxygen-poor blood from the body mixes with oxygen-rich blood from the lungs. This is enough for a cold-blooded animal that also breathes through its skin, but the fully separated four-chambered heart suits warm-blooded, very active animals.',
    },
    {
      title: 'Exercise',
      predict: 'During hard exercise, will blood leave the lungs with more oxygen, or will the muscles take more out?',
      steps: ['Choose Mammal and set Activity level to 0. Read the heart rate and both oxygen readouts.', 'Set Activity level to 100 and read them again after a few seconds.'],
      explain: 'Where does the extra oxygen for exercise come from?',
      answer:
        'The heart rate rises from about 60 to about 180 beats per minute. Blood still leaves the lungs about 96–97 % saturated: it cannot carry much more. The difference is in the tissues: returning blood falls from about 70 % to about 32 % saturated, because working muscles take much more oxygen from each litre, while the faster heartbeat delivers more litres each minute.',
    },
  ],
  'zoology/food-webs': [
    {
      title: 'Take away the wolves',
      predict: 'If wolves disappear, what will happen to the oak trees?',
      steps: ['Press Reset and select the Wolf.', 'Press “Remove wolf” and let about 30 years pass.', 'Read the deer, oak and grass populations.'],
      explain: 'How can removing a predator harm plants?',
      answer:
        'Without wolves, deer rise to about 180 % of normal and rabbits to about 130 %. The extra grazers eat more, so oak falls to about 64 % and grass to about 68 %. This is a trophic cascade: an effect that ripples down the food chain. When wolves returned to Yellowstone, fewer elk let trees regrow along the rivers.',
    },
    {
      title: 'Losing the hawk',
      predict: 'Hawks eat snakes and songbirds. Which species will suffer most if the hawks go?',
      steps: ['Press Reset, select the Hawk and remove it.', 'Let about 30 years pass and compare all the populations.'],
      explain: 'Why does a species the hawk never eats crash?',
      answer:
        'Snakes and songbirds both rise, to about 160–170 %. The frog, which hawks never eat, falls to about 16 %: more snakes now eat more frogs. Removing a top predator can harm species far down the web, and it is very hard to predict every effect without a model.',
    },
    {
      title: 'No more grasshoppers',
      predict: 'If an insecticide wiped out the grasshoppers, which animals would be hit hardest?',
      steps: ['Press Reset, select the Grasshopper and remove it.', 'Let about 30 years pass and read the frog, songbird and grass populations.'],
      explain: 'Why do specialists suffer more than generalists?',
      answer:
        'Frogs fall to about 52 % and songbirds to about 53 %, because both eat grasshoppers, while grass grows to about 124 % with fewer insects eating it. The frog can only switch to caterpillars, while the fox, which eats many foods, is barely affected. Animals with varied diets cope better when one food disappears.',
    },
  ],
  'zoology/gas-exchange': [
    {
      title: 'Countercurrent',
      predict: 'Will a fish get more oxygen if water and blood flow the same way, or in opposite directions?',
      steps: ['Choose Fish and read “Oxygen taken up” and “Blood leaving the exchange surface” with Countercurrent flow.', 'Switch to Parallel (compare) and read them again.'],
      explain: 'Why is countercurrent flow so effective?',
      answer:
        'With countercurrent flow the fish takes up 100 % of normal and blood leaves about 93 % saturated, removing about 84 % of the oxygen from the water. With parallel flow uptake falls to about 82 %: blood leaves only about 85 % saturated and only about 69 % of the oxygen is removed. Flowing in opposite directions keeps a concentration gradient all along the lamella, so diffusion never stops.',
    },
    {
      title: 'Why insects are small',
      predict: 'Insects get oxygen by diffusion along air tubes. What will happen if a flying insect gets bigger?',
      steps: ['Choose Insect and turn on Flying.', 'Raise “Body size (length of the air tubes)” in steps of 1 and read the oxygen at the tracheole tips.'],
      explain: 'Why can’t insects grow as large as mammals today?',
      answer:
        'At size 1 the tracheole tips get about 130 mmHg of oxygen; at size 4 only about 44 mmHg; at size 5 oxygen runs out before the tips and uptake falls to about 75 %. Diffusion is fast over short distances but very slow over long ones, so tracheae limit an insect’s size. Giant insects lived about 300 million years ago, when the air had more oxygen.',
    },
    {
      title: 'Fick’s law in the lungs',
      predict: 'At rest, a thickened barrier between the air and blood hardly matters. What about during exercise?',
      steps: ['Choose Mammal and turn on Active. Read “Oxygen taken up”.', 'Raise Barrier thickness to 3 and read it again.', 'Set thickness back to 1 and lower Exchange surface area to 40.'],
      explain: 'Which features of the lungs follow from Fick’s law?',
      answer:
        'When active, a barrier three times thicker cuts uptake to about 70 % of normal, and a surface area of 40 cuts it to about 81 %. At rest both make little difference, because the lungs have spare capacity. Diffusion is faster across a larger area and a thinner barrier, so lungs have about 70 m² of alveoli with walls one cell thick. Lung diseases that thicken or destroy alveoli show up first during exercise.',
    },
  ],
  'zoology/life-cycles': [
    {
      title: 'From 100 eggs',
      predict: 'Out of 100 butterfly eggs, how many will become adults?',
      steps: ['Choose Life cycles and the Butterfly. Step through the stages with “Next stage” and read the survival bars.', 'Switch to the Frog and compare how many eggs it lays and how many survive.'],
      explain: 'Why do butterflies and frogs lay so many eggs?',
      answer:
        'About 5 of 100 butterfly eggs become adults; for the frog, about 5 of 1,000 eggs. Most eggs, larvae and tadpoles are eaten or die. On average only about two offspring per pair need to survive to keep the population steady, so animals that give no parental care must lay huge numbers of eggs.',
    },
    {
      title: 'Complete or incomplete',
      predict: 'Does a grasshopper go through a pupa like a butterfly?',
      steps: ['Choose the Butterfly and step through its stages.', 'Choose the Grasshopper and step through its stages.'],
      explain: 'What is the advantage of a larva that looks completely different from the adult?',
      answer:
        'No: a grasshopper has incomplete metamorphosis (egg, nymph, adult). Its nymphs look like small, wingless adults and eat the same plants. A butterfly has complete metamorphosis (egg, larva, pupa, adult): the caterpillar is an eating machine and the adult is built for flying and breeding, so the young and the adults do not compete for the same food.',
    },
    {
      title: 'Why have sex?',
      predict: 'Clones multiply twice as fast. Which population will survive a disease?',
      steps: ['Choose Strategies and press Start. Watch both populations grow.', 'Press “Disease outbreak” and read what happens to each population.', 'Press “Start new populations” and try again.'],
      explain: 'Why is sexual reproduction so common if it is slower?',
      answer:
        'The clones grow faster, because every individual gives birth, but they are all the same type, so the disease kills almost all of them. The sexual population mixes genes and contains many types, so the disease kills only the most common one and most survive. Variation lets a population survive diseases and other changes.',
    },
  ],
  'zoology/nervous-systems': [
    {
      title: 'All or none',
      predict: 'Will a stronger stimulus make a bigger action potential?',
      steps: ['Choose Neuron. Set Stimulus strength to 40 % and press Stimulate. Read the voltage.', 'Try 60 % and then 100 %.', 'Turn on “Hold the stimulus on” and compare 60 % with 100 %.'],
      explain: 'How does the nervous system tell a strong stimulus from a weak one?',
      answer:
        'At 40 % the voltage rises a little and fades: it stays below the −55 mV threshold, so no impulse fires. At 60 % and 100 % the action potential is exactly the same size: it is all-or-none. A stronger held stimulus makes impulses more frequent, not bigger. The brain reads stimulus strength from how often impulses arrive.',
    },
    {
      title: 'One synapse or two',
      predict: 'Which reflex is faster: pulling your hand off a hot object, or the knee-jerk?',
      steps: ['Choose Reflex arc and the Hot object. Step through with “Next step” and read the time at the Response step.', 'Choose Knee tap and do the same.'],
      explain: 'Why is the knee-jerk faster?',
      answer:
        'The withdrawal reflex responds after about 50 ms; the knee-jerk after about 25 ms. The knee-jerk uses only two neurons and one synapse in the spinal cord, while the withdrawal reflex adds a relay neuron and a second synapse. Each synapse adds a short delay. In both, you only feel it after about 250 ms, when the signal reaches the brain.',
    },
    {
      title: 'No receptor, no response',
      predict: 'Will a hydra react to a sound?',
      steps: ['Choose Animals and the Hydra. Choose Sound or vibration and press “Apply stimulus”.', 'Try Touch on the hydra at 60 %.', 'Choose the Cat and try a weak sound (10 %).'],
      explain: 'What does an animal need to respond to a stimulus?',
      answer:
        'The hydra does not respond to sound: it has no receptors for it. It does respond to touch, and its nerve net spreads the signal through its whole body. A cat responds even to a 10 % sound, because its ears are very sensitive. A response needs a receptor to detect the stimulus, a strong enough signal to pass threshold, and a nervous system to coordinate an effector.',
    },
  ],
  'botany/plant-cell': [
    {
      title: 'What makes it a plant cell',
      predict: 'Which three structures will you find in this cell that an animal cell does not have?',
      steps: ['Choose Explore and turn on “Label every organelle”.', 'Click the cell wall, a chloroplast and the large vacuole, and read “Found in” for each.'],
      explain: 'How does each of these three structures suit a plant’s way of life?',
      answer:
        'The cell wall, chloroplasts and the large permanent vacuole are found only in plant cells. The cellulose wall gives support, chloroplasts make food by photosynthesis, and the vacuole full of cell sap keeps the cell firm (turgid). A plant cannot move to find food, so it makes its own and holds itself up without a skeleton.',
    },
    {
      title: 'Look inside',
      predict: 'The nucleus is hidden inside the cell. How can you see it?',
      steps: ['Turn on “Cut away part of the cell”.', 'Click the nucleus and read its real size.', 'Click a mitochondrion and compare.'],
      explain: 'Why does a plant cell need mitochondria if it already has chloroplasts?',
      answer:
        'Cutting the cell open shows the nucleus, which holds the DNA and controls the cell. Mitochondria are much smaller. Chloroplasts store the Sun’s energy in glucose, but every cell needs mitochondria to release that energy by respiration, day and night.',
    },
    {
      title: 'Find it',
      predict: 'Can you find every organelle without labels?',
      steps: ['Choose “Find it” and turn off the labels.', 'Find each organelle the simulator asks for, using “Next organelle” to move on.'],
      explain: 'Which organelles were hardest to tell apart, and how did you decide?',
      answer:
        'Small organelles such as ribosomes, mitochondria and the Golgi apparatus are easy to confuse. Shape helps: mitochondria are sausage-shaped with folded inner membranes, chloroplasts are larger, green and lens-shaped, and the Golgi is a stack of flattened sacs. The large central vacuole fills most of the cell.',
    },
  ],
  'botany/plant-anatomy': [
    {
      title: 'Follow the water',
      predict: 'Does water travel through the same tubes as sugar?',
      steps: ['Choose Whole plant and turn on “Show transport (water and sugar)”.', 'Watch the blue and yellow dots, then click the stem and read about it.'],
      explain: 'Why does a plant need two separate transport systems?',
      answer:
        'No. Blue dots (water and minerals) move up from the roots in the xylem; yellow dots (sugars) move in the phloem from the leaves to where they are used or stored, such as the roots. Xylem is made of dead, hollow tubes pulled by evaporation from the leaves, while phloem is living tissue that can move sugar in either direction.',
    },
    {
      title: 'Inside a leaf',
      predict: 'Where in a leaf do you think most photosynthesis happens?',
      steps: ['Switch the View to Leaf section.', 'Click each layer from the top: cuticle, upper epidermis, palisade, spongy mesophyll, lower epidermis and a stoma.'],
      explain: 'How is the leaf’s structure adapted for photosynthesis?',
      answer:
        'In the palisade mesophyll: tall, tightly packed cells full of chloroplasts, just under the transparent upper epidermis where the light is strongest. The spongy layer below has air spaces so carbon dioxide can reach every cell from the stomata, and veins bring water and take sugars away.',
    },
    {
      title: 'Find the part',
      predict: 'Can you find the part of the flower that becomes the fruit?',
      steps: ['Press “Find the part” and follow the challenges.', 'Switch the View to Flower and find the ovary.'],
      explain: 'What does each part of a flower become after fertilisation?',
      answer:
        'The ovary becomes the fruit and each ovule inside becomes a seed. The petals, stamens, style and stigma usually wither once their job is done. That is why a pea pod, a tomato or an apple core contains seeds: each is a ripened ovary.',
    },
  ],
  'botany/transpiration': [
    {
      title: 'Grease the leaves',
      predict: 'Which will slow water loss more: greasing the upper surfaces of the leaves or the lower surfaces?',
      steps: ['Press Reset and read the water uptake rate (about 1.35 mm/min).', 'Choose “Upper surfaces coated” and read it, then “Lower surfaces coated”, then “Both surfaces coated”.'],
      explain: 'What does this tell you about where the stomata are?',
      answer:
        'Upper coated: about 1.21 mm/min, a small drop. Lower coated: about 0.36 mm/min. Both: about 0.09 mm/min. Most stomata are on the lower surface, so covering it traps most of the water vapour. The grease does not close the stomata; it covers them so vapour cannot escape.',
    },
    {
      title: 'Humid days',
      predict: 'Will the shoot lose more water on a humid day or a dry day?',
      steps: ['Press Reset, then set Relative humidity to 20 %, 50 %, 80 % and 95 %, reading the rate each time.'],
      explain: 'Why does humidity matter so much?',
      answer:
        'At 20 % the rate is about 1.9 mm/min; at 50 % about 1.35; at 80 % about 0.56; at 95 % only about 0.14. Water vapour diffuses out of the leaf down a gradient. Humid air already holds a lot of vapour, so the gradient (the drying power, VPD) is small and diffusion slows.',
    },
    {
      title: 'Lights out',
      predict: 'What happens to transpiration in the dark?',
      steps: ['Press Reset. Lower Light intensity to 30 %, then 10 %, then 0 %, reading the rate and “Stomata open”.'],
      explain: 'Why do stomata close in the dark?',
      answer:
        'The rate falls from about 1.35 mm/min to about 1.19, 0.81 and then almost nothing (about 0.05) in darkness, as the stomata close from about 75 % open to 0 %. Stomata open in light to let carbon dioxide in for photosynthesis; in the dark there is no photosynthesis, so closing them saves water. The tiny remaining loss is through the waxy cuticle.',
    },
  ],
  'botany/tropisms': [
    {
      title: 'Towards the light',
      predict: 'If a lamp shines from one side, which way will the shoot grow?',
      steps: ['Press Reset and Start with the lamp on the right.', 'Turn on “Show auxin” and watch where the orange dots gather.', 'Read “Shoot tip angle” when growth stops.'],
      explain: 'How does auxin make the shoot bend?',
      answer:
        'The shoot bends towards the lamp (positive phototropism). Auxin collects on the shaded side, so cells there elongate more than on the lit side and the shoot curves towards the light. Only the young, growing part bends; older parts of the stem stay where they are.',
    },
    {
      title: 'Knock the pot over',
      predict: 'If the pot is tipped on its side in the dark, which way will the shoot and root grow?',
      steps: ['Press Reset, turn off “Lamp on” and set “Tilt the pot” to 90°.', 'Press Start and watch the shoot and root tips.'],
      explain: 'How does a root know which way is down?',
      answer:
        'The shoot curves to grow upwards (negative gravitropism) and the root curves to grow downwards (positive gravitropism), each bending near its tip. Root cap cells contain dense starch grains (statoliths) that settle to the lowest side, telling the root which way gravity pulls.',
    },
    {
      title: 'The clinostat',
      predict: 'If the pot keeps slowly rotating, will the shoot still bend?',
      steps: ['Press Reset, set Tilt to 90° and turn on the Clinostat.', 'Press Start and compare with the tilted pot without the clinostat.'],
      explain: 'Why does the seedling grow straight on a clinostat?',
      answer:
        'It grows straight in the direction it started, even on its side. Rotation means gravity (and any one-sided light) acts on every side in turn, so auxin is spread evenly and no side grows faster than another. The clinostat is the control that proves the bending is caused by gravity.',
    },
  ],
  'botany/seed-germination': [
    {
      title: 'The three needs',
      predict: 'Which of water, oxygen and warmth can bean seeds do without?',
      steps: ['Press Reset (bean, moist, 22 °C, air, light) and Start. Note how many germinate.', 'Change one condition at a time: Water to Dry, then Flooded; Air to No oxygen; Light to Dark.'],
      explain: 'Why does a flooded seed fail even though it has plenty of water?',
      answer:
        'Beans need water, oxygen and a suitable temperature; they germinate just as well in the dark. Dry seeds stay dormant, and seeds with no oxygen, or flooded seeds, cannot respire aerobically to release energy from their food store, because water cuts off the air. Most viable seeds (about 9 in 10) germinate in good conditions.',
    },
    {
      title: 'Warm it up',
      predict: 'Will bean seeds germinate faster at 10 °C, 22 °C or 28 °C?',
      steps: ['Choose Bean. Set Temperature to 10 °C and Start; read the germinated count after 14 days.', 'Repeat at 22 °C and 28 °C and compare “Mean time to germinate”.'],
      explain: 'Why does temperature change the speed of germination?',
      answer:
        'At 28 °C beans germinate in about 2–3 days and at 22 °C in about 3–4 days, but at 10 °C they would need about 25 days, so almost none appear in two weeks. Germination is driven by enzymes, which work faster as the temperature rises towards the optimum and stop above the maximum (about 40 °C).',
    },
    {
      title: 'Lettuce needs light',
      predict: 'Will lettuce seeds germinate in the dark?',
      steps: ['Choose Lettuce at 22 °C, moist, air and light, and Start.', 'Repeat in the Dark.', 'Try lettuce at 32 °C in the light.'],
      explain: 'Why might a small seed need light to germinate?',
      answer:
        'In light most lettuce seeds germinate in about 1–2 days; in the dark only about 1 in 10 do. At 32 °C none germinate: lettuce becomes dormant when it is too warm. Small seeds have little stored food, so needing light stops them sprouting deep in the soil, where the seedling would run out of food before reaching the surface.',
    },
  ],
  'botany/plant-adaptations': [
    {
      title: 'Cactus versus sunflower',
      predict: 'In a hot desert, which will survive: a saguaro cactus or a sunflower?',
      steps: ['Choose Hot desert with the cactus in A and the sunflower in B.', 'Let about 30 days pass and read each plant’s status and what limits it.', 'Click “Inspect A” to see the cactus’s adaptations.'],
      explain: 'Which adaptations let the cactus survive?',
      answer:
        'The cactus thrives with no limiting factor, while the sunflower dies: its water balance falls to 0 %. The cactus has spines instead of leaves, a thick waxy cuticle, a swollen stem that stores water, shallow wide roots that catch brief rain, and opens its stomata at night when it is cooler.',
    },
    {
      title: 'Salty water',
      predict: 'On a mangrove coast there is water everywhere. Why might an oak tree die there?',
      steps: ['Choose Mangrove coast with the red mangrove in A and the English oak in B.', 'Let about 30 days pass and read what limits each plant.'],
      explain: 'How can a plant standing in water run short of it?',
      answer:
        'The mangrove thrives, but the oak dies with its water balance at 0 %. Seawater is so salty that water is drawn out of the oak’s roots by osmosis instead of in: a “physiological drought”. Mangroves keep salt out at the roots, get rid of extra salt through their leaves, and have breathing roots for the airless mud.',
    },
    {
      title: 'Meat-eating plants',
      predict: 'Does a Venus flytrap need insects to survive in a bog?',
      steps: ['Choose Bog with the flytrap in A and the sunflower in B, with “Insects present” on. Let about 30 days pass.', 'Turn off “Insects present”, start again, and compare.'],
      explain: 'Why do carnivorous plants catch insects?',
      answer:
        'With insects the flytrap thrives; without them it only struggles, limited by nutrients (about 43 %). The sunflower struggles either way. Bog soil is wet and acidic and has almost no nitrogen. Flytraps still make their food by photosynthesis: they digest insects to get the mineral nutrients the soil lacks.',
    },
  ],
  'botany/plant-defense': [
    {
      title: 'The first line of defence',
      predict: 'Can a bacterium get into a healthy leaf?',
      steps: ['Choose Pathogen attack with a Bacterium, with “Pathogen injects effectors” and “Plant has a matching R gene” both off.', 'Press “Inoculate the leaf” and read the readouts after about 15 seconds.'],
      explain: 'How does the plant keep most microbes out?',
      answer:
        'Only a few bacteria get in (about 16) and little tissue is damaged (about 6 %). Bacteria cannot cross the waxy cuticle, so they enter through stomata. The plant recognises common microbe molecules such as flagellin, closes its stomata (to about 31 % open) and switches on pattern-triggered immunity (PTI).',
    },
    {
      title: 'An arms race',
      predict: 'What happens when an adapted strain injects effector proteins, and the plant has a matching R gene?',
      steps: ['Turn on “Pathogen injects effectors” and inoculate a new leaf. Read the readouts.', 'Turn on “Plant has a matching R gene” and infect another new leaf.'],
      explain: 'Why do plant cells around an infection kill themselves?',
      answer:
        'With effectors, PTI is suppressed, the stomata reopen and about 149 bacteria multiply inside. With a matching R gene, the plant detects the effector and triggers ETI: a few cells die on purpose (the hypersensitive response), no bacteria survive and the whole plant is primed (systemic resistance 100 %). Dead cells starve the pathogen and wall it off.',
    },
    {
      title: 'Calling for help',
      predict: 'Can a plant defend itself after a caterpillar starts eating?',
      steps: ['Choose Insect attack with Caterpillar and “Jasmonate signalling” on. Press “Add herbivores” and watch for about 30 seconds.', 'Press “New plant”, turn off Jasmonate signalling and repeat.'],
      explain: 'How do induced defences protect the rest of the plant?',
      answer:
        'With jasmonate signalling, toxins in other leaves rise from about 5 % to about 53 %, parasitic wasps are attracted, and the caterpillars stop feeding after eating about 19 % of the leaf area. Without it, toxins stay at 5 % and they keep eating (about 29 % after the same time). Damage triggers jasmonate, which spreads the alarm and makes undamaged leaves toxic in advance.',
    },
  ],
  'botany/plant-diversity': [
    {
      title: 'Sort the plants',
      predict: 'Is a fern more closely related to a moss or to a pine?',
      steps: ['Choose Plant groups and drag each specimen to its group.', 'Read the traits added at each branch of the tree.'],
      explain: 'Which new features let plants grow tall and live in dry places?',
      answer:
        'Ferns and pines both have vascular tissue (xylem and phloem), which mosses lack, so mosses stay small and need damp places. Seeds and pollen then freed gymnosperms from needing water to reproduce, and flowers and fruits made angiosperms the largest group, with about 300,000 species.',
    },
    {
      title: 'Two generations',
      predict: 'Is the green moss plant you see the same generation as a fern frond?',
      steps: ['Choose Life cycles and the Moss. Step through and read the dominant generation and chromosomes.', 'Do the same for the Fern and the Flower.'],
      explain: 'How has the life cycle changed from mosses to flowering plants?',
      answer:
        'No. In mosses the green plant is the haploid gametophyte (n); the sporophyte is a small stalk that grows on it. In ferns, pines and flowering plants the large plant is the diploid sporophyte (2n), and the gametophyte gets smaller and smaller, until in flowering plants it is just a few cells inside the pollen grain and ovule.',
    },
    {
      title: 'Sperm that swim',
      predict: 'Which plants can still reproduce when the ground is dry?',
      steps: ['Choose Water. Lower “Water on the ground” below 30 and read which plants can be fertilised.', 'Press “Rain shower” and read them again.'],
      explain: 'Why were seed plants able to spread into dry habitats?',
      answer:
        'With too little water, the moss and fern cannot be fertilised: their sperm must swim through a film of water (30 or more in the simulator). The pine and the flower still can, because pollen carried by the wind or insects delivers the sperm. Pollen and seeds freed plants from needing water for reproduction.',
    },
  ],
  'botany/plant-hormones': [
    {
      title: 'Tall and short',
      predict: 'How will a plant that makes too little gibberellin compare with one sprayed with extra?',
      steps: ['Choose Whole plant. Press the “GA-deficient dwarf” preset and “Grow new plants”; read the height after about 32 days.', 'Press “Gibberellin spray” and grow again.'],
      explain: 'Which part of the stem does gibberellin affect?',
      answer:
        'The dwarf reaches about 15 cm and the sprayed plant about 52 cm, compared with 38 cm for the untreated plant. Gibberellin makes the internodes (the stem between leaves) longer by making cells elongate. Mendel’s dwarf peas lacked gibberellin; rice infected by the “foolish seedling” fungus grows too tall from extra gibberellin.',
    },
    {
      title: 'Pinch out the tip',
      predict: 'What happens to the side buds if you cut off the shoot tip?',
      steps: ['Press Normal and “Grow new plants”. After a few days press “Cut off the shoot tip”.', 'Grow again, cut the tip, and this time turn on “Auxin paste on the cut stem”.'],
      explain: 'What is apical dominance?',
      answer:
        'Without the tip, the side buds grow and the plant becomes bushy. With auxin paste on the cut, the side buds stay dormant, just as Thimann and Skoog found in 1933. Auxin flowing down from the shoot tip keeps the side buds dormant (apical dominance), so gardeners pinch out tips to make plants bushy.',
    },
    {
      title: 'One bad apple',
      predict: 'Ethylene is a gas. What will extra ethylene do to the plant and its fruit?',
      steps: ['Press “Ethylene gas” and “Grow new plants”. After about 32 days read the height and the fruit.', 'Compare with the untreated plant and with “Cytokinin spray”.'],
      explain: 'Why does one ripe fruit make others ripen?',
      answer:
        'With ethylene the plant is only about 19 cm tall and its fruit about 61 % ripe, against 38 cm and 17 % untreated. Cytokinin instead gives about 11 side shoots and shorter roots. Ripening fruit releases ethylene, which speeds its own ripening and that of nearby fruit, so one ripe fruit in a bag ripens the rest.',
    },
  ],
  'botany/plant-reproduction': [
    {
      title: 'Parts of a flower',
      predict: 'Which parts of a flower are male, and which are female?',
      steps: ['Choose 3D flower and turn on “Cut the flower in half”.', 'Click every part and read “Belongs to” and “After fertilisation”.'],
      explain: 'What does each female part do?',
      answer:
        'The stamens (anther and filament) are male: anthers make pollen. The carpel (stigma, style and ovary) is female: the sticky stigma catches pollen, pollen tubes grow down the style, and the ovary holds the ovules. After fertilisation the ovules become seeds and the ovary becomes the fruit.',
    },
    {
      title: 'Bees or wind',
      predict: 'Which delivers pollen more efficiently, a bee or the wind?',
      steps: ['Choose Pollination with “Pollen carried by” set to Bee and watch the ovules fertilised.', 'Switch to Wind and read what fraction of the pollen hits a stigma.'],
      explain: 'Why do wind-pollinated plants make so much pollen?',
      answer:
        'A bee carries pollen straight from flower to flower, so much of it reaches a stigma. Wind scatters pollen in every direction, and only a tiny fraction lands on a stigma of the right species. Wind-pollinated plants such as grasses therefore make huge amounts of light pollen and have feathery stigmas, but no need for colourful petals or nectar.',
    },
    {
      title: 'Double fertilisation',
      predict: 'A pollen tube brings two sperm cells. What happens to each one?',
      steps: ['Choose Fertilisation and step through with “Next stage”.', 'At the fertilisation stage, read the Zygote and Endosperm readouts.'],
      explain: 'Why is it called double fertilisation?',
      answer:
        'One sperm fuses with the egg to make a diploid zygote (2n), which becomes the embryo. The other fuses with the central cell’s two polar nuclei to make a triploid endosperm nucleus (3n), which becomes the seed’s food store. Two fusions happen in each ovule, which is unique to flowering plants.',
    },
  ],
  'earth-science/earth-layers': [
    {
      title: 'Into the liquid core',
      predict: 'Is any part of Earth’s interior liquid? If so, how deep would you have to go?',
      steps: ['Drag the Depth probe slowly down past 2,800 km.', 'Watch the State and Density readouts as you cross 2,890 km.'],
      explain: 'What changes at 2,890 km, and why does the density jump?',
      answer:
        'At 2,890 km the probe crosses the core–mantle boundary. Solid mantle rock (about 5.6 g/cm³) gives way to the liquid outer core, and the density jumps to about 9.9 g/cm³ because the core is made of heavy iron and nickel, not rock. Earthquake S-waves cannot cross this liquid layer, which is how seismologists discovered it, and currents of molten iron in it generate Earth’s magnetic field.',
    },
    {
      title: 'Hotter but solid',
      predict: 'The inner core is even hotter than the outer core. Should it be liquid too?',
      steps: ['Set the Depth probe to about 4,500 km and read Temperature, Pressure and State.', 'Move it to about 5,500 km and read them again.'],
      explain: 'Why is the hottest part of Earth solid?',
      answer:
        'Pressure. In the inner core the pressure is over 330 GPa, more than 3 million times air pressure, and that raises the melting point of iron above even 5,200 °C. So although it is hotter, the iron there is squeezed solid. As Earth slowly cools, the inner core grows as liquid iron freezes onto it.',
    },
    {
      title: 'A very thin skin',
      predict: 'What fraction of the way to the centre is the bottom of the crust?',
      steps: ['Drag the Depth probe until Layer changes from Crust to Upper mantle.', 'Compare that depth with the full 6,371 km to the centre.'],
      explain: 'How thick is the crust compared with Earth as a whole?',
      answer:
        'The crust in this model ends at about 35 km, roughly 0.5% of the way to the centre: compared with Earth, it is about as thin as the skin of an apple. Under the oceans it is only 5–10 km thick. Even so, the temperature at its base is already about 600 °C.',
    },
  ],
  'earth-science/plate-tectonics': [
    {
      title: 'Mirror-image stripes',
      predict: 'New ocean floor forms at a mid-ocean ridge. Will the rock on the two sides match?',
      steps: ['Choose Pulling apart and let time run.', 'Watch the magnetic stripes on each side of the ridge and the Plate movement readout.'],
      explain: 'Why are the stripes a mirror image of each other?',
      answer:
        'Basalt erupting at the ridge records the direction of Earth’s magnetic field as it cools. The field flips every few hundred thousand years, and each new band is split in two and carried away on both plates, so the pattern is symmetrical about the ridge. Finding these stripes in the 1960s was key evidence for sea-floor spreading. At 5 cm a year, the plates make about 50 km of new ocean floor every million years.',
    },
    {
      title: 'Where the volcanoes grow',
      predict: 'When an ocean plate meets a continent, do the volcanoes form at the trench or further inland?',
      steps: ['Choose Ocean meets continent and turn on Show earthquakes.', 'Watch where the volcanoes and earthquakes appear as the ocean plate sinks.'],
      explain: 'Why are the volcanoes inland, and why do the earthquakes get deeper away from the trench?',
      answer:
        'The dense ocean plate sinks under the lighter continent. When it reaches about 100 km down, water squeezed out of it lowers the melting point of the mantle above, and the magma rises to build a chain of volcanoes inland, like the Andes. The earthquakes follow the sinking plate, so they are shallow near the trench and get deeper inland, down to about 700 km.',
    },
    {
      title: 'Stick, then slip',
      predict: 'Plates slide past each other at a few centimetres a year. Why do earthquakes happen suddenly instead of smoothly?',
      steps: ['Choose Sliding past and watch the Plate movement readout as strain builds.', 'Raise the Plate speed and compare how often earthquakes happen.'],
      explain: 'Where does an earthquake’s energy come from?',
      answer:
        'Friction locks the fault, but the plates keep moving, so the rock either side bends and stores elastic strain. When the strain overcomes friction, the fault slips suddenly and the rock springs back: an earthquake. Then strain builds again. Faster plates load the fault faster, so earthquakes come more often. There are no volcanoes because no crust is made or destroyed.',
    },
  ],
  'earth-science/rock-cycle': [
    {
      title: 'From granite to sandstone',
      predict: 'Can a mountain of granite end up as a sedimentary rock?',
      steps: ['Choose Granite as the starting rock.', 'Press Weathering and erosion, then Deposition and burial.', 'Read Its journey so far and Time taken.'],
      explain: 'Which part of the granite survives the journey?',
      answer:
        'Weathering breaks the granite apart. Its feldspar rots to clay, but quartz is so tough that it survives as sand grains, which rivers carry to the sea. Buried under more layers, the sand is compacted and cemented into sandstone. In the model the trip takes about 2 million years.',
    },
    {
      title: 'Squeezed again and again',
      predict: 'What happens to shale if it is buried deeper and deeper and heated more each time?',
      steps: ['Choose Shale as the starting rock.', 'Press Heat and pressure three times, reading the current rock each time.'],
      explain: 'How does the rock change at each step?',
      answer:
        'Shale becomes slate, then schist, then gneiss. Slate is low-grade: tiny new flat minerals line up, so it splits into sheets. In schist, shiny mica crystals have grown large enough to see. Gneiss is high-grade, with light and dark minerals separated into bands. Any hotter and it would start to melt into magma.',
    },
    {
      title: 'One magma, two rocks',
      predict: 'Granite and rhyolite form from the same kind of magma. What makes them look so different?',
      steps: ['Choose Sandstone as the starting rock, press Melting, then Slow cooling underground.', 'Press Reset, choose Sandstone again, press Melting, then Eruption and fast cooling.', 'Compare the two rocks.'],
      explain: 'Why does one rock have big crystals and the other tiny ones?',
      answer:
        'Cooling speed. Magma trapped underground cools over hundreds of thousands of years, so crystals have time to grow large: granite. Magma that erupts cools in days to years, so the crystals stay tiny: rhyolite. Iron-rich magma makes the same pair, gabbro (slow) and basalt (fast).',
    },
  ],
  'earth-science/water-cycle': [
    {
      title: 'Turn up the Sun',
      predict: 'If the Sun gets stronger, what happens to the amount of water on Earth?',
      steps: ['Set Sunshine to Strong (summer) and watch the Movements so far readout.', 'Then read the Total water readout.'],
      explain: 'Why does more evaporation not use up the water?',
      answer:
        'Stronger sunshine evaporates more water from the ocean and from plants, so more ends up in the air and falls again as rain. The water moves faster round the cycle, but the total never changes: water is not created or destroyed, it only changes place and state.',
    },
    {
      title: 'Pave it over',
      predict: 'Where does rain go when it falls on a city instead of a forest?',
      steps: ['Set Ground cover to Forest and note how much water soaked in and ran off.', 'Switch Ground cover to City and compare.'],
      explain: 'Why do cities flood more easily?',
      answer:
        'In a forest, leaf litter, roots and soil soak up rain, so much of it seeps underground and trees return water to the air by transpiration. Roofs and roads are waterproof, so in a city far more rain runs straight off into drains and rivers. Rivers rise quickly after a storm, and less water refills the groundwater.',
    },
    {
      title: 'Water stored as snow',
      predict: 'What happens to the snow on the mountain in winter and in summer?',
      steps: ['Set Sunshine to Weak (winter) and watch the snow build up on the mountain.', 'Raise Sunshine to Strong (summer) and watch the snow and the river.'],
      explain: 'Why does snow matter for rivers?',
      answer:
        'In winter, rain on the cold mountain falls as snow and stays there, storing water. When summer sunshine melts it, the meltwater runs into the rivers. Many rivers, and the people who depend on them, rely on this slow release of water from snow and ice in spring and summer.',
    },
  ],
  'earth-science/weather': [
    {
      title: 'Find the cloud base',
      predict: 'On a pleasant day, how high will the flat bottoms of the clouds be?',
      steps: ['Press Pleasant day and read Dew point and Cloud base.', 'Raise Relative humidity to 80% and read them again.'],
      explain: 'What sets the height of the cloud base?',
      answer:
        'Rising air cools by about 10 °C per kilometre, while its dew point falls only about 2 °C per kilometre, so they meet about 125 m higher for every degree between them. At 20 °C and 50% humidity the dew point is 9.3 °C, so the cloud base is about 1,340 m. At 80% the gap is smaller and the base drops to about 450 m.',
    },
    {
      title: 'Turn off a storm',
      predict: 'A thunderstorm is brewing. Could high pressure stop it?',
      steps: ['Press Summer storm and read Clouds and Precipitation.', 'Switch Pressure system to High and read them again.'],
      explain: 'Why does high pressure bring settled weather?',
      answer:
        'In low pressure the air is unstable: a warm bubble keeps rising, so the cloud grows into a cumulonimbus over 10 km tall with heavy rain and lightning. In high pressure air sinks and warms, making a warm lid (an inversion) above the ground layer. The bubble stops at the lid, so only small fair-weather cumulus forms.',
    },
    {
      title: 'Fog and snow',
      predict: 'What weather do you get when the air is almost completely full of water vapour?',
      steps: ['Press Foggy morning and read Clouds and Cloud base.', 'Press Winter snow, then raise Ground temperature to 6 °C and compare the Precipitation.'],
      explain: 'Why is fog a cloud, and when does snow turn to rain?',
      answer:
        'With humidity near 100%, the air is already at its dew point at the ground, so the water vapour condenses there: fog is a cloud at ground level. On the winter day the freezing level is at the ground, so the showers fall as snow. Warm the ground to 6 °C and the snow melts on the way down, falling as rain.',
    },
  ],
  'earth-science/earthquakes': [
    {
      title: 'Bigger slip, bigger quake',
      predict: 'If the fault slips 5 m instead of 1 m, will the magnitude be five times bigger?',
      steps: ['In Fault model, set “Slip when the fault fully breaks” to 1 m and wait for an earthquake. Read Last earthquake.', 'Set it to 5 m, wait for the next earthquake and compare.'],
      explain: 'Why does the magnitude rise by only about half a step?',
      answer:
        'The energy released depends on the seismic moment: rock stiffness × fault area × slip. Five times the slip gives five times the moment, but magnitude is a logarithmic scale, so it rises by only about 0.5 (from about 6.6 to 7.0). Each whole step of magnitude releases about 32 times more energy.',
    },
    {
      title: 'The liquid test',
      predict: 'Can both P-waves and S-waves travel through a liquid?',
      steps: ['Choose Seismic waves, pick S-wave and turn on Add a liquid layer.', 'Read “Passes through liquid?”, then switch to P-wave.'],
      explain: 'Why can S-waves not cross a liquid, and what does that tell us about Earth?',
      answer:
        'An S-wave shakes the ground side to side, and a liquid cannot spring back from being sheared, so the wave stops. A P-wave pushes and pulls along its path, which works in solids, liquids and gases. S-waves never arrive on the far side of Earth from an earthquake, which showed seismologists that Earth’s outer core is liquid.',
    },
    {
      title: 'Find the epicenter',
      predict: 'How can three seismograms tell you where an earthquake happened?',
      steps: ['Choose Locate it and read the S–P time on each station’s seismogram.', 'Set the three S–P sliders to match, place your pin where the circles cross, and press Check my pin.'],
      explain: 'Why does a longer S–P gap mean the earthquake was further away?',
      answer:
        'P-waves (about 6 km/s) outrun S-waves (about 3.5 km/s), so the gap between them grows with distance: here about 8.4 km for every second of S–P time. Each station gives a distance, which is a circle round it. Two circles cross at two points; the third circle picks out the one true epicenter.',
    },
  ],
  'earth-science/geological-time': [
    {
      title: 'Earth’s history in a day',
      predict: 'If all of Earth’s history were squeezed into 24 hours, when would the dinosaurs die out?',
      steps: ['In Timeline, drag the cursor to the start of the Cambrian (538.8 million years ago) and read the 24-hour clock.', 'Drag it to 66 million years ago and read the clock again.'],
      explain: 'What does this tell you about how long life has been complex?',
      answer:
        'The Cambrian explosion of animal life comes at about 9:09 pm, so for over 21 hours of the day life was mostly single cells. The dinosaurs die out at about 11:39 pm, and our own species, about 300,000 years old, appears only in the last 6 seconds before midnight.',
    },
    {
      title: 'Make a fossil',
      predict: 'Which is more likely to become a fossil: a fish on the sea floor or a jellyfish on open ground?',
      steps: ['In Make a fossil, choose Fish (bones) and Sea floor, set Burial speed high and Oxygen at the bottom low, drag the fish into the scene and step through with Next stage. Read Preservation score.', 'Repeat with Jellyfish (soft body) on Open ground, with slow burial and plenty of oxygen.'],
      explain: 'What gives a living thing the best chance of fossilisation?',
      answer:
        'Hard parts like bones and shells, rapid burial in fine sediment, and little oxygen, so scavengers and decay cannot destroy the body first. Minerals in groundwater then slowly replace the hard parts with stone. A soft jellyfish left in the open usually rots or is eaten long before it can be buried, which is why soft-bodied fossils are so rare.',
    },
    {
      title: 'The half-life clock',
      predict: 'After two half-lives, how much of the parent isotope is left: none, a quarter or a half?',
      steps: ['In Dating lab, set Half-lives elapsed to 1, then 2, then 3, reading Parent left each time.', 'Change Parent atoms at the start and check whether the percentages change.'],
      explain: 'Why can the ratio of parent to daughter atoms give an age?',
      answer:
        'Each half-life, half of the remaining parent atoms decay: 50% are left after one, 25% after two and 12.5% after three. The fraction depends only on time, not on how many atoms you start with, so measuring the parent-to-daughter ratio in a crystal tells you how long ago it formed. Fossils are dated by the ash layers above and below them.',
    },
  ],
  'earth-science/groundwater': [
    {
      title: 'Holds water, will not let it go',
      predict: 'Clay has more pore space than sand. Does that make it a better aquifer?',
      steps: ['In Pores, compare Sand (A) with Clay (B).', 'Read Porosity, Specific yield and Hydraulic conductivity K, then press Pour water.'],
      explain: 'What is the difference between porosity and permeability?',
      answer:
        'Porosity is how much empty space there is; permeability is how easily water flows through it. Clay has more pore space (about 50%) than sand (35%), but its pores are so tiny that water clings to the particles and barely moves: it takes years to soak through 1 m of clay but minutes through sand. Sand and gravel make good aquifers; clay makes an aquitard.',
    },
    {
      title: 'The neighbour’s well runs dry',
      predict: 'If a big well pumps hard from the upper aquifer, what happens to a shallow well nearby?',
      steps: ['In Wells, make sure Pumping well on is ticked, set Pump from to Upper (unconfined) and raise Pumping rate to the top.', 'Watch the Neighbour’s shallow well and River readouts as the years pass.'],
      explain: 'Why can one well affect another, and even a river?',
      answer:
        'Pumping lowers the water table in a cone of depression around the well. Pump hard enough and the cone spreads until the water table falls below the bottom of the neighbour’s shallow well, which goes dry. The river, which used to gain water from the ground, starts losing water into it instead.',
    },
    {
      title: 'Salt races, lead crawls',
      predict: 'Salt and lead both leak into the same groundwater. Which reaches the town well first?',
      steps: ['In Pollution, choose Salt and compare Plume speed with Groundwater speed.', 'Switch to Lead and compare again.'],
      explain: 'Why do pollutants move at different speeds in the same water?',
      answer:
        'Salt dissolves completely and does not stick to the grains, so it travels at the speed of the groundwater itself, about 65 m a year here. Lead sticks strongly to clay and mineral surfaces, so its plume moves about 40 times more slowly. But lead never breaks down, so it stays a hazard for a very long time.',
    },
  ],
  'earth-science/volcanoes': [
    {
      title: 'Runny or sticky',
      predict: 'Which erupts more explosively: basalt magma or rhyolite magma?',
      steps: ['In Magma and eruptions, press Basalt and read Viscosity and Eruption style.', 'Press Andesite, then Rhyolite, and compare.'],
      explain: 'Why does more silica make an eruption more violent?',
      answer:
        'Silica links into long chains that make magma thick and sticky. Basalt (about 10² Pa·s) is runny, so gas bubbles escape and lava pours out quietly. Rhyolite is about a billion times more viscous: the gas is trapped, the pressure builds, and the magma shatters into ash in a Plinian eruption with a column over 20 km high.',
    },
    {
      title: 'Gas is the trigger',
      predict: 'Will a sticky andesite magma still explode if it has very little gas?',
      steps: ['Press Andesite and lower Dissolved gas (water) to about 0.5%. Read Fragmentation and Eruption style.', 'Raise Dissolved gas to the top and compare.'],
      explain: 'What actually drives an explosive eruption?',
      answer:
        'Gas. With little gas the sticky magma just squeezes out as a lava dome. With lots of gas, bubbles grow as the magma rises and the pressure drops, and because they cannot escape from sticky magma, it shatters into ash and explodes. Explosiveness needs both: sticky magma and plenty of gas.',
    },
    {
      title: 'Which way does the ash go?',
      predict: 'You live east of the volcano. Does it matter which way the wind blows?',
      steps: ['In Hazards, drag your location to one side of the volcano.', 'Set Wind blowing towards you and press Replay from the start, then turn the wind the opposite way and replay. Read Ash fall each time.'],
      explain: 'Why do volcanic hazards depend on wind and terrain?',
      answer:
        'Ash is carried by the wind, so places downwind get thick ash that can collapse roofs, while places upwind may get almost none. Lava, lahars and pyroclastic currents follow the ground instead: they run down valleys. Heavy rain can turn loose ash into lahars that travel tens of kilometres, long after the eruption ends.',
    },
  ],
  'earth-science/weathering-erosion': [
    {
      title: 'Acid rain and limestone',
      predict: 'Which weathers faster in a polluted city: granite or limestone?',
      steps: ['In Weathering, press Polluted city and read Main process here and Rain acidity.', 'Change Rock type from Granite to Limestone and compare.'],
      explain: 'Why does limestone suffer most from acid rain?',
      answer:
        'Rain is naturally slightly acidic (about pH 5.6) because it dissolves carbon dioxide. Pollution makes it more acidic, here pH 4.3. Limestone is calcium carbonate, which reacts with acid and dissolves away, so statues and buildings made of limestone and marble lose their detail. Granite is mostly silicate minerals that react far more slowly.',
    },
    {
      title: 'Frost or rot',
      predict: 'Granite breaks down in cold mountains and in rainforests. Is it the same process in both?',
      steps: ['In Weathering, press Cold mountain and read Main process here and Freeze–thaw days a year.', 'Press Rainforest and compare, including Chemical speed-up.'],
      explain: 'Why does climate change which kind of weathering wins?',
      answer:
        'In the mountains the temperature crosses 0 °C on most days, so water in cracks freezes, expands by about 9% and prises the rock apart: physical weathering. In the warm, wet rainforest there is no frost, but chemical reactions run more than twice as fast, so water turns the feldspar in granite into clay (hydrolysis) and the rock rots.',
    },
    {
      title: 'When slopes fail',
      predict: 'What makes a hillside suddenly slide: the slope, the rain or the plants?',
      steps: ['In Erosion, choose Gravity as the agent and raise the Slope until State reads Landslide!', 'Change the water in the soil and the Vegetation cover and watch the Factor of safety.'],
      explain: 'What does the factor of safety measure?',
      answer:
        'It is the strength holding the soil in place divided by the pull of gravity dragging it downslope. Below 1, the slope fails. Steeper slopes pull harder; water in the soil adds weight and pushes the grains apart, weakening friction; roots knit the soil together. That is why landslides follow heavy rain, and why cutting down forests on hillsides is dangerous.',
    },
  ],
  'ecology/population-dynamics': [
    {
      title: 'Who peaks first?',
      predict: 'Rabbits and foxes both rise and fall. Which population peaks first, and why?',
      steps: ['Press Start with the default settings and watch the population graph for a few cycles.', 'Compare when the rabbit peaks and the fox peaks happen.'],
      explain: 'Why do the fox peaks always lag behind the rabbit peaks?',
      answer:
        'Rabbits peak first. Plenty of rabbits means plenty of food, so the foxes breed and their numbers climb, but only after a delay. By the time foxes peak, they have eaten so many rabbits that the rabbits are crashing, and then the hungry foxes crash too. With fewer foxes the rabbits recover, and the cycle repeats. Real examples include the lynx and snowshoe hare in Canada.',
    },
    {
      title: 'A world without foxes',
      predict: 'If there were no foxes at all, how many rabbits would there be after a few decades?',
      steps: ['Set Starting foxes to 0 and watch the Rabbits readout.', 'Press Reset, tick “Limit rabbits with a carrying capacity”, set foxes to 0 again and compare.'],
      explain: 'What really stops a population growing for ever?',
      answer:
        'With no foxes and no limits, the rabbits grow exponentially: millions within about 12 years, which is impossible in a real meadow. With a carrying capacity, food and space run short, so growth slows and the population levels off at the carrying capacity. Predators, food, space and disease are all limiting factors.',
    },
    {
      title: 'Calming the cycles',
      predict: 'If the meadow can only feed a limited number of rabbits, will the boom-and-bust cycles get bigger or smaller?',
      steps: ['Tick “Limit rabbits with a carrying capacity” and press Start.', 'Watch the graph and the phase plot, then read Ecosystem and Balance point.'],
      explain: 'Why does a limit on the prey steady the whole system?',
      answer:
        'The cycles shrink with each turn, and both populations settle at the balance point (here about 250 rabbits and 83 foxes), so the Ecosystem reads “Stable balance”. When rabbits are numerous, competition for food slows their growth, so they cannot boom as high and the foxes cannot overshoot. On the phase plot the loop spirals into the balance point.',
    },
  ],
  'ecology/carbon-cycle': [
    {
      title: 'Where does our carbon go?',
      predict: 'Of all the carbon released by burning fossil fuels since 1850, how much is still in the air?',
      steps: ['Press Start and let the model run to 2025.', 'Read “Still in the air” and “Taken up by ocean and land”.'],
      explain: 'Where has the rest gone?',
      answer:
        'Roughly half of the carbon emitted is still in the air; the ocean and land plants have absorbed the rest. Carbon dioxide dissolves in the ocean, and higher CO₂ helps plants grow a little faster. Without these sinks, CO₂ would already be far higher than about 420 ppm.',
    },
    {
      title: 'The acid ocean',
      predict: 'The ocean soaks up CO₂ for us. Is there a cost?',
      steps: ['Choose Keep rising for future fossil fuel use and run the model to 2100.', 'Watch the Surface ocean pH readout as the years pass.'],
      explain: 'Why does absorbing CO₂ make the ocean more acidic, and why does it matter?',
      answer:
        'Dissolved CO₂ forms carbonic acid, so the ocean’s pH falls from about 8.18 before industry towards 8.0 or lower. pH is logarithmic: a drop of 0.1 means about 26% more hydrogen ions. More acidic water makes it harder for corals, shellfish and plankton to build shells and skeletons of calcium carbonate.',
    },
    {
      title: 'Net zero is not a reset',
      predict: 'If fossil fuel emissions reach net zero by 2050, will CO₂ fall back to 280 ppm by 2100?',
      steps: ['Choose Net zero by 2050, raise the Speed and run to 2100.', 'Watch CO₂ in the air after 2050.'],
      explain: 'Why does CO₂ fall so slowly once emissions stop?',
      answer:
        'CO₂ stops rising and starts to fall, but only slowly, ending about 410 ppm in 2100, far above 280. The ocean and plants keep absorbing some of the extra carbon, but the surface ocean fills up and mixing into the deep ocean takes centuries. Much of the warming already caused will last for a very long time, which is why cutting emissions early matters.',
    },
  ],
  'ecology/climate-change': [
    {
      title: 'Warming in the pipeline',
      predict: 'If CO₂ stopped rising today, would the warming stop too?',
      steps: ['Choose “Concentration frozen at today’s level” and run to 2100.', 'Watch Warming since 1850 and “Warming still to come”.'],
      explain: 'Why does Earth keep warming after CO₂ stops rising?',
      answer:
        'The warming keeps creeping up for decades, because the oceans have a huge heat capacity and take a long time to warm. Earth is still out of balance, trapping more heat than it gives out, until the surface catches up with the eventual warming for that CO₂ level. This hidden warming is the “ocean lag”.',
    },
    {
      title: 'How sensitive is Earth?',
      predict: 'Scientists are not sure exactly how much warming a doubling of CO₂ causes. Does it make a big difference?',
      steps: ['Choose Current trend and set the Year to 2100.', 'Move Climate sensitivity from 1.5 °C to 4.5 °C and compare Eventual warming and Paris Agreement goals.'],
      explain: 'Why is climate sensitivity uncertain, and what does the range mean?',
      answer:
        'Climate sensitivity is the eventual warming from doubling CO₂. It is uncertain mainly because of feedbacks such as clouds, water vapour and melting ice; the best estimate is about 3 °C, likely between 2.5 and 4 °C. At the same CO₂ level the eventual warming roughly triples between the low and high ends, so the uncertainty is a reason for more caution, not less.',
    },
    {
      title: 'Holding 1.5 °C',
      predict: 'Which future keeps warming closest to the Paris goal of 1.5 °C?',
      steps: ['Run Current trend to 2100 and read Warming since 1850 and Paris Agreement goals.', 'Press Reset, choose Rapid cuts to net zero by about 2050 and compare.'],
      explain: 'Why do rapid cuts work, and why do they have to be rapid?',
      answer:
        'Under the current trend CO₂ keeps rising, and warming passes 1.5 °C and then 2 °C. With rapid cuts CO₂ levels off and starts to fall, so warming stays far lower and levels off. Because CO₂ lasts for centuries, what matters is the total amount emitted: the sooner emissions fall, the less warming is locked in.',
    },
  ],
  'ecology/biodiversity': [
    {
      title: 'All eggs in one basket',
      predict: 'A disease attacks only ryegrass. What happens to each plot?',
      steps: ['Press Start and wait for all three plots to grow.', 'Press Ryegrass disease and read the lowest growth after the disturbance for each plot.'],
      explain: 'Why is the single-species plot hit so hard?',
      answer:
        'Plot A is all ryegrass, so the disease wipes almost all of it out (down to a few per cent). In Plot B and Plot C, ryegrass is only one species among many, so the others keep growing and fill the gaps: growth barely dips. This is why farms that grow a single crop (monocultures) are vulnerable to pests and disease.',
    },
    {
      title: 'Insurance against drought',
      predict: 'In a drought, which plot loses the least growth: 1, 4 or 16 species?',
      steps: ['Press Start, wait for the plots to grow, then press Drought.', 'Compare each plot’s lowest growth, then repeat with Heatwave.'],
      explain: 'Why do more species give more protection?',
      answer:
        'The more species there are, the more likely some of them tolerate drought or heat and keep growing while others struggle. Mixed plants also use water at different soil depths and shade the ground. So the diverse plot falls least and recovers fastest. This is the insurance hypothesis, supported by long-term grassland experiments.',
    },
    {
      title: 'Does it keep getting better?',
      predict: 'Will doubling the number of species from 10 to 20 make the meadow twice as stable?',
      steps: ['Set Species in plot C to 2, press Start and then Drought. Note its lowest growth.', 'Repeat with 8 and then 20 species.'],
      explain: 'Why does each extra species add less benefit?',
      answer:
        'The biggest gain comes from the first few species: going from 1 to a handful protects the plot a lot. After that, each new species adds a little less, because the plot already has some tolerant species to step in. Even so, many species matter in real ecosystems, because different species protect against different threats.',
    },
  ],
  'ecology/pollution': [
    {
      title: 'Too much of a good thing',
      predict: 'Fertiliser helps crops grow. What does it do to a lake?',
      steps: ['Press Farm runoff and watch Algae, Dissolved oxygen and Fish population for a few months.'],
      explain: 'How can a nutrient kill fish?',
      answer:
        'Nitrates and phosphates feed the algae, which bloom and turn the water green and murky. When the algae die, bacteria decompose them and use up the dissolved oxygen. Below about 3 mg/L, fish cannot breathe and die. This chain is called eutrophication.',
    },
    {
      title: 'The lake recovers',
      predict: 'If the pollution stops, how quickly will the fish come back compared with the oxygen?',
      steps: ['Run Farm runoff until the fish population crashes.', 'Press Stop all pollution and watch Dissolved oxygen, Algae and Fish population.'],
      explain: 'Why does the water recover faster than the fish?',
      answer:
        'Without the extra nutrients the algae die back and oxygen returns within weeks. But the fish population has to rebuild by breeding, which takes much longer, especially if very few survived. Preventing pollution is far easier than waiting for an ecosystem to recover.',
    },
    {
      title: 'Up the food chain',
      predict: 'Mercury in the water is tiny. Where in the food chain does it become most concentrated?',
      steps: ['Press Factory mercury and watch the bars for plankton, small fish, large fish and the fish-eating bird.', 'Press Stop all pollution and keep watching Mercury in large fish.'],
      explain: 'Why does mercury build up in top predators, and why does it keep rising after the factory stops?',
      answer:
        'Plankton absorb mercury and it is not excreted, so each animal that eats many smaller ones stores the mercury of all of them. It is concentrated about five times at each step up the chain: biomagnification. Large fish and herons end up with the most, above the safe-to-eat limit. Big, long-lived animals take a long time to reach balance, so their mercury keeps rising for a while even after the source stops.',
    },
  ],
  'anatomy-physiology/cardiac-conduction-ecg': [
    {
      title: 'Holding the impulse back',
      predict: 'If the AV node takes longer to pass the impulse on, which part of the ECG will change?',
      steps: ['Choose Normal sinus rhythm and read the PR interval.', 'Drag “AV node delay (PR interval)” to 280 ms and watch the strip, the PR interval readout and the rhythm name.'],
      explain: 'Why does a slow AV node lengthen only the PR interval?',
      answer:
        'The PR interval grows from 160 ms to 280 ms, and the rhythm becomes first-degree AV block (PR longer than 200 ms). The P wave, QRS and T wave keep their shape, and every P wave is still followed by a QRS. The PR interval is the time from the start of atrial activation to the start of ventricular activation, and most of it is spent waiting in the AV node, so a slower node stretches that gap and nothing else.',
    },
    {
      title: 'Wide or narrow?',
      predict: 'A beat that starts in the ventricle wall, not in the SA node: will its QRS be narrower or wider than normal?',
      steps: ['Choose “Sinus rhythm with premature ventricular contractions (PVCs)” and set the speed to 1/10.', 'Press “Trigger an early beat (PVC)” and watch where the wave starts in the 3D heart.', 'Drag across the wide QRS on the strip to measure it, then measure a normal QRS.'],
      explain: 'Why is the QRS of a PVC wide and the T wave upside down?',
      answer:
        'The normal QRS is about 100 ms; the PVC is about 160 ms. A normal beat reaches the ventricles through the bundle branches and Purkinje fibres, which carry the impulse at 2–4 m/s, so the whole muscle is activated almost at once. A PVC starts in the muscle and has to spread from cell to cell at about 0.5 m/s, so activation takes longer and the QRS is wide. Recovery follows the same unusual route, so the T wave points the opposite way to the QRS.',
    },
    {
      title: 'When the bridge is cut',
      predict: 'In complete heart block the SA node is firing at 75 per minute. What will the heart rate be?',
      steps: ['Choose “Third-degree (complete) heart block”.', 'Compare the Atrial rate and Heart rate (ventricles) readouts.', 'Watch the AV node at 1/10 speed, then move the SA node rate slider.'],
      explain: 'Where do the ventricular beats come from?',
      answer:
        'The atria keep beating at 75 per minute, but the ventricles beat at only about 38 per minute, and the P waves march through the strip with no link to the QRS complexes. No impulse crosses the AV node, so a backup pacemaker low in the ventricles takes over. Its beats are slow and wide (about 140 ms) and do not change when you move the SA node slider. This is dangerous: the heart rate is too low to keep blood pressure up, and patients usually need a pacemaker.',
    },
  ],
  'anatomy-physiology/acid-base-balance': [
    {
      title: 'Breathing away acid',
      predict: 'Acid lowers bicarbonate from 24 to 12 mmol/L. How low would the pH fall if breathing could not help?',
      steps: ['Choose Explore and set the speed to 1 s = 1 hour.', 'Set “Metabolic acid or alkali” to −12, switch off “Breathing can compensate” and press Start. Read the pH after a day.', 'Press Reset, set −12 again with breathing compensation on, and compare.'],
      explain: 'How does breathing protect the pH in a metabolic acidosis?',
      answer:
        'Without breathing compensation the pH falls to about 7.10. With it, breathing becomes deep and fast, PaCO₂ falls to about 20 mmHg and the pH settles at about 7.23. pH depends on the ratio of HCO₃⁻ to CO₂, so blowing off CO₂ pulls the ratio back towards 20 to 1. The result fits Winter’s formula: 1.5 × 8 + 8 = 20.',
    },
    {
      title: 'Days, not minutes',
      predict: 'A trekker arrives at 4,000 m and starts breathing harder. How long until their pH is back near normal?',
      steps: ['Choose the patient “Trekking to high altitude” and the speed 1 s = 12 hours.', 'Press Start and watch the pH, HCO₃⁻ and the kidney compensation bar for five days.'],
      explain: 'Why is this compensation so slow?',
      answer:
        'After 6 hours the pH is about 7.50 with PaCO₂ about 28 mmHg. Over 3–5 days the kidneys excrete bicarbonate, HCO₃⁻ falls from 24 to about 18 and the pH settles at about 7.43: a fully compensated respiratory alkalosis. Breathing changes CO₂ in minutes, but the kidneys must change how much acid and bicarbonate they excrete every day, which takes days to build up.',
    },
    {
      title: 'A normal pH that hides two problems',
      predict: 'After an aspirin overdose the pH is 7.43. Is the acid–base balance normal?',
      steps: ['Choose “Aspirin (salicylate) overdose” and press Start.', 'After about 6 hours, pause and read the pH, PaCO₂, HCO₃⁻ and anion gap.', 'Work out Winter’s formula: 1.5 × HCO₃⁻ + 8.'],
      explain: 'How do you spot a mixed disorder?',
      answer:
        'At 6 hours the pH is about 7.43, but PaCO₂ is about 20 mmHg and HCO₃⁻ about 13 mmol/L, and the anion gap is high. Salicylate drives breathing (a respiratory alkalosis) and makes acids build up (a metabolic acidosis), and the two cancel out in the pH. Winter’s formula predicts a PaCO₂ of about 27.5 for the acidosis alone, so the measured 20 reveals the second problem. A normal pH never proves the balance is normal.',
    },
  ],
  'anatomy-physiology/pharmacokinetics': [
    {
      title: 'Why the wait?',
      predict: 'Cardoxin has a half-life of 36 hours and is taken once a day. How long until its level is in the therapeutic range, and stays there?',
      steps: ['Choose Cardoxin and press Start. Watch the level for 3 days and note when the troughs stay inside the green band.', 'Switch on “Start with a loading dose” (the simulator starts again) and press Start.', 'Compare the new line with the grey line from the first run.'],
      explain: 'What did the loading dose change, and what did it not change?',
      answer:
        'Without a loading dose the level stays below the range on day 1, first enters it on day 2 and only stays in it from about day 3; it settles after about a week (5 × 36 h). The 675 mg loading dose fills the 300 L volume of distribution at once, so the level is in the range (about 1.0–1.5 mg/L) within an hour. The steady-state level itself is the same in both runs, because it depends only on the maintenance dose and clearance.',
    },
    {
      title: 'When the kidneys slow down',
      predict: 'The kidneys clear 70% of Cardoxin. What will happen to its level if kidney function falls to 30% and the dose stays the same?',
      steps: ['Choose Cardoxin and set Kidney function to 30%.', 'Press Start and watch the half-life readout, the dashed predicted line and the level over 10 days.', 'Then try halving the dose to 125 mg, or giving 250 mg every 48 hours instead.'],
      explain: 'Why does a dose that was safe become toxic, and how can it be fixed?',
      answer:
        'Clearance falls from 5.8 to 2.9 L/h, so the half-life almost doubles to about 71 hours. The level keeps climbing for longer and passes the toxic limit of 2.0 mg/L after about 5 days, settling at about 2.2–2.7 mg/L. Halving the dose rate (125 mg daily, or 250 mg every 48 hours) brings the average back to about 1.3 mg/L. Toxicity appears days after the kidneys fail, which is why kidney function and drug levels are monitored.',
    },
    {
      title: 'Tablet or injection?',
      predict: 'Prolanol is usually given as 150 mg tablets. Would 150 mg injected into a vein give the same level?',
      steps: ['Choose Prolanol and press Start. Note the peak and trough after a day.', 'Switch “How it is given” to Injection and press Start again, keeping 150 mg.', 'Lower the dose until the injection gives about the same average level as the tablets.'],
      explain: 'Why must the injection dose be so much smaller?',
      answer:
        'The tablets give peaks of about 120 and troughs of about 51 µg/L, inside the range. The same 150 mg injected gives peaks of about 670 µg/L, far into the toxic range. Only 25% of a swallowed dose reaches the blood, because the liver removes 75% on the first pass, so about 40 mg injected gives the same average level (about 90–100 µg/L). Tablet and injection doses are never interchangeable.',
    },
  ],
};
