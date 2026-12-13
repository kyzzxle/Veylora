/**
 * Everyday "Why…?" questions. Each one is a short article at /why/<slug>/
 * (src/pages/why/<slug>.astro) that answers a question people really ask and
 * sends readers to the simulator where they can test the answer.
 *
 * To add one: write the page with WhyLayout, then add it here. The index page,
 * the related links and the link under the matching simulator come from this
 * list.
 */
export interface WhyArticle {
  slug: string;
  question: string;
  /** One or two sentences for cards and links. */
  teaser: string;
  /** The simulator that demonstrates the answer, as "branch/topic". */
  sim: string;
  /** First published, YYYY-MM-DD. */
  published: string;
}

export const whyArticles: WhyArticle[] = [
  {
    slug: 'does-sand-get-hotter-than-the-sea',
    question: 'Why does sand get hotter than the sea?',
    teaser: 'Same sunshine, very different temperatures. The answer is specific heat capacity, plus three things the sea does that sand cannot.',
    sim: 'physics/heat-temperature',
    published: '2026-12-08',
  },
  {
    slug: 'do-heavy-and-light-objects-fall-at-the-same-speed',
    question: 'Why do heavy and light objects fall at the same speed?',
    teaser: 'Gravity pulls harder on heavy things, but they are harder to speed up by exactly the same amount. Air is what slows a feather.',
    sim: 'physics/free-fall',
    published: '2026-12-08',
  },
  {
    slug: 'does-the-moon-change-shape',
    question: 'Why does the Moon change shape?',
    teaser: 'Half of the Moon is always lit. Over a month we see different amounts of that lit half, and Earth’s shadow has nothing to do with it.',
    sim: 'astronomy/moon-phases',
    published: '2026-12-08',
  },
  {
    slug: 'is-summer-hotter-than-winter',
    question: 'Why is summer hotter than winter?',
    teaser: 'Not because Earth is closer to the Sun: it is closest in January. The tilt of Earth’s axis changes the height of the Sun and the length of the day.',
    sim: 'astronomy/seasons',
    published: '2026-12-08',
  },
  {
    slug: 'do-steel-ships-float',
    question: 'Why do steel ships float?',
    teaser: 'Steel is about eight times as dense as water, yet a ship weighing thousands of tonnes floats. Archimedes worked out why.',
    sim: 'physics/fluids-buoyancy',
    published: '2026-12-08',
  },
  {
    slug: 'are-there-two-high-tides-a-day',
    question: 'Why are there two high tides a day?',
    teaser: 'The Moon pulls the near side of Earth more than the far side, stretching the oceans into two bulges that coasts pass through each day.',
    sim: 'astronomy/tides',
    published: '2026-12-08',
  },
  {
    slug: 'does-a-straw-look-bent-in-water',
    question: 'Why does a straw look bent in water?',
    teaser: 'Light changes direction when it leaves water, but your brain assumes it travelled in a straight line. The same trick makes pools look shallow.',
    sim: 'physics/geometric-optics',
    published: '2026-12-08',
  },
  {
    slug: 'does-a-balloon-shrink-in-the-cold',
    question: 'Why does a balloon shrink in the cold?',
    teaser: 'The air inside does not leak away. Its particles slow down and push less on the rubber, so the gas takes up less space.',
    sim: 'chemistry/gas-laws',
    published: '2026-12-08',
  },
  {
    slug: 'do-plants-grow-towards-light',
    question: 'Why do plants grow towards light?',
    teaser: 'A plant senses which side is brighter, then a hormone makes the cells on the shady side grow longer, so the stem curves towards the light.',
    sim: 'botany/tropisms',
    published: '2026-12-08',
  },
  {
    slug: 'isnt-there-an-eclipse-every-month',
    question: 'Why isn’t there an eclipse every month?',
    teaser: 'The Moon goes around Earth every month, but its orbit is tilted, so it usually passes above or below the Sun. Eclipses wait for the right season.',
    sim: 'astronomy/eclipses',
    published: '2026-12-08',
  },
  {
    slug: 'is-the-sky-blue',
    question: 'Why is the sky blue?',
    teaser: 'Air molecules scatter short blue waves of sunlight far more than long red ones, so blue light reaches you from every part of the sky.',
    sim: 'physics/wave-interference',
    published: '2026-12-09',
  },
  {
    slug: 'do-we-see-lightning-before-we-hear-thunder',
    question: 'Why do we see lightning before we hear thunder?',
    teaser: 'Light reaches you almost instantly, but sound takes about 3 seconds to travel a kilometre. Count the gap and you can tell how far away the storm is.',
    sim: 'physics/speed-distance-time',
    published: '2026-12-09',
  },
  {
    slug: 'do-leaves-change-colour-in-autumn',
    question: 'Why do leaves change colour in autumn?',
    teaser: 'The yellow and orange are in the leaf all summer, hidden by green chlorophyll. In autumn the green fades away, and some trees add new reds.',
    sim: 'biology/photosynthesis',
    published: '2026-12-09',
  },
  {
    slug: 'does-ice-float-on-water',
    question: 'Why does ice float on water?',
    teaser: 'Most things shrink when they freeze, but water expands. Its molecules lock into an open honeycomb, so ice is about 9% less dense than water.',
    sim: 'chemistry/states-of-matter',
    published: '2026-12-09',
  },
  {
    slug: 'do-volcanoes-erupt',
    question: 'Why do volcanoes erupt?',
    teaser: 'Magma is lighter than the rock around it, so it rises. Gas bubbles grow as the pressure drops, like a shaken fizzy drink, and push it out.',
    sim: 'earth-science/volcanoes',
    published: '2026-12-09',
  },
  {
    slug: 'does-your-heart-beat-faster-when-you-exercise',
    question: 'Why does your heart beat faster when you exercise?',
    teaser: 'Working muscles need far more oxygen. Nerves and adrenaline make the heart beat faster and harder, pumping up to four times as much blood.',
    sim: 'anatomy-physiology/heart-circulation',
    published: '2026-12-09',
  },
  {
    slug: 'do-astronauts-float-in-space',
    question: 'Why do astronauts float if there’s still gravity in space?',
    teaser: 'At the space station, gravity is still about 90% as strong as on the ground. Astronauts float because they are falling all the time, and moving sideways so fast that they keep missing the Earth.',
    sim: 'astronomy/orbits-gravity',
    published: '2026-12-10',
  },
  {
    slug: 'does-metal-feel-colder-than-wood',
    question: 'Why does metal feel colder than wood at the same temperature?',
    teaser: 'Both are at room temperature. Metal conducts heat away from your skin much faster, and your skin senses that heat loss as cold.',
    sim: 'physics/heat-temperature',
    published: '2026-12-10',
  },
  {
    slug: 'cant-you-tickle-yourself',
    question: 'Why can’t you tickle yourself?',
    teaser: 'Your brain predicts what your own touch will feel like and turns it down. Someone else’s touch can’t be predicted, so you feel it at full strength.',
    sim: 'zoology/nervous-systems',
    published: '2026-12-10',
  },
  {
    slug: 'does-salt-melt-ice',
    question: 'Why does salt melt ice on roads?',
    teaser: 'Salt isn’t hot. It dissolves into the thin film of water on ice and gets in the way of freezing, so salty water must get colder than 0 °C to freeze.',
    sim: 'chemistry/solutions-and-solubility',
    published: '2026-12-10',
  },
  {
    slug: 'can-you-see-your-breath-when-its-cold',
    question: 'Why can you see your breath on a cold day?',
    teaser: 'Your breath is full of invisible water vapour. Cold air cools it so fast that the vapour condenses into tiny droplets: a little cloud.',
    sim: 'earth-science/water-cycle',
    published: '2026-12-10',
  },
  {
    slug: 'does-a-mirror-flip-left-and-right',
    question: 'Why does a mirror flip left and right, but not up and down?',
    teaser: 'A mirror doesn’t really swap left and right. It flips you front to back. The “swap” comes from picturing yourself turned round to face you.',
    sim: 'physics/geometric-optics',
    published: '2026-12-11',
  },
  {
    slug: 'do-we-only-see-one-side-of-the-moon',
    question: 'Why do we only ever see one side of the Moon?',
    teaser: 'The Moon does spin: exactly once for every trip around Earth. Earth’s gravity braked its spin until the two matched, so one face always points at us.',
    sim: 'astronomy/moon-phases',
    published: '2026-12-11',
  },
  {
    slug: 'do-veins-look-blue',
    question: 'If blood is red, why do veins look blue?',
    teaser: 'Blood is always red. Red light travels deeper into skin and is absorbed by the vein, so less red comes back, and next to the skin around it the vein looks blue.',
    sim: 'anatomy-physiology/heart-circulation',
    published: '2026-12-11',
  },
  {
    slug: 'is-the-sea-salty',
    question: 'Why is the sea salty, but rivers aren’t?',
    teaser: 'Rain slowly dissolves minerals from rocks, and rivers carry tiny amounts to the sea. The Sun evaporates the water but leaves the salt behind, so it builds up.',
    sim: 'earth-science/rock-cycle',
    published: '2026-12-11',
  },
  {
    slug: 'does-popcorn-pop',
    question: 'Why does popcorn pop?',
    teaser: 'Water sealed inside each kernel turns to steam. The pressure climbs to about 10 times normal air pressure until, at around 180 °C, the hull bursts.',
    sim: 'chemistry/gas-laws',
    published: '2026-12-11',
  },
  {
    slug: 'does-a-spinning-skater-speed-up',
    question: 'Why does a spinning skater speed up when they pull their arms in?',
    teaser: 'Nobody pushes them. A spinning skater keeps the same amount of spin, so moving mass closer to the middle makes them turn faster.',
    sim: 'physics/rotational-motion',
    published: '2026-12-11',
  },
  {
    slug: 'do-you-lurch-forward-when-a-bus-brakes',
    question: 'Why do you lurch forward when a bus brakes suddenly?',
    teaser: 'Nothing pushes you. The brakes slow the bus, but your body keeps going at the speed it had. That is inertia, and it is why seatbelts matter.',
    sim: 'physics/newtons-laws',
    published: '2026-12-13',
  },
  {
    slug: 'does-a-bouncing-ball-bounce-lower-each-time',
    question: 'Why does a bouncy ball bounce lower every time?',
    teaser: 'Every squash and spring-back turns a little of the ball’s energy into heat and sound, so it never has enough to climb back to where it started.',
    sim: 'physics/kinetic-potential-energy',
    published: '2026-12-13',
  },
  {
    slug: 'does-a-cut-apple-turn-brown',
    question: 'Why does a cut apple turn brown?',
    teaser: 'Cutting breaks the cells open. An enzyme then uses oxygen from the air to oxidize natural chemicals in the fruit, which build up into brown pigments.',
    sim: 'chemistry/redox-reactions',
    published: '2026-12-13',
  },
  {
    slug: 'do-raisins-swell-in-water',
    question: 'Why do raisins swell up in water?',
    teaser: 'A raisin is packed with sugar. By osmosis, water moves through its skin towards the side with more dissolved stuff, so the raisin fills up.',
    sim: 'biology/osmosis',
    published: '2026-12-13',
  },
  {
    slug: 'does-the-ground-shake-in-an-earthquake',
    question: 'Why does the ground shake in an earthquake?',
    teaser: 'Stuck faults bend and store energy for years, then suddenly slip and snap back, sending seismic waves through the ground.',
    sim: 'earth-science/earthquakes',
    published: '2026-12-13',
  },
  {
    slug: 'can-a-small-child-lift-a-grown-up-on-a-seesaw',
    question: 'Why can a small child lift a grown-up on a seesaw?',
    teaser: 'On a seesaw, distance matters as much as weight: a light child sitting far from the pivot can out-turn a heavy adult sitting close in.',
    sim: 'physics/simple-machines',
    published: '2026-12-13',
  },
  {
    slug: 'does-food-go-off-faster-out-of-the-fridge',
    question: 'Why does food go off faster out of the fridge?',
    teaser: 'Spoiling is chemistry, and warmth speeds reactions up: many go about twice as fast for every 10 °C warmer. A fridge slows them right down.',
    sim: 'chemistry/reaction-rates',
    published: '2026-12-13',
  },
  {
    slug: 'does-a-banana-ripen-faster-in-a-paper-bag',
    question: 'Why does a banana ripen faster in a paper bag?',
    teaser: 'Ripening fruit gives off ethylene, a gas that tells fruit to ripen. A closed bag traps it, so the banana ripens faster.',
    sim: 'botany/plant-hormones',
    published: '2026-12-13',
  },
  {
    slug: 'does-a-light-come-on-instantly',
    question: 'Why does a light come on the instant you flip the switch?',
    teaser: 'The electrons crawl along slowly, but the wire is already full of them, and the push travels at a large fraction of the speed of light.',
    sim: 'physics/circuits',
    published: '2026-12-13',
  },
  {
    slug: 'do-animals-blend-in-with-their-surroundings',
    question: 'Why do so many animals blend in with their surroundings?',
    teaser: 'Animals that stand out get caught more often. Over generations, natural selection makes the colours that blend in common.',
    sim: 'biology/natural-selection',
    published: '2026-12-13',
  },
];

export const whyUrl = (slug: string) => `/why/${slug}/`;

export const getWhy = (slug: string) => whyArticles.find((a) => a.slug === slug);

/** Questions answered with the simulator "branch/topic". */
export const whyForTopic = (key: string) => whyArticles.filter((a) => a.sim === key);

/** Other questions to read next: same branch first, then the following ones in the list. */
export function relatedWhy(slug: string, limit = 3): WhyArticle[] {
  const i = whyArticles.findIndex((a) => a.slug === slug);
  const branch = whyArticles[i]?.sim.split('/')[0];
  const rest = [...whyArticles.slice(i + 1), ...whyArticles.slice(0, Math.max(0, i))];
  return [...rest.filter((a) => a.sim.startsWith(`${branch}/`)), ...rest.filter((a) => !a.sim.startsWith(`${branch}/`))].slice(0, limit);
}
