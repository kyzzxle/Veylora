/**
 * Which source meshes make up each muscle in the muscular system simulator.
 * The ids are the ones used in src/simulators/muscle/data.ts.
 */

/** BodyParts3D names, with "left" and "right" removed. */
export const BP = {
  platysma: ['platysma'],
  'superior-rectus': ['superior rectus'],
  'inferior-rectus': ['inferior rectus'],
  'medial-rectus': ['medial rectus'],
  'lateral-rectus': ['lateral rectus'],
  'superior-oblique': ['superior oblique'],
  'inferior-oblique': ['inferior oblique'],
  'levator-palpebrae': ['levator palpebrae superioris'],

  sternocleidomastoid: ['sternocleidomastoid'],
  digastric: ['digastric', 'intermediate tendon'],
  stylohyoid: ['stylohyoid'],
  mylohyoid: ['mylohyoid'],
  geniohyoid: ['geniohyoid'],
  sternohyoid: ['sternohyoid'],
  omohyoid: ['omohyoid'],
  sternothyroid: ['sternothyroid'],
  thyrohyoid: ['thyrohyoid'],
  'scalenus-anterior': ['scalenus anterior'],
  'scalenus-medius': ['scalenus medius'],
  'scalenus-posterior': ['scalenus posterior'],
  'longus-capitis': ['longus capitis'],
  'rectus-capitis-anterior': ['rectus capitis anterior'],
  'rectus-capitis-lateralis': ['rectus capitis lateralis'],
  'rectus-capitis-posterior-major': ['rectus capitis posterior major'],
  'rectus-capitis-posterior-minor': ['rectus capitis posterior minor'],
  'obliquus-capitis-superior': ['obliquus capitis superior'],
  'obliquus-capitis-inferior': ['obliquus capitis inferior'],

  trapezius: ['ascending part of trapezius', 'descending part of trapezius', 'transverse part of trapezius'],
  'levator-scapulae': ['levator scapulae'],
  'rhomboid-major': ['rhomboid major'],
  'rhomboid-minor': ['rhomboid minor'],
  'serratus-posterior-superior': ['serratus posterior superior'],
  'serratus-posterior-inferior': ['serratus posterior inferior'],
  'splenius-capitis': ['splenius capitis'],
  'splenius-cervicis': ['splenius cervicis'],
  iliocostalis: ['iliocostalis cervicis', 'iliocostalis lumborum', 'iliocostalis thoracis'],
  longissimus: ['longissimus capitis', 'longissimus cervicis', 'longissimus thoracis'],
  spinalis: ['spinalis thoracis', 'spinalis'],
  semispinalis: ['semispinalis capitis', 'semispinalis cervicis', 'semispinalis thoracis'],
  'levatores-costarum': ['set of levatores costarum breves', 'set of levatores costarum longi'],
  rotatores: ['cervical rotator', 'thoracic rotator', 'lumbar rotator'],
  interspinales: ['interspinalis thoracis', 'set of interspinales lumborum', 'set of interspinales cervicis'],
  intertransversarii: ['lateral lumbar intertransversarius', 'medial lumbar intertransversarius', 'set of anterior cervical intertransversarii', 'set of posterior cervical intertransversarii'],

  'pectoralis-major': ['abdominal part of pectoralis major', 'clavicular part of pectoralis major', 'sternocostal part of pectoralis major'],
  'pectoralis-minor': ['pectoralis minor'],
  subclavius: ['subclavius'],
  'serratus-anterior': ['serratus anterior'],
  'external-intercostals': ['external intercostal muscle'],
  'internal-intercostals': ['internal intercostal muscle'],
  'innermost-intercostals': ['innermost intercostal muscle'],
  'transversus-thoracis': ['transversus thoracis'],
  diaphragm: ['diaphragm'],
  'external-oblique': ['external oblique'],
  'levator-ani': ['iliococcygeus', 'pubococcygeus', 'puborectalis'],
  coccygeus: ['coccygeus'],

  deltoid: ['acromial part of deltoid', 'clavicular part of deltoid', 'spinal part of deltoid'],
  supraspinatus: ['supraspinatus'],
  infraspinatus: ['infraspinatus muscle'],
  'teres-minor': ['teres minor'],
  subscapularis: ['subscapularis'],
  'teres-major': ['teres major'],

  'biceps-brachii': ['long head of biceps brachii', 'short head of biceps brachii'],
  brachialis: ['brachialis'],
  coracobrachialis: ['coracobrachialis'],
  'triceps-brachii': ['lateral head of triceps brachii', 'long head of triceps brachii', 'medial head of triceps brachii'],
  anconeus: ['anconeus'],

  'pronator-teres': ['humeral head of pronator teres', 'ulnar head of pronator teres'],
  'flexor-carpi-radialis': ['flexor carpi radialis'],
  'palmaris-longus': ['palmaris longus'],
  'flexor-carpi-ulnaris': ['humeral head of flexor carpi ulnaris', 'ulnar head of flexor carpi ulnaris'],
  'flexor-digitorum-superficialis': ['flexor digitorum superficialis'],
  'flexor-digitorum-profundus': ['flexor digitorum profundus'],
  'flexor-pollicis-longus': ['flexor pollicis longus'],
  'pronator-quadratus': ['pronator quadratus'],
  brachioradialis: ['brachioradialis'],
  'extensor-carpi-radialis-longus': ['extensor carpi radialis longus'],
  'extensor-carpi-radialis-brevis': ['extensor carpi radialis brevis'],
  'extensor-digitorum': ['extensor digitorum'],
  'extensor-digiti-minimi': ['extensor digiti minimi'],
  'extensor-carpi-ulnaris': ['extensor carpi ulnaris'],
  supinator: ['supinator'],
  'abductor-pollicis-longus': ['abductor pollicis longus'],
  'extensor-pollicis-brevis': ['extensor pollicis brevis'],
  'extensor-pollicis-longus': ['extensor pollicis longus'],
  'extensor-indicis': ['extensor indicis'],

  'abductor-pollicis-brevis': ['abductor pollicis brevis'],
  'flexor-pollicis-brevis': ['flexor pollicis brevis', 'superficial head of flexor pollicis brevis'],
  'opponens-pollicis': ['opponens pollicis'],
  'adductor-pollicis': ['oblique head of adductor pollicis', 'transverse head of adductor pollicis'],
  'abductor-digiti-minimi-hand': ['abductor digiti minimi of hand'],
  'flexor-digiti-minimi-hand': ['flexor digiti minimi brevis of hand'],
  'opponens-digiti-minimi': ['opponens digiti minimi of hand'],
  'lumbricals-hand': ['set of lumbricals of hand'],
  'dorsal-interossei-hand': ['set of dorsal interossei of hand'],
  'palmar-interossei': ['set of palmar interossei of hand'],

  'gluteus-maximus': ['gluteus maximus'],
  'gluteus-medius': ['gluteus medius'],
  'gluteus-minimus': ['gluteus minimus'],
  'tensor-fasciae-latae': ['tensor fasciae latae'],
  piriformis: ['piriformis'],
  'obturator-internus': ['obturator internus'],
  'obturator-externus': ['obturator externus'],
  'gemellus-superior': ['gemellus superior'],
  'gemellus-inferior': ['gemellus inferior'],
  'quadratus-femoris': ['quadratus femoris'],
  'psoas-major': ['psoas major'],
  iliacus: ['iliacus'],

  sartorius: ['sartorius'],
  'rectus-femoris': ['rectus femoris'],
  'vastus-lateralis': ['vastus lateralis'],
  'vastus-intermedius': ['vastus intermedius'],
  'vastus-medialis': ['vastus medialis'],
  pectineus: ['pectineus'],
  'adductor-longus': ['adductor longus'],
  'adductor-brevis': ['adductor brevis'],
  'adductor-magnus': ['adductor magnus', 'adductor minimus'],
  gracilis: ['gracilis'],
  'biceps-femoris': ['long head of biceps femoris', 'short head of biceps femoris'],
  semitendinosus: ['semitendinosus'],
  semimembranosus: ['semimembranosus'],

  'tibialis-anterior': ['tibialis anterior'],
  'extensor-hallucis-longus': ['extensor hallucis longus'],
  'extensor-digitorum-longus': ['extensor digitorum longus'],
  'fibularis-tertius': ['fibularis tertius'],
  'fibularis-longus': ['fibularis longus'],
  'fibularis-brevis': ['fibularis brevis'],
  gastrocnemius: ['lateral head of gastrocnemius', 'medial head of gastrocnemius'],
  soleus: ['soleus'],
  plantaris: ['plantaris'],
  popliteus: ['popliteus'],
  'tibialis-posterior': ['tibialis posterior'],
  'flexor-digitorum-longus': ['flexor digitorum longus'],
  'flexor-hallucis-longus': ['flexor hallucis longus'],

  'extensor-hallucis-brevis': ['extensor hallucis brevis'],
  'abductor-hallucis': ['abductor hallucis'],
  'flexor-digitorum-brevis': ['flexor digitorum brevis'],
  'abductor-digiti-minimi-foot': ['abductor digiti minimi of foot'],
  'quadratus-plantae': ['flexor accessorius'],
  'lumbricals-foot': ['first lumbrical of foot', 'second lumbrical of foot', 'third lumbrical of foot', 'fourth lumbrical of foot'],
  'flexor-hallucis-brevis': ['lateral head of flexor hallucis brevis', 'medial head of flexor hallucis brevis'],
  'adductor-hallucis': ['oblique head of adductor hallucis', 'transverse head of adductor hallucis'],
  'flexor-digiti-minimi-foot': ['flexor digiti minimi brevis of foot', 'opponens digiti minimi of foot'],
  'plantar-interossei': ['first plantar interosseous of foot', 'second plantar interosseous of foot', 'third plantar interosseous of foot'],

  // Not muscles, but they show what the muscles join
  'achilles-tendon': ['calcaneal tendon'],
  'iliotibial-tract': ['iliotibial tract'],
  'interosseous-membrane-arm': ['interosseous membrane of forearm'],
  'interosseous-membrane-leg': ['interosseous membrane of leg'],
  'linea-alba': ['linea alba'],
  'flexor-retinaculum': ['flexor retinaculum of wrist'],
  'thyroid-cartilage': ['thyroid cartilage'],
  'cricoid-cartilage': ['cricoid cartilage'],
  eyeball: ['sclera'],
  iris: ['iris'],
  lens: ['lens'],
};

