import { Composition } from "remotion";
import { Video, FPS, TOTAL_FRAMES } from "./Video";
import { Opening, OPENING_FRAMES } from "./Opening";
import { Full, FULL_FRAMES } from "./Full";
import { Thumb } from "./Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Video" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL_FRAMES} />
    <Composition id="Opening" component={Opening} width={1920} height={1080} fps={FPS} durationInFrames={OPENING_FRAMES} />
    <Composition id="Full" component={Full} width={1920} height={1080} fps={FPS} durationInFrames={FULL_FRAMES} />
    <Composition id="Thumb" component={Thumb} width={1920} height={1080} fps={FPS} durationInFrames={1} defaultProps={{ v: "a" as "a" | "b" | "c" }} />
  </>
);
