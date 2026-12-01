/**
 * The skeletal muscles in the 3D model. The ids match public/models/muscles.bin
 * and muscles-zanatomy.bin (see tools/anatomy/muscle-parts.mjs).
 */

export const REGIONS = {
  face: 'Face and scalp',
  jaw: 'Jaw (chewing)',
  eye: 'Eye',
  neck: 'Neck',
  back: 'Back',
  chest: 'Chest and breathing',
  abdomen: 'Abdomen and pelvic floor',
  shoulder: 'Shoulder',
  arm: 'Upper arm',
  forearm: 'Forearm',
  hand: 'Hand',
  hip: 'Hip',
  thigh: 'Thigh',
  leg: 'Lower leg',
  foot: 'Foot',
} as const;
export type Region = keyof typeof REGIONS;

/** A colour for each part of the body, used by “Colour by region”. */
export const REGION_COLOUR: Record<Region, string> = {
  face: '#e07a5f',
  jaw: '#9b5de5',
  eye: '#f2cc5c',
  neck: '#3d9fb0',
  back: '#5b8fd6',
  chest: '#d1495b',
  abdomen: '#e39b3b',
  shoulder: '#4fa36b',
  arm: '#c65fa8',
  forearm: '#7c83db',
  hand: '#d9a441',
  hip: '#8a6fc0',
  thigh: '#cf5c36',
  leg: '#2e9c8f',
  foot: '#b5658f',
};

export interface Muscle {
  name: string;
  region: Region;
  /** 1 = near the surface, 2 = middle, 3 = deep. */
  depth: 1 | 2 | 3;
  origin: string;
  insertion: string;
  action: string;
  nerve: string;
  /** Only one in the body (it crosses the midline). */
  single?: boolean;
}

type Row = [id: string, name: string, depth: 1 | 2 | 3, origin: string, insertion: string, action: string, nerve: string];

const FACIAL = 'Facial nerve (CN VII)';
const V3 = 'Mandibular nerve (branch of CN V)';
const CN3 = 'Oculomotor nerve (CN III)';
const ANSA = 'Ansa cervicalis (C1–C3)';
const DORSAL = 'Posterior rami of the spinal nerves';
const MEDIAN = 'Median nerve';
const ULNAR = 'Ulnar nerve';
const RADIAL = 'Radial nerve';
const PIN = 'Posterior interosseous nerve (from the radial nerve)';
const AIN = 'Anterior interosseous nerve (from the median nerve)';
const FEMORAL = 'Femoral nerve';
const OBTURATOR = 'Obturator nerve';
const TIBIAL = 'Tibial nerve';
const SCIATIC_T = 'Tibial part of the sciatic nerve';
const DEEP_FIB = 'Deep fibular nerve';
const SUP_FIB = 'Superficial fibular nerve';
const MED_PL = 'Medial plantar nerve';
const LAT_PL = 'Lateral plantar nerve';
const INTERCOSTAL = 'Intercostal nerves';
const KNEECAP = 'Kneecap, then through the patellar ligament to the tibia';