/** Parts of the BodyParts3D list that are left out: the second copy of some parts. */
export const BP_SKIP = new Set(['FJ1449M', 'FJ1453M', 'FJ1457M', 'FJ1458M', 'FJ2440']);

/** Files with no name in the source. Each matches the mirrored, named file ("M"). */
export const BP_UNNAMED = {
  FJ1451: 'right external intercostal muscle',
  FJ1454: 'right innermost intercostal muscle',
  FJ1455: 'right internal intercostal muscle',
  FJ1525: 'right thoracic rotator',
  FJ1543: 'right spinalis',
  FJ1547: 'right lateral lumbar intertransversarius',
  FJ1548: 'right medial lumbar intertransversarius',
  FJ1549: 'right set of anterior cervical intertransversarii',
  FJ1550: 'right set of interspinales lumborum',
  FJ1552: 'right set of interspinales cervicis',
  FJ1553: 'right set of posterior cervical intertransversarii',
};
/** The source has the left and right labels of these two the wrong way round. */
export const BP_SWAPPED = new Set(['FJ1469', 'FJ1469M']);
/** Named without a side in the source, although the mesh is the left one. */
export const BP_LEFT = /^FJ(1451|1454|1455|1525|1543|1547|1548|1549|1550|1552|1553)M$/;

