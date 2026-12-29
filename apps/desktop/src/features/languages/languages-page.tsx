import { formatBytes } from "@/shared/lib/format";
import { useApp } from "@/shared/state/app-store";
import { PageHeader } from "@/shared/ui/page-header";
import { Segmented } from "@/shared/ui/segmented";
import { SettingRow, SettingsSection } from "@/shared/ui/settings-section";
import { Switch } from "@/shared/ui/switch";
import { DictationLanguage } from "./dictation-language";
import { LanguagePicker } from "./language-picker";
import { ModelStorage } from "./model-storage";
import { MissingLanguages, PlanCard } from "./plan-card";

/** The user's languages, the models they need, and memory use. */
export const LanguagesPage = () => {
  const { settings, patch, plan, boot } = useApp();
  const lang = settings.languages;
  const lowRam = boot.system.ramBytes < boot.limits.keepAllMinRamBytes;
  return (
    <>
      <PageHeader
        title="Хэл ба загвар"
        description="Сонгосон хэлнүүдээрээ ярина уу. Хэлийг автоматаар таньж солино."
      />
      <SettingsSection title="Таны хэлнүүд">
        <div className="p-4">
          <LanguagePicker
            value={lang.selected}
            suggested={boot.system.suggested}
            onChange={(selected) => {
              patch("languages", {
                selected,
                pinned: lang.pinned !== null && selected.includes(lang.pinned) ? lang.pinned : null,
              });
            }}
          />
        </div>
      </SettingsSection>
      <DictationLanguage />
      <MissingLanguages plan={plan} />
      <section className="flex flex-col gap-2.5">
        <h2 className="px-1 text-[13px] font-semibold">Эдгээр хэлний загвар</h2>
        {plan.packs.length === 0 ? (
          <p className="px-1 text-[13px] text-muted-foreground">
            Татах загвараа харахын тулд хэл нэмнэ үү.
          </p>
        ) : (
          <PlanCard plan={plan} />
        )}
      </section>
      <SettingsSection title="Сонголтууд">
        <SettingRow
          label="Таних нарийвчлалыг чухалчлах"
          description="Тухайн хэлний тусгай загвар байвал ашиглана."
          htmlFor="quality"
        >
          <Switch
            id="quality"
            checked={lang.preferQuality}
            onCheckedChange={(v) => {
              patch("languages", { preferQuality: v });
            }}
          />
        </SettingRow>
        <SettingRow
          label="Санах ой"
          description={
            lang.residency === "keepAll"
              ? "Хэл хурдан солихын тулд бүх загварыг санах ойд байлгана."
              : `Загварыг хэрэгтэй үед ачаалж, ашиглахгүй үед санах ойгоос чөлөөлнө.${lowRam ? ` Санах ой ${formatBytes(boot.limits.keepAllMinRamBytes)}-аас бага үед тохиромжтой.` : ""}`
          }
        >
          <Segmented
            ariaLabel="Санах ой"
            value={lang.residency}
            onChange={(residency) => {
              patch("languages", { residency });
            }}
            segments={[
              { value: "keepAll", label: "Ачаалсан хэвээр байлгах" },
              { value: "lowMemory", label: "Санах ой хэмнэх" },
            ]}
          />
        </SettingRow>
      </SettingsSection>
      <ModelStorage />
    </>
  );
};
