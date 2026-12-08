import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarCheck, Check, ChevronDown } from "lucide-react";
import { getSettings } from "@/lib/cms";
import { CONTACTS_KEY, parseContacts } from "@/lib/contacts";
import RichText from "@/components/RichText";
import {
  BOOKING_MESSAGES,
  PEOPLE_OPTIONS,
  digitsOnly,
  formatHourInput,
  todayInRome,
  validateBooking,
  type BookingInput,
} from "@/lib/prenotazioni";

export const Route = createFileRoute("/prenotazioni")({
  head: () => ({
    meta: [
      { title: "Prenotazioni — Trattoria da Giannino est. 1974" },
      {
        name: "description",
        content:
          "Prenota il tuo tavolo alla Trattoria da Giannino, Santo Stefano di Camastra: invia la richiesta e ti confermiamo via email.",
      },
      { property: "og:title", content: "Prenotazioni — Trattoria da Giannino est. 1974" },
      {
        property: "og:description",
        content: "Dicci quando vuoi venire: ti risponderemo noi, di persona, per confermare.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Prenotazioni,
});

const inputClass =
  "h-10 w-full rounded-lg border border-site-border/60 bg-site-panel/60 px-3 text-sm text-site-text placeholder:text-site-muted-dim focus:border-site-accent focus:outline-none";
const labelClass = "mb-2 block text-xs tracking-[0.18em] text-site-muted uppercase";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 break-words rounded-xl border border-site-border/50 bg-site-panel/30 p-5 lg:p-6">
      <h3 className="mb-4 font-serif text-xl text-site-accent">{title}</h3>
      {children}
    </div>
  );
}

function Prenotazioni() {
  const today = todayInRome();
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const contacts = parseContacts(settings?.[CONTACTS_KEY]);
  const bookingEmail = contacts.email;
  const bookingPhone = contacts.phone;
  const [date, setDate] = useState("");
  const [hourDigits, setHourDigits] = useState("");
  const [people, setPeople] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const hourValue = formatHourInput(hourDigits);

  // Backspace su "20:30" deve togliere una cifra, non inventare un nuovo orario.
  const handleHourChange = (text: string) => {
    const digits = digitsOnly(text);
    if (digits.length === hourDigits.length && text.length < hourValue.length) {
      setHourDigits(hourDigits.slice(0, -1));
      return;
    }
    setHourDigits(digits);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const payload: BookingInput = {
      date,
      time: hourValue,
      people,
      name,
      phone,
      email,
      notes,
      privacy,
      website,
    };
    const problem = validateBooking(payload, today);
    if (problem) {
      setError(problem);
      return;
    }
    setSending(true);
    try {
      const response = await fetch("/api/prenotazioni", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? BOOKING_MESSAGES.sendFailed);
        return;
      }
      setSent(true);
    } catch {
      setError(BOOKING_MESSAGES.sendFailed);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="pt-20 sm:pt-24">
      <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
        <div className="absolute inset-0 bg-gradient-to-b from-site-bg-soft/50 to-site-bg" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="mb-4 inline-block text-xs tracking-[0.3em] text-site-accent-strong/80 uppercase">
            Prenotazioni
          </span>
          <h1 className="mb-3 font-serif text-4xl text-site-text sm:text-5xl">Prenota il tuo tavolo</h1>
          <p className="mx-auto max-w-2xl text-base text-site-muted sm:text-lg">
            Dicci quando vuoi venire: ti risponderemo noi, di persona, per confermare la disponibilità.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] md:gap-6 lg:gap-8">
          <div className="min-w-0 rounded-xl border border-site-border/60 bg-site-panel/30 p-5 sm:p-7 md:p-6 lg:p-8">
            {sent ? (
              <div className="py-10 text-center">
                <CalendarCheck className="mx-auto mb-4 h-10 w-10 text-site-accent-strong" />
                <h2 className="mb-3 font-serif text-2xl text-site-text">Richiesta inviata!</h2>
                <p className="mx-auto max-w-md text-site-text-soft">
                  Ti confermiamo la prenotazione via email: controlla anche la cartella spam.
                </p>
              </div>
            ) : (
              <>
                <h2 className="font-serif text-[26px] leading-tight text-site-text sm:text-3xl">
                  Richiedi una prenotazione
                </h2>
                <p className="mt-2 text-sm text-site-muted">
                  Compila i campi e invia la richiesta: ti ricontattiamo per confermare.
                </p>

                <p className="mt-5 min-w-0 break-words rounded-md border border-site-border/60 border-l-2 border-l-site-accent-strong bg-site-panel/40 px-4 py-3 text-sm text-site-text-soft">
                  <strong className="text-site-text">Nota bene:</strong> la prenotazione è confermata
                  solo dopo la ricezione di un'e-mail di conferma da {bookingEmail}
                </p>

                <form className="mt-6 space-y-5" onSubmit={submit} noValidate>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div>
                      <label className={labelClass} htmlFor="prenotazione-data">
                        Data
                      </label>
                      <input
                        id="prenotazione-data"
                        type="date"
                        min={today}
                        value={date}
                        onChange={(event) => setDate(event.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="prenotazione-ora">
                        Ora
                      </label>
                      <input
                        id="prenotazione-ora"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="2030"
                        value={hourValue}
                        onChange={(event) => handleHourChange(event.target.value)}
                        className={inputClass}
                      />
                      <p className="mt-2 text-[11px] leading-snug text-site-muted-dim">
                        Scrivi solo numeri, es. 2030 per le 20:30 · Pranzo 12:30–14:30 · Cena
                        19:30–21:30
                      </p>
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="prenotazione-persone">
                        Persone
                      </label>
                      <div className="relative">
                        <select
                          id="prenotazione-persone"
                          value={people}
                          onChange={(event) => setPeople(event.target.value)}
                          className={`${inputClass} appearance-none pr-10`}
                        >
                          <option value="" disabled>
                            Quante persone
                          </option>
                          {PEOPLE_OPTIONS.map((value) => (
                            <option key={value} value={value}>
                              {value === "10+" ? "Più di 10" : value}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-site-accent-strong" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className={labelClass} htmlFor="prenotazione-nome">
                        Nome e cognome
                      </label>
                      <input
                        id="prenotazione-nome"
                        type="text"
                        autoComplete="name"
                        placeholder="Mario Rossi"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="prenotazione-telefono">
                        Telefono
                      </label>
                      <input
                        id="prenotazione-telefono"
                        type="tel"
                        autoComplete="tel"
                        placeholder="333 1234567"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="prenotazione-email">
                      Email
                    </label>
                    <input
                      id="prenotazione-email"
                      type="email"
                      autoComplete="email"
                      placeholder="nome@esempio.it"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="prenotazione-note">
                      Note e richieste particolari
                    </label>
                    <textarea
                      id="prenotazione-note"
                      rows={4}
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      className="w-full rounded-lg border border-site-border/60 bg-site-panel/60 px-3 py-2 text-sm text-site-text placeholder:text-site-muted-dim focus:border-site-accent focus:outline-none"
                      placeholder="Allergie e intolleranze, seggiolone, carrozzina, tavolo tranquillo…"
                    />
                  </div>

                  <label className="flex items-start gap-3 text-sm text-site-text-soft">
                    <input
                      type="checkbox"
                      checked={privacy}
                      onChange={(event) => setPrivacy(event.target.checked)}
                      className="peer sr-only"
                    />
                    <span className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] border border-site-muted-dim transition peer-focus-visible:ring-2 peer-focus-visible:ring-site-accent/60 peer-checked:border-site-accent-strong peer-checked:bg-site-accent-strong peer-checked:[&>svg]:opacity-100">
                      <Check className="h-3 w-3 text-site-bg opacity-0" strokeWidth={3} />
                    </span>
                    <span>
                      Acconsento al trattamento dei miei dati per la gestione di questa richiesta di
                      prenotazione.
                    </span>
                  </label>

                  {/* Campo trappola: invisibile a chi prenota, riempito solo dai bot. */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="prenotazione-sito">Non compilare</label>
                    <input
                      id="prenotazione-sito"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(event) => setWebsite(event.target.value)}
                    />
                  </div>

                  {error && (
                    <p role="alert" className="rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                      {error}
                    </p>
                  )}

                  <div className="space-y-3 pt-1">
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex w-full items-center justify-center rounded-lg bg-site-accent-strong px-8 py-3 text-sm font-semibold tracking-wide text-site-bg transition hover:bg-site-accent disabled:opacity-60"
                    >
                      {sending ? "Invio in corso…" : "Invia richiesta di prenotazione"}
                    </button>
                    <p className="text-xs text-site-muted-dim">
                      Riceverai la nostra conferma via email. Per urgenze puoi chiamarci allo{" "}
                      {bookingPhone}.
                    </p>
                  </div>
                </form>
              </>
            )}
          </div>

          <aside className="min-w-0 space-y-4 lg:space-y-5">
            <Card title="Da sapere">
              <ul className="space-y-3 text-[13px] text-site-text-soft">
                <li className="flex gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-site-accent-strong" />
                  <span>La prenotazione è confermata solo con la nostra risposta via email.</span>
                </li>
                <li className="flex gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-site-accent-strong" />
                  <span>Ti rispondiamo entro 24 ore: controlla anche la cartella spam.</span>
                </li>
                <li className="flex gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-site-accent-strong" />
                  <div>
                    <strong className="text-site-text">
                      Attenzione: se arrivate con più di 15 minuti di ritardo rispetto all'orario di
                      prenotazione, non potremo più riservarvi il tavolo.
                    </strong>
                    <p className="mt-2">
                      Grazie per la comprensione. Purtroppo, le mancate presentazioni e gli arrivi in
                      ritardo stanno diventando sempre più frequenti, creando ulteriore stress per il
                      nostro personale e interrompendo il regolare svolgimento del servizio per tutti
                      i nostri ospiti.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-site-accent-strong" />
                  <span>Chiuso il giovedì e la domenica sera.</span>
                </li>
              </ul>
            </Card>

            <Card title="Orari">
              <dl className="space-y-3 overflow-x-auto text-[13px] text-site-text-soft md:text-[11px] lg:text-[13px]">
                <div className="flex items-baseline justify-between gap-2 whitespace-nowrap lg:gap-3">
                  <dt className="text-site-text">Lunedì – Sabato</dt>
                  <dd className="text-right">12:30–14:30 | 19:30–21:30</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 whitespace-nowrap lg:gap-3">
                  <dt className="text-site-text">Domenica</dt>
                  <dd className="text-right">solo pranzo 12:30–14:30</dd>
                </div>
                <p className="pt-1 text-center text-[11px] whitespace-nowrap text-site-muted md:text-[10px] lg:text-xs">
                  Giovedì chiuso · Domenica sera chiuso
                </p>
              </dl>
            </Card>

            <Card title="Dove siamo">
              <div className="space-y-3 text-[13px] text-site-text-soft">
                <RichText html={contacts.address} />
                <p>
                  <a
                    className="font-medium text-site-accent-strong hover:text-site-accent"
                    href={`tel:${bookingPhone.replace(/\s+/g, "")}`}
                  >
                    {bookingPhone}
                  </a>
                </p>
                <p className="min-w-0 break-all">
                  <a
                    className="font-medium text-site-accent-strong hover:text-site-accent"
                    href={`mailto:${bookingEmail}`}
                  >
                    {bookingEmail}
                  </a>
                </p>
              </div>
            </Card>
          </aside>
        </div>
      </section>
    </div>
  );
}