const TABLE: Record<Region, Row[]> = {
  face: [
    ['occipitofrontalis', 'Occipitofrontalis', 1, 'Front part: the scalp’s tendon sheet. Back part: occipital and temporal bones', 'Front part: skin of the eyebrows and forehead. Back part: the scalp’s tendon sheet', 'The front part raises the eyebrows and wrinkles the forehead. The back part pulls the scalp back.', FACIAL],
    ['orbicularis-oculi', 'Orbicularis oculi', 1, 'Inner edge of the eye socket', 'Skin around the eye socket, and the eyelids', 'Closes the eyelids, as in blinking and squinting.', FACIAL],
    ['corrugator-supercilii', 'Corrugator supercilii', 2, 'Frontal bone, at the inner end of the brow', 'Skin of the eyebrow', 'Draws the eyebrows down and together, as in frowning.', FACIAL],
    ['procerus', 'Procerus', 1, 'Nasal bone and nearby cartilage', 'Skin between the eyebrows', 'Pulls the inner ends of the eyebrows down.', FACIAL],
    ['nasalis', 'Nasalis', 1, 'Maxilla', 'Bridge and side of the nose', 'One part narrows the nostrils and another part widens them.', FACIAL],
    ['depressor-septi-nasi', 'Depressor septi nasi', 2, 'Maxilla, above the front teeth', 'Nasal septum', 'Pulls the septum and the tip of the nose down.', FACIAL],
    ['levator-labii-alaeque-nasi', 'Levator labii superioris alaeque nasi', 1, 'Maxilla, beside the nose', 'Side of the nostril and the upper lip', 'Lifts the upper lip and widens the nostril.', FACIAL],
    ['levator-labii-superioris', 'Levator labii superioris', 1, 'Lower edge of the eye socket', 'Upper lip', 'Lifts the upper lip.', FACIAL],
    ['levator-anguli-oris', 'Levator anguli oris', 2, 'Maxilla, below the eye socket', 'Corner of the mouth', 'Lifts the corner of the mouth.', FACIAL],
    ['zygomaticus-major', 'Zygomaticus major', 1, 'Zygomatic bone (cheekbone)', 'Corner of the mouth', 'Pulls the corner of the mouth up and out. It is the main smiling muscle.', FACIAL],
    ['zygomaticus-minor', 'Zygomaticus minor', 1, 'Zygomatic bone (cheekbone)', 'Upper lip', 'Helps lift the upper lip.', FACIAL],
    ['risorius', 'Risorius', 1, 'Tissue covering the cheek', 'Corner of the mouth', 'Pulls the corner of the mouth sideways. Some people do not have one.', FACIAL],
    ['orbicularis-oris', 'Orbicularis oris', 1, 'Nearby facial muscles, the maxilla and the mandible', 'Skin and lining of the lips', 'Closes and purses the lips. It is used for speaking and eating.', FACIAL],
    ['depressor-anguli-oris', 'Depressor anguli oris', 1, 'Lower part of the mandible', 'Corner of the mouth', 'Pulls the corner of the mouth down.', FACIAL],
    ['depressor-labii-inferioris', 'Depressor labii inferioris', 1, 'Front of the mandible', 'Lower lip', 'Pulls the lower lip down.', FACIAL],
    ['mentalis', 'Mentalis', 2, 'Mandible, below the front teeth', 'Skin of the chin', 'Wrinkles the chin and pushes the lower lip up.', FACIAL],
    ['buccinator', 'Buccinator', 2, 'Maxilla and mandible beside the back teeth, and a band of tissue behind them', 'Corner of the mouth, joining orbicularis oris', 'Presses the cheek against the teeth, which keeps food between them. It is also used for blowing.', FACIAL],
  ],
  jaw: [
    ['masseter', 'Masseter', 1, 'Zygomatic arch (cheekbone arch)', 'Outer side of the jaw, near its angle', 'Closes the jaw with great force.', V3],
    ['temporalis', 'Temporalis', 1, 'Temporal fossa, a shallow area on the side of the skull', 'Coronoid process of the mandible', 'Closes the jaw. Its back fibres pull the jaw backwards.', V3],
    ['medial-pterygoid', 'Medial pterygoid', 3, 'Sphenoid, palatine bone and maxilla', 'Inner side of the jaw, near its angle', 'Helps close the jaw and move it from side to side.', V3],
    ['lateral-pterygoid', 'Lateral pterygoid', 3, 'Sphenoid', 'Neck of the mandible and the disc of the jaw joint', 'Pulls the jaw forwards, which helps open the mouth. One side alone swings the jaw to the opposite side.', V3],
  ],
  eye: [
    ['superior-rectus', 'Superior rectus', 3, 'Tendon ring at the back of the eye socket', 'Top of the eyeball', 'Mainly turns the eye upwards.', CN3],
    ['inferior-rectus', 'Inferior rectus', 3, 'Tendon ring at the back of the eye socket', 'Bottom of the eyeball', 'Mainly turns the eye downwards.', CN3],
    ['medial-rectus', 'Medial rectus', 3, 'Tendon ring at the back of the eye socket', 'Inner side of the eyeball', 'Turns the eye towards the nose.', CN3],
    ['lateral-rectus', 'Lateral rectus', 3, 'Tendon ring at the back of the eye socket', 'Outer side of the eyeball', 'Turns the eye away from the nose.', 'Abducens nerve (CN VI)'],
    ['superior-oblique', 'Superior oblique', 3, 'Sphenoid, at the back of the eye socket', 'Top of the eyeball towards the back and outer side, after passing through a pulley (the trochlea)', 'Rotates the top of the eye towards the nose. It also moves the eye down and outwards.', 'Trochlear nerve (CN IV)'],
    ['inferior-oblique', 'Inferior oblique', 3, 'Maxilla, at the front of the eye socket floor', 'Back, outer part of the eyeball', 'Rotates the top of the eye away from the nose. It also moves the eye up and outwards.', CN3],
    ['levator-palpebrae', 'Levator palpebrae superioris', 3, 'Sphenoid, at the back of the eye socket', 'Upper eyelid', 'Lifts the upper eyelid.', CN3],
  ],
  neck: [
    ['platysma', 'Platysma', 1, 'Tissue covering the upper chest and shoulder', 'Lower edge of the mandible and skin of the lower face', 'Tightens the skin of the neck and pulls down the corners of the mouth.', FACIAL],
    ['sternocleidomastoid', 'Sternocleidomastoid', 1, 'Manubrium (top of the sternum) and the inner clavicle', 'Mastoid process, behind the ear, and the nearby occipital bone', 'One side tilts the head towards that side and turns the face to the opposite side. Both sides together bend the neck forwards.', 'Accessory nerve (CN XI), with branches from C2–C3'],
    ['digastric', 'Digastric', 2, 'Back part: temporal bone, near the mastoid process. Front part: mandible, near the chin', 'A middle tendon held to the hyoid', 'Helps open the mouth and raises the hyoid when you swallow.', 'Front part: mandibular nerve (branch of CN V). Back part: facial nerve (CN VII)'],
    ['stylohyoid', 'Stylohyoid', 2, 'Styloid process of the temporal bone', 'Hyoid', 'Pulls the hyoid up and back when you swallow.', FACIAL],
    ['mylohyoid', 'Mylohyoid', 2, 'Inner side of the mandible', 'Hyoid, and a band along the midline', 'Forms the floor of the mouth. It raises the hyoid and tongue when you swallow.', V3],
    ['geniohyoid', 'Geniohyoid', 3, 'Inner side of the mandible, behind the chin', 'Hyoid', 'Pulls the hyoid forwards and up.', 'C1 fibres carried by the hypoglossal nerve'],
    ['sternohyoid', 'Sternohyoid', 2, 'Manubrium and the inner end of the clavicle', 'Hyoid', 'Pulls the hyoid down.', ANSA],
    ['omohyoid', 'Omohyoid', 2, 'Upper border of the scapula', 'Hyoid', 'Pulls the hyoid down. It has two bellies joined by a tendon.', ANSA],
    ['sternothyroid', 'Sternothyroid', 3, 'Manubrium and first costal cartilage', 'Thyroid cartilage of the larynx', 'Pulls the larynx (voice box) down.', ANSA],
    ['thyrohyoid', 'Thyrohyoid', 3, 'Thyroid cartilage of the larynx', 'Hyoid', 'Pulls the hyoid down, or lifts the larynx when you swallow.', 'C1 fibres carried by the hypoglossal nerve'],
    ['scalenus-anterior', 'Scalenus anterior', 3, 'Transverse processes of C3–C6', 'First rib', 'Helps lift the first rib and bends the neck.', 'Spinal nerves C4–C6'],
    ['scalenus-medius', 'Scalenus medius', 3, 'Transverse processes of the neck vertebrae, mainly C3–C7', 'First rib', 'Helps lift the first rib and bends the neck to the side.', 'Spinal nerves C3–C8'],
    ['scalenus-posterior', 'Scalenus posterior', 3, 'Transverse processes of the lower neck vertebrae, about C5–C7', 'Second rib', 'Helps lift the second rib and bends the neck to the side.', 'Spinal nerves C6–C8'],
    ['longus-capitis', 'Longus capitis', 3, 'Transverse processes of C3–C6', 'Base of the occipital bone', 'Bends the head forwards.', 'Spinal nerves C1–C3'],
    ['longus-colli', 'Longus colli', 3, 'Front and sides of vertebrae C3–T3', 'Front and sides of vertebrae C1–C6', 'Bends the neck forwards and helps steady it.', 'Spinal nerves C2–C6'],
    ['rectus-capitis-anterior', 'Rectus capitis anterior', 3, 'Atlas (C1)', 'Base of the occipital bone', 'Helps nod the head forwards and steadies it on the neck.', 'Spinal nerves C1–C2'],
    ['rectus-capitis-lateralis', 'Rectus capitis lateralis', 3, 'Transverse process of the atlas (C1)', 'Occipital bone', 'Helps tilt the head to the side and steadies it.', 'Spinal nerves C1–C2'],
    ['rectus-capitis-posterior-major', 'Rectus capitis posterior major', 3, 'Spinous process of the axis (C2)', 'Occipital bone', 'Tilts the head back and turns it to the same side.', 'Suboccipital nerve (C1)'],
    ['rectus-capitis-posterior-minor', 'Rectus capitis posterior minor', 3, 'Back of the atlas (C1)', 'Occipital bone', 'Helps tilt the head back.', 'Suboccipital nerve (C1)'],
    ['obliquus-capitis-superior', 'Obliquus capitis superior', 3, 'Transverse process of the atlas (C1)', 'Occipital bone', 'Tilts the head back and to the same side.', 'Suboccipital nerve (C1)'],
    ['obliquus-capitis-inferior', 'Obliquus capitis inferior', 3, 'Spinous process of the axis (C2)', 'Transverse process of the atlas (C1)', 'Turns the atlas, and the head with it, to the same side.', 'Suboccipital nerve (C1)'],
  ],
  back: [
    ['trapezius', 'Trapezius', 1, 'Occipital bone, the ligament at the back of the neck, and the spinous processes of C7–T12', 'Outer clavicle, acromion and spine of the scapula', 'The upper part lifts the scapula, the middle part pulls it back and the lower part pulls it down. Upper and lower parts together rotate it when you raise your arm.', 'Accessory nerve (CN XI), with branches from C3–C4'],
    ['latissimus-dorsi', 'Latissimus dorsi', 1, 'Spinous processes of about T7–T12, the thoracolumbar fascia, the iliac crest and the lower ribs', 'Groove near the top of the humerus', 'Pulls the arm down, back and towards the body, and turns it inwards. It is used in climbing and pull-ups.', 'Thoracodorsal nerve'],
    ['levator-scapulae', 'Levator scapulae', 2, 'Transverse processes of C1–C4', 'Upper inner border of the scapula', 'Lifts the scapula.', 'Spinal nerves C3–C4 and the dorsal scapular nerve'],
    ['rhomboid-major', 'Rhomboid major', 2, 'Spinous processes of T2–T5', 'Inner border of the scapula', 'Pulls the scapula back towards the spine.', 'Dorsal scapular nerve'],
    ['rhomboid-minor', 'Rhomboid minor', 2, 'Spinous processes of C7–T1', 'Inner border of the scapula, level with its spine', 'Pulls the scapula back towards the spine.', 'Dorsal scapular nerve'],
    ['serratus-posterior-superior', 'Serratus posterior superior', 2, 'Ligament at the back of the neck and the spinous processes of C7–T3', 'Ribs 2–5', 'Its position suggests that it lifts the ribs, but its exact role is uncertain.', INTERCOSTAL],
    ['serratus-posterior-inferior', 'Serratus posterior inferior', 2, 'Spinous processes of T11–L2', 'Ribs 9–12', 'Its position suggests that it pulls the lower ribs down, but its exact role is uncertain.', 'Lower intercostal and subcostal nerves'],
    ['splenius-capitis', 'Splenius capitis', 2, 'Ligament at the back of the neck and the spinous processes of C7–T3', 'Mastoid process and occipital bone', 'Tilts the head back. One side turns the head to the same side.', DORSAL],
    ['splenius-cervicis', 'Splenius cervicis', 2, 'Spinous processes of T3–T6', 'Transverse processes of C1–C3', 'Straightens the neck. One side turns the head to the same side.', DORSAL],
    ['iliocostalis', 'Iliocostalis (erector spinae)', 2, 'Sacrum, iliac crest and ribs', 'Ribs and the transverse processes of the lower neck', 'Straightens the spine and bends it to the side.', DORSAL],
    ['longissimus', 'Longissimus (erector spinae)', 2, 'Sacrum, iliac crest and the transverse processes of the spine', 'Higher transverse processes, ribs and the mastoid process', 'Straightens the spine and bends it to the side. The highest part also moves the head.', DORSAL],
    ['spinalis', 'Spinalis (erector spinae)', 2, 'Spinous processes lower in the spine', 'Spinous processes higher in the spine', 'Helps straighten the spine.', DORSAL],
    ['semispinalis', 'Semispinalis', 3, 'Transverse processes of the thoracic spine and joint processes of the lower neck', 'Spinous processes several vertebrae higher, and the occipital bone', 'Straightens the neck and upper back and tilts the head back. The parts in the neck and upper back also help turn the spine.', DORSAL],
    ['multifidus', 'Multifidus', 3, 'Sacrum, ilium and the processes of the vertebrae', 'Spinous processes two to four vertebrae higher', 'Steadies each joint of the spine and helps straighten it.', DORSAL],
    ['rotatores', 'Rotatores', 3, 'Transverse processes of the vertebrae', 'One or two vertebrae higher, near the base of the spinous process', 'Help steady the spine and may sense its position. They are best developed in the thoracic spine.', DORSAL],
    ['interspinales', 'Interspinales', 3, 'Spinous process of one vertebra', 'Spinous process of the next vertebra', 'Help steady and straighten the spine. They are mainly in the neck and lower back.', DORSAL],
    ['intertransversarii', 'Intertransversarii', 3, 'Transverse process of one vertebra', 'Transverse process of the next vertebra', 'Help steady the spine and bend it to the side.', 'Branches of the spinal nerves'],
    ['levatores-costarum', 'Levatores costarum', 3, 'Transverse processes of C7–T11', 'The rib below, or the one after it', 'Help lift the ribs.', DORSAL],
    ['quadratus-lumborum', 'Quadratus lumborum', 3, 'Iliac crest', 'Twelfth rib and the transverse processes of the lumbar vertebrae', 'Bends the trunk to the side and steadies the twelfth rib when you breathe in.', 'Spinal nerves T12–L4'],
  ],
  chest: [
    ['pectoralis-major', 'Pectoralis major', 1, 'Clavicle, sternum, upper costal cartilages and the sheath of rectus abdominis', 'Outer edge of the groove near the top of the humerus', 'Pulls the arm across the chest and turns it inwards. Its upper part helps raise the arm forwards.', 'Medial and lateral pectoral nerves'],
    ['pectoralis-minor', 'Pectoralis minor', 2, 'Ribs 3–5', 'Coracoid process of the scapula', 'Pulls the scapula forwards and down.', 'Medial pectoral nerve, often with the lateral pectoral nerve'],
    ['subclavius', 'Subclavius', 3, 'First rib and its cartilage', 'Underside of the clavicle', 'Steadies the clavicle and pulls it down slightly.', 'Nerve to subclavius'],
    ['serratus-anterior', 'Serratus anterior', 2, 'Outer surfaces of about ribs 1–8', 'Front of the inner border of the scapula', 'Pulls the scapula forwards and holds it against the ribs. It helps rotate it when you raise your arm.', 'Long thoracic nerve'],
    ['external-intercostals', 'External intercostals', 3, 'Lower border of each rib', 'Upper border of the rib below', 'Lift the ribs when you breathe in.', INTERCOSTAL],
    ['internal-intercostals', 'Internal intercostals', 3, 'Edge of one rib and its cartilage', 'Edge of the neighbouring rib and its cartilage', 'Most of their fibres pull the ribs down when you breathe out forcefully. The parts between the costal cartilages help you breathe in.', INTERCOSTAL],
    ['innermost-intercostals', 'Innermost intercostals', 3, 'Inner surface of one rib', 'Inner surface of the neighbouring rib', 'Thought to act with the internal intercostals.', INTERCOSTAL],
    ['transversus-thoracis', 'Transversus thoracis', 3, 'Back of the lower sternum', 'Inner surfaces of about costal cartilages 2–6', 'Pulls the costal cartilages down when you breathe out forcefully.', INTERCOSTAL],
    ['diaphragm', 'Diaphragm', 3, 'Xiphoid process, lower six ribs and their cartilages, and the lumbar vertebrae', 'Its own central tendon', 'The main breathing muscle. It moves down as it contracts, which draws air into the lungs.', 'Phrenic nerves (C3–C5)'],
  ],
  abdomen: [
    ['rectus-abdominis', 'Rectus abdominis', 2, 'Pubis', 'Xiphoid process and costal cartilages 5–7', 'Bends the trunk forwards, as in a sit-up. It lies inside a sheath, so hide external oblique and internal oblique to see it fully.', 'Lower intercostal and subcostal nerves (T7–T12)'],
    ['pyramidalis', 'Pyramidalis', 2, 'Pubis', 'Linea alba', 'Tightens the linea alba. It varies in size, and some people do not have one.', 'Subcostal nerve (T12)'],
    ['external-oblique', 'External oblique', 1, 'Outer surfaces of ribs 5–12', 'Linea alba, pubis and front of the iliac crest', 'Bends the trunk and supports the abdomen. One side turns the trunk to the opposite side.', 'Lower intercostal and subcostal nerves (T7–T12)'],
    ['internal-oblique', 'Internal oblique', 2, 'Thoracolumbar fascia, iliac crest and tissue near the groin', 'Ribs 10–12, linea alba and pubis', 'Bends the trunk and supports the abdomen. One side turns the trunk to the same side.', 'Lower intercostal and subcostal nerves (T7–T12), and branches from L1'],
    ['transversus-abdominis', 'Transversus abdominis', 3, 'Inner surfaces of costal cartilages 7–12, the thoracolumbar fascia and the iliac crest', 'Linea alba and pubis', 'Pulls in the abdominal wall and raises the pressure inside the abdomen.', 'Lower intercostal and subcostal nerves (T7–T12), and branches from L1'],
    ['levator-ani', 'Levator ani', 3, 'Pubis, the ischial spine and a band of tissue between them', 'Coccyx and the tissues of the pelvic floor', 'Forms most of the pelvic floor. It supports the pelvic organs and helps with bladder and bowel control.', 'Branches of S3–S4 and the pudendal nerve'],
    ['coccygeus', 'Coccygeus', 3, 'Ischial spine', 'Edge of the lower sacrum and the coccyx', 'Forms the back part of the pelvic floor and supports the pelvic organs.', 'Branches of the lower sacral nerves'],
  ],
  shoulder: [
    ['deltoid', 'Deltoid', 1, 'Outer clavicle, acromion and spine of the scapula', 'Deltoid tuberosity, about halfway down the humerus', 'The middle part raises the arm to the side. The front part moves it forwards and the back part moves it backwards.', 'Axillary nerve'],
    ['supraspinatus', 'Supraspinatus (rotator cuff)', 2, 'Hollow above the spine of the scapula', 'Top of the greater tubercle of the humerus', 'Works with the deltoid to raise the arm and keeps the shoulder joint centred.', 'Suprascapular nerve'],
    ['infraspinatus', 'Infraspinatus (rotator cuff)', 2, 'Hollow below the spine of the scapula', 'Greater tubercle of the humerus', 'Turns the arm outwards and steadies the shoulder joint.', 'Suprascapular nerve'],
    ['teres-minor', 'Teres minor (rotator cuff)', 2, 'Outer border of the scapula', 'Lower part of the greater tubercle of the humerus', 'Turns the arm outwards and steadies the shoulder joint.', 'Axillary nerve'],
    ['subscapularis', 'Subscapularis (rotator cuff)', 3, 'Front surface of the scapula, facing the ribs', 'Lesser tubercle of the humerus', 'Turns the arm inwards and steadies the shoulder joint.', 'Upper and lower subscapular nerves'],
    ['teres-major', 'Teres major', 2, 'Near the lower angle of the scapula', 'Inner edge of the groove near the top of the humerus', 'Pulls the arm towards the body and back, and turns it inwards. It is not a rotator cuff muscle.', 'Lower subscapular nerve'],
  ],
  arm: [
    ['biceps-brachii', 'Biceps brachii', 1, 'Long head: scapula, just above the shoulder socket. Short head: coracoid process of the scapula', 'Radial tuberosity and the tissue covering the inner forearm', 'Turns the palm up (supination) and bends the elbow.', 'Musculocutaneous nerve'],
    ['brachialis', 'Brachialis', 2, 'Front of the lower half of the humerus', 'Coronoid process and tuberosity of the ulna', 'Bends the elbow, whichever way the palm faces.', 'Musculocutaneous nerve, often with a small branch of the radial nerve'],
    ['coracobrachialis', 'Coracobrachialis', 2, 'Coracoid process of the scapula', 'Inner side of the humerus, about halfway down', 'Helps move the arm forwards and towards the body.', 'Musculocutaneous nerve'],
    ['triceps-brachii', 'Triceps brachii', 1, 'Long head: scapula, just below the shoulder socket. Lateral and medial heads: back of the humerus', 'Olecranon of the ulna (point of the elbow)', 'Straightens the elbow. The long head also helps move the arm back.', RADIAL],
    ['anconeus', 'Anconeus', 1, 'Lateral epicondyle of the humerus (outer side of the elbow)', 'Olecranon and upper ulna', 'Helps straighten and steady the elbow.', RADIAL],
  ],
  forearm: [
    ['pronator-teres', 'Pronator teres', 1, 'Near the medial epicondyle of the humerus (inner elbow), and the ulna', 'Outer side of the radius, about halfway down', 'Turns the palm down (pronation) and helps bend the elbow.', MEDIAN],
    ['flexor-carpi-radialis', 'Flexor carpi radialis', 1, 'Medial epicondyle of the humerus', 'Base of the second metacarpal, and usually the third', 'Bends the wrist and tilts the hand towards the thumb side.', MEDIAN],
    ['palmaris-longus', 'Palmaris longus', 1, 'Medial epicondyle of the humerus', 'Palmar aponeurosis, a tough sheet in the palm', 'Helps bend the wrist and tightens the palm. Many people do not have it in one or both arms.', MEDIAN],
    ['flexor-carpi-ulnaris', 'Flexor carpi ulnaris', 1, 'Medial epicondyle of the humerus, and the olecranon and back of the ulna', 'Pisiform, with links to the hamate and fifth metacarpal', 'Bends the wrist and tilts the hand towards the little finger.', ULNAR],
    ['flexor-digitorum-superficialis', 'Flexor digitorum superficialis', 2, 'Medial epicondyle of the humerus, the ulna and the radius', 'Middle phalanges of the four fingers', 'Bends the middle joints of the fingers. It also helps bend the knuckles and wrist.', MEDIAN],
    ['flexor-digitorum-profundus', 'Flexor digitorum profundus', 3, 'Ulna and the interosseous membrane', 'Distal phalanges of the four fingers', 'Bends the fingertips. It is the only muscle that bends the end joints of the four fingers.', 'Anterior interosseous nerve (usually index and middle fingers) and ulnar nerve (usually ring and little fingers)'],
    ['flexor-pollicis-longus', 'Flexor pollicis longus', 3, 'Front of the radius and the interosseous membrane', 'Distal phalanx of the thumb', 'Bends the thumb, including its end joint.', AIN],
    ['pronator-quadratus', 'Pronator quadratus', 3, 'Front of the lower ulna', 'Front of the lower radius', 'Turns the palm down (pronation).', AIN],
    ['brachioradialis', 'Brachioradialis', 1, 'Outer ridge of the lower humerus', 'Lower end of the radius, near the wrist', 'Bends the elbow, especially when the thumb points up.', RADIAL],
    ['extensor-carpi-radialis-longus', 'Extensor carpi radialis longus', 1, 'Outer ridge of the lower humerus', 'Back of the base of the second metacarpal', 'Bends the wrist backwards and tilts the hand towards the thumb side.', RADIAL],
    ['extensor-carpi-radialis-brevis', 'Extensor carpi radialis brevis', 1, 'Lateral epicondyle of the humerus', 'Back of the base of the third metacarpal', 'Bends the wrist backwards and steadies it when you grip.', 'Deep branch of the radial nerve (its source can vary)'],
    ['extensor-digitorum', 'Extensor digitorum', 1, 'Lateral epicondyle of the humerus', 'Tendon sheets on the back of the four fingers', 'Straightens the fingers and helps bend the wrist backwards.', PIN],
    ['extensor-digiti-minimi', 'Extensor digiti minimi', 1, 'Lateral epicondyle of the humerus', 'Tendon sheet on the back of the little finger', 'Straightens the little finger.', PIN],
    ['extensor-carpi-ulnaris', 'Extensor carpi ulnaris', 1, 'Lateral epicondyle of the humerus and the back of the ulna', 'Base of the fifth metacarpal', 'Bends the wrist backwards and tilts the hand towards the little finger.', PIN],
    ['supinator', 'Supinator', 3, 'Lateral epicondyle of the humerus, nearby ligaments and the upper ulna', 'Upper part of the radius', 'Turns the palm up (supination).', 'Deep branch of the radial nerve'],
    ['abductor-pollicis-longus', 'Abductor pollicis longus', 3, 'Back of the ulna and radius, and the interosseous membrane', 'Base of the first metacarpal', 'Moves the thumb away from the palm.', PIN],
    ['extensor-pollicis-brevis', 'Extensor pollicis brevis', 3, 'Back of the radius and the interosseous membrane', 'Proximal phalanx of the thumb', 'Straightens the thumb at its knuckle.', PIN],
    ['extensor-pollicis-longus', 'Extensor pollicis longus', 3, 'Back of the ulna and the interosseous membrane', 'Distal phalanx of the thumb', 'Straightens the thumb, including its end joint.', PIN],
    ['extensor-indicis', 'Extensor indicis', 3, 'Back of the ulna and the interosseous membrane', 'Tendon sheet on the back of the index finger', 'Straightens the index finger, so you can point.', PIN],
  ],
  hand: [
    ['abductor-pollicis-brevis', 'Abductor pollicis brevis', 1, 'Flexor retinaculum, scaphoid and trapezium', 'Proximal phalanx of the thumb', 'Lifts the thumb away from the palm.', MEDIAN],
    ['flexor-pollicis-brevis', 'Flexor pollicis brevis', 1, 'Flexor retinaculum and nearby carpal bones', 'Proximal phalanx of the thumb', 'Bends the thumb at its knuckle.', 'Median nerve (superficial head) and ulnar nerve (deep head), although this varies'],
    ['opponens-pollicis', 'Opponens pollicis', 2, 'Flexor retinaculum and trapezium', 'First metacarpal', 'Brings the thumb across to meet the fingers (opposition).', MEDIAN],
    ['adductor-pollicis', 'Adductor pollicis', 3, 'Capitate, and the second and third metacarpals', 'Proximal phalanx of the thumb', 'Pulls the thumb towards the palm, as in pinching.', ULNAR],
    ['abductor-digiti-minimi-hand', 'Abductor digiti minimi of the hand', 1, 'Pisiform', 'Proximal phalanx of the little finger', 'Moves the little finger away from the others.', ULNAR],
    ['flexor-digiti-minimi-hand', 'Flexor digiti minimi brevis of the hand', 1, 'Hamate and flexor retinaculum', 'Proximal phalanx of the little finger', 'Bends the little finger at its knuckle.', ULNAR],
    ['opponens-digiti-minimi', 'Opponens digiti minimi', 2, 'Hamate and flexor retinaculum', 'Fifth metacarpal', 'Pulls the fifth metacarpal forwards, which helps cup the palm.', ULNAR],
    ['lumbricals-hand', 'Lumbricals of the hand', 2, 'Tendons of flexor digitorum profundus', 'Tendon sheets on the back of the four fingers', 'Bend the knuckles while straightening the other finger joints.', 'Usually the median nerve (index and middle fingers) and ulnar nerve (ring and little fingers)'],
    ['dorsal-interossei-hand', 'Dorsal interossei of the hand', 2, 'Facing sides of neighbouring metacarpals', 'Index, middle and ring fingers', 'Spread the fingers apart.', ULNAR],
    ['palmar-interossei', 'Palmar interossei', 3, 'Second, fourth and fifth metacarpals', 'Index, ring and little fingers', 'Bring the fingers together.', ULNAR],
  ],
  hip: [
    ['gluteus-maximus', 'Gluteus maximus', 1, 'Back of the ilium, sacrum, coccyx and a nearby ligament', 'Iliotibial tract and the back of the upper femur', 'Straightens the hip powerfully, as in climbing or standing up, and turns the thigh outwards.', 'Inferior gluteal nerve'],
    ['gluteus-medius', 'Gluteus medius', 2, 'Outer surface of the ilium', 'Greater trochanter of the femur', 'Moves the thigh out to the side. It keeps the pelvis level when you stand on one leg.', 'Superior gluteal nerve'],
    ['gluteus-minimus', 'Gluteus minimus', 3, 'Outer surface of the ilium, under gluteus medius', 'Front of the greater trochanter of the femur', 'Moves the thigh out to the side and helps keep the pelvis level.', 'Superior gluteal nerve'],
    ['tensor-fasciae-latae', 'Tensor fasciae latae', 1, 'Front of the iliac crest', 'Iliotibial tract', 'Helps bend the hip and move the thigh out, and steadies the knee.', 'Superior gluteal nerve'],
    ['piriformis', 'Piriformis', 3, 'Front of the sacrum', 'Greater trochanter of the femur', 'Turns the thigh outwards. When the hip is bent, it moves the thigh out to the side.', 'Nerve to piriformis (S1–S2)'],
    ['obturator-internus', 'Obturator internus', 3, 'Inner surface of the obturator membrane and the bone around it', 'Greater trochanter of the femur', 'Turns the thigh outwards and steadies the hip.', 'Nerve to obturator internus'],
    ['obturator-externus', 'Obturator externus', 3, 'Outer surface of the obturator membrane and the bone around it', 'Trochanteric fossa, a pit near the top of the femur', 'Turns the thigh outwards and steadies the hip.', OBTURATOR],
    ['gemellus-superior', 'Gemellus superior', 3, 'Ischial spine', 'Greater trochanter of the femur, with obturator internus', 'Helps turn the thigh outwards and steady the hip.', 'Nerve to obturator internus'],
    ['gemellus-inferior', 'Gemellus inferior', 3, 'Ischial tuberosity (sitting bone)', 'Greater trochanter of the femur, with obturator internus', 'Helps turn the thigh outwards and steady the hip.', 'Nerve to quadratus femoris'],
    ['quadratus-femoris', 'Quadratus femoris', 3, 'Ischial tuberosity (sitting bone)', 'Back of the upper femur, between the trochanters', 'Turns the thigh outwards and steadies the hip.', 'Nerve to quadratus femoris'],
    ['psoas-major', 'Psoas major', 3, 'Sides of vertebrae T12–L5 and the discs between them', 'Lesser trochanter of the femur', 'Bends the hip together with iliacus. The pair is called iliopsoas and is the strongest hip flexor.', 'Spinal nerves L1–L3'],
    ['iliacus', 'Iliacus', 3, 'Inner surface of the ilium', 'Lesser trochanter of the femur', 'Bends the hip together with psoas major.', FEMORAL],
  ],
  thigh: [
    ['sartorius', 'Sartorius', 1, 'Anterior superior iliac spine, the bony point at the front of the hip', 'Inner side of the upper tibia', 'Bends the hip and knee, and turns the thigh outwards. It is the longest muscle in the body.', FEMORAL],
    ['rectus-femoris', 'Rectus femoris (quadriceps)', 1, 'Anterior inferior iliac spine and the ilium above the hip socket', KNEECAP, 'Straightens the knee and helps bend the hip.', FEMORAL],
    ['vastus-lateralis', 'Vastus lateralis (quadriceps)', 1, 'Greater trochanter and a ridge on the back of the femur', KNEECAP, 'Straightens the knee.', FEMORAL],
    ['vastus-medialis', 'Vastus medialis (quadriceps)', 1, 'Upper inner femur and a ridge on the back of the femur', KNEECAP, 'Straightens the knee. Its lower fibres help guide the kneecap.', FEMORAL],
    ['vastus-intermedius', 'Vastus intermedius (quadriceps)', 2, 'Front and outer surfaces of the femur', KNEECAP, 'Straightens the knee.', FEMORAL],
    ['pectineus', 'Pectineus', 2, 'Upper part of the pubis', 'Back of the upper femur', 'Moves the thigh inwards and helps bend the hip.', 'Femoral nerve, sometimes with a branch of the obturator nerve'],
    ['adductor-longus', 'Adductor longus', 2, 'Front of the pubis', 'Middle part of the ridge on the back of the femur', 'Moves the thigh inwards.', OBTURATOR],
    ['adductor-brevis', 'Adductor brevis', 3, 'Lower part of the pubis', 'Back of the upper femur', 'Moves the thigh inwards.', OBTURATOR],
    ['adductor-magnus', 'Adductor magnus', 3, 'Lower pubis and ischium, including the ischial tuberosity (sitting bone)', 'Ridge on the back of the femur and the adductor tubercle near the knee', 'Moves the thigh inwards. Its back part also helps straighten the hip. Its uppermost part, adductor minimus, is included.', 'Obturator nerve, and the tibial part of the sciatic nerve (back part)'],
    ['gracilis', 'Gracilis', 1, 'Pubis, near the midline', 'Inner side of the upper tibia', 'Moves the thigh inwards and helps bend the knee.', OBTURATOR],
    ['biceps-femoris', 'Biceps femoris (hamstring)', 1, 'Long head: ischial tuberosity (sitting bone). Short head: ridge on the back of the femur', 'Head of the fibula', 'Bends the knee. Its long head also straightens the hip.', 'Sciatic nerve: its tibial part (long head) and common fibular part (short head)'],
    ['semitendinosus', 'Semitendinosus (hamstring)', 1, 'Ischial tuberosity (sitting bone)', 'Inner side of the upper tibia', 'Bends the knee and straightens the hip. It has a long, cord-like tendon.', SCIATIC_T],
    ['semimembranosus', 'Semimembranosus (hamstring)', 2, 'Ischial tuberosity (sitting bone)', 'Back of the medial condyle of the tibia', 'Bends the knee and straightens the hip.', SCIATIC_T],
  ],
  leg: [
    ['tibialis-anterior', 'Tibialis anterior', 1, 'Upper outer tibia and the interosseous membrane', 'Medial cuneiform and base of the first metatarsal', 'Lifts the foot (dorsiflexion) and turns the sole inwards.', DEEP_FIB],
    ['extensor-hallucis-longus', 'Extensor hallucis longus', 2, 'Middle part of the fibula and the interosseous membrane', 'Distal phalanx of the big toe', 'Straightens the big toe and helps lift the foot.', DEEP_FIB],
    ['extensor-digitorum-longus', 'Extensor digitorum longus', 1, 'Upper outer tibia, the fibula and the interosseous membrane', 'Middle and distal phalanges of the four smaller toes', 'Straightens the four smaller toes and helps lift the foot.', DEEP_FIB],
    ['fibularis-tertius', 'Fibularis tertius', 2, 'Lower part of the fibula', 'Base of the fifth metatarsal', 'Helps lift the foot and turn the sole outwards. Some people do not have one.', DEEP_FIB],
    ['fibularis-longus', 'Fibularis longus', 1, 'Head and upper outer part of the fibula', 'First metatarsal and medial cuneiform, after crossing under the foot', 'Turns the sole outwards and helps point the foot down. It also supports the arches.', SUP_FIB],
    ['fibularis-brevis', 'Fibularis brevis', 2, 'Lower outer part of the fibula', 'Base of the fifth metatarsal', 'Turns the sole outwards and helps point the foot down.', SUP_FIB],
    ['gastrocnemius', 'Gastrocnemius (calf)', 1, 'Back of the femur, just above the knee', 'Calcaneus (heel bone), through the Achilles tendon', 'Points the foot down (plantar flexion) and helps bend the knee. It is important for running and jumping.', TIBIAL],
    ['soleus', 'Soleus (calf)', 2, 'Back of the upper fibula and tibia', 'Calcaneus (heel bone), through the Achilles tendon', 'Points the foot down (plantar flexion). It works steadily when you stand and walk.', TIBIAL],
    ['plantaris', 'Plantaris', 2, 'Femur, just above the outer side of the knee', 'Calcaneus, beside or with the Achilles tendon', 'Weakly helps gastrocnemius. It has a very long, thin tendon, and some people do not have one.', TIBIAL],
    ['popliteus', 'Popliteus', 3, 'Lateral condyle of the femur', 'Back of the upper tibia', 'Unlocks a straight knee by turning the tibia or femur slightly.', TIBIAL],
    ['tibialis-posterior', 'Tibialis posterior', 3, 'Back of the tibia and fibula, and the interosseous membrane', 'Navicular, medial cuneiform and other bones under the foot', 'Turns the sole inwards and helps point the foot down. It is a key support for the arch.', TIBIAL],
    ['flexor-digitorum-longus', 'Flexor digitorum longus', 3, 'Back of the tibia', 'Distal phalanges of the four smaller toes', 'Curls the four smaller toes and helps point the foot down.', TIBIAL],
    ['flexor-hallucis-longus', 'Flexor hallucis longus', 3, 'Back of the fibula and the interosseous membrane', 'Distal phalanx of the big toe', 'Bends the big toe, which helps you push off when walking.', TIBIAL],
  ],
  foot: [
    ['extensor-digitorum-brevis', 'Extensor digitorum brevis', 2, 'Top of the calcaneus', 'Long extensor tendons of toes 2–4', 'Helps straighten toes 2–4.', DEEP_FIB],
    ['extensor-hallucis-brevis', 'Extensor hallucis brevis', 2, 'Top of the calcaneus', 'Proximal phalanx of the big toe', 'Helps straighten the big toe.', DEEP_FIB],
    ['abductor-hallucis', 'Abductor hallucis', 1, 'Inner side of the calcaneus', 'Proximal phalanx of the big toe', 'Moves the big toe away from the others and supports the arch.', MED_PL],
    ['flexor-digitorum-brevis', 'Flexor digitorum brevis', 1, 'Underside of the calcaneus', 'Middle phalanges of the four smaller toes', 'Curls the four smaller toes.', MED_PL],
    ['abductor-digiti-minimi-foot', 'Abductor digiti minimi of the foot', 1, 'Underside of the calcaneus', 'Proximal phalanx of the little toe', 'Moves the little toe away from the others.', LAT_PL],
    ['quadratus-plantae', 'Quadratus plantae', 2, 'Calcaneus', 'Tendon of flexor digitorum longus', 'Straightens the slanted pull of flexor digitorum longus as the toes curl.', LAT_PL],
    ['lumbricals-foot', 'Lumbricals of the foot', 2, 'Tendons of flexor digitorum longus', 'Proximal phalanges and tendon sheets of the four smaller toes', 'Bend the toes where they join the foot and help straighten their other joints.', 'Medial plantar nerve (first) and lateral plantar nerve (the other three)'],
    ['flexor-hallucis-brevis', 'Flexor hallucis brevis', 3, 'Cuboid and lateral cuneiform', 'Both sides of the proximal phalanx of the big toe', 'Bends the big toe where it joins the foot. Its tendons contain two small sesamoid bones.', MED_PL],
    ['adductor-hallucis', 'Adductor hallucis', 3, 'Oblique head: bases of metatarsals 2–4. Transverse head: ligaments where toes 3–5 join the foot', 'Proximal phalanx of the big toe', 'Pulls the big toe towards the others and supports the front of the foot.', LAT_PL],
    ['flexor-digiti-minimi-foot', 'Flexor digiti minimi brevis of the foot', 3, 'Base of the fifth metatarsal', 'Proximal phalanx of the little toe', 'Bends the little toe where it joins the foot. The model also includes its outer part, opponens digiti minimi, which some people do not have.', LAT_PL],
    ['plantar-interossei', 'Plantar interossei', 3, 'Metatarsals 3–5', 'Proximal phalanges of toes 3–5', 'Pull toes 3–5 towards the second toe.', LAT_PL],
    ['dorsal-interossei-foot', 'Dorsal interossei of the foot', 3, 'Facing sides of neighbouring metatarsals', 'Proximal phalanges of toes 2–4', 'Spread the toes apart.', LAT_PL],
  ],
};

