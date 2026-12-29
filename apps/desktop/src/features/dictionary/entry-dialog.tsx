import { useState } from "react";
import { languageName } from "@/features/languages/language-utils";
import type { DictionaryEntry } from "@/shared/ipc/generated/DictionaryEntry";
import { useApp } from "@/shared/state/app-store";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Dialog } from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";
import { Select } from "@/shared/ui/select";
import { entrySchema } from "./entry-schema";

const ANY = "__any__";

interface EntryDialogProps {
  /** The entry being edited, or `null` to add one. */
  entry: DictionaryEntry | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Errors = Partial<Record<"from" | "to", string>>;

/** Adds or edits one dictionary entry. */
export const EntryDialog = ({ entry, open, onOpenChange }: EntryDialogProps) => {
  const { settings, update, boot } = useApp();
  const [from, setFrom] = useState(entry?.from ?? "");
  const [to, setTo] = useState(entry?.to ?? "");
  const [lang, setLang] = useState(entry?.lang ?? ANY);
  const [caseSensitive, setCaseSensitive] = useState(entry?.caseSensitive ?? false);
  const [errors, setErrors] = useState<Errors>({});
  const others = settings.dictionary.filter((e) => e.id !== entry?.id);

  const save = () => {
    const parsed = entrySchema(boot.limits.dictionaryFieldMaxChars, others).safeParse({
      from,
      to,
      lang: lang === ANY ? null : lang,
      caseSensitive,
    });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "from" || field === "to") {
          next[field] ??= issue.message;
        }
      }
      setErrors(next);
      return;
    }
    const saved: DictionaryEntry = { id: entry?.id ?? crypto.randomUUID(), ...parsed.data };
    update((s) => ({
      ...s,
      dictionary:
        entry === null
          ? [...s.dictionary, saved]
          : s.dictionary.map((e) => (e.id === saved.id ? saved : e)),
    }));
    onOpenChange(false);
  };

  const langOptions = [
    { value: ANY, label: "Бүх хэл" },
    ...settings.languages.selected.map((c) => ({ value: c, label: languageName(boot.catalog, c) })),
  ];

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={entry === null ? "Үг нэмэх" : "Үг засах"}
      description="Таны хэлсэн үгийг энд заасан бичвэрээр солино."
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Цуцлах
          </Button>
          <Button onClick={save}>{entry === null ? "Нэмэх" : "Хадгалах"}</Button>
        </>
      }
    >
      <form
        className="grid gap-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <label className="grid gap-1.5 text-sm font-medium">
          Хэлэх үг
          <Input
            autoFocus
            value={from}
            placeholder="сор бай рэйни"
            aria-invalid={errors.from !== undefined}
            onChange={(e) => {
              setFrom(e.target.value);
              setErrors({});
            }}
          />
          {errors.from === undefined ? null : (
            <span className="text-xs font-normal text-destructive">{errors.from}</span>
          )}
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Бичих үг
          <Input
            value={to}
            placeholder="Sor by Rainy"
            aria-invalid={errors.to !== undefined}
            onChange={(e) => {
              setTo(e.target.value);
              setErrors({});
            }}
          />
          {errors.to === undefined ? null : (
            <span className="text-xs font-normal text-destructive">{errors.to}</span>
          )}
        </label>
        <div className="grid gap-1.5 text-sm font-medium">
          Хэл
          <Select ariaLabel="Хэл" value={lang} options={langOptions} onChange={setLang} />
        </div>
        <label className="flex items-center gap-2 text-[13px]">
          <Checkbox
            checked={caseSensitive}
            onCheckedChange={(v) => {
              setCaseSensitive(v === true);
            }}
          />
          Том, жижиг үсгийг ялгах
        </label>
        <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
      </form>
    </Dialog>
  );
};
