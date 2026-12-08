import { defaultContacts } from "@/lib/contacts";

/** Regole e testi della pagina Prenotazioni, condivisi tra browser e server. */

export const BOOKING_TO_EMAIL = defaultContacts.email;
export const BOOKING_PHONE = defaultContacts.phone;
export const BOOKING_FROM = "Prenotazioni Trattoria <onboarding@resend.dev>";

export const LUNCH_START = "12:30";
export const LUNCH_END = "14:30";
export const DINNER_START = "19:30";
export const DINNER_END = "21:30";

export const BOOKING_MESSAGES = {
  closedThursday: "Il giovedì siamo chiusi: scegli un altro giorno.",
  closedSundayEvening:
    "La domenica sera siamo chiusi: scegli un orario a pranzo, tra 12:30 e 14:30.",
  outOfHours:
    "Orario non disponibile: scegli un'ora tra 12:30 e 14:30 oppure tra 19:30 e 21:30.",
  sendFailed:
    "Non siamo riusciti a inviare la richiesta. Riprova tra poco oppure chiamaci allo 0921 331748.",
  invalid: "Richiesta non valida.",
} as const;

export const PEOPLE_OPTIONS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "10+",
] as const;

export type BookingInput = {
  date: string;
  time: string;
  people: string;
  name: string;
  phone: string;
  email: string;
  notes?: string;
  privacy?: boolean;
  /** Campo trappola: deve restare vuoto. */
  website?: string;
};

/** Solo cifre, al massimo quattro: quello che scrive il cliente non può uscire dalle regole. */
export function digitsOnly(value: string): string {
  return (value ?? "").replace(/\D/g, "").slice(0, 4);
}

/** "2030" → "20:30", "203" → "20:3". Il due punti si inserisce dopo le prime due cifre, senza aggiungere zeri. */
export function formatHourInput(value: string): string {
  const digits = digitsOnly(value);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

export function minutesFromTime(time: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec((time ?? "").trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

const minuteOf = (time: string) => {
  const value = minutesFromTime(time);
  if (value == null) throw new Error(`Orario non valido: ${time}`);
  return value;
};

/** La data di oggi in Italia: il fuso del browser o del server non deve spostare il giorno. */
export function todayInRome(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Rome",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function parseIsoDate(date: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((date ?? "").trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day, 12));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

/** 0 = domenica, 4 = giovedì. */
export function weekdayOf(date: string): number | null {
  const parts = parseIsoDate(date);
  if (!parts) return null;
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12)).getUTCDay();
}

export function formatBookingDate(date: string): string {
  const parts = parseIsoDate(date);
  if (!parts) return date;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(parts.day)}/${pad(parts.month)}/${parts.year}`;
}

export function peopleLabel(people: string): string {
  return people === "10+" ? "Più di 10" : people;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export function validateBooking(input: BookingInput, today: string = todayInRome()): string | null {
  if (!input || typeof input !== "object") return BOOKING_MESSAGES.invalid;
  if ((input.website ?? "").trim() !== "") return BOOKING_MESSAGES.invalid;

  const date = (input.date ?? "").trim();
  if (!date) return "Scegli la data della prenotazione.";
  if (!parseIsoDate(date)) return "La data non è valida: scegli un giorno dal calendario.";
  if (date < today) return "La data non può essere nel passato: scegli una data da oggi in avanti.";

  const weekday = weekdayOf(date);
  if (weekday === 4) return BOOKING_MESSAGES.closedThursday;

  const time = formatHourInput(input.time ?? "");
  const minutes = minutesFromTime(time);
  if (minutes == null) return BOOKING_MESSAGES.outOfHours;

  const isLunch = minutes >= minuteOf(LUNCH_START) && minutes <= minuteOf(LUNCH_END);
  const isDinner = minutes >= minuteOf(DINNER_START) && minutes <= minuteOf(DINNER_END);

  if (weekday === 0 && isDinner) return BOOKING_MESSAGES.closedSundayEvening;
  if (!isLunch && !isDinner) return BOOKING_MESSAGES.outOfHours;

  if (!PEOPLE_OPTIONS.includes((input.people ?? "") as (typeof PEOPLE_OPTIONS)[number])) {
    return "Indica quante persone siete.";
  }

  const name = (input.name ?? "").trim();
  if (name.length < 2) return "Scrivi nome e cognome.";

  const phone = (input.phone ?? "").trim();
  if (phone.replace(/\D/g, "").length < 6) return "Scrivi un numero di telefono valido.";

  const email = (input.email ?? "").trim();
  if (!EMAIL_RE.test(email)) return "Scrivi un indirizzo email valido.";

  if (input.privacy !== true) {
    return "Devi accettare l'informativa privacy per inviare la richiesta.";
  }

  return null;
}

export function bookingSubject(input: BookingInput): string {
  return `Richiesta prenotazione ${formatBookingDate(input.date)} ore ${formatHourInput(input.time)} – ${(input.name ?? "").trim()}`;
}

const escapeHtml = (value: string) =>
  (value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export function bookingEmailHtml(input: BookingInput): string {
  const rows: [string, string][] = [
    ["Data", formatBookingDate(input.date)],
    ["Ora", formatHourInput(input.time)],
    ["Persone", peopleLabel(input.people)],
    ["Nome", (input.name ?? "").trim()],
    ["Telefono", (input.phone ?? "").trim()],
    ["Email", (input.email ?? "").trim()],
    ["Note", (input.notes ?? "").trim() || "—"],
  ];
  const cells = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e5e0d8;color:#6b6257;white-space:nowrap;vertical-align:top">${escapeHtml(
          label,
        )}</td><td style="padding:8px 12px;border-bottom:1px solid #e5e0d8;color:#1f1a15">${escapeHtml(
          value,
        ).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("");

  return `<div style="font-family:Georgia,serif;max-width:640px;margin:0 auto;color:#1f1a15">
  <h2 style="font-size:20px;margin:0 0 16px">Nuova richiesta di prenotazione</h2>
  <table style="border-collapse:collapse;width:100%;font-size:15px">${cells}</table>
  <p style="margin:20px 0 0;font-size:14px;color:#6b6257">Premi Rispondi per confermare: la risposta arriva direttamente al cliente (${escapeHtml(
    (input.email ?? "").trim(),
  )}).</p>
</div>`;
}
