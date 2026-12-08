import type { FontStackRef } from "@hypit/media";
import type { Timeline } from "@hypit/timeline";
import type { SpatialFrame } from "@hypit/spatial";
import type { TemporalInstant, TemporalWindow } from "@hypit/temporal";
/** Every element the Reel accepts, with the attributes that make one reel differ from the next. */
export declare const itemFields: {
    readonly Shot: {
        readonly summary: "One picture. Lasts until the next Shot. look = statement | diagram | split | host.";
        readonly required: readonly ["look"];
        readonly optional: readonly ["tone", "heading", "sub", "left", "right", "slot"];
    };
    readonly Caption: {
        readonly summary: "One spoken phrase (2-4 words). Lasts until the next Caption; no text clears.";
        readonly required: readonly [];
        readonly optional: readonly ["text"];
    };
    readonly Tag: {
        readonly summary: "Top-left place/date tag with an optional badge. Lasts until the next Tag; no text clears.";
        readonly required: readonly [];
        readonly optional: readonly ["text", "badge"];
    };
    readonly Count: {
        readonly summary: "Top counter: value of total icons filled. Each Count updates it.";
        readonly required: readonly ["value", "of"];
        readonly optional: readonly ["label"];
    };
    readonly Measure: {
        readonly summary: "Dashed measurement line drawn on the current Shot. x, from, to in % of the canvas.";
        readonly required: readonly ["label"];
        readonly optional: readonly ["x", "from", "to"];
    };
    readonly Mark: {
        readonly summary: "Highlight ring on the current Shot (style=focus) or a warning cross (style=danger). x, y in %; size in px.";
        readonly required: readonly [];
        readonly optional: readonly ["x", "y", "size", "label", "style"];
    };
    readonly Title: {
        readonly summary: "Yellow payoff title at the top. Lasts until the next Title or the End.";
        readonly required: readonly ["text"];
        readonly optional: readonly [];
    };
    readonly End: {
        readonly summary: "End card with a ring wipe. Lasts to the end of the reel.";
        readonly required: readonly ["text"];
        readonly optional: readonly ["handle"];
    };
};
export type ItemKind = keyof typeof itemFields;
export type ReelItem = {
    id: string;
    kind: ItemKind;
    data: Record<string, string>;
    at: TemporalInstant;
};
export type ReelOptions = {
    id: string;
};
export declare function renderReel(timeline: Timeline, within: SpatialFrame, window: TemporalWindow, font: FontStackRef, input: readonly ReelItem[], options: ReelOptions): import("@hypit/composition").VisualTrack;
