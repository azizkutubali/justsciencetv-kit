import { Composition, Still } from "remotion";
import { CoverArt } from "./CoverArt";
import { Video, FPS, TOTAL_FRAMES } from "./Video";

export const RemotionRoot: React.FC = () => (
  <>
  <Still id="CoverArt" component={CoverArt} width={1080} height={1920} />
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
