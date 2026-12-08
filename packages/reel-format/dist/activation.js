import { assertAttributes, assertEmptyElement, createMarkupSurfaceFacet, textAttribute } from "@hypit/hypit/markup";
import { canonicalize, sameType } from "@hypit/hypit/protocol";
import { sealGraphFragment } from "@hypit/hypit/author";
import { createAdmissionPackageFacet } from "@hypit/hypit/admission";
import { createProducerPackageFacet } from "@hypit/hypit/producer";
import { compositionTypes } from "@hypit/composition";
import { mediaTypes } from "@hypit/media";
import { timelineTypes } from "@hypit/timeline";
import { spatialTypes } from "@hypit/spatial";
import { assertTemporalInstantFor, temporalTypes } from "@hypit/temporal";
import { resolveTemporalInstantReference, resolveTemporalWindowReference, resolveTemporalContext, temporalContextAttributeVocabulary, temporalInstantAttributeNames, temporalInstantAttributeVocabulary, temporalWindowAttributeNames, temporalWindowAttributeVocabulary } from "@hypit/temporal/markup";
import { renderReel, itemFields } from "./render.js";
const module = { name: "@jstv/reel-format", version: "1" };
const types = Object.fromEntries(["Options", "Item", "Items"].map(name => [name, { module, name }]));
const producers = Object.fromEntries(["empty", "append", "render"].map(name => [name, { module, name }]));
export const manifest = { format: "hypit.module@1", ...module,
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
const inline = (record) => {
    if (record?.value.kind !== "inline")
        throw new Error("Reel inputs must be inline values.");
    return record.value.value;
};
const value = (data) => ({ kind: "inline", value: canonicalize(data) });
const component = { producers: [
        { producer: producers.empty, handler: () => ({ outputs: { items: value([]) }, needs: {} }) },
        { producer: producers.append, handler: ({ inputs }) => {
                const item = inline(inputs.item), at = inline(inputs.at);
                const items = inline(inputs.items);
                assertTemporalInstantFor(at, { subjectId: item.id, timeline: inline(inputs.timeline) });
                if (items.some(other => other.id === item.id))
                    throw new Error(`Reel item ids must be unique: ${item.id}`);
                return { outputs: { items: value([...items, { ...item, at }]) }, needs: {} };
            } },
        { producer: producers.render, handler: ({ inputs }) => ({ outputs: { visual: value(renderReel(inline(inputs.timeline), inline(inputs.within), inline(inputs.window), inline(inputs.font), inline(inputs.items), inline(inputs.options))) }, needs: {} }) },
    ] };
export const decodeSurface = ({ element, resolveReference }) => {
    assertAttributes(element, ["id", "timeline", "within", "font", ...temporalWindowAttributeNames]);
    const id = textAttribute(element, "id"), context = resolveTemporalContext({ element, resolveReference });
    const window = resolveTemporalWindowReference({ element, resolveReference });
    const reference = (name, type) => {
        const raw = element.attributes[name];
        if (typeof raw !== "object" || raw.kind !== "reference")
            throw new Error(`${name} must be a reference.`);
        const found = resolveReference(raw.path);
        if (found === undefined || !sameType(found.type, type))
            throw new Error(`${name} has the wrong Type.`);
        return found;
    };
    const options = { id };
    const records = [{ id: `${id}.options`, type: types.Options, value: value(options), range: element.range }];
    const inputs = [{ name: "timeline", type: timelineTypes.timeline }, { name: "within", type: spatialTypes.frame },
        { name: "font", type: mediaTypes.fontStack }, { name: "window", type: temporalTypes.window }, { name: "options", type: types.Options }];
    const bindings = { timeline: context.timeline.ref, within: reference("within", spatialTypes.frame).ref,
        font: reference("font", mediaTypes.fontStack).ref, window: window.ref, options: { kind: "record", id: `${id}.options` } };
    const input = (name) => ({ kind: "fragment-input", name });
    const operation = (name) => ({ kind: "fragment-operation", operation: name });
    const operations = [{ id: "empty", producer: producers.empty, inputs: {}, result: { kind: "output", name: "items" } }];
    let previous = "empty", index = 0;
    for (const child of element.children) {
        if (child.kind === "text") {
            if (child.value.trim())
                throw new Error("Reel accepts only its item elements.");
            continue;
        }
        const kind = child.name.split(":").at(-1);
        const fields = itemFields[kind];
        if (!fields)
            throw new Error(`Reel does not know <${child.name}>. Use ${Object.keys(itemFields).join(", ")}.`);
        assertAttributes(child, ["id", ...fields.required, ...fields.optional, ...temporalInstantAttributeNames]);
        assertEmptyElement(child);
        const data = {};
        for (const name of [...fields.required, ...fields.optional]) {
            const raw = child.attributes[name];
            if (raw === undefined) {
                if (fields.required.includes(name))
                    throw new Error(`<${child.name}> needs ${name}.`);
                continue;
            }
            data[name] = textAttribute(child, name);
        }
        const key = `item-${++index}`;
        const itemId = child.attributes.id === undefined ? `${kind.toLowerCase()}-${index}` : textAttribute(child, "id");
        const at = resolveTemporalInstantReference({ element: child, resolveReference });
        records.push({ id: `${id}.${key}`, type: types.Item, value: value({ id: itemId, kind, data }), range: child.range });
        inputs.push({ name: key, type: types.Item }, { name: `${key}-at`, type: temporalTypes.instant });
        bindings[key] = { kind: "record", id: `${id}.${key}` };
        bindings[`${key}-at`] = at.ref;
        operations.push({ id: key, producer: producers.append, inputs: { items: operation(previous), item: input(key), at: input(`${key}-at`), timeline: input("timeline") }, result: { kind: "output", name: "items" } });
        previous = key;
    }
    if (!index)
        throw new Error("Reel requires at least one item.");
    operations.push({ id: "render", producer: producers.render, inputs: { items: operation(previous), options: input("options"),
            timeline: input("timeline"), within: input("within"), font: input("font"), window: input("window") }, result: { kind: "output", name: "visual" } });
    const fragment = sealGraphFragment({ inputs, operations, exports: [{ name: "visual", type: compositionTypes.visualTrack, root: operation("render") }] });
    return { records, fragments: [fragment], components: [{ id, fragment: fragment.id, inputs: bindings, outputs: { visual: `${id}.visual` }, range: element.range }], exports: [`${id}.visual`] };
};
const literal = (name, required) => ({ name, kind: "literal", required, summary: name });
const declaration = { name: "reel", tag: "Reel", mode: "structured",
    outputs: [compositionTypes.visualTrack, ...Object.values(types)],
    vocabulary: { summary: "A fast-cut vertical explainer reel: shots, phrase captions, measurement lines, highlights, a counter, tags, a payoff title and an end card, each placed at its own Instant.", attributes: [
            ...temporalContextAttributeVocabulary, ...temporalWindowAttributeVocabulary,
            ...["id", "within", "font"].map(name => ({ name, kind: "expression", required: true, summary: name })),
        ], children: Object.entries(itemFields).map(([tag, fields]) => ({ tag, cardinality: "many", summary: fields.summary, attributes: [
                literal("id", false), ...fields.required.map(name => literal(name, true)), ...fields.optional.map(name => literal(name, false)), ...temporalInstantAttributeVocabulary,
            ] })), ports: [{ name: "visual", type: compositionTypes.visualTrack, summary: "The complete reel picture." }],
        example: '<reel:Reel id="reel" timeline={t.timeline} within={canvas.bounds} font={font} during={t.window}><reel:Shot look="statement" heading="1,300 FT" at={t.hook}/><reel:Caption text="Ten people hung" at={t.hook}/></reel:Reel>', },
};
export const hypitPackage = { format: "hypit.package@1", modules: [{ manifest }],
    facets: [createProducerPackageFacet(component), createAdmissionPackageFacet(component),
        createMarkupSurfaceFacet({ module, declaration, handler: decodeSurface })] };
export default hypitPackage;
//# sourceMappingURL=activation.js.map