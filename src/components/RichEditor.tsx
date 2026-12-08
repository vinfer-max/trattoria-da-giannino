import { useEditor, EditorContent, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyleKit } from "@tiptap/extension-text-style";
import TextAlign from "@tiptap/extension-text-align";
import { useEffect } from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Eraser,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const FONTS = [
  { label: "Predefinito", value: "" },
  { label: "Playfair Display", value: "Playfair Display, serif" },
  { label: "Cormorant Garamond", value: "Cormorant Garamond, serif" },
  { label: "Lora", value: "Lora, serif" },
  { label: "Libre Baskerville", value: "Libre Baskerville, serif" },
  { label: "Cinzel", value: "Cinzel, serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Inter", value: "Inter, sans-serif" },
  { label: "Montserrat", value: "Montserrat, sans-serif" },
  { label: "Raleway", value: "Raleway, sans-serif" },
  { label: "Josefin Sans", value: "Josefin Sans, sans-serif" },
  { label: "Oswald", value: "Oswald, sans-serif" },
  { label: "Dancing Script", value: "Dancing Script, cursive" },
  { label: "Great Vibes", value: "Great Vibes, cursive" },
  { label: "Pacifico", value: "Pacifico, cursive" },
  { label: "Courier", value: "Courier New, monospace" },
];

const SIZES = ["", "12px", "14px", "16px", "18px", "20px", "24px", "28px", "32px", "40px", "48px", "56px", "64px", "72px", "88px"];

// Palette rapide pensate per le superfici scure della trattoria.
const QUICK_TEXT_COLORS = ["#f5f5f4", "#e7e5e4", "#a8a29e", "#78716c", "#fbbf24", "#f59e0b", "#dc2626", "#16a34a", "#60a5fa", "#ffffff"];
const QUICK_BG_COLORS = ["#1c1917", "#292524", "#44403c", "#78350f", "#fbbf24", "#7c2d12", "#14532d", "#1e3a5f"];

