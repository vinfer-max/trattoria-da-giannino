import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, RotateCcw, Save, Trash2 } from "lucide-react";
import { uploadImage } from "@/lib/cms";
import {
  DESIGN_DEFAULTS,
  DESIGN_FONTS,
  DESIGN_PRESETS,
  PALETTE_GROUPS,
  PRESET_LABELS,
  fetchDesign,
  saveDesign,
  type DesignSettings,
} from "@/lib/site-design";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DesignPreview } from "@/components/DesignPreview";

const colors: { key: keyof DesignSettings; label: string }[] = [
  { key: "background", label: "Sfondo del sito" },
  { key: "surface", label: "Superfici e schede" },
  { key: "foreground", label: "Testo principale" },
  { key: "muted", label: "Testo secondario" },
  { key: "accent", label: "Colore d'accento" },
  { key: "border", label: "Bordi" },
];

const BACKGROUNDS: { value: DesignSettings["backgroundStyle"]; label: string }[] = [
  { value: "plain", label: "Tinta unita" },
  { value: "paper", label: "Carta" },
  { value: "lines", label: "Righe sottili" },
  { value: "dots", label: "Puntinato" },
  { value: "grid", label: "Griglia" },
];

/** Sfondi decorativi: texture morbide, non geometriche. */
const ART_BACKGROUNDS: { value: DesignSettings["backgroundStyle"]; label: string }[] = [
  { value: "velluto", label: "Velluto" },
  { value: "marmo", label: "Marmo" },
  { value: "fumo", label: "Fumo" },
  { value: "tramonto", label: "Tramonto" },
  { value: "chiaroscuro", label: "Chiaroscuro" },
];

