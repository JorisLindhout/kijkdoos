import { BODY, HIP_HEIGHT, type JointId } from "./blockBody";

export type EulerXYZ = [number, number, number];
export type JointMap = Partial<Record<JointId, EulerXYZ>>;

export type Pose = {
  hipsY?: number;
  hipsX?: number;
  rot: JointMap;
  stance?: "l" | "r";
};

export type PoseKey = { t: number; pose: Pose };

export type ClipDef =
  | { kind: "walk"; duration: number }
  | { kind: "keys"; duration: number; keys: PoseKey[] };

const D = Math.PI / 180;
const PLANT = 0.018;

export const STAND: Pose = {
  hipsY: HIP_HEIGHT - PLANT,
  hipsX: 0,
  rot: {
    upperarm_l: [0, 0, 12 * D],
    lowerarm_l: [-8 * D, 0, 0],
    upperarm_r: [0, 0, -12 * D],
    lowerarm_r: [-8 * D, 0, 0],
    thigh_l: [2 * D, 0, -3 * D],
    shin_l: [0, 0, 0],
    foot_l: [-2 * D, 0, 0],
    thigh_r: [2 * D, 0, 3 * D],
    shin_r: [0, 0, 0],
    foot_r: [-2 * D, 0, 0],
  },
};

const SIT_THIGH = -86 * D;
const SIT_SHIN = 86 * D;
const SIT_FOOT = -(SIT_THIGH + SIT_SHIN);

const SIT: Pose = {
  hipsY: stanceReach(SIT_THIGH, SIT_SHIN, SIT_FOOT) - PLANT,
  hipsX: 0,
  rot: {
    torso: [6 * D, 0, 0],
    upperarm_l: [-12 * D, 0, 10 * D],
    lowerarm_l: [-40 * D, 0, 0],
    upperarm_r: [-12 * D, 0, -10 * D],
    lowerarm_r: [-40 * D, 0, 0],
    thigh_l: [SIT_THIGH, 0, -4 * D],
    shin_l: [SIT_SHIN, 0, 0],
    foot_l: [SIT_FOOT, 0, 0],
    thigh_r: [SIT_THIGH, 0, 4 * D],
    shin_r: [SIT_SHIN, 0, 0],
    foot_r: [SIT_FOOT, 0, 0],
  },
};

const SQUAT_THIGH = -52 * D;
const SQUAT_SHIN = 58 * D;
const SQUAT_FOOT = -(SQUAT_THIGH + SQUAT_SHIN);

const SQUAT: Pose = {
  hipsY: stanceReach(SQUAT_THIGH, SQUAT_SHIN, SQUAT_FOOT) - PLANT,
  hipsX: 0,
  rot: {
    torso: [12 * D, 0, 0],
    upperarm_l: [8 * D, 0, 10 * D],
    lowerarm_l: [-16 * D, 0, 0],
    upperarm_r: [8 * D, 0, -10 * D],
    lowerarm_r: [-16 * D, 0, 0],
    thigh_l: [SQUAT_THIGH, 0, -4 * D],
    shin_l: [SQUAT_SHIN, 0, 0],
    foot_l: [SQUAT_FOOT, 0, 0],
    thigh_r: [SQUAT_THIGH, 0, 4 * D],
    shin_r: [SQUAT_SHIN, 0, 0],
    foot_r: [SQUAT_FOOT, 0, 0],
  },
};

const WAVE_UP: Pose = {
  ...STAND,
  rot: {
    ...STAND.rot,
    upperarm_r: [-25 * D, 0, -110 * D],
    lowerarm_r: [0, 0, -35 * D],
    head: [0, 12 * D, -6 * D],
  },
};

const WAVE_OUT: Pose = {
  ...WAVE_UP,
  rot: {
    ...WAVE_UP.rot,
    lowerarm_r: [0, 0, -8 * D],
  },
};

const PULL_REACH: Pose = {
  ...STAND,
  rot: {
    ...STAND.rot,
    torso: [-6 * D, 0, 0],
    head: [22 * D, 0, 0],
    upperarm_r: [-18 * D, 0, -158 * D],
    lowerarm_r: [8 * D, 0, -12 * D],
  },
};

