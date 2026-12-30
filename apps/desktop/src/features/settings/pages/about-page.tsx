import { UpdateAction } from "@/features/updates/update-action";
import { useApp } from "@/shared/state/app-store";
import { Card } from "@/shared/ui/card";
import { Logo } from "@/shared/ui/logo";
import { SettingRow, SettingsSection } from "@/shared/ui/settings-section";

const CREDITS = [
  { name: "TinyASR, tinylid, tinypar", by: "Telegram", license: "GPL-3.0-or-later" },
  { name: "Silero VAD", by: "Silero Team", license: "MIT" },
  { name: "Tauri", by: "The Tauri Programme", license: "MIT / Apache-2.0" },
  { name: "Radix UI, Lucide, Tailwind CSS", by: "Зохиогчид", license: "MIT / ISC" },
  { name: "Vazirmatn фонт", by: "Saber Rastikerdar", license: "OFL-1.1" },
] as const;

/** Version, contact details and credits. */
export const AboutPage = () => {
  const { boot: { app } } = useApp();
  return (
    <>
      <Card className="flex items-center gap-5 p-6">
        <Logo className="size-16 drop-shadow-md" />
        <div className="flex flex-1 flex-col gap-1">
          <h1 className="font-display text-2xl font-semibold">Sor by Rainy</h1>
          <p className="text-[13px] text-muted-foreground">
            Олон хэлний яриаг төхөөрөмж дээр бичвэр болгоно.
          </p>
          <p className="selectable text-xs text-muted-foreground tabular-nums">
            Хувилбар {app.version} · {app.commit}
          </p>
        </div>
        <UpdateAction />
      </Card>
      <SettingsSection title="Холбоо барих">
        <Card className="selectable grid gap-4 p-5 text-sm">
          {[
            ["Цахим шуудан", "business@rainy.studio"],
            ["Telegram", "@boroobro"],
            ["Утас", "90220101"],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">{label}</span>
              <strong className="font-medium">{value}</strong>
            </div>
          ))}
        </Card>
      </SettingsSection>
      <SettingsSection title="Ашигласан технологи">
        {CREDITS.map((c) => (
          <SettingRow key={c.name} label={c.name} description={c.by}>
            <span className="text-xs text-muted-foreground">{c.license}</span>
          </SettingRow>
        ))}
      </SettingsSection>
    </>
  );
};
