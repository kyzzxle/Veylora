/** Every bone of the adult skeleton (206), and the main types of joint. */

export type BoneType = 'long' | 'short' | 'flat' | 'irregular' | 'sesamoid';
export type Region = 'skull' | 'spine' | 'chest' | 'arm' | 'hand' | 'pelvis' | 'leg' | 'foot';
export type JointType = 'ball' | 'hinge' | 'pivot' | 'condyloid' | 'saddle' | 'plane' | 'cartilaginous' | 'fibrous';

export interface Bone {
  name: string;
  type: BoneType;
  region: Region;
  /** How many an adult has. */
  count: 1 | 2;
  about: string;
  /** Too small to be in the 3D model. */
  hidden?: boolean;
}

export const REGIONS: Record<Region, string> = {
  skull: 'Skull, ear and throat',
  spine: 'Spine',
  chest: 'Ribs and sternum',
  arm: 'Shoulder and arm',
  hand: 'Wrist and hand',
  pelvis: 'Hip bones',
  leg: 'Leg',
  foot: 'Ankle and foot',
};
const AXIAL = new Set<Region>(['skull', 'spine', 'chest']);
export const division = (b: Bone) => (AXIAL.has(b.region) ? 'axial' : 'appendicular');

export const DIVISION = {
  axial: { name: 'Axial skeleton (80 bones)', colour: '#e0605a' },
  appendicular: { name: 'Appendicular skeleton (126 bones)', colour: '#5b8def' },
};

const B: Record<string, Bone> = {};
const add = (id: string, name: string, type: BoneType, region: Region, count: 1 | 2, about: string, hidden = false) => {
  B[id] = { name, type, region, count, about, ...(hidden && { hidden }) };
};

/* ---------- Skull: 8 cranial + 14 facial bones, 6 ossicles and the hyoid ---------- */
add('frontal', 'Frontal bone', 'flat', 'skull', 1, 'Cranial bone. Forms the forehead and the roofs of the eye sockets.');
add('parietal', 'Parietal bone', 'flat', 'skull', 2, 'Cranial bone. The pair forms the top and upper sides of the skull and meets along the sagittal suture.');
add('temporal', 'Temporal bone', 'irregular', 'skull', 2, 'Cranial bone. Forms the lower side of the skull, holds the middle and inner ear, and has the socket for the jaw joint.');
add('occipital', 'Occipital bone', 'flat', 'skull', 1, 'Cranial bone. Forms the back and base of the skull. The spinal cord joins the brain through its large opening, the foramen magnum.');
add('sphenoid', 'Sphenoid', 'irregular', 'skull', 1, 'Cranial bone. A butterfly-shaped bone that touches all the other cranial bones. A hollow in it holds the pituitary gland.');
add('ethmoid', 'Ethmoid', 'irregular', 'skull', 1, 'Cranial bone. A light, delicate bone between the eyes. Nerves for smell pass through its tiny holes.');
add('nasal', 'Nasal bone', 'flat', 'skull', 2, 'Facial bone. The pair forms the bridge of the nose. The rest of the outer nose is mostly cartilage.');
add('lacrimal', 'Lacrimal bone', 'flat', 'skull', 2, 'Facial bone. A thin, fingernail-sized bone in the inner wall of the eye socket. It helps form the groove for the tear sac.');
add('zygomatic', 'Zygomatic bone (cheekbone)', 'irregular', 'skull', 2, 'Facial bone. Forms the cheek and part of the outer wall and floor of the eye socket.');
add('maxilla', 'Maxilla (upper jaw)', 'irregular', 'skull', 2, 'Facial bone. The pair holds the upper teeth and forms most of the hard palate.');
add('palatine', 'Palatine bone', 'irregular', 'skull', 2, 'Facial bone. An L-shaped bone. The pair forms the back of the hard palate.');
add('inferior-nasal-concha', 'Inferior nasal concha', 'irregular', 'skull', 2, 'Facial bone. A curled bone in the nasal cavity. It swirls the air you breathe in, helping to warm and moisten it.');
add('vomer', 'Vomer', 'flat', 'skull', 1, 'Facial bone. Forms the lower back part of the nasal septum, the wall between the two sides of the nose.');
add('mandible', 'Mandible (lower jaw)', 'irregular', 'skull', 1, 'Facial bone. Holds the lower teeth. Apart from the tiny ear bones, it is the only skull bone that moves freely.');
add('hyoid', 'Hyoid', 'irregular', 'skull', 1, 'A U-shaped bone in the throat that anchors the tongue. It is held by muscles and ligaments and does not form a joint with any other bone.');
add('malleus', 'Malleus (hammer)', 'irregular', 'skull', 2, 'Ear bone. Attached to the eardrum, it passes sound vibrations on to the incus.', true);
add('incus', 'Incus (anvil)', 'irregular', 'skull', 2, 'Ear bone. Passes vibrations from the malleus to the stapes.', true);
add('stapes', 'Stapes (stirrup)', 'irregular', 'skull', 2, 'Ear bone. The smallest bone in the body, about 3 mm long. It passes vibrations into the inner ear.', true);