const PULL_YANK: Pose = {
  ...PULL_REACH,
  hipsY: HIP_HEIGHT + 0.03,
  rot: {
    ...PULL_REACH.rot,
    torso: [4 * D, 0, 0],
    head: [16 * D, 0, 0],
    upperarm_r: [-12 * D, 0, -128 * D],
    lowerarm_r: [4 * D, 0, -28 * D],
  },
};

const CHAIR_GRIP: Pose = {
  ...STAND,
  rot: {
    ...STAND.rot,
    torso: [12 * D, 0, 0],
    head: [6 * D, 0, 0],
    upperarm_l: [-28 * D, 4 * D, 12 * D],
    lowerarm_l: [-72 * D, 0, 8 * D],
    upperarm_r: [-28 * D, -4 * D, -12 * D],
    lowerarm_r: [-72 * D, 0, -8 * D],
  },
};

const CHAIR_PUSH: Pose = {
  ...CHAIR_GRIP,
  rot: {
    ...CHAIR_GRIP.rot,
    torso: [18 * D, 0, 0],
    head: [8 * D, 0, 0],
    upperarm_l: [-34 * D, 2 * D, 10 * D],
    lowerarm_l: [-78 * D, 0, 6 * D],
    upperarm_r: [-34 * D, -2 * D, -10 * D],
    lowerarm_r: [-78 * D, 0, -6 * D],
  },
};

const CHAIR_TWIST: Pose = {
  ...CHAIR_GRIP,
  rot: {
    ...CHAIR_GRIP.rot,
    torso: [14 * D, 10 * D, 0],
    head: [6 * D, 8 * D, 0],
    upperarm_l: [-22 * D, 8 * D, 14 * D],
    lowerarm_l: [-68 * D, 0, 10 * D],
    upperarm_r: [-36 * D, -6 * D, -8 * D],
    lowerarm_r: [-80 * D, 0, -4 * D],
  },
};

const KICK_WIND: Pose = overlay(
  STAND,
  {
    torso: [8 * D, -12 * D, 6 * D],
    head: [4 * D, -10 * D, 0],
    thigh_r: [-16 * D, 0, 6 * D],
    shin_r: [78 * D, 0, 0],
    foot_r: [-10 * D, 0, 0],
    thigh_l: [8 * D, 0, -5 * D],
    shin_l: [8 * D, 0, 0],
    upperarm_l: [14 * D, 0, 22 * D],
    upperarm_r: [-16 * D, 0, -18 * D],
  },
  { hipsY: HIP_HEIGHT - PLANT - 0.03, hipsX: -3 * D },
);

const KICK_HIT: Pose = overlay(
  STAND,
  {
    torso: [12 * D, 10 * D, -6 * D],
    head: [6 * D, 10 * D, 0],
    thigh_r: [-82 * D, 0, 6 * D],
    shin_r: [8 * D, 0, 0],
    foot_r: [10 * D, 0, 0],
    thigh_l: [10 * D, 0, -6 * D],
    shin_l: [10 * D, 0, 0],
    upperarm_l: [-18 * D, 0, 16 * D],
    lowerarm_l: [-12 * D, 0, 0],
    upperarm_r: [22 * D, 0, -26 * D],
    lowerarm_r: [-16 * D, 0, 0],
  },
  { hipsY: HIP_HEIGHT - PLANT - 0.012, hipsX: 4 * D },
);

const GLARE: Pose = overlay(
  STAND,
  {
    torso: [8 * D, 0, 0],
    neck: [6 * D, 0, 0],
    head: [6 * D, 3 * D, -4 * D],
    upperarm_l: [-22 * D, 8 * D, 16 * D],
    lowerarm_l: [-98 * D, 0, 8 * D],
    hand_l: [0, 0, 10 * D],
    upperarm_r: [-22 * D, -8 * D, -16 * D],
    lowerarm_r: [-98 * D, 0, -8 * D],
    hand_r: [0, 0, -10 * D],
    thigh_l: [8 * D, 0, -7 * D],
    shin_l: [6 * D, 0, 0],
    thigh_r: [4 * D, 0, 7 * D],
  },
  { hipsY: HIP_HEIGHT - PLANT - 0.018, hipsX: 4 * D },
);

