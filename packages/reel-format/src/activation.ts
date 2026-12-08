import { assertAttributes, assertEmptyElement, createMarkupSurfaceFacet, textAttribute } from "@hypit/hypit/markup";
import { canonicalize, sameType } from "@hypit/hypit/protocol";
import { sealGraphFragment } from "@hypit/hypit/author";
import { createAdmissionPackageFacet } from "@hypit/hypit/admission";
import { createProducerPackageFacet } from "@hypit/hypit/producer";
import type { ProducerPackage } from "@hypit/hypit/producer";
import type { AdmissionPackage } from "@hypit/hypit/admission";
import type { FragmentOperation } from "@hypit/hypit/author";
import type { ModuleManifest, TypeRef } from "@hypit/hypit/protocol";
import type { StructuredSurfaceHandler, SurfaceResolvedReference } from "@hypit/hypit/markup";
import { compositionTypes } from "@hypit/composition";
import { mediaTypes } from "@hypit/media";
import type { FontStackRef } from "@hypit/media";
import type { Timeline } from "@hypit/timeline";
import { timelineTypes } from "@hypit/timeline";
import { spatialTypes } from "@hypit/spatial";
import type { SpatialFrame } from "@hypit/spatial";
import { assertTemporalInstantFor, temporalTypes } from "@hypit/temporal";
import type { TemporalInstant, TemporalWindow } from "@hypit/temporal";
import { resolveTemporalInstantReference, resolveTemporalWindowReference, resolveTemporalContext,
  temporalContextAttributeVocabulary, temporalInstantAttributeNames, temporalInstantAttributeVocabulary,
  temporalWindowAttributeNames, temporalWindowAttributeVocabulary } from "@hypit/temporal/markup";
import { renderReel, itemFields } from "./render.js";
import type { ReelItem, ReelOptions, ItemKind } from "./render.js";

const module = { name: "@jstv/reel-format", version: "1" } as const;
const types = Object.fromEntries(["Options", "Item", "Items"].map(name => [name, { module, name }])) as Record<"Options" | "Item" | "Items", TypeRef>;
const producers = Object.fromEntries(["empty", "append", "render"].map(name => [name, { module, name }])) as Record<"empty" | "append" | "render", { module: typeof module; name: string }>;
export const manifest: ModuleManifest = { format: "hypit.module@1", ...module,
  dependencies: [compositionTypes.visualTrack, mediaTypes.fontStack, timelineTypes.timeline, spatialTypes.frame, temporalTypes.instant].map(type => ({ module: type.module })),
  types: Object.values(types).map(type => ({ name: type.name })), capabilities: [], producers: [
    { name: "empty", inputs: [], outputs: [{ name: "items", type: types.Items }], needs: [] },
    { name: "append", inputs: [{ name: "items", type: types.Items }, { name: "item", type: types.Item },
      { name: "at", type: temporalTypes.instant }, { name: "timeline", type: timelineTypes.timeline }], outputs: [{ name: "items", type: types.Items }], needs: [] },
    { name: "render", inputs: [{ name: "items", type: types.Items }, { name: "options", type: types.Options },
      { name: "timeline", type: timelineTypes.timeline }, { name: "within", type: spatialTypes.frame },
      { name: "window", type: temporalTypes.window }, { name: "font", type: mediaTypes.fontStack }], outputs: [{ name: "visual", type: compositionTypes.visualTrack }], needs: [] },
  ],
};
const inline = <T>(record: { value: { kind: string; value?: unknown } } | undefined): T => {
  if (record?.value.kind !== "inline") throw new Error("Reel inputs must be inline values.");
  return record.value.value as T;
};
const value = (data: unknown) => ({ kind: "inline" as const, value: canonicalize(data) });
const component: ProducerPackage & AdmissionPackage = { producers: [
  { producer: producers.empty, handler: () => ({ outputs: { items: value([]) }, needs: {} }) },
  { producer: producers.append, handler: ({ inputs }) => {
    const item = inline<Omit<ReelItem, "at">>(inputs.item), at = inline<TemporalInstant>(inputs.at);
    const items = inline<ReelItem[]>(inputs.items);
    assertTemporalInstantFor(at, { subjectId: item.id, timeline: inline<Timeline>(inputs.timeline) });
    if (items.some(other => other.id === item.id)) throw new Error(`Reel item ids must be unique: ${item.id}`);
    return { outputs: { items: value([...items, { ...item, at }]) }, needs: {} };
  } },
  { producer: producers.render, handler: ({ inputs }) => ({ outputs: { visual: value(renderReel(inline<Timeline>(inputs.timeline),
    inline<SpatialFrame>(inputs.within), inline<TemporalWindow>(inputs.window), inline<FontStackRef>(inputs.font),
    inline<ReelItem[]>(inputs.items), inline<ReelOptions>(inputs.options))) }, needs: {} }) },
] };