export const MUSCLES: Record<string, Muscle> = {};
for (const region of Object.keys(TABLE) as Region[]) {
  for (const [id, name, depth, origin, insertion, action, nerve] of TABLE[region]) {
    MUSCLES[id] = { name, region, depth, origin, insertion, action, nerve, ...(id === 'diaphragm' && { single: true }) };
  }
}
export const MUSCLE_COUNT = Object.keys(MUSCLES).length;

/** Parts of the model that are not muscles. */
export const EXTRAS: Record<string, { name: string; depth: 1 | 2 | 3; about: string; colour: string }> = {
  'epicranial-aponeurosis': { depth: 1, name: 'Epicranial aponeurosis', about: 'A flat sheet of tendon over the top of the skull. It joins the front and back parts of occipitofrontalis.', colour: '#e6dfcf' },
  'achilles-tendon': { depth: 2, name: 'Achilles (calcaneal) tendon', about: 'The thickest tendon in the body. It joins gastrocnemius and soleus to the heel bone.', colour: '#ebe4d3' },
  'iliotibial-tract': { depth: 1, name: 'Iliotibial tract', about: 'A strong band of connective tissue down the outside of the thigh. Gluteus maximus and tensor fasciae latae pull on it, which helps steady the hip and knee.', colour: '#ddd6c5' },
  'linea-alba': { depth: 2, name: 'Linea alba', about: 'A band of connective tissue down the middle of the abdomen. The flat tendons of the abdominal muscles meet here.', colour: '#ebe4d3' },
  'flexor-retinaculum': { depth: 1, name: 'Flexor retinaculum', about: 'A strong band across the front of the wrist. It forms the roof of the carpal tunnel and holds the flexor tendons in place.', colour: '#ddd6c5' },
  'interosseous-membrane-arm': { depth: 3, name: 'Interosseous membrane of the forearm', about: 'A sheet of connective tissue that joins the radius and ulna. Several forearm muscles attach to it.', colour: '#d3ccbb' },
  'interosseous-membrane-leg': { depth: 3, name: 'Interosseous membrane of the leg', about: 'A sheet of connective tissue that joins the tibia and fibula. Several leg muscles attach to it.', colour: '#d3ccbb' },
  'thyroid-cartilage': { depth: 3, name: 'Thyroid cartilage', about: 'The largest cartilage of the larynx (voice box). The front forms the “Adam’s apple”.', colour: '#a9c9d6' },
  'cricoid-cartilage': { depth: 3, name: 'Cricoid cartilage', about: 'A ring of cartilage at the bottom of the larynx (voice box).', colour: '#a9c9d6' },
  eyeball: { depth: 3, name: 'Eyeball', about: 'The six eye-movement muscles pull on the tough white outer layer (sclera) of the eyeball. The clear cornea is not shown.', colour: '#f7f6f2' },
  iris: { depth: 3, name: 'Iris', about: 'The coloured ring that changes the size of the pupil. It uses smooth muscle, which you cannot control directly.', colour: '#6b4a2f' },
  lens: { depth: 3, name: 'Lens', about: 'The clear lens behind the pupil helps focus light. It is coloured dark here so that the pupil looks black, as it does in real life.', colour: '#17130f' },
};

