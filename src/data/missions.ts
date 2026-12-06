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
};
