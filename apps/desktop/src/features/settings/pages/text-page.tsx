import { VoiceCommandsSection } from "@/features/voice-commands/voice-commands-section";
import type { TextSettings } from "@/shared/ipc/generated/TextSettings";
import { useApp } from "@/shared/state/app-store";
import { Callout } from "@/shared/ui/callout";
import { PageHeader } from "@/shared/ui/page-header";
import { SettingRow, SettingsSection } from "@/shared/ui/settings-section";
import { Switch } from "@/shared/ui/switch";

interface ToggleSpec {
  key: keyof TextSettings;
  label: string;
  description: string;
  example?: [string, string];
}

const GENERAL: ToggleSpec[] = [
  {
    key: "punctuation",
    label: "Цэг тэмдгийг автоматаар оруулах",
    description: "Өгүүлбэрт тохируулж цэг, таслал, том үсэг оруулна.",
  },
  {
    key: "fillers",
    label: "Сул үг хасах",
    description: "“um”, “uh”, “äh”, “اِم” зэрэг үгийг хасна.",
    example: ["um so I think we're ready", "So I think we're ready"],
  },
  {
    key: "stutterCollapse",
    label: "Давхардсан үг хасах",
    description: "“Би би би” гэснийг “Би” болгоно.",
  },
  {
    key: "trailingSpace",
    label: "Бичвэрийн төгсгөлд зай авах",
    description: "Дараагийн бичвэр өмнөхтэй нийлэхээс сэргийлнэ.",
  },
];

const PERSIAN: ToggleSpec[] = [
  {
    key: "faNormalize",
    label: "Перс үсгийг жигдлэх",
    description: "Араб ي болон ك үсгийг перс ی болон ک болгоно.",
    example: ["كتاب ي", "کتاب ی"],
  },
  {
    key: "faZwnj",
    label: "Хагас зай (ZWNJ)",
    description: "Угтвар, дагаврыг үл үзэгдэх тусгаарлагчаар холбоно.",
    example: ["می روم", "می‌روم"],
  },
  {
    key: "faPunctuation",
    label: "Перс цэг тэмдэг",
    description: ", ; ? тэмдгийг ، ؛ ؟ болгоно.",
  },
  { key: "faDigits", label: "Перс цифр", description: "123 гэж бичихийн оронд ۱۲۳ гэж бичнэ." },
];

const Toggles = ({ specs, disabled }: { specs: ToggleSpec[]; disabled?: boolean }) => {
  const { settings, patch } = useApp();
  return specs.map((s) => (
    <SettingRow
      key={s.key}
      label={s.label}
      htmlFor={s.key}
      disabled={disabled}
      description={
        <>
          {s.description}
          {s.example === undefined ? null : (
            <span className="mt-1 flex items-center gap-1.5 text-[12px]">
              <span className="rounded bg-muted px-1.5 py-0.5 text-muted-foreground line-through decoration-muted-foreground/40">
                {s.example[0]}
              </span>
              →
              <span className="rounded bg-accent px-1.5 py-0.5 text-accent-foreground">
                {s.example[1]}
              </span>
            </span>
          )}
        </>
      }
    >
      <Switch
        id={s.key}
        disabled={disabled}
        checked={settings.text[s.key]}
        onCheckedChange={(v) => {
          patch("text", { [s.key]: v });
        }}
      />
    </SettingRow>
  ));
};

/** Punctuation, cleanup and Persian text rules. */
export const TextPage = () => {
  const { settings } = useApp();
  const persian = settings.languages.selected.includes("fa");
  return (
    <>
      <PageHeader title="Бичвэр засах" description="Бичвэр оруулахын өмнө хийх засвар." />
      <SettingsSection title="Хэлбэржүүлэлт">
        <Toggles specs={GENERAL} />
      </SettingsSection>
      <VoiceCommandsSection />
      <SettingsSection
        title="Перс (فارسی)"
        description="Зөвхөн перс хэлээр таньсан бичвэрт үйлчилнэ."
      >
        <Toggles specs={PERSIAN} disabled={!persian} />
      </SettingsSection>
      {persian ? null : (
        <Callout>Эдгээр дүрмийг ашиглахын тулд хэлний хэсэгт перс хэл нэмнэ үү.</Callout>
      )}
    </>
  );
};
