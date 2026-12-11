import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * New Year's Eve bookings → Google Sheets.
 *
 * Rows are appended by a Google Apps Script web app bound to the sheet
 * (see scripts/reveillon-sheet.gs). Server env vars:
 *   REVEILLON_SHEET_URL     the Apps Script "/exec" deployment URL
 *   REVEILLON_SHEET_SECRET  shared secret, same value as SECRET in the script
 */

export const PRICE = { dinner: 250, apartment: 600, bungalowExtra: 100, extraPax: 70 } as const;

export type Formula = "diner" | "appartement" | "bungalow";

const bookingSchema = z.object({
  formula: z.enum(["diner", "appartement", "bungalow"]),
  guests: z.number().int().min(1).max(30),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(40),
  email: z.union([z.string().trim().email().max(160), z.literal("")]),
  message: z.string().trim().max(1500),
  ticket: z.string().trim().max(20),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(0),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export function computeTotal(formula: Formula, guests: number) {
  let total = PRICE.dinner * guests;
  if (formula !== "diner") {
    total += PRICE.apartment;
    if (formula === "bungalow") total += PRICE.bungalowExtra;
    total += PRICE.extraPax * Math.max(0, Math.min(guests, 4) - 2);
  }
  return total;
}

export const saveReveillonBooking = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const parsed = bookingSchema.parse(data);
    if (parsed.formula !== "diner" && parsed.guests > 4) {
      throw new Error("4 personnes maximum par logement.");
    }
    return parsed;
  })
  .handler(async ({ data }) => {
    const url = process.env.REVEILLON_SHEET_URL;
    const secret = process.env.REVEILLON_SHEET_SECRET;
    if (!url || !secret) {
      console.error("Réveillon booking: REVEILLON_SHEET_URL / REVEILLON_SHEET_SECRET missing.");
      throw new Error("Réservations indisponibles pour le moment.");
    }

    const row = {
      secret,
      submittedAt: new Date().toISOString(),
      ticket: data.ticket,
      name: data.name,
      phone: data.phone,
      email: data.email,
      formula: data.formula,
      guests: data.guests,
      total: computeTotal(data.formula, data.guests),
      message: data.message,
    };

    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(row),
      redirect: "follow",
    });
    const text = await res.text();
    if (!res.ok || !text.includes('"ok":true')) {
      console.error("Réveillon booking: sheet rejected the row", res.status, text.slice(0, 200));
      throw new Error("La réservation n'a pas pu être enregistrée.");
    }
    return { ok: true as const };
  });