const SIT_GLARE = overlay(SIT, {
  torso: [10 * D, 0, 0],
  neck: [6 * D, 0, 0],
  head: [8 * D, 4 * D, -4 * D],
  upperarm_l: [-22 * D, 8 * D, 16 * D],
  lowerarm_l: [-98 * D, 0, 8 * D],
  hand_l: [0, 0, 10 * D],
  upperarm_r: [-22 * D, -8 * D, -16 * D],
  lowerarm_r: [-98 * D, 0, -8 * D],
  hand_r: [0, 0, -10 * D],
});

function overlay(base: Pose, rot: JointMap, extra?: Partial<Omit<Pose, "rot">>): Pose {
  return { ...base, ...extra, rot: { ...base.rot, ...rot } };
}

function withBreath(base: Pose, inhale: number): Pose {
  const t = base.rot.torso ?? [0, 0, 0];
  const n = base.rot.neck ?? [0, 0, 0];
  const h = base.rot.head ?? [0, 0, 0];
  const ul = base.rot.upperarm_l ?? [0, 0, 0];
  const ur = base.rot.upperarm_r ?? [0, 0, 0];
  return overlay(base, {
    torso: [t[0] + 2.4 * D * inhale, t[1], t[2]],
    neck: [n[0] + 1.2 * D * inhale, n[1], n[2]],
    head: [h[0] - 0.8 * D * inhale, h[1], h[2]],
    upperarm_l: [ul[0], ul[1], ul[2] + 3.5 * D * inhale],
    upperarm_r: [ur[0], ur[1], ur[2] - 3.5 * D * inhale],
  });
}

function breathCycle(base: Pose, duration: number, period = 4.6): PoseKey[] {
  const pairs: [number, Pose][] = [[0, withBreath(base, 0)]];
  let t = period / 2;
  let inhale = true;
  while (t < duration - 0.02) {
    pairs.push([t, withBreath(base, inhale ? 1 : 0)]);
    inhale = !inhale;
    t += period / 2;
  }
  pairs.push([duration, withBreath(base, 0)]);
  return keys(pairs);
}

const IDLE_LEFT = overlay(
  STAND,
  {
    torso: [3 * D, 5 * D, -2 * D],
    neck: [2 * D, 4 * D, 0],
    head: [3 * D, 10 * D, 0],
    upperarm_l: [6 * D, 0, 16 * D],
    lowerarm_l: [-12 * D, 0, 0],
    upperarm_r: [-4 * D, 0, -10 * D],
    thigh_l: [6 * D, 0, -5 * D],
    thigh_r: [0, 0, 4 * D],
  },
  { hipsX: 3.5 * D },
);

const IDLE_BREATH = overlay(STAND, {
  torso: [4 * D, 0, 0],
  neck: [2 * D, 0, 0],
  head: [2 * D, -4 * D, 0],
  upperarm_l: [2 * D, 0, 14 * D],
  upperarm_r: [2 * D, 0, -14 * D],
});

const IDLE_RIGHT = overlay(
  STAND,
  {
    torso: [2 * D, -5 * D, 2 * D],
    neck: [1 * D, -5 * D, 0],
    head: [2 * D, -8 * D, 0],
    upperarm_l: [-2 * D, 0, 10 * D],
    upperarm_r: [4 * D, 0, -16 * D],
    lowerarm_r: [-12 * D, 0, 0],
    thigh_l: [0, 0, -4 * D],
    thigh_r: [6 * D, 0, 5 * D],
  },
  { hipsX: -3.5 * D },
);

const FIDGET_SHIFT = overlay(
  STAND,
  {
    torso: [4 * D, -8 * D, 3 * D],
    head: [4 * D, 14 * D, 0],
    upperarm_l: [8 * D, 0, 18 * D],
    lowerarm_l: [-18 * D, 0, 0],
    thigh_l: [8 * D, 0, -6 * D],
    thigh_r: [-2 * D, 0, 4 * D],
  },
  { hipsX: 4 * D },
);