/* ---------- Spine ---------- */
add('C1', 'Atlas (C1)', 'irregular', 'spine', 1, 'The first neck vertebra. A ring with no body that holds up the skull. Its joints with the skull let you nod “yes”.');
add('C2', 'Axis (C2)', 'irregular', 'spine', 1, 'The second neck vertebra. The atlas turns around its upright peg, the dens, when you shake your head “no”.');
for (let i = 3; i <= 6; i++) add(`C${i}`, `C${i} vertebra`, 'irregular', 'spine', 1, 'A cervical (neck) vertebra. It is small and light, with a hole in each side (transverse foramen). The vertebral arteries pass through these holes on their way to the brain.');
add('C7', 'C7 vertebra (vertebra prominens)', 'irregular', 'spine', 1, 'The last neck vertebra. Its long spinous process is usually the bump you can feel at the base of your neck.');
for (let i = 1; i <= 12; i++) add(`T${i}`, `T${i} vertebra`, 'irregular', 'spine', 1, `A thoracic (upper and middle back) vertebra. It forms joints with the ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'][i - 1]} pair of ribs.`);
for (let i = 1; i <= 5; i++) add(`L${i}`, `L${i} vertebra`, 'irregular', 'spine', 1, 'A lumbar (lower back) vertebra. Lumbar vertebrae have the largest bodies because they carry the most weight.');
add('sacrum', 'Sacrum', 'irregular', 'spine', 1, 'Five vertebrae fused into one triangular bone. It joins the spine to the two hip bones. Nerves leave through its rows of openings.');
add('coccyx', 'Coccyx (tailbone)', 'irregular', 'spine', 1, 'Usually four tiny vertebrae (sometimes three or five), partly or fully fused. It anchors ligaments and muscles of the pelvic floor.');

/* ---------- Ribs and sternum ---------- */
for (let i = 1; i <= 12; i++) {
  const kind =
    i <= 7
      ? 'A true rib: its own costal cartilage joins it directly to the sternum.'
      : i <= 10
        ? 'A false rib: its cartilage usually joins the cartilage of the rib above instead of reaching the sternum.'
        : 'A floating rib, which is also a false rib: its front end is not joined to the sternum.';
  add(`rib-${i}`, `Rib ${i}`, 'flat', 'chest', 2, `${kind} At the back, it joins the thoracic spine.`);
}
add('sternum', 'Sternum (breastbone)', 'flat', 'chest', 1, 'Counted as one bone with three parts: the manubrium at the top, the body, and the small xiphoid process at the bottom.');

/* ---------- Shoulder and arm ---------- */
add('clavicle', 'Clavicle (collarbone)', 'long', 'arm', 2, 'An S-shaped strut that holds the shoulder out to the side. Its inner end forms the only joint between the arm and the trunk.');
add('scapula', 'Scapula (shoulder blade)', 'flat', 'arm', 2, 'A flat, triangular bone that glides over the back of the ribs. It has the shallow shoulder socket, the glenoid cavity.');
add('humerus', 'Humerus', 'long', 'arm', 2, 'The upper arm bone. Its rounded head forms the ball of the shoulder joint, and its lower end forms the elbow with the radius and ulna.');
add('radius', 'Radius', 'long', 'arm', 2, 'The forearm bone on the thumb side. It crosses over the ulna when you turn your palm to face backwards.');
add('ulna', 'Ulna', 'long', 'arm', 2, 'The forearm bone on the little-finger side. Its hook-shaped upper end grips the humerus. The point of your elbow is part of the ulna, called the olecranon.');

