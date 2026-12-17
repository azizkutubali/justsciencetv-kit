export const TOTAL_FRAMES = 733;
export const CHAPTER_STARTS: Array<{n: number; title: string; from: number}> = [
  {n: 1, title: "The Four Minutes", from: 82},
];
export type Sentence = {id: string; chapter: number; from: number; to: number; text: string};
export const SENTENCES: Sentence[] = [
  {id: "S01", chapter: 1, from: 82, to: 269, text: "At ten past two in the morning, by the plane's own clock, over the Atlantic, a working airliner lost its speed readings."},
  {id: "S02", chapter: 1, from: 275, to: 368, text: "Four minutes later, two hundred and twenty-eight people were gone."},
  {id: "S03", chapter: 1, from: 374, to: 435, text: "Here is what makes it hard to believe."},
  {id: "S04", chapter: 1, from: 441, to: 511, text: "No engine failed, and no wing broke."},
  {id: "S05", chapter: 1, from: 517, to: 584, text: "The storm did not tear the plane apart."},
  {id: "S06", chapter: 1, from: 590, to: 679, text: "So how does a plane that is not broken fall out of the sky?"},
];