const FIDGET_SCRATCH = overlay(STAND, {
  torso: [6 * D, -10 * D, 0],
  neck: [8 * D, -8 * D, 4 * D],
  head: [10 * D, -16 * D, 8 * D],
  upperarm_r: [-42 * D, 18 * D, -100 * D],
  lowerarm_r: [-78 * D, 0, -18 * D],
  hand_r: [0, 0, -12 * D],
  upperarm_l: [8 * D, 0, 14 * D],
});

const LOOK = overlay(STAND, {
  torso: [3 * D, 0, 0],
  neck: [8 * D, 0, 0],
  head: [6 * D, 0, 0],
  upperarm_l: [-2 * D, 0, 12 * D],
  upperarm_r: [-2 * D, 0, -12 * D],
});

const SHRUG = overlay(STAND, {
  torso: [6 * D, 0, 0],
  neck: [4 * D, 0, 0],
  head: [4 * D, 0, -14 * D],
  upperarm_l: [12 * D, 0, 82 * D],
  lowerarm_l: [8 * D, 0, 38 * D],
  upperarm_r: [12 * D, 0, -82 * D],
  lowerarm_r: [8 * D, 0, -38 * D],
});

const SIT_LOOK = overlay(SIT, {
  torso: [8 * D, 8 * D, 0],
  neck: [8 * D, 10 * D, 0],
  head: [10 * D, 28 * D, 0],
  upperarm_l: [-8 * D, 0, 12 * D],
});

const SIT_SHIFT = overlay(
  SIT,
  {
    torso: [8 * D, -8 * D, 3 * D],
    neck: [2 * D, -10 * D, 0],
    head: [4 * D, -16 * D, 0],
    upperarm_l: [-6 * D, 0, 14 * D],
    upperarm_r: [-18 * D, 0, -8 * D],
    lowerarm_r: [-48 * D, 0, 0],
  },
  { hipsX: 2 * D },
);

const SIT_FIDGET = overlay(SIT, {
  torso: [10 * D, 6 * D, 0],
  neck: [4 * D, 8 * D, 0],
  head: [6 * D, 18 * D, 4 * D],
  upperarm_r: [-28 * D, 8 * D, -70 * D],
  lowerarm_r: [-55 * D, 0, -10 * D],
  upperarm_l: [-8 * D, 0, 12 * D],
});

const TURN_WINDUP: Pose = {
  hipsY: HIP_HEIGHT - 0.03,
  hipsX: 3 * D,
  rot: {
    ...STAND.rot,
    torso: [4 * D, 10 * D, -3 * D],
    head: [0, 18 * D, 0],
    thigh_l: [-12 * D, 8 * D, -4 * D],
    shin_l: [18 * D, 0, 0],
    foot_l: [-4 * D, 0, 0],
    thigh_r: [6 * D, -6 * D, 4 * D],
    shin_r: [8 * D, 0, 0],
    upperarm_l: [8 * D, 0, 14 * D],
    upperarm_r: [-10 * D, 0, -14 * D],
  },
};

const TURN_STEP: Pose = {
  hipsY: HIP_HEIGHT - 0.045,
  hipsX: 6 * D,
  rot: {
    torso: [6 * D, 22 * D, -4 * D],
    head: [4 * D, 28 * D, -2 * D],
    thigh_l: [-42 * D, 18 * D, -6 * D],
    shin_l: [50 * D, 0, 0],
    foot_l: [8 * D, 0, 0],
    thigh_r: [8 * D, -10 * D, 5 * D],
    shin_r: [10 * D, 0, 0],
    foot_r: [-6 * D, 0, 0],
    upperarm_l: [18 * D, 0, 16 * D],
    lowerarm_l: [-12 * D, 0, 0],
    upperarm_r: [-18 * D, 0, -16 * D],
    lowerarm_r: [-8 * D, 0, 0],
  },
};

