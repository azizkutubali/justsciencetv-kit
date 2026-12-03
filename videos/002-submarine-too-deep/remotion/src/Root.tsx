import { Composition } from "remotion";
import { Video, FPS, TOTAL_FRAMES } from "./Video";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="Clean"
    component={Video}
    defaultProps={{ noCaptions: true }}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={TOTAL_FRAMES}
  />
  <Composition
    id="Video"
    component={Video}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={TOTAL_FRAMES}
  />
  </>
);
