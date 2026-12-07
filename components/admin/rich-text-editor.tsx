"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    Bold,
    Heading2,
    Heading3,
    Heading4,
    ImagePlus,
    Images,
    Italic,
    Link2,
    List,
    ListOrdered,
    Loader2,
    Pilcrow,
    Quote,
    Minus,
    Redo2,
    Strikethrough,
    Underline,
    Undo2,
    Unlink,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { Figure, Gallery, uploadBodyImages, type BodyImage } from "./rich-text-media";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

/** Inserts one figure per image at `at` (clamped to the document), then puts the cursor after them. */
function insertFigures(editor: Editor, at: number, images: BodyImage[]) {
    const pos = Math.min(Math.max(at, 0), editor.state.doc.content.size);
    editor.chain().focus().insertContentAt(pos, images.map((attrs) => ({ type: "figure", attrs }))).run();
}

function imageFiles(list: FileList | null | undefined): File[] {
    return [...(list ?? [])].filter((f) => IMAGE_TYPES.includes(f.type));
}

/**
 * Rich text field. The toolbar offers exactly what lib/rich-text.ts keeps
 * (headings h2–h4, bold, italic, underline, strikethrough, alignment, links,
 * lists, quotes, dividers, images with captions and image galleries); the
 * server sanitizes again on save, so pasted formatting outside that set is
 * dropped.
 *
 * Images go in wherever the cursor is: pick one or many from the toolbar,
 * or drop or paste them into the text, where they land at the drop point.
 */
export function RichTextEditor({
    id,
    value,
    onChange,
    folder,
    labelledBy,
    invalid,
    required,
}: {
    id: string;
    value: string;
    onChange: (html: string) => void;
    folder: string;
    labelledBy: string;
    invalid?: boolean;
    required?: boolean;
}) {
    const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);

    /** Uploads one after another, showing progress in the toolbar. */
    const upload = async (files: File[]): Promise<BodyImage[]> => {
        setUploading({ done: 0, total: files.length });
        try {
            return await uploadBodyImages(files, folder, (done) => setUploading({ done, total: files.length }));
        } finally {
            setUploading(null);
        }
    };
    // The editor is created once; its handlers reach the latest upload through this ref.
    const uploadRef = useRef(upload);
    useEffect(() => {
        uploadRef.current = upload;
    });

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3, 4, 5] },
                code: false,
                codeBlock: false,
                link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
            }),
            TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right"] }),
            Figure,
            Gallery.configure({ folder }),
        ],
        content: value,
        editorProps: {
            handlePaste: (view, event) => {
                const files = imageFiles(event.clipboardData?.files);
                if (!files.length) return false;
                event.preventDefault();
                void uploadRef.current(files).then((images) => {
                    if (images.length) insertImages(view.state.selection.from, images);
                });
                return true;
            },
            handleDrop: (view, event, _slice, moved) => {
                if (moved) return false;
                const files = imageFiles(event.dataTransfer?.files);
                if (!files.length) return false;
                event.preventDefault();
                const at = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos ?? view.state.selection.from;
                void uploadRef.current(files).then((images) => {
                    if (images.length) insertImages(at, images);
                });
                return true;
            },
            attributes: {
                id,
                role: "textbox",
                "aria-multiline": "true",
                "aria-labelledby": labelledBy,
                ...(invalid ? { "aria-invalid": "true" } : {}),
                ...(required ? { "aria-required": "true" } : {}),
                class: "rich-text min-h-64 max-w-[72ch] px-4 py-4 text-base focus:outline-none sm:px-5 md:text-lg",
            },
        },
        onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
    });

    // Paste and drop handlers are created with the editor, before it exists; they reach it through this ref.
    const editorRef = useRef<Editor | null>(null);
    useEffect(() => {
        editorRef.current = editor;
    }, [editor]);

    /** Puts images in at a document position, one block each, kept inside the document. */
    function insertImages(at: number, images: BodyImage[]) {
        const current = editorRef.current;
        if (!current || current.isDestroyed) return;
        insertFigures(current, at, images);
    }

    return (
        <div
            className={cn(
                // Typing focus shows on the whole box, like the other inputs (see the
                // admin focus rule in app/globals.css, which skips contenteditable).
                // overflow-clip (not hidden) keeps the rounded corners without
                // breaking the toolbar's sticky position.
                "overflow-clip rounded-lg border bg-white focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-primary/60 has-[[contenteditable]:focus-visible]:outline-2 has-[[contenteditable]:focus-visible]:outline-offset-2 has-[[contenteditable]:focus-visible]:outline-slate-900",
                invalid ? "border-red-500" : "border-slate-300",
            )}
        >
            {editor ? <Toolbar editor={editor} upload={upload} uploading={uploading} /> : <div className="h-12 border-b border-slate-200 bg-slate-50" />}
            <EditorContent editor={editor} />
        </div>
    );
}

