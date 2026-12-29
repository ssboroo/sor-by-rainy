import { MonitorIcon, MoonIcon, PanelBottomIcon, PanelTopIcon, SunIcon } from "lucide-react";
import { OS_NAMES } from "@/shared/lib/os-names";
import { useApp } from "@/shared/state/app-store";
import { PageHeader } from "@/shared/ui/page-header";
import { Segmented } from "@/shared/ui/segmented";
import { SettingRow, SettingsSection } from "@/shared/ui/settings-section";
import { Switch } from "@/shared/ui/switch";

/** Start-up, appearance and sounds. */
export const GeneralPage = () => {
  const { settings, patch, boot } = useApp();
  const names = OS_NAMES[boot.system.os];
  const g = settings.general;
  return (
    <>
      <PageHeader title="Ерөнхий" description="Програмын эхлэлт болон харагдах байдал." />
      <SettingsSection title="Эхлэлт">
        <SettingRow
          label={names.autostart}
          description="Системд нэвтрэхэд шууд ашиглахад бэлэн байна."
          htmlFor="autostart"
        >
          <Switch
            id="autostart"
            checked={g.startWithWindows}
            onCheckedChange={(v) => {
              patch("general", { startWithWindows: v });
            }}
          />
        </SettingRow>
        <SettingRow
          label="Жижигрүүлж эхлүүлэх"
          description={`Цонх нээхгүйгээр ${names.tray} хэсэгт ажиллуулна.`}
          htmlFor="hidden"
        >
          <Switch
            id="hidden"
            checked={g.launchHidden}
            onCheckedChange={(v) => {
              patch("general", { launchHidden: v });
            }}
          />
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Харагдах байдал">
        <SettingRow label="Өнгөний горим">
          <Segmented
            ariaLabel="Өнгөний горим"
            value={g.theme}
            onChange={(theme) => {
              patch("general", { theme });
            }}
            segments={[
              {
                value: "system",
                label: (
                  <>
                    <MonitorIcon /> Системийн
                  </>
                ),
              },
              {
                value: "light",
                label: (
                  <>
                    <SunIcon /> Гэгээтэй
                  </>
                ),
              },
              {
                value: "dark",
                label: (
                  <>
                    <MoonIcon /> Бараан
                  </>
                ),
              },
            ]}
          />
        </SettingRow>
        <SettingRow label="Ярианы самбарын байрлал" description="Ярих үед бичвэр харагдах байрлал.">
          <Segmented
            ariaLabel="Ярианы самбарын байрлал"
            value={g.hudPosition}
            onChange={(hudPosition) => {
              patch("general", { hudPosition });
            }}
            segments={[
              {
                value: "bottom",
                label: (
                  <>
                    <PanelBottomIcon /> Доод талд
                  </>
                ),
              },
              {
                value: "top",
                label: (
                  <>
                    <PanelTopIcon /> Дээд талд
                  </>
                ),
              },
            ]}
          />
        </SettingRow>
        <SettingRow
          label="Дуу"
          description="Бичлэг эхлэх болон бичвэр орох үед зөөлөн дохио дуугарна."
          htmlFor="sounds"
        >
          <Switch
            id="sounds"
            checked={g.sounds}
            onCheckedChange={(v) => {
              patch("general", { sounds: v });
            }}
          />
        </SettingRow>
      </SettingsSection>
    </>
  );
};
