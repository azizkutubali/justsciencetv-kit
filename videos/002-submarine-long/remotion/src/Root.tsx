import { Composition } from "remotion";
import { Video, FPS, TOTAL_FRAMES } from "./Video";
import { Thumb } from "./Thumb";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Video" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL_FRAMES} defaultProps={{ noCaptions: false, music: false }} />
    <Composition id="NoCaptions" component={Video} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL_FRAMES} defaultProps={{ noCaptions: true, music: false }} />
    <Composition id="Thumbnail" component={Thumb} width={1920} height={1080} fps={FPS} durationInFrames={1} />
  </>
);
