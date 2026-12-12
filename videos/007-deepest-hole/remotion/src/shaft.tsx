// The thread that runs through the video: the same hole, scrolling to the depth the story has reached.
import React from "react";
import { interpolate } from "remotion";
import { Bit } from "./art";
import { B, C, Label, S, W, rand } from "./kit";

// [time, km]
const PATH: [number, number][] = [
  [B(16), 0.3], [B(21), 1.6], [B(26), 3], [B(35), 6], [B(36), 6.4], [B(43), 8.4], [B(46), 9.6], [B(49), 10.4],
  [B(52), 11.2], [W(52, "twelve") + 0.3, 12.1], [W(57, "broke"), 12.1], [W(57, "broke") + 1.6, 7], [B(61), 7], [W(62, "metres"), 12.262],
];
export const depthAt = (t: number) => interpolate(t, PATH.map((p) => p[0]), PATH.map((p) => p[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const KM = 300;
export const SHAFT_W = 560;

export const Shaft: React.FC<{ t: number }> = ({ t }) => {
  const d = depthAt(t);
  const bitY = 660;
  const y = (km: number) => bitY + (km - d) * KM;
  const spinning = t < B(21);
  const hot = interpolate(t, [B(63), B(65)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const layers = [C.clay, C.brown, "#7d4a2c", C.grey, "#5c3a33", "#453036", "#4f3038", "#3d2a33", "#4a3540", "#3a2830"];
  const scroll = d * KM;
  const x = 330;
  return (
    <g>
      <clipPath id="shaftclip"><rect x={0} y={0} width={SHAFT_W} height={1080} /></clipPath>
      <g clipPath="url(#shaftclip)">
        <rect width={SHAFT_W} height={1080} fill={C.plum2} />
        {layers.map((c, i) => <path key={i} d={`M-20 ${y(i * 1.6)} q140 -30 300 0 t300 0 V2600 H-20 Z`} fill={c} {...S} />)}
        {Array.from({ length: 40 }, (_, i) => {
          const py = ((rand(i) * 2400 - scroll) % 1300 + 1300) % 1300 - 100;
          const px = rand(i + 9) * 540;
          return Math.abs(px - x) < 90 || py < y(0) ? null : <circle key={i} cx={px} cy={py} r={8 + rand(i + 4) * 14} fill={rand(i + 2) > 0.5 ? "#8b7a70" : "#2f2328"} {...S} />;
        })}
        {hot > 0 && <rect y={Math.max(0, y(0))} width={SHAFT_W} height={1080} fill={C.orange} opacity={0.34 * hot} />}
        <rect x={x - 45} y={y(0)} width={90} height={Math.max(0, bitY + 30 - y(0))} fill={C.ink} />
        <rect x={x - 15} y={y(0)} width={30} height={Math.max(0, bitY - 40 - y(0))} fill={C.steel} />
        {Array.from({ length: 12 }, (_, i) => {
          const py = ((i * 110 - scroll * 1) % 1320 + 1320) % 1320 - 100;
          return py > y(0) && py < bitY - 60 ? <rect key={i} x={x - 22} y={py} width={44} height={14} rx={4} fill={C.steelD} {...S} /> : null;
        })}
        {spinning && Array.from({ length: 9 }, (_, i) => {
          const py = ((i * 120 + t * 260) % 1080);
          return py > y(0) && py < bitY - 60 ? <path key={i} d={`M${x - 15} ${py} l30 16`} stroke={C.mustard} strokeWidth={8} strokeLinecap="round" /> : null;
        })}
        <Bit x={x} y={bitY - 30} s={0.48} t={t} />
        {y(0) > -50 && (
          <g transform={`translate(0 ${y(0)})`}>
            <rect x={-20} y={-10} width={620} height={16} fill="#eef2fb" {...S} />
            <path d={`M${x - 70} -10 L${x - 26} -250 H${x + 26} L${x + 70} -10 M${x - 55} -90 H${x + 55} M${x - 38} -170 H${x + 38}`} fill="none" stroke={C.mustard} strokeWidth={10} />
          </g>
        )}
      </g>
      <path d={`M${SHAFT_W} 0 V1080`} stroke={C.ink} strokeWidth={14} />
      {/* depth gauge, 0 to 15 km */}
      <rect x={52} y={160} width={22} height={680} rx={11} fill={C.ink} />
      <rect x={56} y={164} width={14} height={Math.max(14, (d / 15) * 672)} rx={7} fill={C.mustard} />
      <circle cx={63} cy={164 + (d / 15) * 672} r={22} fill={C.mustard} {...S} />
      <Label x={96} y={182} text="0 km" size={34} anchor="start" />
      <Label x={96} y={850} text="target 15" size={34} anchor="start" />
      {t >= B(52) && (
        <g>
          <rect x={24} y={40} width={300} height={92} rx={20} fill={C.ink} opacity={0.88} stroke={C.mustard} strokeWidth={5} />
          <text x={174} y={108} textAnchor="middle" fontFamily="Fira Sans, sans-serif" fontWeight={900} fontSize={58} fill={C.mustard} style={{ fontVariantNumeric: "tabular-nums" }}>
            {d >= 12.25 ? "12,262 m" : `${d.toFixed(1)} km`}
          </text>
        </g>
      )}
    </g>
  );
};