/* ---------- Wrist and hand ---------- */
const carpal = (id: string, name: string, about: string, type: BoneType = 'short') => add(id, name, type, 'hand', 2, `Carpal (wrist) bone. ${about}`);
carpal('scaphoid', 'Scaphoid', 'On the thumb side of the row nearest the forearm. It is the most commonly broken carpal.');
carpal('lunate', 'Lunate', 'Crescent-shaped, in the middle of the row nearest the forearm. It forms the wrist joint with the radius.');
carpal('triquetral', 'Triquetral (triquetrum)', 'On the little-finger side of the row nearest the forearm, behind the pisiform.');
carpal('pisiform', 'Pisiform', 'A pea-shaped bone inside the tendon of the flexor carpi ulnaris muscle, in front of the triquetral.', 'sesamoid');
carpal('trapezium', 'Trapezium', 'Forms the saddle joint at the base of the thumb.');
carpal('trapezoid', 'Trapezoid', 'A small, wedge-shaped bone at the base of the index finger’s metacarpal.');
carpal('capitate', 'Capitate', 'The largest carpal, in the centre of the wrist, in line with the middle finger.');
carpal('hamate', 'Hamate', 'On the little-finger side of the row nearest the hand. It has a hook you can sometimes feel in the palm.');
const FINGERS = ['thumb', 'index finger', 'middle finger', 'ring finger', 'little finger'];
for (let d = 1; d <= 5; d++) add(`metacarpal-${d}`, `Metacarpal ${d} (${FINGERS[d - 1]})`, 'long', 'hand', 2, `The palm bone that leads to the ${FINGERS[d - 1]}. The rounded far ends of the metacarpals are your knuckles.`);
for (let d = 1; d <= 5; d++)
  for (const p of d === 1 ? ['proximal', 'distal'] : ['proximal', 'middle', 'distal'])
    add(`finger-${d}-${p}`, `${p[0].toUpperCase()}${p.slice(1)} phalanx, ${FINGERS[d - 1]}`, 'long', 'hand', 2, `${p === 'proximal' ? 'The finger bone nearest the palm' : p === 'middle' ? 'The middle bone of the finger' : 'The bone at the fingertip'}. ${d === 1 ? 'The thumb has only two phalanges.' : 'Each finger has three phalanges, while the thumb has two.'}`);

/* ---------- Pelvis and leg ---------- */
add('hip', 'Hip bone (ilium, ischium and pubis)', 'irregular', 'pelvis', 2, 'Three bones (the ilium, ischium and pubis) that fuse during the teenage years. They meet in the deep hip socket, the acetabulum.');
add('femur', 'Femur (thigh bone)', 'long', 'leg', 2, 'The longest and strongest bone, about a quarter of a person’s height. Its head forms the ball of the hip joint.');
add('patella', 'Patella (kneecap)', 'sesamoid', 'leg', 2, 'The largest sesamoid bone. It sits inside the quadriceps tendon, protects the front of the knee and gives the quadriceps better leverage.');
add('tibia', 'Tibia (shin bone)', 'long', 'leg', 2, 'Carries most of the weight in the lower leg. The bump on the inner side of your ankle is its lower end, the medial malleolus.');
add('fibula', 'Fibula', 'long', 'leg', 2, 'The slender outer bone of the lower leg. It anchors muscles and carries little weight. Its lower end is the bump on the outer side of your ankle (lateral malleolus).');

