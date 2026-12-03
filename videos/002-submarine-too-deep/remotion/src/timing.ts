import spec from "./scenes.json";
export const FPS = 30;
// Frames from scene start at which a spoken word begins (first match at or after 'after' seconds).
export const wordF = (sceneId: string, word: string): number => {
  const s = spec.scenes.find((x) => x.id === sceneId)!;
  const w = (s.captions as { word: string; start: number }[]).find((c) =>
    c.word.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(word.toLowerCase()),
  );
  return w ? Math.round((w.start - s.start) * FPS) : 0;
};
