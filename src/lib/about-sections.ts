/**
 * Le "sezioni di testo" della pagina Chi siamo (stessa idea di quelle della Home:
 * un titolo e un blocco di testo, con visibilità e ordine) vengono salvate nelle
 * impostazioni del sito, così si gestiscono dall'area riservata senza cambiare
 * la struttura del database.
 */
export type AboutSection = {
  id: string;
  title: string;
  content: string;
  is_visible: boolean;
};

export const ABOUT_SECTIONS_KEY = "chi_siamo_sezioni";

const fallbackId = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function newAboutSection(): AboutSection {
  return { id: fallbackId(), title: "", content: "<p></p>", is_visible: true };
}

type RawSection = { id?: unknown; title?: unknown; content?: unknown; is_visible?: unknown };

export function parseAboutSections(raw: string | null | undefined): AboutSection[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is RawSection => typeof item === "object" && item !== null)
      .map((item) => ({
        id: typeof item.id === "string" && item.id ? item.id : fallbackId(),
        title: typeof item.title === "string" ? item.title : "",
        content: typeof item.content === "string" ? item.content : "",
        is_visible: item.is_visible !== false,
      }));
  } catch {
    return [];
  }
}

export function serializeAboutSections(sections: AboutSection[]): string {
  return JSON.stringify(sections.map(({ id, title, content, is_visible }) => ({ id, title, content, is_visible })));
}
