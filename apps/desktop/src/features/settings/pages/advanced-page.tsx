import { FileTextIcon, ShieldCheckIcon } from "lucide-react";
import { useState } from "react";
import { call } from "@/shared/ipc/transport";
import { formatPercent } from "@/shared/lib/format";
import { useApp } from "@/shared/state/app-store";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { PageHeader } from "@/shared/ui/page-header";
import { SettingRow, SettingsSection } from "@/shared/ui/settings-section";
import { Slider } from "@/shared/ui/slider";
import { Spinner } from "@/shared/ui/spinner";
import { Switch } from "@/shared/ui/switch";

type VerifyState = { kind: "idle" } | { kind: "running" } | { kind: "done"; bad: string[] };

const VerifyResult = ({ state }: { state: VerifyState }) => {
  if (state.kind !== "done") {
    return null;
  }
  if (state.bad.length === 0) {
    return <Callout tone="brand">Бүх загвар бүрэн байна.</Callout>;
  }
  return (
    <Callout tone="warning" title="Гэмтсэн загваруудыг устгалаа">
      {state.bad.join(", ")}. Хэл ба загвар хэсгээс дахин татна уу.
    </Callout>
  );
};

/** Performance and diagnostics. */
export const AdvancedPage = () => {
  const { settings, patch, boot, refreshStatuses } = useApp();
  const adv = settings.advanced;
  const lim = boot.limits;
  const [threads, setThreads] = useState(adv.threads);
  const [beam, setBeam] = useState(adv.beam);
  const [confidence, setConfidence] = useState(settings.languages.lidConfidence);
  const [verify, setVerify] = useState<VerifyState>({ kind: "idle" });
  const maxThreads = Math.min(lim.threads.max, boot.system.cpuThreads);

  const runVerify = () => {
    setVerify({ kind: "running" });
    void call("verifyModels").then((bad) => {
      setVerify({ kind: "done", bad });
      refreshStatuses();
    });
  };

  return (
    <>
      <PageHeader
        title="Нарийвчилсан"
        description="Хурд, нарийвчлалыг тохируулна. Үндсэн утга ихэнх компьютерт тохирно."
      />
      <SettingsSection title="Гүйцэтгэл">
        <SettingRow
          label="Процессорын урсгал"
          description={`Энэ компьютер ${boot.system.cpuThreads} логик процессортой.`}
        >
          <Slider
            ariaLabel="Процессорын урсгал"
            value={threads}
            min={lim.threads.min}
            max={maxThreads}
            step={1}
            onChange={setThreads}
            onCommit={(v) => {
              patch("advanced", { threads: v });
            }}
          />
          <span className="w-8 text-end text-[13px] text-muted-foreground tabular-nums">
            {threads}
          </span>
        </SettingRow>
        <SettingRow
          label="Хайлтын өргөн"
          description="Утгыг өсгөвөл нарийвчлал нэмэгдэж, хурд бага зэрэг буурна."
        >
          <Slider
            ariaLabel="Хайлтын өргөн"
            value={beam}
            min={lim.beam.min}
            max={lim.beam.max}
            step={1}
            onChange={setBeam}
            onCommit={(v) => {
              patch("advanced", { beam: v });
            }}
          />
          <span className="w-8 text-end text-[13px] text-muted-foreground tabular-nums">
            {beam}
          </span>
        </SettingRow>
        <SettingRow
          label="Зайгаар ажиллах үед цэнэг хэмнэх"
          description="Цахилгаанаас салгахад хөнгөн, хурдан тайлагч ашиглана."
          htmlFor="battery"
        >
          <Switch
            id="battery"
            checked={adv.lowCpuOnBattery}
            onCheckedChange={(v) => {
              patch("advanced", { lowCpuOnBattery: v });
            }}
          />
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Хэл таних">
        <SettingRow
          label="Хэл солих босго"
          description="Өгүүлбэр дунд өөр хэл рүү шилжихэд шаардагдах итгэлцлийн түвшин."
        >
          <Slider
            ariaLabel="Хэл солих босго"
            value={confidence}
            min={lim.lidConfidence.min}
            max={lim.lidConfidence.max}
            step={0.01}
            onChange={setConfidence}
            onCommit={(v) => {
              patch("languages", { lidConfidence: v });
            }}
          />
          <span className="w-10 text-end text-[13px] text-muted-foreground tabular-nums">
            {formatPercent(confidence)}
          </span>
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Оношилгоо">
        <SettingRow
          label="Загвар шалгах"
          description="Суулгасан загвар бүрийн файлыг хяналтын нийлбэрээр шалгана."
        >
          <Button
            size="sm"
            variant="outline"
            disabled={verify.kind === "running"}
            onClick={runVerify}
          >
            {verify.kind === "running" ? <Spinner /> : <ShieldCheckIcon />} Verify
          </Button>
        </SettingRow>
        <SettingRow label="Бүртгэл" description="Асуудал мэдээлэхдээ эдгээрийг хавсаргана уу.">
          <Button size="sm" variant="outline" onClick={() => void call("openLogs")}>
            <FileTextIcon /> Бүртгэл нээх
          </Button>
        </SettingRow>
      </SettingsSection>
      <VerifyResult state={verify} />
    </>
  );
};