function Toolbar({
    editor,
    upload,
    uploading,
}: {
    editor: Editor;
    upload: (files: File[]) => Promise<BodyImage[]>;
    uploading: { done: number; total: number } | null;
}) {
    const imagesRef = useRef<HTMLInputElement>(null);
    const galleryRef = useRef<HTMLInputElement>(null);

    const state = useEditorState({
        editor,
        selector: ({ editor: e }) => ({
            paragraph: e.isActive("paragraph"),
            h2: e.isActive("heading", { level: 2 }),
            h3: e.isActive("heading", { level: 3 }),
            h4: e.isActive("heading", { level: 4 }),
            bold: e.isActive("bold"),
            italic: e.isActive("italic"),
            underline: e.isActive("underline"),
            strike: e.isActive("strike"),
            left: e.isActive({ textAlign: "left" }),
            center: e.isActive({ textAlign: "center" }),
            right: e.isActive({ textAlign: "right" }),
            bullet: e.isActive("bulletList"),
            ordered: e.isActive("orderedList"),
            quote: e.isActive("blockquote"),
            link: e.isActive("link"),
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
        }),
    });

    const setLink = () => {
        const previous = (editor.getAttributes("link").href as string | undefined) ?? "";
        const href = window.prompt("Keçidin ünvanı (https://… və ya /services kimi saytdaxili yol)", previous);
        if (href === null) return;
        if (href.trim() === "") {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
        }
        editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim() }).run();
    };

    /** Each picked image becomes its own block at the cursor, in the order picked. */
    const addImages = async (files: File[]) => {
        const at = editor.state.selection.from;
        const images = await upload(files);
        if (images.length) insertFigures(editor, at, images);
    };

    /** The picked images go in side by side as one gallery block at the cursor. */
    const addGallery = async (files: File[]) => {
        const at = editor.state.selection.from;
        const images = await upload(files);
        if (!images.length) return;
        const pos = Math.min(at, editor.state.doc.content.size);
        editor
            .chain()
            .focus()
            .insertContentAt(pos, { type: "gallery", attrs: { images, columns: images.length === 2 || images.length === 4 ? 2 : 3 } })
            .run();
    };

    const filePicker = (ref: React.RefObject<HTMLInputElement | null>, onFiles: (files: File[]) => void) => (
        <input
            ref={ref}
            type="file"
            multiple
            accept={IMAGE_TYPES.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
                const files = imageFiles(e.target.files);
                e.target.value = "";
                if (files.length) onFiles(files);
            }}
        />
    );

    return (
        // Groups wrap onto new rows on narrow screens instead of scrolling sideways.
        // Sticky from sm up (under the top bar, h-14, until lg) so long texts keep it
        // in reach; on phones it wraps to several rows and would hide the text.
        <div
            role="toolbar"
            aria-label="Formatlaşdırma"
            className="z-20 flex flex-wrap gap-x-2 gap-y-0.5 border-b border-slate-200 bg-slate-50 p-1 sm:sticky sm:top-14 lg:top-0"
        >
            <Group>
                <Tool label="Paraqraf" active={state.paragraph} onClick={() => editor.chain().focus().setParagraph().run()}>
                    <Pilcrow />
                </Tool>
                <Tool label="Başlıq" active={state.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
                    <Heading2 />
                </Tool>
                <Tool label="Alt başlıq" active={state.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
                    <Heading3 />
                </Tool>
                <Tool label="Kiçik başlıq" active={state.h4} onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>
                    <Heading4 />
                </Tool>
            </Group>
            <Group>
                <Tool label="Qalın" active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
                    <Bold />
                </Tool>
                <Tool label="Kursiv" active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
                    <Italic />
                </Tool>
                <Tool label="Altdan xətt" active={state.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
                    <Underline />
                </Tool>
                <Tool label="Üstündən xətt" active={state.strike} onClick={() => editor.chain().focus().toggleStrike().run()}>
                    <Strikethrough />
                </Tool>
                <Tool label={state.link ? "Keçidi redaktə et" : "Keçid əlavə et"} active={state.link} onClick={setLink}>
                    <Link2 />
                </Tool>
                {state.link && (
                    <Tool label="Keçidi sil" onClick={() => editor.chain().focus().extendMarkRange("link").unsetLink().run()}>
                        <Unlink />
                    </Tool>
                )}
            </Group>
            <Group>
                <Tool label="Sola düz" active={state.left} onClick={() => editor.chain().focus().setTextAlign("left").run()}>
                    <AlignLeft />
                </Tool>
                <Tool label="Mərkəzə düz" active={state.center} onClick={() => editor.chain().focus().setTextAlign("center").run()}>
                    <AlignCenter />
                </Tool>
                <Tool label="Sağa düz" active={state.right} onClick={() => editor.chain().focus().setTextAlign("right").run()}>
                    <AlignRight />
                </Tool>
            </Group>
            <Group>
                <Tool label="Nöqtəli siyahı" active={state.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}>
                    <List />
                </Tool>
                <Tool label="Nömrəli siyahı" active={state.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
                    <ListOrdered />
                </Tool>
                <Tool label="Sitat" active={state.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
                    <Quote />
                </Tool>
                <Tool label="Ayırıcı xətt" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
                    <Minus />
                </Tool>
            </Group>
            <Group>
                <Tool label="Şəkil əlavə et (bir və ya bir neçə)" disabled={uploading !== null} onClick={() => imagesRef.current?.click()}>
                    <ImagePlus />
                </Tool>
                <Tool label="Qalereya əlavə et (şəkillər yan-yana)" disabled={uploading !== null} onClick={() => galleryRef.current?.click()}>
                    <Images />
                </Tool>
                {filePicker(imagesRef, (files) => void addImages(files))}
                {filePicker(galleryRef, (files) => void addGallery(files))}
                {uploading && (
                    <span role="status" className="flex items-center gap-1.5 px-2 text-sm font-medium text-slate-600">
                        <Loader2 className="size-4 animate-spin" aria-hidden /> Yüklənir {uploading.done}/{uploading.total}
                    </span>
                )}
            </Group>
            <Group className="ml-auto">
                <Tool label="Geri al" disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()}>
                    <Undo2 />
                </Tool>
                <Tool label="Təkrarla" disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()}>
                    <Redo2 />
                </Tool>
            </Group>
        </div>
    );
}

function Tool({
    label,
    active,
    disabled,
    onClick,
    children,
}: {
    label: string;
    active?: boolean;
    disabled?: boolean;
    onClick: () => void;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            aria-pressed={active}
            title={label}
            className={cn(
                "grid size-11 place-items-center rounded-md text-slate-600 transition-colors [&_svg]:size-4.5 disabled:opacity-30",
                active ? "bg-slate-900 text-white" : "hover:bg-slate-200 hover:text-slate-900",
            )}
        >
            {children}
        </button>
    );
}

/** Buttons that belong together wrap as one unit. */
function Group({ className, children }: { className?: string; children: React.ReactNode }) {
    return <div className={cn("flex shrink-0 gap-0.5", className)}>{children}</div>;
}
