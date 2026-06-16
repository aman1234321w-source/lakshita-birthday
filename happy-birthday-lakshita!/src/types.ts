export interface Candle {
  id: number;
  active: boolean;
  color: string;
  height: number;
  xOffset: number; // custom horizontal alignment inside cake
}

export interface Wish {
  id: string;
  name: string;
  message: string;
  date: string;
  avatarBg: string;
}

export interface Balloon {
  id: number;
  x: number; // percentage width
  color: string;
  speed: number; // seconds to float
  size: number; // pixel width
  swayFreq: number; // frequency of sine sway
  swayAmp: number; // sway amplitude in pixels
  popped: boolean;
  emoji: string;
}

export interface Sparkle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  angle: number;
  velocity: number;
  decay: number;
  alpha: number;
}
