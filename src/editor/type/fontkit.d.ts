declare module "fontkit" {
  export function create(data: Uint8Array): {
    familyName: string;
    copyright?: string;
    "OS/2": { usWeightClass: number };
    variationAxes: { wght?: { min: number; max: number } };
    hasGlyphForCodePoint(n: number): boolean;
  };
}
