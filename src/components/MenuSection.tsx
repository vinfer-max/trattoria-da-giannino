import RichText from "./RichText";
import RichName from "./RichName";
import { plainName } from "@/lib/rich-name";
import { htmlToText, normalizeSeparators, normalizeWineDash, toInlineHtml } from "@/lib/rich-html";
import type { CategoryWithItems } from "@/lib/menu";
import { formatPrice as fmt } from "@/lib/price";
import { useQuery } from "@tanstack/react-query";
import { getSettings } from "@/lib/cms";

export const PRICE_COLOR_KEY = "price_color";
const safeColor = (c?: string | null) => (c && /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : undefined);

function formatPrice(price: number): string {
  if (price === 0) return "";
  return `€ ${fmt(price)}`;
}

const WINE_SLUGS = [
  "champagne", "spumanti",
  "vini-bianchi-sicilia", "vini-bianchi-etna", "vini-bianchi-nazionali", "vini-bianchi-internazionali",
  "vini-rosati",
  "vini-rossi-sicilia", "vini-rossi-etna", "vini-rossi-nazionali", "vini-rossi-internazionali",
];
const COCKTAILS_SLUG = "cocktails";
const SIGNATURE_SORT = 1;
const MIXOLOGY_START_SORT = 2;
const MIXOLOGY_ZERO_START_SORT = 20;

/**
 * Nella carta dei vini l'indicazione geografica ("Marocco - Syrah 100%",
 * "Friuli Venezia Giulia - Ribolla Gialla") è sempre dorata, in grassetto e
 * non in corsivo, in tutte le categorie. Se la descrizione non ha una zona
 * davanti al trattino resta il testo in corsivo come prima.
 */

function GeoWineDescription({ description }: { description: string }) {
  // Il testo può arrivare dall'editor dentro un paragrafo e con tag (es. <strong>),
  // quindi lo riduciamo a testo semplice e uniformiamo il trattino prima di separarlo.
  const inline = toInlineHtml(normalizeSeparators(description));
  const text = normalizeWineDash(htmlToText(inline));
  const idx = text.indexOf(" - ");
  if (idx === -1) {
    return <RichText html={inline} className="text-site-muted-dim italic" />;
  }
  // Vitigno sulla riga della descrizione, provenienza geografica in una riga
  // sua, sotto e con un aspetto da didascalia.
  return (
    <span className="block text-sm mt-0.5 text-site-muted-dim italic">
      <span className="block">{text.slice(idx + 3)}</span>
      <span className="mt-1 block not-italic text-[11px] uppercase tracking-[0.18em] text-site-accent">{text.slice(0, idx)}</span>
    </span>
  );
}

function Category({ category, depth, priceColor }: { category: CategoryWithItems; depth: number; priceColor?: string | undefined }) {
  const isWine = WINE_SLUGS.includes(category.slug);
  const showGeoPrefix = isWine;
  const isCocktails = category.slug === COCKTAILS_SLUG;
  const cover = Number(category.cover_charge ?? 0);

  return (
    <section id={category.slug} className="scroll-mt-24">
      {category.name && <div className={`flex items-baseline justify-between border-b border-site-panel-strong/50 ${depth === 0 ? "mb-6 pb-3" : "mb-4 pb-2 mt-6"}`}>
        <h2 className={depth === 0 ? "text-2xl sm:text-3xl font-serif text-site-accent" : "text-lg sm:text-xl font-serif text-site-accent/90"}>
          <RichName value={category.name} />
        </h2>
        {category.time_range && <span className="text-sm text-site-muted tracking-wide">{category.time_range}</span>}
      </div>}

      {category.description && <RichText html={category.description} className="text-site-text-soft mb-4" />}

      {cover > 0 && (
        <p className="text-sm text-site-muted mb-4 italic">Coperto: € {fmt(cover)}</p>
      )}

      <ul className="space-y-3">
        {category.items.map((item) => {
          let subLabel: string | null = null;
          if (isCocktails) {
            if (item.sort_order === SIGNATURE_SORT) subLabel = "Signature Drink";
            else if (item.sort_order === MIXOLOGY_START_SORT) subLabel = "Mixology";
            else if (item.sort_order === MIXOLOGY_ZERO_START_SORT) subLabel = "Mixology Zero";
          }
          const price = Number(item.price);

          return (
            <li key={item.id}>
              {subLabel && (
                <div className="text-xs tracking-[0.2em] uppercase text-site-accent-strong/70 font-semibold mb-2 mt-2 pt-4 border-t border-site-panel/40">
                  {subLabel}
                </div>
              )}
              <div
                className={`flex items-start justify-between gap-4 ${
                  item.is_featured ? "bg-site-accent-strong/5 -mx-3 px-3 py-2 rounded-lg border border-site-accent-strong/20" : ""
                }`}
              >
                {item.image_url && (
                  <img src={item.image_url} alt={plainName(item.name)} className="w-16 h-16 rounded-lg object-cover shrink-0" loading="lazy" />
                )}
                <div className="flex-1 min-w-0">
                  <RichName value={item.name} className={`text-base sm:text-lg ${item.is_featured ? "text-site-accent font-semibold" : "text-site-text-soft"}`} />
                  {item.description && (
                    showGeoPrefix
                      ? <GeoWineDescription description={item.description} />
                      : <RichText html={normalizeSeparators(item.description)} className={`text-sm mt-0.5 ${isWine ? "text-site-muted-dim italic" : "text-site-muted"}`} />
                  )}
                </div>
                {price > 0 && (
                  <span className={`text-base sm:text-lg font-light tabular-nums whitespace-nowrap pt-0.5 ${item.is_featured ? "text-site-accent" : "text-site-text-soft"}`} style={{ color: safeColor(item.price_color) ?? priceColor }}>
                    {formatPrice(price)}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {category.children.map((child) => (
        <Category key={child.id} category={child} depth={depth + 1} priceColor={priceColor} />
      ))}
    </section>
  );
}

export default function MenuSection({ categories }: { categories: CategoryWithItems[] }) {
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const priceColor = safeColor(settings?.[PRICE_COLOR_KEY]);
  return (
    <div className="space-y-12">
      {categories.map((category) => (
        <Category key={category.id} category={category} depth={0} priceColor={priceColor} />
      ))}
    </div>
  );
}
