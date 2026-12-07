"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ChevronRight, ExternalLink, Plus, Trash2, Wand2 } from "lucide-react";

import {
    bakuLocalToIso,
    defaultValues,
    isoToBakuLocal,
    slugify,
    type Field,
    type FormValues,
    type Option,
} from "@/lib/admin/fields";
import type { ImageAsset } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

import { GalleryInput, ImageInput } from "./image-input";
import { RichTextEditor } from "./rich-text-editor";

export const inputClass =
    "block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/60 aria-[invalid=true]:border-red-500 disabled:bg-slate-50";

export const iconButtonClass =
    "grid size-11 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-30";

export const secondaryButtonClass =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";

/**
 * Field onChange accepts a value or a function of the current value. Async work
 * (uploads) uses the function form so it can't overwrite edits made meanwhile.
 */
export function resolveUpdate(update: unknown, prev: unknown): unknown {
    return typeof update === "function" ? (update as (p: unknown) => unknown)(prev) : update;
}

export function fieldId(path: string) {
    return `f-${path.replace(/[^a-zA-Z0-9-]/g, "-")}`;
}

/** The error for this path, or for anything nested under it. */
function errorFor(errors: Record<string, string>, path: string): string | undefined {
    if (errors[path]) return errors[path];
    const nested = Object.keys(errors).find((k) => k.startsWith(`${path}.`));
    return nested ? errors[nested] : undefined;
}

export interface FieldContext {
    errors: Record<string, string>;
    referenceOptions: Record<string, Option[]>;
    uploadFolder: string;
}

interface FieldInputProps {
    field: Field;
    value: unknown;
    onChange: (value: unknown) => void;
    path: string;
    ctx: FieldContext;
    /** For slug fields: the current value of the field they're generated from. */
    slugSource?: string;
}

