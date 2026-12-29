import { z } from "zod";
import type { DictionaryEntry } from "@/shared/ipc/generated/DictionaryEntry";

/** The dictionary entry form, limited by `maxChars`; duplicates of `others` are refused. */
export const entrySchema = (maxChars: number, others: readonly DictionaryEntry[]) =>
  z
    .object({
      from: z
        .string()
        .trim()
        .min(1, "Хэлэх үгээ оруулна уу")
        .max(maxChars, `Дээд тал нь ${maxChars} тэмдэгт`),
      to: z
        .string()
        .trim()
        .min(1, "Бичих үгээ оруулна уу")
        .max(maxChars, `Дээд тал нь ${maxChars} тэмдэгт`),
      lang: z.string().nullable(),
      caseSensitive: z.boolean(),
    })
    .refine(
      (e) =>
        !others.some((o) => o.from.toLowerCase() === e.from.toLowerCase() && o.lang === e.lang),
      { error: "Энэ үг бүртгэлтэй байна", path: ["from"] },
    );
