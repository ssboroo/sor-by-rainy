import { CheckCircle2Icon, MicIcon } from "lucide-react";
import { OS_NAMES } from "@/shared/lib/os-names";
import { useApp } from "@/shared/state/app-store";
import { Callout } from "@/shared/ui/callout";
import { PageHeader } from "@/shared/ui/page-header";
import { SettingRow, SettingsSection } from "@/shared/ui/settings-section";
import { Switch } from "@/shared/ui/switch";
import { LevelMeter } from "./level-meter";
import { MicPicker } from "./mic-picker";
import { useMicTest } from "./use-mic-test";

const DeviceCheck = ({ deviceId }: { deviceId: string | null }) => {
  const test = useMicTest(deviceId);
  const { os } = useApp().boot.system;
  if (test.error !== null) {
    return (
      <Callout tone="danger" title="Энэ микрофон ажиллахгүй байна">
        {test.error}. Микрофоны холболт болон ашиглах эрхийг шалгана уу —{" "}
        {OS_NAMES[os].microphoneAccess}.
      </Callout>
    );
  }
  return (
    <div className="flex flex-col gap-2.5">
      <LevelMeter level={test.level} />
      <p className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
        {test.heard ? (
          <>
            <CheckCircle2Icon className="size-3.5 text-success" /> Таны дуу сайн сонсогдож байна.
          </>
        ) : (
          <>
            <MicIcon className="size-3.5" /> Микрофоноо шалгахын тулд ярина уу.
          </>
        )}
      </p>
    </div>
  );
};

/** The live level of the chosen microphone, with a hint. */
export const MicCheck = () => {
  const { settings } = useApp();
  const deviceId = settings.microphone.deviceId;
  return <DeviceCheck key={deviceId ?? "default"} deviceId={deviceId} />;
};

/** Input device, a live test, and whether the microphone stays ready. */
export const MicrophonePage = () => {
  const { settings, patch } = useApp();
  return (
    <>
      <PageHeader title="Микрофон" description="Товчны хослолыг дарж байх үед сонсоно." />
      <SettingsSection title="Оролт">
        <SettingRow label="Микрофон">
          <MicPicker />
        </SettingRow>
        <div className="px-4 py-4">
          <MicCheck />
        </div>
        <SettingRow
          label="Микрофоныг бэлэн байлгах"
          description="Микрофон асахад нэг секунд орчим зарцуулдаг. Үүнийг асаавал шууд эхэлнэ. Зөвхөн бичлэгийн үед яриаг танина."
          htmlFor="keep-warm"
        >
          <Switch
            id="keep-warm"
            checked={settings.microphone.keepWarm}
            onCheckedChange={(keepWarm) => {
              patch("microphone", { keepWarm });
            }}
          />
        </SettingRow>
      </SettingsSection>
      <Callout>
        Шуугиантай газар чихэвчний микрофон ашиглах эсвэл микрофондоо ойртож ярина уу.
      </Callout>
    </>
  );
};
