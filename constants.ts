import { AppSettings, PresetSize } from "./types";

export const PRESET_SIZES: PresetSize[] = [
  { label: "メイン画像", w: 240, h: 240, desc: "1個 (必須)" },
  { label: "スタンプ画像", w: 370, h: 320, desc: "8~40個 (最大)" },
  { label: "トークルームタブ", w: 96, h: 74, desc: "1個 (必須)" },
];

export const DEFAULT_SETTINGS: AppSettings = {
  cols: 4,
  rows: 3,
  enableTransparent: true,
  targetColor: "#FFFFFF",
  tolerance: 10,
  mode: "outer",
  smoothEdges: true,
  outputWidth: 370,
  outputHeight: 320,
};