export const TOTAL_FRAMES = 643;
export const CHAPTER_STARTS: Array<{n: number; title: string; from: number}> = [];
export type Sentence = {id: string; chapter: number; from: number; to: number; text: string};
export const SENTENCES: Sentence[] = [
  {id: "S01", chapter: 1, from: 10, to: 197, text: "At ten past two in the morning, by the plane's own clock, over the Atlantic, a working airliner lost its speed readings."},
  {id: "S02", chapter: 1, from: 203, to: 296, text: "Four minutes later, two hundred and twenty-eight people were gone."},
  {id: "S03", chapter: 1, from: 302, to: 363, text: "Here is what makes it hard to believe."},
  {id: "S04", chapter: 1, from: 369, to: 439, text: "No engine failed, and no wing broke."},
  {id: "S05", chapter: 1, from: 445, to: 512, text: "The storm did not tear the plane apart."},
  {id: "S06", chapter: 1, from: 518, to: 607, text: "So how does a plane that is not broken fall out of the sky?"},
];
