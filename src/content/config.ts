import { defineCollection, z } from "astro:content";
import { file } from "astro/loaders";
import { parse } from "yaml";

const events = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    location: z.string(),
    summary: z.string(),
  }),
});

const faq = defineCollection({
  type: "content",
  schema: z.object({
    question: z.string(),
    order: z.number().default(0),
  }),
});

const press = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    url: z.string().url().optional(),
    source: z.string(),
    date: z.coerce.date(),
  }),
});

const news = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    author: z.string(),
  }),
});

const resources = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    file: z.string(),
    type: z.string().default("PDF"),
    order: z.number().default(0),
  }),
});

const photos = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    image: z.string(),
    alt: z.string(),
    caption: z.string(),
    date: z.coerce.date(),
    featured: z.boolean().default(false),
  }),
});

const locations = defineCollection({
  type: "content",
  schema: z.object({
    name: z.string(),
    lat: z.number(),
    lng: z.number(),
    address: z.string(),
    hours: z.string(),
    link: z.string().url().optional(),
  }),
});

const dateField = z.coerce.date();

const modificationsAgenda = defineCollection({
  loader: file("src/content/modifications-agenda.yml", {
    parser: (text) =>
      (parse(text)?.modifications ?? []).map((item: object, index: number) => ({ id: String(index), ...item })),
  }),
  schema: z
    .discriminatedUnion("type", [
      z.object({
        type: z.literal("ajout"),
        date: dateField,
        repairCafe: z.string().optional(),
        title: z.string().optional(),
        location: z.string().optional(),
        summary: z.string().optional(),
      }),
      z.object({
        type: z.literal("report"),
        repairCafe: z.string(),
        date: dateField,
        newDate: dateField,
        summary: z.string().optional(),
      }),
      z.object({
        type: z.literal("annulation"),
        repairCafe: z.string().optional(),
        date: dateField,
        dateFin: dateField.optional(),
      }),
    ])
    .superRefine((data, ctx) => {
      if (data.type !== "ajout" || data.repairCafe) return;

      if (!data.title) {
        ctx.addIssue({
          code: "custom",
          message: "Le titre est obligatoire sans lien vers un Repair Café.",
          path: ["title"],
        });
      }

      if (!data.location) {
        ctx.addIssue({
          code: "custom",
          message: "Le lieu est obligatoire sans lien vers un Repair Café.",
          path: ["location"],
        });
      }
    }),
});

export const collections = { events, faq, press, news, resources, photos, locations, modificationsAgenda };