export function FieldInput({ field, value, onChange, path, ctx, slugSource }: FieldInputProps) {
    const id = fieldId(path);
    // Containers show only their own error; their children show the nested ones.
    const container = field.type === "object" || field.type === "objectList";
    const error = container ? ctx.errors[path] : errorFor(ctx.errors, path);
    const describedBy = [field.help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
    const aria = {
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
        "aria-required": field.required ? true : undefined,
    } as const;

    let control: React.ReactNode;
    switch (field.type) {
        case "text":
        case "link":
        case "url":
        case "email": {
            const text = (value as string) ?? "";
            control = (
                <>
                    <input
                        id={id}
                        type={field.type === "url" || field.type === "email" ? field.type : "text"}
                        inputMode={field.type === "url" || field.type === "link" ? "url" : field.type === "email" ? "email" : undefined}
                        value={text}
                        onChange={(e) => onChange(e.target.value)}
                        maxLength={field.max ? field.max + 50 : undefined}
                        className={inputClass}
                        {...aria}
                    />
                    {field.max && <Counter length={text.length} max={field.max} />}
                </>
            );
            break;
        }

        case "textarea": {
            const text = (value as string) ?? "";
            control = (
                <>
                    <textarea
                        id={id}
                        rows={field.rows ?? 4}
                        value={text}
                        onChange={(e) => onChange(e.target.value)}
                        className={cn(inputClass, "resize-y leading-relaxed")}
                        {...aria}
                    />
                    {field.max && <Counter length={text.length} max={field.max} />}
                </>
            );
            break;
        }

        case "slug":
            control = (
                <div className="flex gap-2">
                    <input
                        id={id}
                        value={(value as string) ?? ""}
                        onChange={(e) => onChange(e.target.value)}
                        spellCheck={false}
                        autoCapitalize="off"
                        className={cn(inputClass, "font-mono text-sm")}
                        {...aria}
                    />
                    <button
                        type="button"
                        onClick={() => onChange(slugify(slugSource ?? ""))}
                        disabled={!slugSource}
                        className={iconButtonClass}
                        aria-label="URL ünvanını başlıqdan yarat"
                        title="Başlıqdan yarat"
                    >
                        <Wand2 className="size-4" aria-hidden />
                    </button>
                </div>
            );
            break;

        case "number":
            control = <NumberInput id={id} value={value as number | null} onChange={onChange} integer={field.integer} aria={aria} />;
            break;

        case "boolean":
            control = (
                <button
                    id={id}
                    type="button"
                    role="switch"
                    aria-checked={Boolean(value)}
                    aria-describedby={describedBy}
                    onClick={() => onChange(!value)}
                    className="group flex min-h-11 items-center gap-3 text-left"
                >
                    <span
                        className={cn(
                            "relative h-6 w-11 shrink-0 rounded-full transition-colors",
                            value ? "bg-slate-900" : "bg-slate-300",
                        )}
                    >
                        <span
                            className={cn(
                                "absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform",
                                Boolean(value) && "translate-x-5",
                            )}
                        />
                    </span>
                    <span className="font-medium text-slate-900">{field.label}</span>
                </button>
            );
            break;

        case "datetime":
            control = (
                <input
                    id={id}
                    type="datetime-local"
                    value={isoToBakuLocal(value as string | null)}
                    onChange={(e) => onChange(bakuLocalToIso(e.target.value))}
                    className={inputClass}
                    {...aria}
                />
            );
            break;

        case "select":
            control = (
                <SelectInput id={id} value={(value as string) ?? ""} onChange={onChange} options={field.options} required={field.required} aria={aria} />
            );
            break;

        case "reference":
            control = (
                <ReferenceInput
                    id={id}
                    value={(value as string) ?? ""}
                    onChange={onChange}
                    options={ctx.referenceOptions[field.name] ?? []}
                    collection={field.collection}
                    required={field.required}
                    aria={aria}
                />
            );
            break;

        case "references":
            control = (
                <ReferencesInput
                    value={(value as string[]) ?? []}
                    onChange={onChange}
                    options={ctx.referenceOptions[field.name] ?? []}
                    collection={field.collection}
                    labelledBy={`${id}-label`}
                />
            );
            break;

        case "image":
            control = (
                <ImageInput
                    id={id}
                    value={(value as ImageAsset | null) ?? null}
                    onChange={onChange}
                    folder={ctx.uploadFolder}
                    withCaption={field.caption}
                    framing={field.framing}
                    invalid={Boolean(error)}
                    required={field.required}
                />
            );
            break;

        case "gallery":
            control = <GalleryInput id={id} value={(value as ImageAsset[]) ?? []} onChange={onChange} folder={ctx.uploadFolder} />;
            break;

        case "richText":
            control = (
                <RichTextEditor
                    id={id}
                    value={(value as string) ?? ""}
                    onChange={onChange}
                    folder={ctx.uploadFolder}
                    labelledBy={`${id}-label`}
                    invalid={Boolean(error)}
                    required={field.required}
                />
            );
            break;

        case "stringList":
            control = <StringListInput id={id} value={(value as string[]) ?? []} onChange={onChange} label={field.label} />;
            break;

        case "object":
            return (
                <fieldset className="min-w-0 rounded-xl border border-slate-200 p-4">
                    <legend className="px-1 text-sm font-semibold text-slate-900">{field.label}</legend>
                    {field.help && <p className="mb-3 text-sm text-slate-500">{field.help}</p>}
                    <div className="grid gap-4 sm:grid-cols-2">
                        {field.fields.map((sub) => (
                            <div key={sub.name} className={sub.type === "text" || sub.type === "url" || sub.type === "email" ? "" : "sm:col-span-2"}>
                                <FieldInput
                                    field={sub}
                                    value={(value as FormValues)?.[sub.name]}
                                    onChange={(v) =>
                                        onChange((prev: unknown) => ({
                                            ...(prev as FormValues),
                                            [sub.name]: resolveUpdate(v, (prev as FormValues)?.[sub.name]),
                                        }))
                                    }
                                    path={`${path}.${sub.name}`}
                                    ctx={ctx}
                                />
                            </div>
                        ))}
                    </div>
                </fieldset>
            );

        case "objectList":
            return (
                <ObjectListInput
                    field={field}
                    value={(value as FormValues[]) ?? []}
                    onChange={onChange}
                    path={path}
                    ctx={ctx}
                    error={error}
                />
            );
    }

    const labelledByControl = field.type === "references" || field.type === "richText";

    return (
        <div>
            {field.type !== "boolean" && (
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    {labelledByControl ? (
                        <span id={`${id}-label`} className="text-sm font-semibold text-slate-900">
                            {field.label}
                            {field.required && <Required />}
                        </span>
                    ) : (
                        <label id={`${id}-label`} htmlFor={id} className="text-sm font-semibold text-slate-900">
                            {field.label}
                            {field.required && <Required />}
                            {field.type === "datetime" && <span className="font-normal text-slate-500"> (Bakı vaxtı)</span>}
                        </label>
                    )}
                </div>
            )}
            {control}
            {field.help && (
                <p id={`${id}-help`} className="mt-1.5 text-sm text-slate-500">
                    {field.help}
                </p>
            )}
            {error && (
                <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-red-600" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

function Required() {
    return (
        <span className="text-red-600" aria-hidden>
            {" "}*
        </span>
    );
}

function Counter({ length, max }: { length: number; max: number }) {
    return (
        <p className={cn("mt-1 text-right text-xs tabular-nums", length > max ? "font-semibold text-red-600" : "text-slate-500")}>
            {length}/{max}
        </p>
    );
}

type Aria = { "aria-invalid"?: true; "aria-describedby"?: string; "aria-required"?: true };

function NumberInput({ id, value, onChange, integer, aria }: { id: string; value: number | null; onChange: (v: unknown) => void; integer?: boolean; aria: Aria }) {
    // Local text so partial input like "1." or "-" isn't wiped by re-renders.
    const [text, setText] = useState(value === null || value === undefined ? "" : String(value));
    return (
        <input
            id={id}
            type="text"
            inputMode={integer ? "numeric" : "decimal"}
            value={text}
            onChange={(e) => {
                const next = e.target.value.replace(",", ".");
                setText(next);
                // Plain decimal numbers only: Number() would also accept "1e3" or "0x1F".
                const trimmed = next.trim();
                onChange(trimmed === "" ? null : /^-?\d+(\.\d+)?$/.test(trimmed) ? Number(trimmed) : Number.NaN);
            }}
            className={cn(inputClass, "max-w-48 tabular-nums")}
            {...aria}
        />
    );
}

function SelectInput({ id, value, onChange, options, required, aria }: { id: string; value: string; onChange: (v: unknown) => void; options: Option[]; required?: boolean; aria: Aria }) {
    // A stored value that's no longer in the list stays visible instead of
    // silently turning into "none".
    const all = value && !options.some((o) => o.value === value) ? [...options, { value, label: `${value} (köhnə dəyər)` }] : options;
    return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} {...aria}>
            <option value="" disabled={required}>
                {required ? "Seçin…" : "— Heç biri —"}
            </option>
            {all.map((o) => (
                <option key={o.value} value={o.value}>
                    {o.label}
                </option>
            ))}
        </select>
    );
}

function ReferenceInput({ id, value, onChange, options, collection, required, aria }: { id: string; value: string; onChange: (v: unknown) => void; options: Option[]; collection: string; required?: boolean; aria: Aria }) {
    if (options.length === 0) {
        return <EmptyReferences collection={collection} />;
    }
    return (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} {...aria}>
            <option value="" disabled={required}>
                {required ? "Seçin…" : "— Heç biri —"}
            </option>
            {options.map((o) => (
                <option key={o.value} value={o.value}>
                    {o.label}
                </option>
            ))}
        </select>
    );
}

function ReferencesInput({ value, onChange, options, collection, labelledBy }: { value: string[]; onChange: (v: unknown) => void; options: Option[]; collection: string; labelledBy: string }) {
    if (options.length === 0) return <EmptyReferences collection={collection} />;
    const selected = new Set(value);
    return (
        <div role="group" aria-labelledby={labelledBy} className="max-h-72 overflow-y-auto rounded-lg border border-slate-300 bg-white py-1">
            {options.map((o) => (
                <label key={o.value} className="flex min-h-11 cursor-pointer items-center gap-3 px-3 hover:bg-slate-50">
                    <input
                        type="checkbox"
                        checked={selected.has(o.value)}
                        onChange={(e) => onChange(e.target.checked ? [...value, o.value] : value.filter((v) => v !== o.value))}
                        className="size-4 accent-slate-900"
                    />
                    <span className="text-slate-900">{o.label}</span>
                </label>
            ))}
        </div>
    );
}

function EmptyReferences({ collection }: { collection: string }) {
    return (
        <p className="rounded-lg border border-dashed border-slate-300 px-3 py-1 text-sm text-slate-500">
            Seçmək üçün hələ heç nə yoxdur. Əvvəlcə{" "}
            {/* New tab, so this form and its unsaved changes stay open. */}
            <Link
                href={`/admin/${collection}/new`}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center gap-1 font-semibold text-slate-900 underline underline-offset-2"
            >
                yeni qeyd yaradın
                <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                <span className="sr-only"> (yeni vərəqdə açılır)</span>
            </Link>
            .
        </p>
    );
}

function move<T>(list: T[], from: number, to: number): T[] {
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
}

function StringListInput({ id, value, onChange, label }: { id: string; value: string[]; onChange: (v: unknown) => void; label: string }) {
    return (
        <div className="flex flex-col gap-2">
            {value.map((item, i) => (
                <div key={i} className="flex items-center gap-1">
                    <input
                        id={i === 0 ? id : undefined}
                        value={item}
                        aria-label={`${label} ${i + 1}`}
                        onChange={(e) => onChange(value.map((v, j) => (j === i ? e.target.value : v)))}
                        className={inputClass}
                    />
                    <button type="button" className={iconButtonClass} onClick={() => onChange(move(value, i, i - 1))} disabled={i === 0} aria-label={`${i + 1} nömrəli elementi yuxarı daşı`}>
                        <ArrowUp className="size-4" aria-hidden />
                    </button>
                    <button type="button" className={iconButtonClass} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`${i + 1} nömrəli elementi sil`}>
                        <Trash2 className="size-4" aria-hidden />
                    </button>
                </div>
            ))}
            <button
                type="button"
                onClick={() => onChange([...value, ""])}
                className={cn(secondaryButtonClass, "self-start")}
                id={value.length === 0 ? id : undefined}
                aria-label={`${label}: yeni element əlavə et`}
            >
                <Plus className="size-4" aria-hidden />
                Əlavə et
            </button>
        </div>
    );
}

function ObjectListInput({
    field,
    value,
    onChange,
    path,
    ctx,
    error,
}: {
    field: Extract<Field, { type: "objectList" }>;
    value: FormValues[];
    onChange: (v: unknown) => void;
    path: string;
    ctx: FieldContext;
    error?: string;
}) {
    const hasError = (i: number) => Object.keys(ctx.errors).some((k) => k === `${path}.${i}` || k.startsWith(`${path}.${i}.`));

    // Which items are expanded, by position, kept in step with moves and
    // removals. Existing items start collapsed; added ones start open.
    const [open, setOpen] = useState<boolean[]>(() => value.map((_, j) => hasError(j)));
    const flags = (current: boolean[]) => Array.from({ length: value.length }, (_, j) => current[j] === true);

    // When a save comes back with errors, open the items that contain them
    // (before paint, so the form can focus the first one). They stay collapsible.
    const [errorsSeen, setErrorsSeen] = useState(ctx.errors);
    if (errorsSeen !== ctx.errors) {
        setErrorsSeen(ctx.errors);
        setOpen((current) => flags(current).map((isOpen, j) => isOpen || hasError(j)));
    }

    const moveItem = (from: number, to: number) => {
        onChange(move(value, from, to));
        setOpen((current) => move(flags(current), from, to));
    };
    const removeItem = (i: number) => {
        onChange(value.filter((_, j) => j !== i));
        setOpen((current) => flags(current).filter((_, j) => j !== i));
    };
    const addItem = () => {
        onChange([...value, defaultValues(field.fields)]);
        setOpen((current) => [...flags(current), true]);
    };
    const toggle = (i: number) => setOpen((current) => flags(current).map((isOpen, j) => (j === i ? !isOpen : isOpen)));

    return (
        <fieldset className="min-w-0">
            <legend className="mb-1.5 text-sm font-semibold text-slate-900">{field.label}</legend>
            {field.help && <p className="mb-2 text-sm text-slate-500">{field.help}</p>}
            <ol className="flex flex-col gap-3">
                {value.map((item, i) => {
                    const title = String(item[field.itemTitle] ?? "").trim();
                    const expanded = open[i] === true;
                    const bodyId = `${fieldId(`${path}.${i}`)}-body`;
                    return (
                        <li key={i} className="rounded-xl border border-slate-200 bg-slate-50/60">
                            <div className={cn("flex items-center gap-1 p-1", expanded && "border-b border-slate-200")}>
                                <button
                                    type="button"
                                    onClick={() => toggle(i)}
                                    aria-expanded={expanded}
                                    aria-controls={bodyId}
                                    className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-1 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                                >
                                    <ChevronRight
                                        className={cn("size-4 shrink-0 text-slate-500 transition-transform", expanded && "rotate-90")}
                                        aria-hidden
                                    />
                                    {/* Two lines, not one: phones leave little room beside the buttons. */}
                                    <span className="line-clamp-2 min-w-0 break-words">
                                        {i + 1}. {title || <span className="font-normal text-slate-500">Yeni element</span>}
                                    </span>
                                </button>
                                <button type="button" className={iconButtonClass} onClick={() => moveItem(i, i - 1)} disabled={i === 0} aria-label={`${i + 1} nömrəli elementi yuxarı daşı`}>
                                    <ArrowUp className="size-4" aria-hidden />
                                </button>
                                <button type="button" className={iconButtonClass} onClick={() => moveItem(i, i + 1)} disabled={i === value.length - 1} aria-label={`${i + 1} nömrəli elementi aşağı daşı`}>
                                    <ArrowDown className="size-4" aria-hidden />
                                </button>
                                <button type="button" className={iconButtonClass} onClick={() => removeItem(i)} aria-label={`${i + 1} nömrəli elementi sil`}>
                                    <Trash2 className="size-4" aria-hidden />
                                </button>
                            </div>
                            {/* Hidden, not unmounted: editors keep their state and
                                the fields stay addressable for error focus. */}
                            <div id={bodyId} hidden={!expanded} className="flex flex-col gap-4 p-4">
                                {field.fields.map((sub) => (
                                    <FieldInput
                                        key={sub.name}
                                        field={sub}
                                        value={item[sub.name]}
                                        onChange={(v) =>
                                            onChange((prev: unknown) =>
                                                (prev as FormValues[]).map((it, j) =>
                                                    j === i ? { ...it, [sub.name]: resolveUpdate(v, it[sub.name]) } : it,
                                                ),
                                            )
                                        }
                                        path={`${path}.${i}.${sub.name}`}
                                        ctx={ctx}
                                    />
                                ))}
                            </div>
                        </li>
                    );
                })}
            </ol>
            <button type="button" onClick={addItem} className={cn(secondaryButtonClass, "mt-3")} aria-label={`${field.label}: yeni element əlavə et`}>
                <Plus className="size-4" aria-hidden />
                Əlavə et
            </button>
            {error && (
                <p className="mt-1.5 text-sm font-medium text-red-600" role="alert">
                    {error}
                </p>
            )}
        </fieldset>
    );
}
