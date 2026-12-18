export const CLIP = {
  idle: "Living_Idle",
  still: "Stand_Still",
  fidget: "Fidget",
  walk: "Walk_Loop",
  sit: "Sitting_Enter",
  sitIdle: "Sitting_Idle",
  sitStill: "Sitting_Still",
  sitFidget: "Sitting_Fidget",
  sitLook: "Sitting_Look",
  sitGlare: "Sitting_Glaring",
  stand: "Sitting_Exit",
  wave: "Waving",
  glare: "Glaring",
  look: "Look_At_User",
  emote: "Shrug",
  pull: "Pull_Cord",
  grip: "Chair_Grip",
  chairPush: "Chair_Push",
  chairMove: "Chair_Move",
  chairKick: "Chair_Kick",
  turnLeft: "Turn_Left",
  turnRight: "Turn_Right",
} as const;

export const HOLD_START = { hold: "start" as const };
export const HOLD_END = { hold: "end" as const };

export type ClipId = (typeof CLIP)[keyof typeof CLIP];
