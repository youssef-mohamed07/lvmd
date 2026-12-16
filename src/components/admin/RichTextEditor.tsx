"use client";

import Image from "@tiptap/extension-image";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2, type LucideIcon } from "lucide-react";
import { useRef, useState } from "react";
import { inputClass, secondaryButton } from "./ui";

type Props = {
  initialHtml: string;
  onChange: (html: string) => void;
  /** Uploads an image and returns its address, or null after showing the error. */
  uploadImage: (file: File) => Promise<string | null>;
};

const imageFiles = (data: DataTransfer | null) => Array.from(data?.files ?? []).filter((file) => file.type.startsWith("image/"));

export function RichTextEditor({ initialHtml, onChange, uploadImage }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const editorRef = useRef<Editor | null>(null);
  const [linkDraft, setLinkDraft] = useState<string | null>(null);

  const insertImages = async (files: File[]) => {
    for (const file of files) {
      const src = await uploadImage(file);
      if (src) editorRef.current?.chain().focus().setImage({ src, alt: "" }).createParagraphNear().run();
    }
  };

  const editor = useEditor({
    immediatelyRender: false,
    content: initialHtml,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, defaultProtocol: "https", protocols: ["https", "http", "mailto", "tel"] },
      }),
      Image,
    ],
    editorProps: {
      attributes: { class: "article-body min-h-[380px] px-5 py-5 outline-none", "aria-label": "Texte de l’article", role: "textbox", "aria-multiline": "true" },
      /* Images copied from another site cannot be published: they would vanish on save, so never show them. */
      transformPastedHTML: (html) => html.replace(/<img\b[^>]*>/gi, ""),
      handlePaste: (_view, event) => {
        const files = imageFiles(event.clipboardData);
        if (files.length === 0 || event.clipboardData?.getData("text/html")) return false;
        void insertImages(files);
        return true;
      },
      handleDrop: (_view, event) => {
        const files = imageFiles(event.dataTransfer);
        if (files.length === 0) return false;
        event.preventDefault();
        void insertImages(files);
        return true;
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.getHTML()),
  });
  editorRef.current = editor;

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      h2: current?.isActive("heading", { level: 2 }) ?? false,
      h3: current?.isActive("heading", { level: 3 }) ?? false,
      bold: current?.isActive("bold") ?? false,
      italic: current?.isActive("italic") ?? false,
      bullet: current?.isActive("bulletList") ?? false,
      ordered: current?.isActive("orderedList") ?? false,
      quote: current?.isActive("blockquote") ?? false,
      link: current?.isActive("link") ?? false,
      image: current?.isActive("image") ?? false,
      imageAlt: String(current?.getAttributes("image").alt ?? ""),
      canUndo: current?.can().undo() ?? false,
      canRedo: current?.can().redo() ?? false,
    }),
  });

  if (!editor || !state) return <div className="min-h-[440px]" aria-busy="true" />;

  const applyLink = () => {
    const typed = (linkDraft ?? "").trim();
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!typed) chain.unsetLink().run();
    else {
      const href = /^(https?:|mailto:|tel:|\/)/i.test(typed) ? typed : typed.includes("@") ? `mailto:${typed}` : `https://${typed}`;
      if (editor.state.selection.empty && !state.link) chain.insertContent({ type: "text", text: typed, marks: [{ type: "link", attrs: { href } }] }).run();
      else chain.setLink({ href }).run();
    }
    setLinkDraft(null);
  };

  const tool = (label: string, Icon: LucideIcon, run: () => void, active = false, disabled = false) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={run}
      className={`grid h-10 w-10 place-items-center rounded-lg transition disabled:opacity-30 ${active ? "bg-[#202020] text-white" : "text-[#424242] hover:bg-[#f1f1f1]"}`}
    >
      <Icon size={18} />
    </button>
  );
  const gap = <span className="mx-1 h-6 w-px bg-[#202020]/12" aria-hidden />;

  return (
    <div>
      <div role="toolbar" aria-label="Mise en forme" className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 rounded-t-2xl border-b border-[#202020]/10 bg-white px-2 py-1.5">
        {tool("Titre", Heading2, () => editor.chain().focus().toggleHeading({ level: 2 }).run(), state.h2)}
        {tool("Sous-titre", Heading3, () => editor.chain().focus().toggleHeading({ level: 3 }).run(), state.h3)}
        {gap}
        {tool("Gras", Bold, () => editor.chain().focus().toggleBold().run(), state.bold)}
        {tool("Italique", Italic, () => editor.chain().focus().toggleItalic().run(), state.italic)}
        {tool("Lien", Link2, () => setLinkDraft(String(editor.getAttributes("link").href ?? "")), state.link)}
        {gap}
        {tool("Liste à puces", List, () => editor.chain().focus().toggleBulletList().run(), state.bullet)}
        {tool("Liste numérotée", ListOrdered, () => editor.chain().focus().toggleOrderedList().run(), state.ordered)}
        {tool("Citation", Quote, () => editor.chain().focus().toggleBlockquote().run(), state.quote)}
        {tool("Ajouter une image", ImagePlus, () => fileInput.current?.click())}
        {gap}
        {tool("Annuler", Undo2, () => editor.chain().focus().undo().run(), false, !state.canUndo)}
        {tool("Rétablir", Redo2, () => editor.chain().focus().redo().run(), false, !state.canRedo)}
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          multiple
          hidden
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            void insertImages(files);
          }}
        />
      </div>

      {linkDraft !== null && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#202020]/10 bg-[#fafafa] px-3 py-2.5">
          <input
            autoFocus
            value={linkDraft}
            onChange={(event) => setLinkDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") { event.preventDefault(); applyLink(); }
              if (event.key === "Escape") setLinkDraft(null);
            }}
            aria-label="Adresse du lien"
            placeholder="www.exemple.fr ou /devis"
            className={`${inputClass} min-w-0 flex-1`}
          />
          <button type="button" onClick={applyLink} className={secondaryButton}>{linkDraft.trim() || !state.link ? "Appliquer" : "Retirer le lien"}</button>
        </div>
      )}

      {state.image && (
        <label className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[#202020]/10 bg-[#fafafa] px-3 py-2.5 text-[13px] font-semibold text-[#424242]">
          Description de l’image
          <input
            value={state.imageAlt}
            onChange={(event) => editor.commands.updateAttributes("image", { alt: event.target.value })}
            placeholder="Ce que montre l’image, pour Google et les lecteurs d’écran"
            className={`${inputClass} min-w-[200px] flex-1 font-normal`}
          />
        </label>
      )}

      <EditorContent editor={editor} />
    </div>
  );
}
