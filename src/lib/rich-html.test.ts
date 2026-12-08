import { describe, expect, it } from "vitest";
import { normalizeSeparators, normalizeWineDash, toInlineHtml } from "./rich-html";

describe("Formattazione dei contenuti", () => {
  it("uniforma i trattini dei vini al trattino corto", () => {
    expect(normalizeWineDash("Sicilia — Nero d'Avola")).toBe("Sicilia - Nero d'Avola");
    expect(normalizeWineDash("Etna–Nerello Mascalese")).toBe("Etna - Nerello Mascalese");
  });

  it("trasforma i nomi formattati in testo in linea senza perdere il grassetto", () => {
    expect(toInlineHtml('<p><span style="color: #fff"><strong>Etna Bianco</strong></span></p>')).toBe("<strong>Etna Bianco</strong>");
  });

  it("uniforma le righe separatrici a tre trattini bassi", () => {
    expect(normalizeSeparators("<p>---</p><p>_____</p>")).toBe("<p>___</p><p>___</p>");
  });
});