/* ---------- Ankle and foot ---------- */
const tarsal = (id: string, name: string, about: string) => add(id, name, 'short', 'foot', 2, `Tarsal bone. ${about}`);
tarsal('talus', 'Talus', 'Forms the ankle joint with the tibia and fibula, and passes body weight to the foot. No muscles attach to it.');
tarsal('calcaneus', 'Calcaneus (heel bone)', 'The largest tarsal. The Achilles tendon attaches to the back of it.');
tarsal('navicular', 'Navicular', 'A boat-shaped bone on the inner side of the foot, in front of the talus.');
tarsal('cuboid', 'Cuboid', 'On the outer side of the foot, in front of the heel bone.');
tarsal('medial-cuneiform', 'Medial cuneiform', 'The largest of the three wedge-shaped cuneiforms, behind the big toe’s metatarsal.');
tarsal('intermediate-cuneiform', 'Intermediate cuneiform', 'The smallest cuneiform, behind the second metatarsal.');
tarsal('lateral-cuneiform', 'Lateral cuneiform', 'The outermost cuneiform, behind the third metatarsal.');
const TOES = ['big toe', 'second toe', 'third toe', 'fourth toe', 'little toe'];
for (let d = 1; d <= 5; d++) add(`metatarsal-${d}`, `Metatarsal ${d} (${TOES[d - 1]})`, 'long', 'foot', 2, d === 1 ? 'The shortest and thickest metatarsal. Its far end forms the ball of the foot and carries a large share of your weight.' : 'One of the five long bones in the middle of the foot. They help form its arches.');
for (let d = 1; d <= 5; d++)
  for (const p of d === 1 ? ['proximal', 'distal'] : ['proximal', 'middle', 'distal'])
    add(`toe-${d}-${p}`, `${p[0].toUpperCase()}${p.slice(1)} phalanx, ${TOES[d - 1]}`, 'long', 'foot', 2, d === 1 ? 'The big toe has only two phalanges. It pushes you off the ground as you walk.' : 'A toe bone. Each of the smaller toes usually has three phalanges, while the big toe has two.');

export const BONES = B;
export const TOTAL_BONES = Object.values(B).reduce((s, b) => s + b.count, 0);

/** Other structures in the model, which are not counted as bones. */
export const EXTRAS: Record<string, { name: string; about: string }> = {
  cartilage: { name: 'Costal cartilage', about: 'Flexible cartilage at the front of the ribs. It lets the rib cage expand as you breathe in. This model shows the cartilages of ribs 8–10 as part of the seventh.' },
  disc: { name: 'Intervertebral disc', about: 'A tough cartilage ring around a soft, gel-like centre. Discs cushion the vertebrae and let the spine bend. There are 23, with none between the skull, atlas and axis.' },
  tooth: { name: 'Tooth', about: 'Teeth are not bones. They are made mostly of dentine, and the crown is covered in enamel, the hardest substance in the body. This model shows 28 permanent teeth, without wisdom teeth.' },
  extra: { name: 'Sesamoid bones of the big toe', about: 'Two pea-sized bones under the ball of each foot. Almost everyone has them, but small sesamoids like these are not included in the standard count of 206.' },
};

export const BONE_TYPE: Record<BoneType, { name: string; colour: string; about: string }> = {
  long: { name: 'Long bone', colour: '#5b8def', about: 'Longer than it is wide. Many act as levers.' },
  short: { name: 'Short bone', colour: '#f2a541', about: 'Roughly cube-shaped. Gives stability with a little movement.' },
  flat: { name: 'Flat bone', colour: '#e0605a', about: 'Thin and often curved. Protects organs or gives muscles a wide surface to attach to.' },
  irregular: { name: 'Irregular bone', colour: '#8e6bd8', about: 'A complex shape that does not fit the other groups.' },
  sesamoid: { name: 'Sesamoid bone', colour: '#3fb68b', about: 'Forms inside a tendon.' },
};

