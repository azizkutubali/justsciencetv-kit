import React from "react";
import { C } from "./theme";
import { Frame, Bg, Film, Packet, Flash, Arrow } from "./Parts";

// Thumbnail art: subject on the right half (text goes on the left via tools/make_thumbnail.py).
export const Thumb: React.FC = () => (
  <div style={{ width: 1920, height: 1080, background: C.bg }}>
    <Frame>
      <Bg f={0} />
      <Film x={1080} y={300} w={700} h={480} on={1} />
      <Flash x={1430} y={540} r={420} a={0.55} />
      <Packet cx={1500} y={440} color={C.violet} amp={70} w={170} width={14} />
      <Arrow x={1900} y={440} dir={1} color={C.violet} s={1.4} />
      <Packet cx={1360} y={660} color={C.lime} amp={70} len={80} w={170} width={14} flip />
      <Arrow x={980} y={660} dir={-1} color={C.lime} s={1.4} />
    </Frame>
  </div>
);
