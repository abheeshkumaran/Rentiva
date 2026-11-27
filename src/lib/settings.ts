import { cache } from "react";
import { prisma } from "./db";

export const DEFAULT_SETTINGS = {
  phone: "8590689002",
  whatsapp: "8590689002",
  email: "rendino@gmail.com",
  address: "",
  facebook: "",
  instagram: "",
  twitter: "",
  youtube: "",
  linkedin: "",
};

/** Public contact details (single row, id = 1). Created with defaults on first use. */
export const getSettings = cache(async () => {
  return prisma.siteSetting.upsert({ where: { id: 1 }, update: {}, create: { id: 1, ...DEFAULT_SETTINGS } });
});

export type SiteSettings = Awaited<ReturnType<typeof getSettings>>;
