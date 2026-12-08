/**
 * The written guide shown on each branch page, below its list of topics.
 * `path` gives a suggested order through the topics, with the reason for each step.
 */
export interface BranchGuide {
  intro: string[];
  path: { slug: string; why: string }[];
  skills: string[];
  connections: string;
}

export const branchGuides: Record<string, BranchGuide> = {
  biology: {
    intro: [
      'Biology is the study of living things, from the molecules inside a single cell to whole populations changing over thousands of generations. Many of its most important processes are far too small or too slow to watch directly. You cannot see water molecules crossing a membrane or a population of beetles changing colour over a hundred generations, but you can model them.',
      'These simulators let you change one condition at a time and see what happens. That is the same way biologists test ideas in a laboratory. Each topic page also has a study guide, key terms, common misconceptions and a short quiz, so you can check your understanding before an exam.',
    ],
    path: [
      { slug: 'cell-structure', why: 'Start with the parts of a cell, because almost every other topic happens inside one.' },
      { slug: 'osmosis', why: 'See how water and solutes move across the cell membrane, and why cells swell or shrink.' },
      { slug: 'photosynthesis', why: 'Follow how plants capture light energy and store it in glucose.' },
      { slug: 'cellular-respiration', why: 'Then see how cells release that energy again as ATP. The two processes mirror each other.' },
      { slug: 'dna-replication', why: 'Learn how a cell copies its DNA before it divides.' },
      { slug: 'mitosis', why: 'Watch one cell become two identical cells.' },
      { slug: 'meiosis', why: 'Compare it with meiosis, which makes sex cells and creates variation.' },
      { slug: 'mendelian-genetics', why: 'Use Punnett squares to predict how traits are passed on.' },
      { slug: 'natural-selection', why: 'See how variation and selection change a population over time.' },
      { slug: 'ecosystem-energy-flow', why: 'Finish by zooming out to whole ecosystems, where energy flows and nutrients cycle.' },
    ],
    skills: [
      'Changing one variable at a time and keeping the others the same',
      'Predicting a result before you test it',
      'Reading graphs of rates and population changes',
      'Using probability in genetics problems',
      'Explaining a process step by step with the correct terms',
    ],
    connections:
      'Biology links closely to the other branches. Photosynthesis and respiration rely on chemistry, and genetics uses the probability ideas in mathematics. The Ecology branch takes ecosystems further, and Anatomy and Physiology shows how cells work together in the human body.',
  },
  chemistry: {
    intro: [
      'Chemistry explains what substances are made of and how they change. Everything starts with atoms: how many protons, neutrons and electrons they have decides how they bond, and bonding decides how substances behave. Because atoms are far too small to see, chemists rely on models. These simulators turn those models into something you can control.',
      'You can add particles, change temperature and concentration, and count atoms on both sides of an equation. Each topic comes with a study guide that explains the key ideas and formulas, followed by a quiz with explanations for every answer.',
    ],
    path: [
      { slug: 'atomic-structure', why: 'Build atoms first. Protons, neutrons and electrons explain the rest of chemistry.' },
      { slug: 'chemical-bonding', why: 'See why atoms join, and compare ionic and covalent bonds.' },
      { slug: 'states-of-matter', why: 'Connect particle motion to solids, liquids and gases.' },
      { slug: 'gas-laws', why: 'Measure how pressure, volume and temperature are linked.' },
      { slug: 'balancing-equations', why: 'Learn to count atoms so that mass is conserved in every reaction.' },
      { slug: 'reaction-rates', why: 'Find out what makes reactions faster or slower.' },
      { slug: 'solutions-and-solubility', why: 'Explore concentration and saturation.' },
      { slug: 'acids-and-bases', why: 'Use pH and neutralization, which build on solutions.' },
      { slug: 'redox-reactions', why: 'Track electrons as they move between substances.' },
      { slug: 'electrochemistry', why: 'Finish with batteries and electrolysis, which put redox to work.' },
    ],
    skills: [
      'Linking what happens to particles with what you can observe',
      'Balancing equations and conserving mass',
      'Using the gas laws and concentration in calculations',
      'Reading the pH scale and working with oxidation states',
      'Explaining why a change speeds up or slows down a reaction',
    ],
    connections:
      'Chemistry supports much of the other science on Veylora. Photosynthesis and cellular respiration are chemical reactions, and the nerve impulses in Anatomy and Physiology depend on ions. Groundwater and pollution in Earth Science and Ecology also depend on solutions and solubility.',
  },
  'anatomy-physiology': {
    intro: [
      'Anatomy describes the structure of the body, and physiology explains how it works. The two go together: the shape of the heart’s valves explains why blood flows one way, and the structure of a nephron explains how the kidneys clean the blood. These simulators let you look inside the body and watch its systems work.',
      'The topics are written for high school, nursing, pre-medical and college students as an academic reference. They show simplified models of a healthy body and are not medical advice. Every page lists its sources, and most include a quiz to check your understanding.',
    ],
    path: [
      { slug: 'skeletal-system', why: 'Start with the framework of the body: the bones and the joints that connect them.' },
      { slug: 'muscular-system', why: 'Add the muscles that move the skeleton, and see how a muscle fibre contracts.' },
      { slug: 'neuron-firing', why: 'Learn how nerve impulses tell muscles and glands what to do.' },
      { slug: 'heart-circulation', why: 'Follow blood through the heart and both circuits of the body.' },
      { slug: 'respiratory-system', why: 'See how the lungs bring oxygen into the blood.' },
      { slug: 'digestive-system', why: 'Track how food is broken down and absorbed.' },
      { slug: 'urinary-system', why: 'See how the kidneys remove waste and balance water and salt.' },
      { slug: 'endocrine-system', why: 'Explore hormones and the feedback loops that keep the body stable.' },
      { slug: 'immune-system', why: 'Watch the body defend itself against pathogens.' },
      { slug: 'reproductive-system', why: 'Finish with reproduction and the hormones that control it.' },
    ],
    skills: [
      'Naming structures and explaining what each one does',
      'Following a pathway step by step, such as blood through the heart',
      'Understanding feedback loops and homeostasis',
      'Linking structure to function',
      'Using correct anatomical terms',
    ],
    connections:
      'The body’s systems depend on the rest of science. Breathing and circulation use gas exchange, which is compared across animals in Zoology. Muscle contraction and nerve impulses rely on chemistry, and the skeleton’s levers are explained by the physics of torque.',
  },
  astronomy: {
    intro: [
      'Astronomy studies everything beyond Earth, from the Moon to the expanding universe. Most of it cannot be touched or tested in a laboratory, so astronomers combine careful observation with the laws of physics. Simulations are an important part of that: they let you speed up time, move worlds and watch patterns that take months or millions of years.',
      'Here you can line up the Sun, Earth and Moon, launch planets into orbit, follow a star through its life and measure light from distant worlds. Each topic page explains the science behind what you see, the common misconceptions and the key measurements.',
    ],
    path: [
      { slug: 'solar-system', why: 'Begin with our neighbourhood: the planets, their sizes and their orbits.' },
      { slug: 'moon-phases', why: 'See why the Moon’s shape seems to change during the month.' },
      { slug: 'eclipses', why: 'Line up the Sun, Earth and Moon to make eclipses.' },
      { slug: 'seasons', why: 'Find out how Earth’s tilt, not its distance from the Sun, causes seasons.' },
      { slug: 'tides', why: 'See how the Moon and Sun pull on Earth’s oceans.' },
      { slug: 'orbits-gravity', why: 'Explore the gravity behind every orbit.' },
      { slug: 'exoplanet-transits', why: 'Use orbits and light to find planets around other stars.' },
      { slug: 'stellar-life-cycle', why: 'Follow a star from its birth to its death.' },
      { slug: 'black-holes', why: 'See what happens to light near the densest objects.' },
      { slug: 'cosmic-expansion', why: 'Finish with the expanding universe and redshift.' },
    ],
    skills: [
      'Thinking about positions and angles in three dimensions',
      'Linking orbits to gravity, mass and speed',
      'Reading light curves and other astronomical graphs',
      'Working with very large distances and times',
      'Separating common myths from evidence',
    ],
    connections:
      'Astronomy depends on physics, especially gravity, motion and the behaviour of light, which are covered in the Physics branch. The seasons and tides affect weather, coastlines and ecosystems, which link to Earth Science and Ecology.',
  },
  zoology: {
    intro: [
      'Zoology is the study of animals: how they are classified, how their bodies work and how they survive in their environments. There are more than a million described animal species, from sponges and insects to birds and mammals. Comparing them shows how different groups have evolved different solutions to the same problems, such as moving, breathing and finding food.',
      'These simulators let you sort animals, compare their cells and organ systems, change their surroundings and follow their life cycles. Each topic has a study guide with key terms and examples, and a quiz to check what you have learned.',
    ],
    path: [
      { slug: 'animal-classification', why: 'Start by sorting animals into groups using their key traits.' },
      { slug: 'animal-vs-plant-cell', why: 'Compare animal and plant cells, the building blocks of each.' },
      { slug: 'circulatory-systems', why: 'See how different animals move blood around their bodies.' },
      { slug: 'gas-exchange', why: 'Compare gills, tracheae and lungs.' },
      { slug: 'nervous-systems', why: 'Explore how animals sense and respond to the world.' },
      { slug: 'animal-locomotion', why: 'Study the forces behind walking, flying and swimming.' },
      { slug: 'life-cycles', why: 'Follow animals from birth to adulthood, including metamorphosis.' },
      { slug: 'animal-adaptations', why: 'See which features help animals survive in different habitats.' },
      { slug: 'animal-behavior', why: 'Explore instinct, learning and daily rhythms.' },
      { slug: 'food-webs', why: 'Finish by placing animals in the ecosystems they depend on.' },
    ],
    skills: [
      'Using a branching key to classify organisms',
      'Comparing structures across different animal groups',
      'Linking body structure to how an animal lives',
      'Explaining adaptations with evidence',
      'Predicting the effects of a change in a food web',
    ],
    connections:
      'Zoology overlaps with Biology (cells, evolution and genetics) and with Anatomy and Physiology, which looks at the same organ systems in humans. Food webs and habitats link to the Ecology branch, and animal movement links to forces in Physics.',
  },
  botany: {
    intro: [
      'Botany is the study of plants. Plants make the oxygen we breathe and most of the food we eat, yet they cannot move to find water, light or a mate. Instead, they have evolved remarkable structures, chemicals and life cycles. Many of their responses are slow, so simulations help by speeding them up.',
      'With these simulators you can look inside plant cells, take apart a flower, grow seedlings towards light, measure water loss from leaves and help plants defend themselves. Every topic includes a study guide and a quiz with explanations.',
    ],
    path: [
      { slug: 'plant-cell', why: 'Begin with the cell wall, chloroplasts and central vacuole that make plant cells unique.' },
      { slug: 'plant-anatomy', why: 'See how cells form roots, stems, leaves and flowers.' },
      { slug: 'transpiration', why: 'Follow water from the roots to the leaves and out into the air.' },
      { slug: 'seed-germination', why: 'Find out what a seed needs to start growing.' },
      { slug: 'tropisms', why: 'Watch plants grow towards light and respond to gravity.' },
      { slug: 'plant-hormones', why: 'Learn which chemical signals control those responses.' },
      { slug: 'plant-diversity', why: 'Compare mosses, ferns, conifers and flowering plants.' },
      { slug: 'plant-reproduction', why: 'Follow pollination and fertilisation in a flower.' },
      { slug: 'plant-adaptations', why: 'See how plants survive in deserts, water and other harsh habitats.' },
      { slug: 'plant-defense', why: 'Finish with how plants fight off microbes and insects.' },
    ],
    skills: [
      'Identifying plant structures and their jobs',
      'Designing fair tests of growth and water loss',
      'Linking environmental conditions to plant responses',
      'Comparing life cycles across plant groups',
      'Explaining how hormones control growth',
    ],
    connections:
      'Botany is built on Biology, especially photosynthesis and plant cells. Transpiration is part of the water cycle in Earth Science, and plant diversity and defence connect to ecosystems in the Ecology branch.',
  },
  physics: {
    intro: [
      'Physics looks for the simple rules behind how things move and interact, from a swinging pendulum to light bending through a lens. Many of these rules can be written as equations, but equations make more sense when you can see them in action. These simulators show live measurements for every variable, so you can test each relationship yourself.',
      'The first five topics build the foundations: speed and motion graphs, falling and gravity, energy on a ramp, levers and pulleys, and heat and temperature. Then you can push objects, launch projectiles, build circuits, collide pucks and aim lasers. Each topic has a study guide with the key formulas, worked ideas and common misconceptions, followed by a quiz.',
    ],
    path: [
      { slug: 'speed-distance-time', why: 'Start with speed and learn to read motion graphs.' },
      { slug: 'free-fall', why: 'Test whether heavy things really fall faster, and watch gravity speed things up.' },
      { slug: 'kinetic-potential-energy', why: 'See energy change form while the total stays the same.' },
      { slug: 'simple-machines', why: 'Find out how levers and pulleys trade force for distance.' },
      { slug: 'heat-temperature', why: 'Discover what temperature really is and how heat flows.' },
      { slug: 'newtons-laws', why: 'Go deeper into forces, mass and acceleration, the basis of mechanics.' },
      { slug: 'inclined-planes', why: 'Apply the laws to slopes and friction.' },
      { slug: 'projectile-motion', why: 'Split motion into horizontal and vertical parts.' },
      { slug: 'momentum-collisions', why: 'See what is conserved when objects collide.' },
      { slug: 'rotational-motion', why: 'Extend motion to spinning objects, torque and angular momentum.' },
      { slug: 'pendulum', why: 'Measure the period of a simple oscillation.' },
      { slug: 'wave-interference', why: 'Combine waves to see interference patterns.' },
      { slug: 'geometric-optics', why: 'Follow light through mirrors and lenses.' },
      { slug: 'fluids-buoyancy', why: 'Explore pressure and why things float or sink.' },
      { slug: 'circuits', why: 'Finish with current, voltage and resistance in circuits.' },
    ],
    skills: [
      'Predicting results first, then testing them',
      'Using equations to predict measurements',
      'Reading motion graphs and finding speed from a slope',
      'Drawing and reading force diagrams',
      'Separating a motion into parts, such as horizontal and vertical',
      'Applying conservation laws',
      'Taking and comparing measurements',
    ],
    connections:
      'Physics underpins every other branch. Gravity explains the orbits in Astronomy, and energy and pressure appear in Chemistry and Earth Science. Levers and forces explain how muscles move bones in Anatomy and Physiology, and the Mathematics branch provides the tools for its calculations.',
  },
  'earth-science': {
    intro: [
      'Earth science studies our planet: its rocks, layers, water, weather and long history. Many Earth processes are either extremely slow, such as rocks forming over millions of years, or happen deep underground, where no one can watch them. Models and simulations let us see them on a human scale.',
      'These simulators let you move tectonic plates, cut open the Earth and a volcano, follow water around the planet, trigger earthquakes and travel through geological time. Each topic page explains the science, uses real examples and ends with a quiz.',
    ],
    path: [
      { slug: 'earth-layers', why: 'Start inside the planet with the crust, mantle and core.' },
      { slug: 'plate-tectonics', why: 'See how the outer layer moves in plates.' },
      { slug: 'earthquakes', why: 'Learn what happens when plates slip at faults.' },
      { slug: 'volcanoes', why: 'See how magma reaches the surface.' },
      { slug: 'rock-cycle', why: 'Follow rocks as they change from one type to another.' },
      { slug: 'weathering-erosion', why: 'Watch water, wind and ice reshape the landscape.' },
      { slug: 'geological-time', why: 'Read Earth’s history in rock layers and fossils.' },
      { slug: 'water-cycle', why: 'Follow water around the planet.' },
      { slug: 'groundwater', why: 'Go underground to see how aquifers store water.' },
      { slug: 'weather', why: 'Finish in the atmosphere with clouds, pressure and rain.' },
    ],
    skills: [
      'Linking processes on different scales of time and space',
      'Reading maps, cross sections and seismograms',
      'Using relative and absolute dating',
      'Explaining hazards such as earthquakes and eruptions',
      'Interpreting weather and water data',
    ],
    connections:
      'Earth science connects to Chemistry (minerals and solutions), Physics (waves and pressure) and Ecology (climate and the carbon cycle). Seasons and tides, from the Astronomy branch, also shape Earth’s weather and coastlines.',
  },
  ecology: {
    intro: [
      'Ecology is the study of how living things interact with each other and with their environment. Ecosystems are complicated: a change in one population, such as the number of predators, can ripple through many others. Ecologists use models to understand these connections and to predict how ecosystems will respond to change.',
      'The five simulators in this branch focus on some of the biggest questions in environmental science: how populations rise and fall, where carbon goes, how the climate responds to greenhouse gases, why biodiversity matters and how pollution affects life. Each topic has a study guide that explains what the model includes and what it leaves out, and a quiz.',
    ],
    path: [
      { slug: 'population-dynamics', why: 'Start with predators and prey, and how their numbers rise and fall.' },
      { slug: 'biodiversity', why: 'See how the number of species affects an ecosystem’s stability.' },
      { slug: 'carbon-cycle', why: 'Follow carbon through the air, oceans, living things and rocks.' },
      { slug: 'climate-change', why: 'Use a simple climate model to see how greenhouse gases warm the planet.' },
      { slug: 'pollution', why: 'Finish by tracking pollutants through a lake and the life in it.' },
    ],
    skills: [
      'Reading graphs that change over time',
      'Thinking about feedback and connections in systems',
      'Understanding what a model can and cannot predict',
      'Weighing evidence about environmental problems',
      'Explaining human impacts on ecosystems',
    ],
    connections:
      'Ecology builds on Biology’s energy flow and natural selection, and on Zoology’s food webs. The carbon and water cycles link to Earth Science, and the climate model uses ideas from Chemistry and Physics. The Mathematics branch explains the equations behind population growth.',
  },
  mathematics: {
    intro: [
      'Mathematics is the language that science uses to describe patterns, change and uncertainty. Graphs, vectors, probability and calculus all appear across the other branches of Veylora. Seeing them move and change makes abstract ideas much easier to understand.',
      'The first five topics build the foundations: solving equations on a balance scale, seeing fractions, finding where area formulas come from, proving the Pythagorean theorem with pictures and multiplying with algebra tiles. The rest let you rotate shapes, drag vectors, transform graphs, run thousands of random trials and watch differential equations unfold. Each topic page includes the key formulas, worked ideas, common mistakes and a quiz.',
    ],
    path: [
      { slug: 'fractions', why: 'Start with fractions you can see: bars, circles and the number line.' },
      { slug: 'solving-equations', why: 'Solve equations by keeping a balance scale level.' },
      { slug: 'area-formulas', why: 'Discover where every area formula comes from by cutting and moving shapes.' },
      { slug: 'algebra-tiles', why: 'Multiply and factor expressions by building rectangles.' },
      { slug: 'pythagorean-theorem', why: 'See why a² + b² = c² with squares and a visual proof.' },
      { slug: 'graphing-functions', why: 'See how changing an equation changes its graph.' },
      { slug: 'geometry-3d', why: 'Explore surface area and volume in three dimensions.' },
      { slug: 'vector-addition', why: 'Add quantities that have both size and direction.' },
      { slug: 'probability', why: 'Run random experiments and watch patterns appear.' },
      { slug: 'data-visualization', why: 'Learn how charts can reveal, or hide, patterns in data.' },
      { slug: 'calculus', why: 'Move on to limits, derivatives and integrals.' },
      { slug: 'matrices', why: 'See how matrices transform space.' },
      { slug: 'differential-equations', why: 'Model systems that change over time.' },
      { slug: 'optimization', why: 'Find the best solution under constraints.' },
      { slug: 'fractals', why: 'Finish with the endless patterns made by simple rules.' },
    ],
    skills: [
      'Reasoning about why formulas and rules work, not just using them',
      'Connecting equations, graphs and tables',
      'Thinking in two and three dimensions',
      'Understanding chance, averages and spread',
      'Using rates of change and accumulation',
      'Building and testing simple mathematical models',
    ],
    connections:
      'Mathematics supports all the other branches. Vectors and calculus describe motion in Physics, probability explains inheritance in Biology, differential equations model population changes in Ecology and cooling in Chemistry, and charts help you read data everywhere.',
  },
};
