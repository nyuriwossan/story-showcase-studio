export type Pose = { x: number; y: number; size: number; turn: number };
export type Pair = [Pose, Pose];
export const initialPair = (): Pair => [
  { x: 158, y: 272, size: 0.7, turn: 0 },
  { x: 180, y: 514, size: 1, turn: 0 },
];
export const boxes = [
  [336, 336],
  [160, 64],
];
export type Sink = {
  change: (pair: Pair) => void;
  selected: (ids: number[]) => void;
  multiple: () => boolean;
};
export type Adapter = {
  sync: (pair: Pair) => void;
  destroy: () => void;
  bytes: () => number;
};
export const color = "#56f3d8";
export function pick(ids: number[], index: number, multi: boolean) {
  if (index < 0) return [];
  if (!multi) return [index];
  return ids.includes(index) ? ids : ids.concat(index);
}
export function rotate(x: number, y: number, a: number) {
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
}