/** Only the left one exists in the source, so the right is its mirror image. */
export const BP_MIRROR = {
  'longus-colli': ['inferior oblique part of longus colli', 'superior oblique part of longus colli', 'vertical intermediate part of longus colli'],
};

/** Z-Anatomy meshes (base name; both .l and .r are used) and the bones that place them. */
export const ZA = {
  occipitofrontalis: { fit: 'head', parts: ['Frontalis muscle', 'Occipitalis muscle'] },
  'epicranial-aponeurosis': { fit: 'head', parts: ['Epicranial aponeurosis'] },
  'orbicularis-oculi': { fit: 'head', parts: ['Orbital part of orbicularis oculi', 'Palpebral part of orbicularis oculi'] },
  'corrugator-supercilii': { fit: 'head', parts: ['Corrugator supercilii'] },
  procerus: { fit: 'head', parts: ['Procerus muscle'] },
  nasalis: { fit: 'head', parts: ['Nasalis muscle'] },
  'depressor-septi-nasi': { fit: 'head', parts: ['Depressor septi nasi'] },
  'levator-labii-alaeque-nasi': { fit: 'head', parts: ['Levator nasolabialis'] },
  'levator-labii-superioris': { fit: 'head', parts: ['Levator labii superioris'] },
  'levator-anguli-oris': { fit: 'head', parts: ['Levator anguli oris'] },
  'zygomaticus-major': { fit: 'head', parts: ['Zygomaticus major muscle'] },
  'zygomaticus-minor': { fit: 'head', parts: ['Zygomaticus minor muscle'] },
  risorius: { fit: 'head', parts: ['Risorius muscle'] },
  'orbicularis-oris': { fit: 'head', parts: ['Orbicularis oris muscle'] },
  'depressor-anguli-oris': { fit: 'head', parts: ['Depressor anguli oris'] },
  'depressor-labii-inferioris': { fit: 'head', parts: ['Depressor labii inferioris'] },
  mentalis: { fit: 'head', parts: ['Mentalis muscle'] },
  buccinator: { fit: 'head', parts: ['Bucinator'] },
  masseter: { fit: 'head', parts: ['Superficial part of masseter', 'Deep part of masseter'] },
  temporalis: { fit: 'head', parts: ['Temporalis muscle'] },
  'medial-pterygoid': { fit: 'head', parts: ['Medial pterygoid muscle'] },
  'lateral-pterygoid': { fit: 'head', parts: ['Inferior head of lateral pterygoid muscle', 'Superior head of lateral pterygoid muscle'] },
  'latissimus-dorsi': { fit: 'trunk', parts: ['Latissimus dorsi muscle'] },
  multifidus: { fit: 'trunk', parts: ['Multifidus colli muscle', 'Multifidus thoracis muscle', 'Multifidus lumborum muscle'] },
  'quadratus-lumborum': { fit: 'trunk', parts: ['Quadratus lumborum muscle'] },
  'rectus-abdominis': { fit: 'trunk', parts: ['Rectus abdominis muscle'] },
  pyramidalis: { fit: 'trunk', parts: ['Pyramidalis muscle'] },
  'internal-oblique': { fit: 'trunk', parts: ['Internal abdominal oblique muscle'] },
  'transversus-abdominis': { fit: 'trunk', parts: ['Transversus abdominis muscle'] },
  'extensor-digitorum-brevis': { fit: 'foot', parts: ['Extensor digitorum brevis'] },
  'dorsal-interossei-foot': { fit: 'foot', parts: ['Dorsal interossei muscles of foot'] },
};

