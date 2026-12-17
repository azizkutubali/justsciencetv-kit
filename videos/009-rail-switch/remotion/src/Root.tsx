import { Composition } from "remotion";
import { Video, FPS, TOTAL_FRAMES } from "./Video";
import { CoverArt } from "./Cover";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Video" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL_FRAMES} />
    <Composition id="CoverArt" component={CoverArt} width={1080} height={1920} fps={FPS} durationInFrames={1} />
  </>
);
