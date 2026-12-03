import { Composition } from "remotion";
import { ElevatorShort, FPS, TOTAL_FRAMES } from "./ElevatorShort";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ElevatorShort"
      component={ElevatorShort}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={TOTAL_FRAMES}
    />
  );
};
