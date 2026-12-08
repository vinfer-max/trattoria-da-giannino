import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { CONTACTS_KEY, parseContacts } from "@/lib/contacts";
import {
  BOOKING_FROM,
  BOOKING_MESSAGES,
  bookingEmailHtml,
  bookingSubject,
  validateBooking,
  type BookingInput,
} from "@/lib/prenotazioni";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

/** Accetta solo richieste partite dalle pagine del sito. */
function isSameSite(origin: string | null, request: Request): boolean {
  const url = new URL(request.url);
  if (!origin) return request.headers.get("sec-fetch-site") === "same-origin";
  try {
    const parsed = new URL(origin);
    if (parsed.host === url.host) return true;
    return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(parsed.host);
  } catch {
    return false;
  }
}

/** La chiave vive nei secret dell'ambiente: su Cloudflare arriva nel contesto della richiesta. */
function readKey(): string {
  const fromProcess = typeof process !== "undefined" ? process.env?.["RESEND_API_KEY"] : undefined;
  const fromWorker = (globalThis as { __env__?: Record<string, unknown> }).__env__?.[
    "RESEND_API_KEY"
  ];
  return String(fromProcess || fromWorker || "").trim();
}

export const Route = createFileRoute("/api/prenotazioni")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isSameSite(request.headers.get("origin"), request)) {
          return json({ error: "Origine non autorizzata." }, 403);
        }

        let payload: BookingInput;
        try {
          payload = (await request.json()) as BookingInput;
        } catch {
          return json({ error: BOOKING_MESSAGES.invalid }, 400);
        }

        // Gli stessi controlli del browser, rifatti qui: il client non è affidabile.
        const error = validateBooking(payload ?? ({} as BookingInput));
        if (error) return json({ error }, 400);

        const { data: contactSetting } = await supabase
          .from("site_settings")
          .select("value")
          .eq("key", CONTACTS_KEY)
          .maybeSingle();
        const recipient = parseContacts(contactSetting?.value ?? undefined).email;

        const apiKey = readKey();
        if (!apiKey) {
          console.error("RESEND_API_KEY non impostata: richiesta di prenotazione non inviata.");
          return json({ error: BOOKING_MESSAGES.sendFailed }, 500);
        }

        const notes = (payload.notes ?? "").trim();
        try {
          const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              authorization: `Bearer ${apiKey}`,
              "content-type": "application/json",
            },
            body: JSON.stringify({
              from: BOOKING_FROM,
              to: [recipient],
              reply_to: payload.email.trim(),
              subject: bookingSubject(payload),
              html: bookingEmailHtml(payload),
              ...(notes ? { text: `Note: ${notes}` } : {}),
            }),
          });

          if (!response.ok) {
            const detail = await response.text().catch(() => "");
            console.error("Invio prenotazione non riuscito", response.status, detail.slice(0, 300));
            return json({ error: BOOKING_MESSAGES.sendFailed }, 502);
          }
        } catch (cause) {
          console.error("Errore di rete verso Resend", cause);
          return json({ error: BOOKING_MESSAGES.sendFailed }, 502);
        }

        return json({ ok: true }, 200);
      },
    },
  },
});
