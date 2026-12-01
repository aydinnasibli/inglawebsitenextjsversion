"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import {
    Bold,
    Heading2,
    Heading3,
    Heading4,
    ImagePlus,
    Italic,
    Link2,
    List,
    ListOrdered,
    Loader2,
    Pilcrow,
    Quote,
    Redo2,
    Undo2,
    Unlink,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import { uploadImage } from "./image-input";

/**
 * Rich text field. The toolbar offers exactly what lib/rich-text.ts keeps
 * (headings h2–h4, bold, italic, links, lists, quotes, images); the server
 * sanitizes again on save, so pasted formatting outside that set is dropped.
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
    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3, 4, 5] },
                code: false,
                codeBlock: false,
                strike: false,
                underline: false,
                horizontalRule: false,
                link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
            }),
            ImageExtension.configure({ inline: false }),
        ],
        content: value,
        editorProps: {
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

    return (
        <div
            className={cn(
                // Typing focus shows on the whole box, like the other inputs (see the
                // admin focus rule in app/globals.css, which skips contenteditable).
                "overflow-hidden rounded-lg border bg-white focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-primary/60 has-[[contenteditable]:focus-visible]:outline-2 has-[[contenteditable]:focus-visible]:outline-offset-2 has-[[contenteditable]:focus-visible]:outline-slate-900",
                invalid ? "border-red-500" : "border-slate-300",
            )}
        >
            {editor ? <Toolbar editor={editor} folder={folder} /> : <div className="h-12 border-b border-slate-200 bg-slate-50" />}
            <EditorContent editor={editor} />
        </div>
    );
}

function Toolbar({ editor, folder }: { editor: Editor; folder: string }) {
    const fileRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);

    const state = useEditorState({
        editor,
        selector: ({ editor: e }) => ({
            paragraph: e.isActive("paragraph"),
            h2: e.isActive("heading", { level: 2 }),
            h3: e.isActive("heading", { level: 3 }),
            h4: e.isActive("heading", { level: 4 }),
            bold: e.isActive("bold"),
            italic: e.isActive("italic"),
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

    const insertImage = async (file: File) => {
        setUploading(true);
        try {
            const image = await uploadImage(file, folder);
            const alt = window.prompt("Şəkli təsvir edin (alternativ mətn)", "") ?? "";
            editor.chain().focus().setImage({ src: image.url, alt }).run();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Yükləmə alınmadı.");
        } finally {
            setUploading(false);
        }
    };

    return (
        // Groups wrap onto new rows on narrow screens instead of scrolling sideways.
        <div role="toolbar" aria-label="Formatlaşdırma" className="flex flex-wrap gap-x-2 gap-y-0.5 border-b border-slate-200 bg-slate-50 p-1">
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
                <Tool label="Nöqtəli siyahı" active={state.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}>
                    <List />
                </Tool>
                <Tool label="Nömrəli siyahı" active={state.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
                    <ListOrdered />
                </Tool>
                <Tool label="Sitat" active={state.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
                    <Quote />
                </Tool>
                <Tool label="Şəkil əlavə et" disabled={uploading} onClick={() => fileRef.current?.click()}>
                    {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />}
                </Tool>
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (file) void insertImage(file);
                    }}
                />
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
