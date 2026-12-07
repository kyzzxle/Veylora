/** Text for the cardiac conduction and ECG simulator. */
import type { RhythmId } from './rhythm';

export interface RhythmInfo {
  name: string;
  group: 'Sinus rhythms' | 'Atrial rhythms' | 'Heart blocks' | 'Ventricular rhythms';
  /** What the heart is doing. */
  what: string;
  /** How to recognise it on the ECG. */
  clues: string[];
  /** Why it matters. */
  why: string;
}

export const RHYTHMS: Record<RhythmId, RhythmInfo> = {
  nsr: {
    name: 'Normal sinus rhythm',
    group: 'Sinus rhythms',
    what: 'The SA node starts every beat. Each impulse spreads across the atria, pauses in the AV node and then travels down the bundle branches to the ventricles.',
    clues: ['Rate 60–100 per minute and regular', 'An upright P wave before every QRS, and a QRS after every P wave', 'PR interval 120–200 ms (3–5 small squares)', 'Narrow QRS, under 120 ms (3 small squares)'],
    why: 'This is the normal rhythm of a healthy heart at rest.',
  },
  brady: {
    name: 'Sinus bradycardia',
    group: 'Sinus rhythms',
    what: 'Everything is conducted normally, but the SA node fires slowly.',
    clues: ['Rate under 60 per minute, regular', 'A normal P wave before every QRS', 'Normal PR interval and narrow QRS'],
    why: 'It is often normal in fit people and during sleep. It can also be caused by medicines such as beta blockers, an underactive thyroid or low body temperature. If it is very slow, the brain may get too little blood and the person can feel dizzy or faint.',
  },
  tachy: {
    name: 'Sinus tachycardia',
    group: 'Sinus rhythms',
    what: 'Everything is conducted normally, but the SA node fires quickly.',
    clues: ['Rate over 100 per minute, regular', 'A normal P wave before every QRS (at fast rates it can sit close to the T wave before it)', 'Narrow QRS'],
    why: 'It is the normal response to exercise and stress. At rest it is usually a sign of something else, such as fever, pain, anxiety, dehydration, blood loss or low oxygen, so the cause is what needs attention.',
  },
  af: {
    name: 'Atrial fibrillation',
    group: 'Atrial rhythms',
    what: 'Hundreds of small, chaotic wavelets race around the atria, so they quiver instead of contracting. The AV node lets only some of the impulses through, at irregular moments.',
    clues: ['Irregularly irregular: no pattern to the gaps between QRS complexes', 'No P waves; a wavy, uneven baseline instead (fibrillatory waves)', 'Usually narrow QRS'],
    why: 'It is the most common abnormal rhythm. Blood can pool and clot in the quivering left atrium, and a clot that travels to the brain causes a stroke, so many patients need medicines to prevent clots and to control the rate.',
  },
  flutter: {
    name: 'Atrial flutter (4:1)',
    group: 'Atrial rhythms',
    what: 'One large wave circles the right atrium around the tricuspid valve, about 300 times a minute. The AV node lets through only every fourth wave here.',
    clues: ['“Sawtooth” flutter waves at about 300 per minute, clearest in lead II', 'A fixed ratio of flutter waves to QRS complexes (here 4:1, a rate of 75)', 'Narrow QRS'],
    why: 'With 2:1 conduction, which is common, the ventricular rate is about 150 per minute and the flutter waves are easy to miss. Like atrial fibrillation, it raises the risk of stroke.',
  },
  svt: {
    name: 'Supraventricular tachycardia (SVT)',
    group: 'Atrial rhythms',
    what: 'An impulse keeps circling a short loop in and around the AV node (AV nodal re-entry). Each lap sends a beat down to the ventricles and back up to the atria at almost the same moment.',
    clues: ['Fast and regular, usually 150–250 per minute', 'Narrow QRS', 'P waves hidden in or just after the QRS'],
    why: 'It often starts and stops suddenly, causing palpitations, breathlessness or dizziness. Vagal manoeuvres or medicines given by a clinical team can break the loop.',
  },
  first: {
    name: 'First-degree AV block',
    group: 'Heart blocks',
    what: 'Every impulse gets through the AV node, but it is held up for longer than normal.',
    clues: ['PR interval longer than 200 ms (more than one large square), the same every beat', 'A QRS after every P wave'],
    why: 'On its own it usually causes no symptoms. It can be caused by medicines that slow the AV node, and is worth noting in case the block gets worse.',
  },
  wenck: {
    name: 'Second-degree AV block, type I (Wenckebach)',
    group: 'Heart blocks',
    what: 'The AV node gets more and more tired with each beat. The delay grows until one impulse cannot get through at all; then the cycle starts again.',
    clues: ['PR interval gets longer with each beat…', '…until a P wave is not followed by a QRS (a “dropped beat”)', 'The QRS complexes come in groups'],
    why: 'The block is usually in the AV node itself. It can occur in healthy people during sleep and is often harmless, but it needs to be assessed.',
  },
  mobitz2: {
    name: 'Second-degree AV block, type II (Mobitz II)',
    group: 'Heart blocks',
    what: 'The AV node works normally, but the bundle of His or the bundle branches below it sometimes fail without warning.',
    clues: ['PR interval stays the same for every conducted beat', 'Then a P wave suddenly has no QRS after it', 'The QRS is often wide in real patients, because the bundle branches are diseased'],
    why: 'It is more dangerous than type I because it can suddenly turn into complete heart block. Patients usually need a pacemaker.',
  },
  chb: {
    name: 'Third-degree (complete) heart block',
    group: 'Heart blocks',
    what: 'No impulse from the atria reaches the ventricles. The atria follow the SA node, while a backup pacemaker low in the ventricles keeps them beating slowly on their own.',
    clues: ['P waves march on at their own regular rate', 'QRS complexes come at their own slower, regular rate (here 38 per minute)', 'No link between P waves and QRS complexes: the PR interval keeps changing', 'A wide QRS when the escape rhythm starts in the ventricles'],
    why: 'The slow ventricular rate can cause fainting, low blood pressure or cardiac arrest. It is an emergency, and patients usually need pacing.',
  },
  pvc: {
    name: 'Sinus rhythm with premature ventricular contractions (PVCs)',
    group: 'Ventricular rhythms',
    what: 'An irritable spot in the left ventricle fires early, before the next normal beat. The impulse spreads slowly through the muscle itself instead of down the fast bundle branches.',
    clues: ['An early, wide (120 ms or more), oddly shaped QRS with no P wave in front of it', 'The T wave points the opposite way to the QRS', 'A pause afterwards: the next sinus P wave arrives while the ventricles are still recovering, so it is not conducted'],
    why: 'Occasional PVCs are common and often harmless, but frequent ones can be triggered by low potassium or magnesium, caffeine, heart disease or lack of oxygen to the heart muscle.',
  },
  vt: {
    name: 'Ventricular tachycardia (VT)',
    group: 'Ventricular rhythms',
    what: 'An abnormal focus in the left ventricle fires very fast and takes over. The atria keep beating on their own, separately from the ventricles.',
    clues: ['Three or more ventricular beats in a row, faster than 100 per minute (here 170)', 'Wide, regular QRS complexes that all look alike', 'P waves sometimes visible, unrelated to the QRS'],
    why: 'The ventricles do not have time to fill, so the heart pumps very little blood. Pulseless VT is a cardiac arrest, and VT can quickly turn into ventricular fibrillation. It is an emergency.',
  },
  vf: {
    name: 'Ventricular fibrillation (VF)',
    group: 'Ventricular rhythms',
    what: 'Electrical activity in the ventricles has become chaotic. Many waves collide and break up, so the muscle quivers and pumps no blood at all.',
    clues: ['Chaotic, irregular waves of changing size and shape', 'No recognisable P waves, QRS complexes or T waves'],
    why: 'VF is a cardiac arrest: the person collapses with no pulse. Immediate CPR and an electric shock from a defibrillator give the best chance of survival.',
  },
  asys: {
    name: 'Asystole',
    group: 'Ventricular rhythms',
    what: 'There is no electrical activity in the heart, so it does not contract at all.',
    clues: ['An almost flat line', 'No P waves, QRS complexes or T waves'],
    why: 'Asystole is a cardiac arrest. It cannot be treated with a shock; it needs CPR and medicines. Staff always check that a flat line is real (leads attached, gain turned up) rather than a disconnected lead.',
  },
};

