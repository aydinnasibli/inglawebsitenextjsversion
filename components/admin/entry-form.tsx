"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronLeft, ExternalLink, History, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { deleteEntry, saveEntry, type DeleteResult, type SaveResult } from "@/lib/admin/actions";
import { getCollection } from "@/lib/admin/collections";
import { isSideField, slugify, type FormValues, type Option } from "@/lib/admin/fields";

import { FieldInput, fieldId, resolveUpdate, type FieldContext } from "./field-input";
import { formatDateTime } from "./format";
import { useDraft } from "./use-draft";

interface Props {
    collectionKey: string;
    id: string | null;
    initialValues: FormValues;
    referenceOptions: Record<string, Option[]>;
    updatedAt: string | null;
    publicUrl?: string;
}

const SAVE_FAILED =
    "Yadda saxlamaq alınmadı: internet bağlantısı kəsilib və ya sayt yenilənib. Yazdıqlarınız itməyib — bir az sonra yenidən \u201cYadda saxla\u201d basın. Alınmasa, səhifəni yeniləyin: yazdıqlarınız qaralama kimi bərpa olunacaq.";

const LEAVE_PROMPT = "Yadda saxlanmamış dəyişikliklər var. Səhifədən çıxmaq istəyirsiniz?";

export function EntryForm({ collectionKey, id, initialValues, referenceOptions, updatedAt, publicUrl }: Props) {
    const collection = getCollection(collectionKey)!;
    const router = useRouter();
    const [values, setValues] = useState<FormValues>(initialValues);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [dirty, setDirty] = useState(false);
    const { draft, clear: clearDraft } = useDraft(`${collectionKey}:${id ?? "new"}`, values, dirty);
    const [saving, startSaving] = useTransition();
    const [deleting, startDeleting] = useTransition();

    const slugField = collection.fields.find((f) => f.type === "slug");
    // New entries keep the slug in step with the title until the slug is edited.
    const [autoSlug, setAutoSlug] = useState(id === null);
    // The "Əlavə parametrlər" section (slug, SEO) starts closed and opens itself
    // when one of its fields has an error.
    const [advancedOpen, setAdvancedOpen] = useState(false);

    useEffect(() => {
        if (!dirty) return;
        // Set when the editor confirms leaving through a link, so a link that
        // reloads the page doesn't ask a second time.
        let confirmedAt = 0;
        const warn = (e: BeforeUnloadEvent) => {
            if (Date.now() - confirmedAt > 2000) e.preventDefault();
        };
        // In-app links (next/link) don't trigger beforeunload. This capture
        // listener runs before their click handler and can stop the navigation.
        const guardLinks = (e: MouseEvent) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const anchor = e.target instanceof Element ? e.target.closest("a[href]") : null;
            // Links inside the rich text editor are being edited, not followed.
            if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute("download") || anchor.isContentEditable) return;
            const target = anchor.target.toLowerCase();
            if (target && target !== "_self" && target !== "_top" && target !== "_parent") return;
            let url: URL;
            try {
                url = new URL(anchor.href);
            } catch {
                return;
            }
            const here = window.location;
            if (url.origin !== here.origin) return;
            if (url.hash && url.pathname === here.pathname && url.search === here.search) return;
            if (window.confirm(LEAVE_PROMPT)) {
                confirmedAt = Date.now();
                return;
            }
            e.preventDefault();
            e.stopPropagation();
        };
        window.addEventListener("beforeunload", warn);
        document.addEventListener("click", guardLinks, true);
        return () => {
            window.removeEventListener("beforeunload", warn);
            document.removeEventListener("click", guardLinks, true);
        };
    }, [dirty]);

    // After a failed save, go to the first field with an error once it has
    // rendered: closed sections and list items open first, and the fieldset is
    // no longer disabled (disabled inputs can't take focus).
    const focusFirstError = useRef(false);
    useEffect(() => {
        if (saving || !focusFirstError.current) return;
        focusFirstError.current = false;
        const first = Object.keys(errors)[0];
        if (!first) return;
        const el = document.getElementById(fieldId(first)) ?? document.getElementById(fieldId(first.split(".")[0]));
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.focus({ preventScroll: true });
    }, [errors, saving]);

    const setField = (name: string, update: unknown) => {
        setDirty(true);
        if (slugField?.type === "slug" && name === slugField.name) setAutoSlug(false);
        setValues((current) => {
            const value = resolveUpdate(update, current[name]);
            const next = { ...current, [name]: value };
            if (slugField?.type === "slug" && autoSlug && name === slugField.source) {
                next[slugField.name] = slugify(String(value ?? ""));
            }
            return next;
        });
    };

    const ctx: FieldContext = { errors, referenceOptions, uploadFolder: collectionKey };

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        startSaving(async () => {
            let result: SaveResult;
            try {
                result = await saveEntry(collectionKey, id, values, updatedAt);
            } catch (error) {
                // Network drop, a deploy in the middle of editing, or an oversized
                // request. The form keeps everything and a draft copy exists.
                console.error("Save failed:", error);
                toast.error(SAVE_FAILED, { duration: 15000 });
                return;
            }
            if (result.ok) {
                setErrors({});
                setDirty(false);
                clearDraft();
                toast.success("Yadda saxlandı. Saytda artıq bu versiya göstərilir.");
                if (id === null) router.replace(`/admin/${collectionKey}/${result.id}`);
                else router.refresh();
                return;
            }
            const fieldErrs = result.fieldErrors ?? {};
            focusFirstError.current = true;
            setErrors(fieldErrs);
            if (advanced.some((f) => Object.keys(fieldErrs).some((k) => k === f.name || k.startsWith(`${f.name}.`)))) {
                setAdvancedOpen(true);
            }
            toast.error(result.error);
        });
    };

    const onDelete = () => {
        if (!id) return;
        if (!window.confirm(`Bu ${collection.singular} silinsin? Bu əməliyyatı geri qaytarmaq mümkün deyil.`)) return;
        startDeleting(async () => {
            let result: DeleteResult;
            try {
                result = await deleteEntry(collectionKey, id);
            } catch (error) {
                console.error("Delete failed:", error);
                toast.error("Silmək alınmadı: internet bağlantısı kəsilib və ya sayt yenilənib. Səhifəni yeniləyib yenidən cəhd edin.");
                return;
            }
            if (!result.ok) {
                toast.error(result.error);
                return;
            }
            setDirty(false);
            toast.success("Silindi.");
            router.push(`/admin/${collectionKey}`);
        });
    };

    const title = String(values[collection.titleField] ?? "").trim();
    const advanced = collection.fields.filter((f) => f.advanced);
    const main = collection.fields.filter((f) => !f.advanced && !isSideField(f));
    const side = collection.fields.filter((f) => !f.advanced && isSideField(f));

    const render = (fields: typeof main) =>
        fields.map((field) => (
            <FieldInput
                key={field.name}
                field={field}
                value={values[field.name]}
                onChange={(v) => setField(field.name, v)}
                path={field.name}
                ctx={ctx}
                slugSource={field.type === "slug" ? String(values[field.source] ?? "") : undefined}
            />
        ));

    return (
        <form onSubmit={onSubmit} noValidate>
            <div className="admin-container py-6 lg:py-10">
                <Link
                    href={`/admin/${collectionKey}`}
                    className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ChevronLeft className="size-4" aria-hidden />
                    {collection.label}
                </Link>
                <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
                    <h1 className="min-w-0 text-2xl font-bold break-words text-slate-900 md:text-3xl">
                        {title || (id ? "Başlıqsız" : `Yeni ${collection.singular}`)}
                    </h1>
                    <div className="flex flex-wrap gap-2">
                        {publicUrl && (
                            <a
                                href={publicUrl}
                                target="_blank"
                                rel="noopener"
                                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                <ExternalLink className="size-4" aria-hidden />
                                Saytda bax
                            </a>
                        )}
                        {id && (
                            <button
                                type="button"
                                onClick={onDelete}
                                disabled={deleting || saving}
                                className="inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                            >
                                {deleting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Trash2 className="size-4" aria-hidden />}
                                Sil
                            </button>
                        )}
                    </div>
                </div>

                {draft && !dirty && (
                    <div role="status" className="mt-6 flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center">
                        <History className="size-5 shrink-0 text-amber-700" aria-hidden />
                        <p className="min-w-0 flex-1 text-sm text-amber-900">
                            Bu qeyd üçün yadda saxlanmamış qaralama var ({formatDateTime(new Date(draft.savedAt).toISOString())}).
                            Bərpa etsəniz, o vaxtkı dəyişiklikləriniz forma qaytarılacaq; sonra &ldquo;Yadda saxla&rdquo; basın.
                        </p>
                        <div className="flex shrink-0 gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setValues(draft.values);
                                    setDirty(true);
                                }}
                                className="inline-flex min-h-11 items-center rounded-lg bg-amber-600 px-4 text-sm font-semibold text-white hover:bg-amber-700"
                            >
                                Bərpa et
                            </button>
                            <button
                                type="button"
                                onClick={clearDraft}
                                className="inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold text-amber-900 hover:bg-amber-100"
                            >
                                Qaralamanı sil
                            </button>
                        </div>
                    </div>
                )}

                {/* Locked while saving: the form reloads afterwards, so keystrokes
                    typed during the save would be lost. */}
                <fieldset disabled={saving || deleting} className="min-w-0">
                    <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
                        <div className="flex min-w-0 flex-col gap-6 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
                            {render(main)}
                            {advanced.length > 0 && (
                                <details
                                    open={advancedOpen}
                                    onToggle={(e) => setAdvancedOpen(e.currentTarget.open)}
                                    className="group rounded-xl border border-slate-200 bg-slate-50/60"
                                >
                                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 font-semibold text-slate-700 [&::-webkit-details-marker]:hidden">
                                        <span>
                                            Əlavə parametrlər
                                            <span className="block text-sm font-normal text-slate-500">
                                                URL ünvanı və Google üçün mətnlər. Adətən dəyişmək lazım deyil.
                                            </span>
                                        </span>
                                        <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                                    </summary>
                                    <div className="flex flex-col gap-6 border-t border-slate-200 p-4">{render(advanced)}</div>
                                </details>
                            )}
                        </div>
                        {/* Below xl the status, order and dates come first, so they
                            aren't buried under a long form on phones. */}
                        {side.length > 0 && (
                            <div className="order-first flex min-w-0 flex-col gap-5 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 xl:sticky xl:top-6 xl:order-none">
                                {render(side)}
                            </div>
                        )}
                    </div>
                </fieldset>
            </div>

            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur lg:left-[17rem]">
                <div className="admin-container flex min-h-16 items-center justify-end gap-4 py-2">
                    <p className="min-w-0 text-sm leading-snug text-slate-500" aria-live="polite">
                        {dirty ? (
                            <span className="font-medium text-amber-700">Yadda saxlanmamış dəyişikliklər var</span>
                        ) : updatedAt ? (
                            `Son dəfə yadda saxlanılıb: ${formatDateTime(updatedAt)}`
                        ) : (
                            "Hələ yadda saxlanmayıb"
                        )}
                    </p>
                    <button
                        type="submit"
                        disabled={saving || deleting}
                        className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-slate-900 px-6 font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                    >
                        {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
                        {id ? "Yadda saxla" : "Yarat"}
                    </button>
                </div>
            </div>
        </form>
    );
}