const TURN_SETTLE: Pose = {
  hipsY: HIP_HEIGHT - 0.02,
  hipsX: 2 * D,
  rot: {
    ...STAND.rot,
    torso: [2 * D, 8 * D, 0],
    head: [0, 6 * D, 0],
    thigh_l: [4 * D, 4 * D, -3 * D],
    thigh_r: [-8 * D, -8 * D, 3 * D],
    shin_r: [16 * D, 0, 0],
    upperarm_l: [4 * D, 0, 12 * D],
    upperarm_r: [-4 * D, 0, -12 * D],
  },
};

const TURN_SWAP: Partial<Record<JointId, JointId>> = {
  upperarm_l: "upperarm_r",
  upperarm_r: "upperarm_l",
  lowerarm_l: "lowerarm_r",
  lowerarm_r: "lowerarm_l",
  hand_l: "hand_r",
  hand_r: "hand_l",
  thigh_l: "thigh_r",
  thigh_r: "thigh_l",
  shin_l: "shin_r",
  shin_r: "shin_l",
  foot_l: "foot_r",
  foot_r: "foot_l",
};

function mirrorPose(pose: Pose): Pose {
  const rot: JointMap = {};
  for (const id of Object.keys(pose.rot) as JointId[]) {
    const e = pose.rot[id];
    if (!e) continue;
    const dest = TURN_SWAP[id] ?? id;
    rot[dest] = [e[0], -e[1], -e[2]];
  }
  return {
    hipsY: pose.hipsY,
    hipsX: pose.hipsX != null ? -pose.hipsX : undefined,
    rot,
    stance: pose.stance === "l" ? "r" : pose.stance === "r" ? "l" : pose.stance,
  };
}

function keys(pairs: [number, Pose][]): PoseKey[] {
  return pairs.map(([t, pose]) => ({ t, pose }));
}

const TURN_LEFT_KEYS = keys([
  [0, STAND],
  [0.12, TURN_WINDUP],
  [0.32, TURN_STEP],
  [0.5, TURN_SETTLE],
  [0.72, STAND],
]);

const TURN_RIGHT_KEYS = TURN_LEFT_KEYS.map((key) => ({
  t: key.t,
  pose: mirrorPose(key.pose),
}));

export const STILL_DURATION = 18;
export const WALK_DURATION = 1.05;
export const WALK_HALF_STRIDE = 0.26;
export const TURN_DURATION = 0.72;
export const SIT_DURATION = 0.85;
export const STAND_DURATION = 0.75;

