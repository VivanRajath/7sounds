import { z } from "zod";

/* Shared between the client form and the API route, so both validate the same way. */

const clean = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    // strip control characters except newline / tab
    .transform((s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ""));

export const WORLDS = ["studio", "academy", "shop"] as const;

export const enquirySchema = z
  .object({
    world: z.enum(WORLDS),
    topic: clean(80).pipe(z.string().min(1, "Pick what this is about.")),
    detail: clean(200).optional().default(""),
    branch: clean(60).optional().default(""),
    name: clean(80).pipe(z.string().min(2, "Enter your name.")),
    phone: z
      .string()
      .trim()
      .max(20)
      .regex(/^\+?[0-9 ()-]{10,20}$/, "Enter a phone number with at least 10 digits."),
    email: z.union([z.literal(""), z.string().trim().max(120).email("That email address is not valid.")]).default(""),
    date: z
      .union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid date.")])
      .default(""),
    message: clean(1000).optional().default(""),
    items: z
      .array(z.object({ id: z.string().max(40).regex(/^[a-z0-9-]+$/), qty: z.number().int().min(1).max(20) }))
      .max(30)
      .optional()
      .default([]),
    // honeypot: real people never see or fill this
    website: z.string().max(200).optional().default(""),
  })
  .strict();

export type EnquiryInput = z.input<typeof enquirySchema>;
