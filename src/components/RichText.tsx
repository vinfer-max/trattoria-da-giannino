import { useMemo } from "react";
import DOMPurify from "dompurify";
import { isStyledHtml, stripStyleMarker, stripThemeStyles } from "@/lib/rich-html";

export default function RichText({ html, className = "", preserveStyles = false }: { html: string; className?: string; preserveStyles?: boolean }) {
  // preserveStyles: il testo tiene la formattazione scelta nell'editor (font,
  // colore, dimensione). Senza, gli stili scritti a mano vengono tolti così
  // valgono i colori del design del sito.
  const clean = useMemo(() => {
    const keepStyles = preserveStyles || isStyledHtml(html);
    const styled = keepStyles ? stripStyleMarker(html) : stripThemeStyles(html);
    return typeof window === "undefined" ? styled : DOMPurify.sanitize(styled);
  }, [html, preserveStyles]);
  return <div className={`rich-text ${className}`} dangerouslySetInnerHTML={{ __html: clean }} />;
}
