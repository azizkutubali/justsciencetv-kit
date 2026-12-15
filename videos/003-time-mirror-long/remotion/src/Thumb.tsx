import React from "react";
import { C } from "./theme";
import { Frame, Film, Packet, Flash, Arrow, Clock } from "./Parts";

// Thumbnail v2: tighter crop, plain background, clock for "time", red circle + arrow on the returning light.
export const Thumb: React.FC = () => (
  <div style={{ width: 1920, height: 1080, background: C.bg }}>
    <Frame>
      <rect width={1920} height={1080} fill="url(#bgg)" />
      <Clock x={1640} y={190} r={120} a={120} alpha={0.9} />
      <Film x={950} y={330} w={930} h={600} on={1} />
      <Flash x={1400} y={630} r={520} a={0.5} />
      <Packet cx={1450} y={500} color={C.violet} amp={85} w={190} width={17} />
      <Arrow x={1900} y={500} dir={1} color={C.violet} s={1.6} />
      <Packet cx={1330} y={790} color={C.lime} amp={85} len={80} w={190} width={17} flip />
      <Arrow x={890} y={790} dir={-1} color={C.lime} s={1.6} />
      {/* red circle around the light that turned back */}
      <ellipse cx={1180} cy={790} rx={360} ry={150} fill="none" stroke={C.red} strokeWidth={18} transform="rotate(-4 1180 790)" />
      {/* red arrow pointing at it from the text side */}
      <path d="M 660 990 Q 760 930 800 860" fill="none" stroke={C.red} strokeWidth={22} strokeLinecap="round" />
      <path d="M 770 850 L 830 835 L 815 895 Z" fill={C.red} />
    </Frame>
  </div>
);
