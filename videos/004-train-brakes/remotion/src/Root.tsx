import { Composition } from "remotion";
import { Video, FPS } from "./Video";
import { TOTAL_FRAMES } from "./state";
import { Pilot } from "./Pilot";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Video" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL_FRAMES} />
    <Composition id="Pilot" component={Pilot} width={1080} height={1920} fps={FPS} durationInFrames={600} />
  </>
);
