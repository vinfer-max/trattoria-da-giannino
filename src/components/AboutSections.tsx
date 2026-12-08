import { useQuery } from "@tanstack/react-query";
import { getSettings } from "@/lib/cms";
import { ABOUT_SECTIONS_KEY, parseAboutSections } from "@/lib/about-sections";
import RichText from "./RichText";

/** Sezioni di testo della pagina Chi siamo, gestite dall'area riservata. */
export default function AboutSections() {
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const sections = parseAboutSections(settings?.[ABOUT_SECTIONS_KEY]).filter((section) => section.is_visible);
  if (sections.length === 0) return null;
  return (
    <div className="space-y-10 mb-12">
      {sections.map((section) => (
        <section key={section.id}>
          {section.title && <h2 className="font-serif text-2xl text-site-accent mb-3">{section.title}</h2>}
          <RichText html={section.content} preserveStyles className="text-site-text-soft" />
        </section>
      ))}
    </div>
  );
}