export interface Joint {
  name: string;
  type: JointType;
  about: string;
}
export const JOINTS: Record<string, Joint> = {
  suture: { name: 'Sagittal suture', type: 'fibrous', about: 'Joins the two parietal bones. Strong fibres lock the skull bones together. In babies, gaps between these bones (fontanelles, or “soft spots”) let the skull grow.' },
  tmj: { name: 'Jaw joint (temporomandibular joint)', type: 'hinge', about: 'More than a simple hinge: the mandible first rotates, then slides forwards as the mouth opens wider. A small disc separates its two bones.' },
  ao: { name: 'Skull and atlas (atlanto-occipital joint)', type: 'condyloid', about: 'Lets you nod “yes”. The skull rests on two shallow cups on top of the atlas, one on each side.' },
  dens: { name: 'Atlas and axis (median atlantoaxial joint)', type: 'pivot', about: 'The atlas turns around the dens of the axis. This gives about half of your head’s rotation when you shake your head “no”.' },
  disc: { name: 'Intervertebral joint', type: 'cartilaginous', about: 'A disc joins the bodies of two vertebrae. Each joint moves only a little, but together they let the spine bend and twist.' },
  sc: { name: 'Collarbone and sternum (sternoclavicular joint)', type: 'saddle', about: 'The only joint between the bones of the arm and the trunk. A disc inside lets it move in several directions, more freely than most saddle joints.' },
  ac: { name: 'Collarbone and shoulder blade (acromioclavicular joint)', type: 'plane', about: 'Small gliding and turning movements here help the shoulder blade move as you raise your arm.' },
  shoulder: { name: 'Shoulder (glenohumeral joint)', type: 'ball', about: 'The most mobile joint in the body. The socket is shallow, so the rotator cuff muscles and ligaments hold the ball in place. It is also the large joint that dislocates most often.' },
  elbow: { name: 'Elbow (with the humerus)', type: 'hinge', about: 'The ulna hooks around the humerus, so the elbow bends and straightens. The radius moves along with it.' },
  radioulnar: { name: 'Top of the radius and ulna (proximal radioulnar joint)', type: 'pivot', about: 'The round head of the radius spins inside a ring made by a ligament and a notch in the ulna. Together with a similar joint near the wrist, it turns your palm.' },
  wrist: { name: 'Wrist (radiocarpal joint)', type: 'condyloid', about: 'The radius, with a cartilage disc beside it, meets the scaphoid, lunate and triquetral. The wrist bends forwards, backwards and from side to side.' },
  midcarpal: { name: 'Between the carpals (intercarpal joint)', type: 'plane', about: 'Neighbouring carpal bones glide over one another, making the wrist more flexible. This marker is between the scaphoid and the trapezoid.' },
  cmc1: { name: 'Base of the thumb (first carpometacarpal joint)', type: 'saddle', about: 'Two saddle-shaped surfaces fit together. This lets the thumb reach across the palm and touch the fingertips (opposition).' },
  mcp: { name: 'Knuckle (metacarpophalangeal joint)', type: 'condyloid', about: 'Lets a finger bend and straighten, and move from side to side.' },
  pip: { name: 'Middle joint of a finger (interphalangeal joint)', type: 'hinge', about: 'Only bends and straightens.' },
  pubis: { name: 'Pubic symphysis', type: 'cartilaginous', about: 'A disc of fibrocartilage joins the two hip bones at the front. It normally moves only slightly. In pregnancy, its ligaments loosen to prepare for birth.' },
  hip: { name: 'Hip', type: 'ball', about: 'The head of the femur sits deep in the acetabulum. This makes the hip very stable, but less mobile than the shoulder.' },
  knee: { name: 'Knee (with the tibia)', type: 'hinge', about: 'The largest joint in the body. It is a modified hinge: it mainly bends and straightens, but can also rotate a little when bent. Menisci (pads of cartilage) cushion it and ligaments steady it.' },
  ankle: { name: 'Ankle (talocrural joint)', type: 'hinge', about: 'The talus fits between the lower ends of the tibia and fibula. This joint points the foot up and down.' },
  subtalar: { name: 'Below the ankle (subtalar joint)', type: 'plane', about: 'Between the talus and the heel bone. Often classed as a plane joint, it tilts the sole inwards (inversion) or outwards (eversion), helping you walk on uneven ground.' },
};
export const JOINT_TYPE: Record<JointType, { name: string; colour: string }> = {
  ball: { name: 'Ball-and-socket', colour: '#f08a4b' },
  hinge: { name: 'Hinge', colour: '#4c8dd6' },
  pivot: { name: 'Pivot', colour: '#8e6bd8' },
  condyloid: { name: 'Condyloid (ellipsoid)', colour: '#2fa8a0' },
  saddle: { name: 'Saddle', colour: '#e05a8a' },
  plane: { name: 'Plane (gliding)', colour: '#6fae3d' },
  cartilaginous: { name: 'Cartilaginous', colour: '#c2a12b' },
  fibrous: { name: 'Fibrous', colour: '#8a94a0' },
};