/** What each part of the 3D heart is, shown when it is clicked. */
export const PARTS: Record<string, [string, string]> = {
  ventricles: ['Ventricular muscle (myocardium)', 'The thick walls of the right and left ventricles. Each muscle cell passes the electrical impulse to its neighbours, then contracts.'],
  ra: ['Right atrium', 'Receives blood from the body. The SA node sits in its wall, where the superior vena cava enters.'],
  la: ['Left atrium', 'Receives oxygen-rich blood from the lungs. Bachmann’s bundle carries the impulse quickly across to it from the right atrium.'],
  'pap-lv-a': ['Papillary muscle (left ventricle)', 'Holds the mitral valve leaflets shut during contraction. It is activated early by the left bundle branch, so it tightens before the pressure rises.'],
  'pap-lv-p': ['Papillary muscle (left ventricle)', 'Holds the mitral valve leaflets shut during contraction. It is activated early by the left bundle branch, so it tightens before the pressure rises.'],
  'pap-rv-a': ['Anterior papillary muscle (right ventricle)', 'The moderator band carries the right bundle branch straight to its base, so it is activated early.'],
  'pap-rv-p': ['Papillary muscle (right ventricle)', 'Holds the tricuspid valve leaflets shut during contraction.'],
  'pap-rv-s': ['Septal papillary muscle (right ventricle)', 'Holds the tricuspid valve leaflets shut during contraction.'],
  mitral: ['Mitral valve', 'Between the left atrium and left ventricle.'],
  tricuspid: ['Tricuspid valve', 'Between the right atrium and right ventricle. Atrial flutter circles around this valve.'],
  aortic: ['Aortic valve', 'At the exit of the left ventricle.'],
  pulmonary: ['Pulmonary valve', 'At the exit of the right ventricle.'],
  aorta: ['Aorta', 'Carries oxygen-rich blood from the left ventricle to the body.'],
  'pulmonary-trunk': ['Pulmonary trunk and arteries', 'Carry blood from the right ventricle to the lungs.'],
  svc: ['Superior vena cava', 'Brings blood from the upper body. The SA node lies where it joins the right atrium.'],
  ivc: ['Inferior vena cava', 'Brings blood from the lower body into the right atrium.'],
  'pulmonary-veins': ['Pulmonary veins', 'Bring oxygen-rich blood from the lungs to the left atrium. Extra impulses from around them often trigger atrial fibrillation.'],
  'coronary-arteries': ['Coronary arteries', 'Supply the heart muscle itself with blood. The right coronary artery usually supplies the SA and AV nodes, so a blockage there can cause slow rhythms and heart block.'],
  'cardiac-veins': ['Cardiac veins', 'Drain blood from the heart muscle into the coronary sinus, which opens into the right atrium near the AV node.'],
  sa: ['Sinoatrial (SA) node', 'The heart’s natural pacemaker. Its cells slowly depolarise on their own until they fire, about 60–100 times a minute at rest. The nervous system speeds it up or slows it down.'],
  av: ['Atrioventricular (AV) node', 'The only normal electrical connection between the atria and ventricles. It slows the impulse by about a tenth of a second, so the atria finish emptying before the ventricles contract. This delay makes most of the PR interval.'],
  his: ['Bundle of His', 'Carries the impulse from the AV node through the fibrous skeleton of the heart to the top of the ventricular septum.'],
  lbb: ['Left bundle branch', 'Runs down the left side of the septum and divides into fascicles. The septum is activated first, from left to right.'],
  rbb: ['Right bundle branch', 'Runs down the right side of the septum. The moderator band carries it across the right ventricle to the anterior papillary muscle.'],
  purk: ['Purkinje fibres', 'A fast network (2–4 m/s) under the inner lining of the ventricles. It spreads the impulse so the ventricles contract from the apex upwards, squeezing blood towards the valves.'],
  bb: ['Bachmann’s bundle', 'A band of fast-conducting atrial muscle that carries the impulse from the right atrium to the left atrium.'],
};