/* ---------- Joint movements ---------- */
export const WORKING = '#e8483c';
export const OPPOSING = '#5b8fd6';
export type MoveId = 'elbow' | 'shoulder' | 'hip' | 'knee' | 'ankle';
export interface Movement {
  /** Name of the direction and the muscles that power it against resistance. */
  name: string;
  muscles: string[];
}
export interface Move {
  label: string;
  /** The joint angle changed in the rig. */
  pose: 'elbow' | 'raise' | 'hip' | 'knee' | 'ankle';
  min: number;
  max: number;
  up: Movement;
  down: Movement;
  about: string;
}
const QUADS = ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis', 'vastus-intermedius'];
const HAMSTRINGS = ['biceps-femoris', 'semitendinosus', 'semimembranosus'];
export const MOVES: Record<MoveId, Move> = {
  elbow: {
    label: 'Elbow',
    pose: 'elbow',
    min: 0,
    max: 130,
    up: { name: 'Bending (flexion)', muscles: ['biceps-brachii', 'brachialis', 'brachioradialis'] },
    down: { name: 'Straightening (extension)', muscles: ['triceps-brachii', 'anconeus'] },
    about: 'Three main muscles bend the elbow. The triceps straightens it, with help from the small anconeus.',
  },
  shoulder: {
    label: 'Shoulder',
    pose: 'raise',
    min: 0,
    max: 80,
    up: { name: 'Raising the arm (abduction)', muscles: ['deltoid', 'supraspinatus', 'trapezius', 'serratus-anterior'] },
    down: { name: 'Pulling the arm down (adduction)', muscles: ['latissimus-dorsi', 'pectoralis-major', 'teres-major'] },
    about: 'The deltoid and supraspinatus raise the arm. Meanwhile, the trapezius and serratus anterior rotate the shoulder blade.',
  },
  hip: {
    label: 'Hip',
    pose: 'hip',
    min: 0,
    max: 80,
    up: { name: 'Lifting the thigh (flexion)', muscles: ['psoas-major', 'iliacus', 'rectus-femoris', 'sartorius', 'tensor-fasciae-latae'] },
    down: { name: 'Pushing the thigh back (extension)', muscles: ['gluteus-maximus', ...HAMSTRINGS, 'adductor-magnus'] },
    about: 'Psoas major and iliacus are the main hip flexors. Gluteus maximus and the hamstrings push the thigh back down, with help from part of adductor magnus. The bones of the right arm are hidden so that you can see the hip.',
  },
  knee: {
    label: 'Knee',
    pose: 'knee',
    min: 0,
    max: 110,
    up: { name: 'Bending (flexion)', muscles: [...HAMSTRINGS, 'gracilis', 'sartorius', 'gastrocnemius'] },
    down: { name: 'Straightening (extension)', muscles: QUADS },
    about: 'The hamstrings are the main knee flexors. The four quadriceps muscles straighten the knee through the kneecap, which improves their leverage. The bones of the right arm are hidden so that you can see the thigh.',
  },
  ankle: {
    label: 'Ankle',
    pose: 'ankle',
    min: -20,
    max: 40,
    up: { name: 'Pointing the toes (plantar flexion)', muscles: ['gastrocnemius', 'soleus', 'tibialis-posterior', 'flexor-hallucis-longus', 'flexor-digitorum-longus', 'fibularis-longus', 'fibularis-brevis'] },
    down: { name: 'Lifting the toes (dorsiflexion)', muscles: ['tibialis-anterior', 'extensor-hallucis-longus', 'extensor-digitorum-longus', 'fibularis-tertius'] },
    about: 'Gastrocnemius and soleus do most of the work of pointing the foot, pulling on the heel through the Achilles tendon. Tibialis anterior is the main muscle that lifts the foot.',
  },
};