export const decodeSurface: StructuredSurfaceHandler = ({ element, resolveReference }) => {
  assertAttributes(element, ["id", "timeline", "within", "font", ...temporalWindowAttributeNames]);
  const id = textAttribute(element, "id"), context = resolveTemporalContext({ element, resolveReference });
  const window = resolveTemporalWindowReference({ element, resolveReference });
  const reference = (name: string, type: TypeRef): SurfaceResolvedReference => {
    const raw = element.attributes[name];
    if (typeof raw !== "object" || raw.kind !== "reference") throw new Error(`${name} must be a reference.`);
    const found = resolveReference(raw.path);
    if (found === undefined || !sameType(found.type, type)) throw new Error(`${name} has the wrong Type.`);
    return found;
  };
  const options: ReelOptions = { id };
  const records = [{ id: `${id}.options`, type: types.Options, value: value(options), range: element.range }];
  const inputs = [{ name: "timeline", type: timelineTypes.timeline }, { name: "within", type: spatialTypes.frame },
    { name: "font", type: mediaTypes.fontStack }, { name: "window", type: temporalTypes.window }, { name: "options", type: types.Options }];
  const bindings: Record<string, SurfaceResolvedReference["ref"]> = { timeline: context.timeline.ref, within: reference("within", spatialTypes.frame).ref,
    font: reference("font", mediaTypes.fontStack).ref, window: window.ref, options: { kind: "record", id: `${id}.options` } };
  const input = (name: string) => ({ kind: "fragment-input" as const, name });
  const operation = (name: string) => ({ kind: "fragment-operation" as const, operation: name });
  const operations: FragmentOperation[] = [{ id: "empty", producer: producers.empty, inputs: {}, result: { kind: "output", name: "items" } }];
  let previous = "empty", index = 0;
  for (const child of element.children) {
    if (child.kind === "text") { if (child.value.trim()) throw new Error("Reel accepts only its item elements."); continue; }
    const kind = child.name.split(":").at(-1) as ItemKind;
    const fields = itemFields[kind] as { required: readonly string[]; optional: readonly string[] } | undefined;
    if (!fields) throw new Error(`Reel does not know <${child.name}>. Use ${Object.keys(itemFields).join(", ")}.`);
    assertAttributes(child, ["id", ...fields.required, ...fields.optional, ...temporalInstantAttributeNames]); assertEmptyElement(child);
    const data: Record<string, string> = {};
    for (const name of [...fields.required, ...fields.optional]) {
      const raw = child.attributes[name];
      if (raw === undefined) { if ((fields.required as readonly string[]).includes(name)) throw new Error(`<${child.name}> needs ${name}.`); continue; }
      data[name] = textAttribute(child, name);
    }
    const key = `item-${++index}`;
    const itemId = child.attributes.id === undefined ? `${kind.toLowerCase()}-${index}` : textAttribute(child, "id");
    const at = resolveTemporalInstantReference({ element: child, resolveReference });
    records.push({ id: `${id}.${key}`, type: types.Item, value: value({ id: itemId, kind, data }), range: child.range });
    inputs.push({ name: key, type: types.Item }, { name: `${key}-at`, type: temporalTypes.instant });
    bindings[key] = { kind: "record", id: `${id}.${key}` }; bindings[`${key}-at`] = at.ref;
    operations.push({ id: key, producer: producers.append, inputs: { items: operation(previous), item: input(key), at: input(`${key}-at`), timeline: input("timeline") }, result: { kind: "output", name: "items" } });
    previous = key;
  }
  if (!index) throw new Error("Reel requires at least one item.");
  operations.push({ id: "render", producer: producers.render, inputs: { items: operation(previous), options: input("options"),
    timeline: input("timeline"), within: input("within"), font: input("font"), window: input("window") }, result: { kind: "output", name: "visual" } });
  const fragment = sealGraphFragment({ inputs, operations, exports: [{ name: "visual", type: compositionTypes.visualTrack, root: operation("render") }] });
  return { records, fragments: [fragment], components:
    [{ id, fragment: fragment.id, inputs: bindings, outputs: { visual: `${id}.visual` }, range: element.range }], exports: [`${id}.visual`] };
};

const literal = (name: string, required: boolean) => ({ name, kind: "literal" as const, required, summary: name });
const declaration = { name: "reel", tag: "Reel", mode: "structured" as const,
  outputs: [compositionTypes.visualTrack, ...Object.values(types)],
  vocabulary: { summary: "A fast-cut vertical explainer reel: shots, phrase captions, measurement lines, highlights, a counter, tags, a payoff title and an end card, each placed at its own Instant.", attributes: [
    ...temporalContextAttributeVocabulary, ...temporalWindowAttributeVocabulary,
    ...["id", "within", "font"].map(name => ({ name, kind: "expression" as const, required: true, summary: name })),
  ], children: Object.entries(itemFields).map(([tag, fields]) => ({ tag, cardinality: "many" as const, summary: fields.summary, attributes: [
    literal("id", false), ...fields.required.map(name => literal(name, true)), ...fields.optional.map(name => literal(name, false)), ...temporalInstantAttributeVocabulary,
  ] })), ports: [{ name: "visual", type: compositionTypes.visualTrack, summary: "The complete reel picture." }],
    example: '<reel:Reel id="reel" timeline={t.timeline} within={canvas.bounds} font={font} during={t.window}><reel:Shot look="statement" heading="1,300 FT" at={t.hook}/><reel:Caption text="Ten people hung" at={t.hook}/></reel:Reel>',
  },
};
export const hypitPackage = { format: "hypit.package@1" as const, modules: [{ manifest }],
  facets: [createProducerPackageFacet(component), createAdmissionPackageFacet(component),
    createMarkupSurfaceFacet({ module, declaration, handler: decodeSurface })] };
export default hypitPackage;

