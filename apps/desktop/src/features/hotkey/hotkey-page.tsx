import { HandIcon, LockIcon, RepeatIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { TypingAccess } from "@/features/input-access/typing-access";
import type { HotkeyMode } from "@/shared/ipc/generated/HotkeyMode";
import { cn } from "@/shared/lib/cn";
import { useApp } from "@/shared/state/app-store";
import { useHotkeyKeys } from "@/shared/state/use-hotkey-keys";
import { Kbd, KeyCombo } from "@/shared/ui/kbd";
import { PageHeader } from "@/shared/ui/page-header";
import { SettingRow, SettingsSection } from "@/shared/ui/settings-section";
import { Slider } from "@/shared/ui/slider";
import { Switch } from "@/shared/ui/switch";
import { HotkeyRecorder } from "./hotkey-recorder";

const MODES: { value: HotkeyMode; title: string; body: string; icon: ReactNode }[] = [
  {
    value: "holdAndTap",
    title: "Удаан эсвэл товч дарах",
    body: "Дарж байхдаа ярина. Нэг товшвол гараа чөлөөлж болно.",
    icon: <HandIcon />,
  },
  {
    value: "holdOnly",
    title: "Дарж байх үед",
    body: "Зөвхөн товч дарж байх үед бичнэ.",
    icon: <LockIcon />,
  },
  {
    value: "toggleOnly",
    title: "Товшиж асаах, унтраах",
    body: "Нэг товшиж эхлээд дахин товшиж дуусгана.",
    icon: <RepeatIcon />,
  },
];

const ModePicker = () => {
  const { settings, patch } = useApp();
  return (
    <div role="radiogroup" aria-label="Бичлэгийн горим" className="grid gap-2.5 sm:grid-cols-3">
      {MODES.map((m) => {
        const checked = settings.hotkey.mode === m.value;
        return (
          <button
            key={m.value}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => {
              patch("hotkey", { mode: m.value });
            }}
            className={cn(
              "flex flex-col items-start gap-1.5 rounded-xl border bg-card p-3.5 text-start shadow-xs transition-[border-color,box-shadow] outline-none hover:border-ring/50 focus-visible:ring-[3px] focus-visible:ring-ring/40 [&_svg]:size-4",
              checked && "border-primary ring-1 ring-primary",
            )}
          >
            <span className={cn("text-muted-foreground", checked && "text-accent-foreground")}>
              {m.icon}
            </span>
            <span className="text-sm font-medium">{m.title}</span>
            <span className="text-[12.5px] leading-snug text-muted-foreground">{m.body}</span>
          </button>
        );
      })}
    </div>
  );
};

const Shortcut = ({ keys, children }: { keys: ReactNode; children: ReactNode }) => (
  <div className="flex items-center justify-between gap-4 px-4 py-2.5 text-[13px]">
    <span className="text-muted-foreground">{children}</span>
    {keys}
  </div>
);

/** The dictation shortcut and how it behaves. */
export const HotkeyPage = () => {
  const { settings, patch, boot } = useApp();
  const hk = settings.hotkey;
  const [hold, setHold] = useState(hk.holdThresholdMs);
  const [silence, setSilence] = useState(hk.eouSilenceMs);
  const lim = boot.limits;
  const keys = useHotkeyKeys();
  const { desktopShortcut, mouseChord } = boot.system;
  return (
    <>
      <PageHeader title="Товчны хослол" description="Ярихдаа дарах товчнууд." />
      <TypingAccess />
      <HotkeyRecorder />
      <SettingsSection title="Бичлэгийн горим">
        <div className="p-3">
          <ModePicker />
        </div>
        <SettingRow
          label="Дарах хугацаа"
          description="Үүнээс богино дарвал нэг товшилт гэж үзнэ."
          disabled={hk.mode !== "holdAndTap" && !hk.mouseChord}
        >
          <Slider
            ariaLabel="Дарах хугацаа"
            value={hold}
            min={lim.holdThresholdMs.min}
            max={lim.holdThresholdMs.max}
            step={10}
            onChange={setHold}
            onCommit={(v) => {
              patch("hotkey", { holdThresholdMs: v });
            }}
          />
          <span className="w-14 text-end text-[13px] text-muted-foreground tabular-nums">
            {hold} ms
          </span>
        </SettingRow>
        {mouseChord ? (
          <SettingRow
            label="Хулганы хоёр товчийг зэрэг дарах"
            description="Бичих талбар дээр хоёр товчийг зэрэг дарж яриад тавина. Баруун товчны үйлдэл бага зэрэг саатна."
            htmlFor="mouse-chord"
          >
            <Switch
              id="mouse-chord"
              checked={hk.mouseChord}
              onCheckedChange={(v) => {
                patch("hotkey", { mouseChord: v });
              }}
            />
          </SettingRow>
        ) : null}
        <SettingRow
          label="Хослолыг түр зогсоох"
          description="Энэ тохиргоог унтраах хүртэл хослол ажиллахгүй."
          htmlFor="paused"
        >
          <Switch
            id="paused"
            checked={hk.paused}
            onCheckedChange={(v) => {
              patch("hotkey", { paused: v });
            }}
          />
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Гар чөлөөтэй">
        <SettingRow
          label="Ярихаа болиход зогсоох"
          description="Яриа хэсэг тасрахад бичлэг дуусна."
          htmlFor="eou"
        >
          <Switch
            id="eou"
            checked={hk.eouAutoStop}
            onCheckedChange={(v) => {
              patch("hotkey", { eouAutoStop: v });
            }}
          />
        </SettingRow>
        <SettingRow label="Завсарлах хугацаа" disabled={!hk.eouAutoStop}>
          <Slider
            ariaLabel="Завсарлах хугацаа"
            value={silence}
            min={lim.eouSilenceMs.min}
            max={lim.eouSilenceMs.max}
            step={100}
            onChange={setSilence}
            onCommit={(v) => {
              patch("hotkey", { eouSilenceMs: v });
            }}
          />
          <span className="w-14 text-end text-[13px] text-muted-foreground tabular-nums">
            {(silence / 1000).toFixed(1)} s
          </span>
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Бичлэгийн үед">
        <div className="divide-y">
          {desktopShortcut ? null : <Shortcut keys={<Kbd>Esc</Kbd>}>Цуцалж устгах</Shortcut>}
          {hk.mode === "holdAndTap" && !desktopShortcut ? (
            <Shortcut keys={<KeyCombo keys={[...keys, "Space"]} />}>
              Товч даралгүй үргэлжлүүлэх
            </Shortcut>
          ) : null}
          {desktopShortcut ? null : (
            <Shortcut keys={<KeyCombo keys={[...keys, "Shift"]} />}>
              Хэл солих (Автомат → хэл тус бүр)
            </Shortcut>
          )}
          <Shortcut keys={<KeyCombo keys={keys} />}>
            {hk.mode === "holdOnly" ? "Тавьж дуусгах" : "Дахин товшиж дуусгах"}
          </Shortcut>
        </div>
      </SettingsSection>
    </>
  );
};