export const CLIPS: Record<string, ClipDef> = {
  Stand_Still: { kind: "keys", duration: STILL_DURATION, keys: breathCycle(STAND, STILL_DURATION) },
  Sitting_Still: { kind: "keys", duration: STILL_DURATION, keys: breathCycle(SIT, STILL_DURATION, 5.2) },
  Living_Idle: {
    kind: "keys",
    duration: 6,
    keys: keys([
      [0, STAND],
      [1.5, IDLE_LEFT],
      [3, IDLE_BREATH],
      [4.6, IDLE_RIGHT],
      [6, STAND],
    ]),
  },
  Fidget: {
    kind: "keys",
    duration: 2.15,
    keys: keys([
      [0, STAND],
      [0.28, FIDGET_SHIFT],
      [0.7, FIDGET_SCRATCH],
      [1.15, FIDGET_SCRATCH],
      [1.55, FIDGET_SHIFT],
      [2.15, STAND],
    ]),
  },
  Look_At_User: {
    kind: "keys",
    duration: 2.2,
    keys: keys([
      [0, STAND],
      [0.36, LOOK],
      [1.55, LOOK],
      [2.2, STAND],
    ]),
  },
  Shrug: {
    kind: "keys",
    duration: 1.45,
    keys: keys([
      [0, STAND],
      [0.22, SHRUG],
      [0.85, SHRUG],
      [1.45, STAND],
    ]),
  },
  Sitting_Idle: {
    kind: "keys",
    duration: 5.4,
    keys: keys([
      [0, SIT],
      [1.3, SIT_SHIFT],
      [2.6, SIT],
      [3.8, SIT_LOOK],
      [5.4, SIT],
    ]),
  },
  Sitting_Look: {
    kind: "keys",
    duration: 1.8,
    keys: keys([
      [0, SIT],
      [0.3, SIT_LOOK],
      [1.25, SIT_LOOK],
      [1.8, SIT],
    ]),
  },
  Sitting_Fidget: {
    kind: "keys",
    duration: 2,
    keys: keys([
      [0, SIT],
      [0.28, SIT_FIDGET],
      [1.1, SIT_FIDGET],
      [2, SIT],
    ]),
  },
  Sitting_Glaring: {
    kind: "keys",
    duration: 1.75,
    keys: keys([
      [0, SIT],
      [0.28, SIT_GLARE],
      [1.35, SIT_GLARE],
      [1.75, SIT],
    ]),
  },
  Walk_Loop: { kind: "walk", duration: WALK_DURATION },
  Sitting_Enter: {
    kind: "keys",
    duration: SIT_DURATION,
    keys: keys([
      [0, STAND],
      [0.28, SQUAT],
      [SIT_DURATION, SIT],
    ]),
  },
  Sitting_Exit: {
    kind: "keys",
    duration: STAND_DURATION,
    keys: keys([
      [0, SIT],
      [0.18, SIT],
      [0.48, SQUAT],
      [STAND_DURATION, STAND],
    ]),
  },
  Waving: {
    kind: "keys",
    duration: 1.55,
    keys: keys([
      [0, STAND],
      [0.28, WAVE_UP],
      [0.5, WAVE_OUT],
      [0.72, WAVE_UP],
      [0.94, WAVE_OUT],
      [1.16, WAVE_UP],
      [1.55, STAND],
    ]),
  },
  Pull_Cord: {
    kind: "keys",
    duration: 1.28,
    keys: keys([
      [0, STAND],
      [0.32, PULL_REACH],
      [0.52, PULL_YANK],
      [0.72, PULL_REACH],
      [1.28, STAND],
    ]),
  },
  Chair_Grip: {
    kind: "keys",
    duration: 0.55,
    keys: keys([
      [0, STAND],
      [0.55, CHAIR_GRIP],
    ]),
  },
  Chair_Push: {
    kind: "keys",
    duration: 0.7,
    keys: keys([
      [0, CHAIR_GRIP],
      [0.35, CHAIR_PUSH],
      [0.7, CHAIR_GRIP],
    ]),
  },
  Chair_Move: {
    kind: "keys",
    duration: 0.9,
    keys: keys([
      [0, CHAIR_GRIP],
      [0.45, CHAIR_TWIST],
      [0.9, CHAIR_GRIP],
    ]),
  },
  Chair_Kick: {
    kind: "keys",
    duration: 0.78,
    keys: keys([
      [0, STAND],
      [0.22, KICK_WIND],
      [0.34, KICK_HIT],
      [0.48, KICK_HIT],
      [0.78, STAND],
    ]),
  },
  Glaring: {
    kind: "keys",
    duration: 1.75,
    keys: keys([
      [0, STAND],
      [0.28, GLARE],
      [1.35, GLARE],
      [1.75, STAND],
    ]),
  },
  Turn_Left: { kind: "keys", duration: TURN_DURATION, keys: TURN_LEFT_KEYS },
  Turn_Right: { kind: "keys", duration: TURN_DURATION, keys: TURN_RIGHT_KEYS },
};

/** Vertical reach of a hanging leg, measured under the ankle. */
function stanceReach(thigh: number, shin: number, foot: number) {
  return (
    BODY.thigh.h * Math.cos(thigh) +
    BODY.shin.h * Math.cos(thigh + shin) +
    BODY.foot.h * Math.cos(thigh + shin + foot)
  );
}

/** Thigh angle that puts the flat sole at a given forward offset from the hip. */
function thighForSoleZ(soleZ: number, shin: number) {
  const ankleZ = soleZ - BODY.foot.d * 0.22;
  const a = BODY.thigh.h + BODY.shin.h * Math.cos(shin);
  const b = BODY.shin.h * Math.sin(shin);
  const reach = Math.hypot(a, b);
  const clamped = Math.min(reach * 0.98, Math.max(-reach * 0.98, -ankleZ));
  return Math.asin(clamped / reach) - Math.atan2(b, a);
}

