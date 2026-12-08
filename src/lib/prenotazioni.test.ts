import { describe, expect, it } from "vitest";
import {
  BOOKING_MESSAGES,
  formatHourInput,
  todayInRome,
  validateBooking,
  type BookingInput,
} from "./prenotazioni";

const validBooking: BookingInput = {
  date: "2026-12-14",
  time: "20:00",
  people: "2",
  name: "Mario Rossi",
  phone: "333 1234567",
  email: "mario@example.com",
  privacy: true,
};

describe("Regole prenotazioni", () => {
  it("rifiuta il giovedì, giorno di chiusura", () => {
    expect(validateBooking({ ...validBooking, date: "2026-12-10" }, "2026-12-08")).toBe(BOOKING_MESSAGES.closedThursday);
  });

  it("rifiuta la domenica sera ma accetta la domenica a pranzo", () => {
    expect(validateBooking({ ...validBooking, date: "2026-12-13" }, "2026-12-08")).toBe(BOOKING_MESSAGES.closedSundayEvening);
    expect(validateBooking({ ...validBooking, date: "2026-12-13", time: "13:00" }, "2026-12-08")).toBeNull();
  });

  it("accetta solo gli orari compresi tra 12:30–14:30 e 19:30–21:30", () => {
    expect(validateBooking({ ...validBooking, time: "15:00" }, "2026-12-08")).toBe(BOOKING_MESSAGES.outOfHours);
    expect(validateBooking({ ...validBooking, time: "12:30" }, "2026-12-08")).toBeNull();
    expect(validateBooking({ ...validBooking, time: "21:30" }, "2026-12-08")).toBeNull();
  });

  it("rifiuta date passate e date inesistenti", () => {
    expect(validateBooking({ ...validBooking, date: "2026-12-07" }, "2026-12-08")).toContain("passato");
    expect(validateBooking({ ...validBooking, date: "2026-02-30" }, "2026-01-01")).toContain("non è valida");
  });

  it("formatta quattro cifre come orario e usa il giorno corrente in Italia", () => {
    expect(formatHourInput("2030")).toBe("20:30");
    expect(todayInRome(new Date("2026-12-07T23:30:00Z"))).toBe("2026-12-08");
  });
});
