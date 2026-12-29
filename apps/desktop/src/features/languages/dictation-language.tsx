import { XIcon } from "lucide-react";
import { useApp } from "@/shared/state/app-store";
import { Button } from "@/shared/ui/button";
import { Select } from "@/shared/ui/select";
import { SettingRow, SettingsSection } from "@/shared/ui/settings-section";
import { languageName } from "./language-utils";

const AUTO = "auto";

/** Auto-detect or a fixed language: the default, and the choices remembered per app. */
export const DictationLanguage = () => {
  const { settings, patch, boot } = useApp();
  const { selected, pinned, appLanguages } = settings.languages;
  const options = [
    { value: AUTO, label: "Автоматаар таних" },
    ...selected.map((code) => ({ value: code, label: languageName(boot.catalog, code) })),
  ];
  const toLang = (value: string) => (value === AUTO ? null : value);
  return (
    <SettingsSection
      title="Ярианы хэл"
      description="Ярих үедээ хөвөгч самбар дээрх хэлийг дарж тухайн програмын хэлийг солино."
    >
      <SettingRow label="Үндсэн" description="Хэл сонгоогүй програмуудад ашиглана.">
        <Select
          ariaLabel="Ярианы үндсэн хэл"
          value={pinned ?? AUTO}
          options={options}
          onChange={(value) => {
            patch("languages", { pinned: toLang(value) });
          }}
        />
      </SettingRow>
      {appLanguages.map(({ exe, lang }) => (
        <SettingRow key={exe} label={<span className="font-mono text-[13px]">{exe}</span>}>
          <Select
            ariaLabel={`${exe} програмын хэл`}
            value={lang ?? AUTO}
            options={options}
            onChange={(value) => {
              patch("languages", {
                appLanguages: appLanguages.map((a) =>
                  a.exe === exe ? { exe, lang: toLang(value) } : a,
                ),
              });
            }}
          />
          <Button
            size="icon"
            variant="ghost"
            aria-label={`${exe} програмд үндсэн хэлийг ашиглах`}
            onClick={() => {
              patch("languages", { appLanguages: appLanguages.filter((a) => a.exe !== exe) });
            }}
          >
            <XIcon />
          </Button>
        </SettingRow>
      ))}
    </SettingsSection>
  );
};