export default function RichEditor({
  value,
  onChange,
  ariaLabel,
  minHeight = 140,
}: {
  value: string;
  onChange: (html: string) => void;
  ariaLabel?: string;
  minHeight?: number;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ link: { openOnClick: false } }), TextStyleKit, TextAlign.configure({ types: ["heading", "paragraph"] })],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: "rich-content rich-editor-content focus:outline-none px-4 py-3",
        style: `--editor-min-height:${minHeight}px`,

        role: "textbox",
        "aria-label": ariaLabel ?? "Testo formattato",
        "aria-multiline": "true",
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) editor.commands.setContent(value, { emitUpdate: false });
  }, [value, editor]);

  const st =
    useEditorState({
      editor,
      selector: ({ editor: e }) =>
        e
          ? {
              bold: e.isActive("bold"),
              italic: e.isActive("italic"),
              underline: e.isActive("underline"),
              strike: e.isActive("strike"),
              left: e.isActive({ textAlign: "left" }),
              center: e.isActive({ textAlign: "center" }),
              right: e.isActive({ textAlign: "right" }),
              justify: e.isActive({ textAlign: "justify" }),
              bullet: e.isActive("bulletList"),
              ordered: e.isActive("orderedList"),
              h2: e.isActive("heading", { level: 2 }),
              h3: e.isActive("heading", { level: 3 }),
              font: (e.getAttributes("textStyle")["fontFamily"] as string) ?? "",
              size: (e.getAttributes("textStyle")["fontSize"] as string) ?? "",
              color: (e.getAttributes("textStyle")["color"] as string) ?? "",
              bg: (e.getAttributes("textStyle")["backgroundColor"] as string) ?? "",
            }
          : null,
    }) ?? {
      bold: false, italic: false, underline: false, strike: false,
      left: false, center: false, right: false, justify: false,
      bullet: false, ordered: false, h2: false, h3: false,
      font: "", size: "", color: "", bg: "",
    };

  if (!editor) {
    return <div className="rounded-md border border-border bg-card" style={{ minHeight }} />;
  }

  const c = () => editor.chain().focus();

  const Btn = ({
    on,
    active,
    title,
    children,
  }: {
    on: () => void;
    active?: boolean;
    title: string;
    children: React.ReactNode;
  }) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={on}
      className={cn("h-8 w-8 shrink-0 rounded", active && "bg-muted text-foreground ring-1 ring-border")}
    >
      {children}
    </Button>
  );

  const sel = "h-8 rounded border border-input bg-background px-2 text-sm text-foreground";

  return (
    <div className="min-w-0 max-w-full [contain:inline-size] overflow-hidden rounded-md border border-border bg-card">
      <div
        role="toolbar"
        aria-label="Formattazione testo"
        className="rich-editor-toolbar flex flex-nowrap items-center gap-1 overflow-x-auto border-b border-border p-2 sm:flex-wrap"
      >
        <select
          className={sel}
          value={st.font}
          onChange={(e) => (e.target.value ? c().setFontFamily(e.target.value).run() : c().unsetFontFamily().run())}
          title="Carattere"
          aria-label="Carattere"
        >
          {FONTS.map((f) => (
            <option key={f.label} value={f.value} style={{ fontFamily: f.value || undefined }}>
              {f.label}
            </option>
          ))}
        </select>
        <select
          className={sel}
          value={st.size}
          onChange={(e) => (e.target.value ? c().setFontSize(e.target.value).run() : c().unsetFontSize().run())}
          title="Dimensione"
          aria-label="Dimensione del testo"
        >
          {SIZES.map((s) => (
            <option key={s} value={s}>
              {s ? s.replace("px", "") : "Dim."}
            </option>
          ))}
        </select>
        <label className="inline-flex h-8 items-center gap-1 px-1 text-xs" title="Colore testo">
          A
          <input
            type="color"
            aria-label="Colore del testo"
            value={st.color.startsWith("#") ? st.color : "#f5f5f4"}
            onChange={(e) => c().setColor(e.target.value).run()}
            className="h-6 w-6 cursor-pointer bg-transparent"
          />
        </label>
        <div className="flex items-center gap-0.5" title="Colori rapidi testo">
          {QUICK_TEXT_COLORS.map((color) => (
            <Button
              key={color}
              type="button"
              variant="ghost"
              size="icon"
              title={color}
              aria-label={`Colore testo ${color}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => c().setColor(color).run()}
              className={cn("h-4 w-4 rounded-full border border-border", st.color.toLowerCase() === color && "ring-2 ring-accent")}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <label className="inline-flex h-8 items-center gap-1 px-1 text-xs" title="Evidenziatore">
          Sf
          <input
            type="color"
            aria-label="Colore dell'evidenziatore"
            value={st.bg.startsWith("#") ? st.bg : "#1c1917"}
            onChange={(e) => c().setBackgroundColor(e.target.value).run()}
            className="h-6 w-6 cursor-pointer bg-transparent"
          />
        </label>
        <div className="flex items-center gap-0.5" title="Colori rapidi evidenziatore">
          {QUICK_BG_COLORS.map((color) => (
            <Button
              key={color}
              type="button"
              variant="ghost"
              size="icon"
              title={color}
              aria-label={`Evidenziatore ${color}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => c().setBackgroundColor(color).run()}
              className={cn("h-4 w-4 rounded-full border border-border", st.bg.toLowerCase() === color && "ring-2 ring-accent")}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <span className="mx-1 h-6 w-px bg-border" />
        <Btn title="Grassetto" active={st.bold} on={() => c().toggleBold().run()}><Bold className="h-4 w-4" /></Btn>
        <Btn title="Corsivo" active={st.italic} on={() => c().toggleItalic().run()}><Italic className="h-4 w-4" /></Btn>
        <Btn title="Sottolineato" active={st.underline} on={() => c().toggleUnderline().run()}><Underline className="h-4 w-4" /></Btn>
        <Btn title="Barrato" active={st.strike} on={() => c().toggleStrike().run()}><Strikethrough className="h-4 w-4" /></Btn>
        <span className="mx-1 h-6 w-px bg-border" />
        <Btn title="Paragrafo" on={() => c().setParagraph().run()}><Pilcrow className="h-4 w-4" /></Btn>
        <Btn title="Titolo" active={st.h2} on={() => c().toggleHeading({ level: 2 }).run()}><Heading2 className="h-4 w-4" /></Btn>
        <Btn title="Sottotitolo" active={st.h3} on={() => c().toggleHeading({ level: 3 }).run()}><Heading3 className="h-4 w-4" /></Btn>
        <Btn title="Citazione" on={() => c().toggleBlockquote().run()}><Quote className="h-4 w-4" /></Btn>
        <span className="mx-1 h-6 w-px bg-border" />
        <Btn title="Sinistra" active={st.left} on={() => c().setTextAlign("left").run()}><AlignLeft className="h-4 w-4" /></Btn>
        <Btn title="Centro" active={st.center} on={() => c().setTextAlign("center").run()}><AlignCenter className="h-4 w-4" /></Btn>
        <Btn title="Destra" active={st.right} on={() => c().setTextAlign("right").run()}><AlignRight className="h-4 w-4" /></Btn>
        <Btn title="Giustificato" active={st.justify} on={() => c().setTextAlign("justify").run()}><AlignJustify className="h-4 w-4" /></Btn>
        <span className="mx-1 h-6 w-px bg-border" />
        <Btn title="Elenco puntato" active={st.bullet} on={() => c().toggleBulletList().run()}><List className="h-4 w-4" /></Btn>
        <Btn title="Elenco numerato" active={st.ordered} on={() => c().toggleOrderedList().run()}><ListOrdered className="h-4 w-4" /></Btn>
        <Btn title="Inserisci o rimuovi link" on={() => {
          const url = window.prompt("Indirizzo del link (vuoto per rimuovere)", editor.getAttributes("link")["href"] || "https://");
          if (url === null) return;
          if (!url) c().unsetLink().run(); else c().setLink({ href: url }).run();
        }}><Link2 className="h-4 w-4" /></Btn>
        <span className="mx-1 h-6 w-px bg-border" />
        <Btn title="Rimuovi formattazione" on={() => c().unsetAllMarks().unsetTextAlign().run()}><Eraser className="h-4 w-4" /></Btn>
        <Btn title="Annulla" on={() => c().undo().run()}><Undo2 className="h-4 w-4" /></Btn>
        <Btn title="Ripeti" on={() => c().redo().run()}><Redo2 className="h-4 w-4" /></Btn>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
