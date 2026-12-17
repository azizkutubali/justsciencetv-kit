// Separate entry so the video's own Root is left untouched.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Thumb16x9, Thumb9x16 } from "./Thumb16x9";

registerRoot(() => (
  <>
    <Composition id="Thumb16x9" component={Thumb16x9} width={1920} height={1080} fps={30} durationInFrames={1} />
    <Composition id="Thumb9x16" component={Thumb9x16} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
));