export function DesignManager() {
  const [settings, setSettings] = useState<DesignSettings>(DESIGN_DEFAULTS);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<"logo" | "background" | null>(null);

  useEffect(() => {
    fetchDesign()
      .then(setSettings)
      .catch(() => toast.error("Impossibile caricare il design"));
  }, []);

  const update = (patch: Partial<DesignSettings>) => setSettings((prev) => ({ ...prev, ...patch }));

  const save = async () => {
    setBusy(true);
    try {
      await saveDesign(settings);
      window.dispatchEvent(new Event("site-design-changed"));
      toast.success("Design applicato a tutto il sito");
    } catch (error) {
      toast.error((error as Error).message);
    }
    setBusy(false);
  };

  const upload = async (file: File | undefined, target: "logo" | "background") => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Scegli un'immagine");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Dimensione massima: 10 MB");
      return;
    }
    setUploading(target);
    try {
      const url = await uploadImage(file, target === "logo" ? "logo" : "design");
      update(target === "logo" ? { logoUrl: url } : { backgroundImage: url });
      toast.success("Immagine pronta: premi Salva per applicarla");
    } catch (error) {
      toast.error((error as Error).message);
    }
    setUploading(null);
  };

  const reset = () => {
    if (confirm("Ripristinare il design originale? Le modifiche saranno applicate solo dopo aver premuto Salva.")) {
      setSettings({ ...DESIGN_DEFAULTS });
    }
  };

  return (
    <div className="max-w-5xl space-y-10 pb-20">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <h2 className="min-w-0 font-serif text-2xl">Design del sito</h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={reset}>
            <RotateCcw className="mr-2 h-4 w-4" />Ripristina
          </Button>
          <Button onClick={save} disabled={busy}>
            <Save className="mr-2 h-4 w-4" />{busy ? "Salvataggio…" : "Salva e applica"}
          </Button>
        </div>
      </div>

      <DesignPreview settings={settings} />

      <section className="space-y-4 border-t border-border pt-6">
        <h3 className="font-serif text-xl">Stili</h3>
        <p className="text-sm text-muted-foreground">Ogni stile cambia insieme colori, caratteri e sfondo.</p>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Object.keys(DESIGN_PRESETS).map((preset) => {
            const p = DESIGN_PRESETS[preset]!;
            const preview = { ...DESIGN_DEFAULTS, ...p };
            const active = settings.preset === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => update({ ...p, preset })}
                className={`rounded-md border p-3 text-left transition ${active ? "border-accent ring-2 ring-accent" : "border-border hover:border-accent"}`}
                style={{ background: preview.background, color: preview.foreground }}
              >
                <span className="block text-lg leading-tight" style={{ fontFamily: `"${preview.headingFont}", serif` }}>
                  {PRESET_LABELS[preset]}
                </span>
                <span className="mt-1 block text-xs" style={{ fontFamily: `"${preview.bodyFont}", sans-serif`, color: preview.muted }}>
                  {preview.headingFont} · {preview.bodyFont}
                </span>
                <span className="mt-2 flex gap-1">
                  {[preview.surface, preview.accent, preview.border].map((c, i) => (
                    <span key={i} className="h-3 w-6 rounded-sm border border-border" style={{ background: c }} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-5 border-t border-border pt-6">
        <h3 className="font-serif text-xl">Palette di colori</h3>
        <p className="text-sm text-muted-foreground">Cambia solo i colori, mantenendo caratteri e sfondo.</p>
        {PALETTE_GROUPS.map(({ group, palettes }) => (
          <div key={group} className="space-y-2">
            <h4 className="text-sm font-medium tracking-widest text-muted-foreground uppercase">{group}</h4>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {palettes.map(({ name, colors: c }) => {
                const active =
                  c.background === settings.background &&
                  c.accent === settings.accent &&
                  c.foreground === settings.foreground;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => update(c)}
                    className={`overflow-hidden rounded-md border text-left transition ${active ? "border-accent ring-2 ring-accent" : "border-border hover:border-accent"}`}
                  >
                    <div className="flex h-10">
                      {[c.background, c.surface, c.accent, c.muted, c.foreground, c.border].map((col, i) => (
                        <span key={i} className="flex-1" style={{ background: col }} />
                      ))}
                    </div>
                    <div className="px-3 py-2 text-sm" style={{ background: c.background, color: c.foreground }}>
                      {name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-5 border-t border-border pt-6">
        <h3 className="font-serif text-xl">Colori</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {colors.map(({ key, label }) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={`design-${key}`}>{label}</Label>
              <div className="flex items-center gap-2 rounded-sm border border-border bg-card px-2 py-1">
                <input
                  id={`design-${key}`}
                  type="color"
                  value={String(settings[key])}
                  onChange={(e) => update({ [key]: e.target.value })}
                  className="h-9 w-11 cursor-pointer border-0 bg-transparent"
                />
                <span className="font-mono text-sm text-muted-foreground">{String(settings[key]).toUpperCase()}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-5 border-t border-border pt-6">
        <h3 className="font-serif text-xl">Caratteri</h3>
        <div className="grid gap-6 md:grid-cols-2">
          {([["headingFont", "Titoli"], ["bodyFont", "Testi"]] as const).map(([key, label]) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={key}>{label}</Label>
              <select
                id={key}
                value={settings[key]}
                onChange={(e) => update({ [key]: e.target.value })}
                className="h-10 w-full rounded-sm border border-input bg-background px-3 text-foreground"
              >
                {DESIGN_FONTS.map((font) => (
                  <option key={font} value={font}>{font}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-5 border-t border-border pt-6">
        <h3 className="font-serif text-xl">Sfondi</h3>
        <div className="flex flex-wrap gap-2">
          {BACKGROUNDS.map(({ value, label }) => (
            <Button
              key={value}
              variant={settings.backgroundStyle === value ? "default" : "outline"}
              onClick={() => update({ backgroundStyle: value })}
            >
              {label}
            </Button>
          ))}
        </div>
        <h4 className="text-sm font-medium uppercase tracking-widest text-muted-foreground">Artistici</h4>
        <div className="flex flex-wrap gap-2">
          {ART_BACKGROUNDS.map(({ value, label }) => (
            <Button
              key={value}
              variant={settings.backgroundStyle === value ? "default" : "outline"}
              onClick={() => update({ backgroundStyle: value })}
            >
              {label}
            </Button>
          ))}
        </div>
        <ImageControl
          title="Immagine di sfondo"
          url={settings.backgroundImage}
          uploading={uploading === "background"}
          onUpload={(file) => upload(file, "background")}
          onRemove={() => update({ backgroundImage: "" })}
        />
      </section>

      <section className="space-y-5 border-t border-border pt-6">
        <h3 className="font-serif text-xl">Logo</h3>
        <p className="text-sm text-muted-foreground">
          Il logo usato nell'intestazione, nel piè di pagina e nel menù laterale del sito.
        </p>
        <ImageControl
          title="Logo del sito"
          url={settings.logoUrl}
          uploading={uploading === "logo"}
          onUpload={(file) => upload(file, "logo")}
          onRemove={() => update({ logoUrl: "" })}
        />
      </section>

      <div className="flex justify-end border-t border-border pt-6">
        <Button onClick={save} disabled={busy}>
          <Save className="mr-2 h-4 w-4" />Salva e applica
        </Button>
      </div>
    </div>
  );
}

function ImageControl({
  title,
  url,
  uploading,
  onUpload,
  onRemove,
}: {
  title: string;
  url: string;
  uploading: boolean;
  onUpload: (file?: File) => void;
  onRemove: () => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{title}</Label>
      <div className="flex flex-wrap items-center gap-4">
        {url && <img src={url} alt={title} className="h-20 w-20 border border-border bg-card object-contain" />}
        <label className="cursor-pointer">
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              onUpload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <span className="inline-flex h-9 items-center gap-2 rounded-sm border border-border px-3 text-sm hover:bg-muted">
            <ImagePlus className="h-4 w-4" />
            {uploading ? "Caricamento…" : url ? "Sostituisci" : "Carica immagine"}
          </span>
        </label>
        {url && (
          <Button variant="ghost" size="icon" title="Rimuovi immagine" onClick={onRemove}>
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