const ORD = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'];
const list = (n, f) => Object.fromEntries(ORD.slice(0, n).map((o, i) => f(o, i + 1)));
const HEAD = { 'Frontal bone': 'frontal', 'Parietal bone': 'parietal', 'Temporal bone': 'temporal', 'Occipital bone': 'occipital', 'Sphenoid bone': 'sphenoid', 'Zygomatic bone': 'zygomatic', Maxilla: 'maxilla', Mandible: 'mandible', 'Nasal bone': 'nasal' };
const TRUNK = {
  'Atlas (C1)': 'C1', 'Axis (C2)': 'C2',
  ...Object.fromEntries([3, 4, 5, 6, 7].map((i) => [`Vertebra C${i}`, `C${i}`])),
  ...Object.fromEntries(ORD.map((_, i) => [`Vertebra T${i + 1}`, `T${i + 1}`])),
  ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`Vertebra L${i}`, `L${i}`])),
  ...list(12, (o, i) => [`${o} rib`, `rib-${i}`]),
  ...list(7, (o, i) => [`Costal cartilage of ${o.toLowerCase()} rib`, `cartilage-${i}`]),
  'Manubrium of sternum': 'sternum:manubrium', 'Body of sternum': 'sternum:body of sternum', 'Xiphoid process': 'sternum:xiphoid process',
  Sacrum: 'sacrum', 'Hip bone': 'hip', Scapula: 'scapula', Clavicle: 'clavicle', Humerus: 'humerus', Femur: 'femur',
};
/** Landmark bones for each fit: Z-Anatomy name -> id in skeleton.bin */
export const FIT = {
  head: HEAD,
  trunk: TRUNK,
  foot: {
    Tibia: 'tibia', Fibula: 'fibula', Talus: 'talus', Calcaneus: 'calcaneus', 'Navicular bone': 'navicular', 'Cuboid bone': 'cuboid',
    'Medial cuneiform bone': 'medial-cuneiform', 'Intermediate cuneiform bone': 'intermediate-cuneiform', 'Lateral cuneiform bone': 'lateral-cuneiform',
    ...list(5, (o, i) => [`${o} metatarsal bone`, `metatarsal-${i}`]),
    ...list(5, (o, i) => [`Proximal phalanx of ${o.toLowerCase()} finger of foot`, `toe-${i}-proximal`]),
  },
};
/** Muscles found in both models (Z-Anatomy name -> BodyParts3D name) that guide the fit where there are few bones. */
export const FIT_MUSCLES = {
  trunk: {
    'External abdominal oblique muscle': 'external oblique',
    'Serratus posterior inferior muscle': 'serratus posterior inferior',
    'Serratus anterior muscle': 'serratus anterior',
    'Iliocostalis lumborum muscle': 'iliocostalis lumborum',
    'Teres major muscle': 'teres major',
  },
};
