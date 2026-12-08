import { useCallback, useEffect, useRef, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DesignSettings } from "@/lib/site-design";

/** Anteprima dal vivo: la Home dentro un riquadro, aggiornata mentre cambi il design. */
export function DesignPreview({ settings }: { settings: DesignSettings }) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [availableWidth, setAvailableWidth] = useState(0);
  const container = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const width = device === "desktop" ? 1440 : 390;
  const height = device === "desktop" ? 900 : 844;
  const scale = availableWidth ? Math.min(1, availableWidth / width) : 1;

  const updatePreview = useCallback(() => {
    frame.current?.contentWindow?.postMessage(
      { type: "trattoria-design-preview", settings },
      window.location.origin,
    );
  }, [settings]);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    updatePreview();
    const ready = (event: MessageEvent) => {
      if (
        event.origin === window.location.origin &&
        event.source === frame.current?.contentWindow &&
        event.data?.type === "trattoria-preview-ready"
      ) {
        updatePreview();
      }
    };
    window.addEventListener("message", ready);
    return () => window.removeEventListener("message", ready);
  }, [updatePreview]);

  return (
    <section className="space-y-4 border-t border-border pt-6" aria-label="Anteprima della home">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <h3 className="min-w-0 font-serif text-xl">Anteprima Home</h3>
        <div className="flex shrink-0 gap-1" role="group" aria-label="Formato anteprima">
          <Button size="sm" variant={device === "desktop" ? "default" : "outline"} aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")} title="Anteprima desktop">
            <Monitor /><span className="hidden sm:inline">Desktop</span>
          </Button>
          <Button size="sm" variant={device === "mobile" ? "default" : "outline"} aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")} title="Anteprima mobile">
            <Smartphone /><span className="hidden sm:inline">Mobile</span>
          </Button>
        </div>
      </div>
      <div ref={container} className="w-full min-w-0 overflow-hidden rounded-md border border-border bg-muted">
        <div className="relative mx-auto overflow-hidden" style={{ width: availableWidth ? width * scale : "100%", height: availableWidth ? height * scale : 320 }}>
          <iframe
            ref={frame}
            src="/"
            title="Anteprima Home della Trattoria"
            onLoad={updatePreview}
            className="absolute top-0 left-0 border-0 bg-background"
            style={{ width, height, transform: `scale(${scale})`, transformOrigin: "top left", visibility: availableWidth ? "visible" : "hidden" }}
          />
        </div>
      </div>
    </section>
  );
}