export function walkPose(phase: number): Pose {
  const twoPi = Math.PI * 2;
  const p = ((phase % twoPi) + twoPi) % twoPi;
  const rightStance = p < Math.PI;
  const u = (rightStance ? p : p - Math.PI) / Math.PI;
  const swing = Math.sin(p);
  const air = Math.sin(u * Math.PI) ** 1.15;
  const stanceZ = WALK_HALF_STRIDE * (1 - 2 * u);
  const swingZ = -stanceZ;
  const stanceShin = 8 * D;
  const swingShin = 8 * D + air * 42 * D;
  const shinL = rightStance ? swingShin : stanceShin;
  const shinR = rightStance ? stanceShin : swingShin;
  const thighL = thighForSoleZ(rightStance ? swingZ : stanceZ, shinL);
  const thighR = thighForSoleZ(rightStance ? stanceZ : swingZ, shinR);
  const footL = -(thighL + shinL) - (rightStance ? air * 12 * D : 0);
  const footR = -(thighR + shinR) - (rightStance ? 0 : air * 12 * D);
  const planted = rightStance
    ? stanceReach(thighR, shinR, footR)
    : stanceReach(thighL, shinL, footL);
  const bob = Math.sin(u * Math.PI) * 0.012;
  return {
    hipsY: planted - PLANT - bob,
    hipsX: Math.cos(p * 2) * 2.2 * D,
    stance: rightStance ? "r" : "l",
    rot: {
      torso: [3 * D, swing * 7 * D, swing * 2.5 * D],
      neck: [0, -swing * 3 * D, 0],
      head: [2 * D, -swing * 6 * D, 0],
      thigh_l: [thighL, 0, -2 * D],
      shin_l: [shinL, 0, 0],
      foot_l: [footL, 0, 0],
      thigh_r: [thighR, 0, 2 * D],
      shin_r: [shinR, 0, 0],
      foot_r: [footR, 0, 0],
      upperarm_l: [-swing * 22 * D, 0, 10 * D],
      lowerarm_l: [-14 * D - Math.max(0, -swing) * 18 * D, 0, 0],
      upperarm_r: [swing * 22 * D, 0, -10 * D],
      lowerarm_r: [-14 * D - Math.max(0, swing) * 18 * D, 0, 0],
    },
  };
}

export function mergePose(base: Pose, overlay: Pose): Pose {
  return {
    hipsY: overlay.hipsY ?? base.hipsY,
    hipsX: overlay.hipsX ?? base.hipsX,
    rot: { ...base.rot, ...overlay.rot },
  };
}

export function sampleKeys(clip: Extract<ClipDef, { kind: "keys" }>, time: number): Pose {
  const keys = clip.keys;
  if (keys.length === 0) return STAND;
  if (time <= keys[0].t) return mergePose(STAND, keys[0].pose);
  const last = keys[keys.length - 1];
  if (time >= last.t) return mergePose(STAND, last.pose);
  let i = 1;
  while (i < keys.length && time > keys[i].t) i += 1;
  const a = keys[i - 1];
  const b = keys[i];
  const u = (time - a.t) / Math.max(1e-5, b.t - a.t);
  return lerpPose(mergePose(STAND, a.pose), mergePose(STAND, b.pose), smooth(u));
}

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const rot: JointMap = { ...a.rot };
  const ids = new Set([...Object.keys(a.rot), ...Object.keys(b.rot)]) as Set<JointId>;
  for (const id of ids) {
    const ae = a.rot[id] ?? [0, 0, 0];
    const be = b.rot[id] ?? [0, 0, 0];
    rot[id] = [
      ae[0] + (be[0] - ae[0]) * t,
      ae[1] + (be[1] - ae[1]) * t,
      ae[2] + (be[2] - ae[2]) * t,
    ];
  }
  return {
    hipsY: (a.hipsY ?? HIP_HEIGHT) + ((b.hipsY ?? HIP_HEIGHT) - (a.hipsY ?? HIP_HEIGHT)) * t,
    hipsX: (a.hipsX ?? 0) + ((b.hipsX ?? 0) - (a.hipsX ?? 0)) * t,
    rot,
  };
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}
