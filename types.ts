export interface Cell {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  name: string;
  dataUrl: string | null;
}

export type TransparencyMode = 'outer' | 'all';

export interface AppSettings {
  // Grid generation
  cols: number;
  rows: number;
  
  // Image Processing
  enableTransparent: boolean;
  targetColor: string;
  tolerance: number; // 0-100
  mode: TransparencyMode;
  smoothEdges: boolean;
  
  // Output
  outputWidth: number;
  outputHeight: number;
}

export interface DragState {
  type: 'move' | 'resize' | 'create';
  cellId?: number;
  startX: number;
  startY: number;
  initialCell?: Cell;
}

export interface PresetSize {
  label: string;
  w: number;
  h: number;
  desc: string;
}