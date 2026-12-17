import type {ShotDef, BgSpec, FootageSpec} from '../../common';
import {EV} from './events';
import {Night, Pitot, Tape, Gone, Whole, Storm, Falling} from './shots';
export const SHOTS_G1: ShotDef[] = [
  {id: 'G1-night', from: 1, to: EV.over - 1, Comp: Night},
  {id: 'G1-pitot', from: EV.over, to: EV.lost - 1, Comp: Pitot},
  {id: 'G1-tape', from: EV.lost, to: EV.s2 - 1, Comp: Tape},
  {id: 'G1-gone', from: EV.s2, to: EV.s4 - 1, Comp: Gone},
  {id: 'G1-whole', from: EV.s4, to: EV.s5 - 1, Comp: Whole},
  {id: 'G1-storm', from: EV.s5, to: EV.s6 - 1, Comp: Storm},
  {id: 'G1-fall', from: EV.s6, to: EV.total, Comp: Falling},
];
export const BG_G1: BgSpec[] = [];
export const FOOTAGE_G1: FootageSpec[] = [];
