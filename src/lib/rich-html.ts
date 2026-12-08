/**
 * I testi salvati con il vecchio editor contengono stili scritti a mano
 * (colore, carattere, dimensione, grassetto/corsivo "da stile") che scavalcano
 * il design del sito. Qui li togliamo alla visualizzazione e al salvataggio:
 * il testo prende sempre l'aspetto della pagina, mentre la formattazione vera
 * (grassetto, corsivo, sottolineato, elenchi, allineamento) resta.
 */

const THEME_PROPERTIES =
  /(?:^|;)\s*(?:color|background|background-color|font-family|font-size|font-weight|font-style|line-height|letter-spacing|text-transform|vertical-align)\s*:[^;]*/gi;

function cleanStyleAttribute(style: string): string {
  return style
    .replace(THEME_PROPERTIES, "")
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .join("; ");
}

/**
 * I testi salvati dall'area riservata vengono marcati: da quel momento la loro
 * formattazione (carattere, colore, dimensione) va rispettata, mentre i testi
 * vecchi continuano a essere ripuliti dagli stili scritti a mano.
 */
export const STYLE_MARKER = "<!--site-styled-->";

export function markStyled(html: string | null | undefined): string {
  const value = (html ?? "").trim();
  if (!value || value.startsWith(STYLE_MARKER)) return value;
  return `${STYLE_MARKER}${value}`;
}

export function isStyledHtml(html: string | null | undefined): boolean {
  return (html ?? "").trimStart().startsWith(STYLE_MARKER);
}

export function stripStyleMarker(html: string | null | undefined): string {
  return (html ?? "").replace(STYLE_MARKER, "").trim();
}

/** Rimuove solo gli stili che devono dipendere dal design del sito. */
export function stripThemeStyles(html: string | null | undefined): string {
  if (!html) return "";
  let result = html.replace(
    /\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi,
    (_match, doubleQuoted?: string, singleQuoted?: string) => {
      const kept = cleanStyleAttribute(doubleQuoted ?? singleQuoted ?? "");
      return kept ? ` style="${kept}"` : "";
    },
  );

  // Span rimasti senza attributi: non servono più.
  for (let i = 0; i < 2; i += 1) {
    const next = result.replace(/<span\s*>([\s\S]*?)<\/span>/gi, "$1");
    if (next === result) break;
    result = next;
  }
  return result;
}

/** Testo semplice da un frammento HTML (tag via, entità decodificate, spazi compattati). */
export function htmlToText(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&#(x[0-9a-f]+|\d+);/gi, (entity, code: string) => {
      const point = code.toLowerCase().startsWith("x") ? parseInt(code.slice(1), 16) : Number(code);
      return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : entity;
    })
    .replace(/&(nbsp|amp|lt|gt|quot|apos);/g, (_, key: string) => ({ nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" })[key] ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Nella carta dei vini l'indicazione geografica è separata dal vitigno con un
 * trattino. Alcune voci usano il trattino lungo (—) o quello medio (–): qui
 * diventano tutte " - ", così la riga è uniforme e divisibile allo stesso modo.
 */
export function normalizeWineDash(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .replace(/\s*[—–]\s*/g, " - ")
    .replace(/\s+-\s+/g, " - ")
    .trim();
}

/**
 * I separatori tra un piatto e l'altro sono righe di trattini bassi o lineette
 * (`_`, `__`, `-`, `—`…) scritte a mano, quindi di lunghezza diversa. Qui ogni
 * riga fatta solo di quei segni diventa esattamente `___`.
 */
export function normalizeSeparators(html: string | null | undefined): string {
  if (!html) return "";
  return html.replace(/(>|^)([^<>]*)(?=<|$)/g, (whole, lead: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed || !/^[_\-–—\s]+$/.test(trimmed)) return whole;
    const spaces = text.startsWith(" ") ? " " : "";
    return `${lead}${spaces}___`;
  });
}


/**
 * Come stripThemeStyles, ma per i nomi (categorie, prodotti, voci): toglie i
 * paragrafi così il testo resta in linea con il resto della riga e non cambia
 * dimensione quando lo si modifica.
 */
export function toInlineHtml(html: string | null | undefined): string {
  return stripThemeStyles(html)
    .replace(/<\/(?:p|div)>\s*<(?:p|div)\b[^>]*>/gi, "<br>")
    .replace(/<\/?(?:p|div)\b[^>]*>/gi, "")
    .replace(/^(?:\s*<br\s*\/?>\s*)+|(?:\s*<br\s*\/?>\s*)+$/gi, "")
    .trim();
}