/**
 * Which bones each moving muscle joins, from the trunk outwards. Each point of
 * the muscle follows the nearest of these bones most closely.
 */
export type BoneGroup = 'trunk' | 'clavicle' | 'scapula' | 'humerus' | 'forearm' | 'femur' | 'patella' | 'shank' | 'foot';
export const SPANS: Record<string, BoneGroup[]> = {
  'biceps-brachii': ['scapula', 'humerus', 'forearm'],
  brachialis: ['humerus', 'forearm'],
  brachioradialis: ['humerus', 'forearm'],
  'triceps-brachii': ['scapula', 'humerus', 'forearm'],
  anconeus: ['humerus', 'forearm'],
  deltoid: ['clavicle', 'scapula', 'humerus'],
  supraspinatus: ['scapula', 'humerus'],
  trapezius: ['trunk', 'clavicle', 'scapula'],
  'serratus-anterior': ['trunk', 'scapula'],
  'latissimus-dorsi': ['trunk', 'humerus'],
  'pectoralis-major': ['trunk', 'clavicle', 'humerus'],
  'teres-major': ['scapula', 'humerus'],
  'psoas-major': ['trunk', 'femur'],
  iliacus: ['trunk', 'femur'],
  'rectus-femoris': ['trunk', 'femur', 'patella', 'shank'],
  sartorius: ['trunk', 'femur', 'shank'],
  'tensor-fasciae-latae': ['trunk', 'femur'],
  'iliotibial-tract': ['trunk', 'femur', 'shank'],
  'gluteus-maximus': ['trunk', 'femur'],
  'adductor-magnus': ['trunk', 'femur'],
  'biceps-femoris': ['trunk', 'femur', 'shank'],
  semitendinosus: ['trunk', 'femur', 'shank'],
  semimembranosus: ['trunk', 'femur', 'shank'],
  gracilis: ['trunk', 'femur', 'shank'],
  'vastus-lateralis': ['femur', 'patella', 'shank'],
  'vastus-medialis': ['femur', 'patella', 'shank'],
  'vastus-intermedius': ['femur', 'patella', 'shank'],
  gastrocnemius: ['femur', 'shank', 'foot'],
  soleus: ['shank', 'foot'],
  'achilles-tendon': ['shank', 'foot'],
  'tibialis-posterior': ['shank', 'foot'],
  'flexor-hallucis-longus': ['shank', 'foot'],
  'flexor-digitorum-longus': ['shank', 'foot'],
  'fibularis-longus': ['shank', 'foot'],
  'fibularis-brevis': ['shank', 'foot'],
  'tibialis-anterior': ['shank', 'foot'],
  'extensor-hallucis-longus': ['shank', 'foot'],
  'extensor-digitorum-longus': ['shank', 'foot'],
  'fibularis-tertius': ['shank', 'foot'],
};
