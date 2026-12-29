import { PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import type { InsertMethod } from "@/shared/ipc/generated/InsertMethod";
import type { Os } from "@/shared/ipc/generated/Os";
import { OS_NAMES } from "@/shared/lib/os-names";
import { useApp } from "@/shared/state/app-store";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";
import { Dialog } from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";
import { PageHeader } from "@/shared/ui/page-header";
import { Segmented } from "@/shared/ui/segmented";
import { Select, type SelectOption } from "@/shared/ui/select";
import { SettingRow, SettingsSection } from "@/shared/ui/settings-section";
import { Slider } from "@/shared/ui/slider";
import { Switch } from "@/shared/ui/switch";

const METHOD_HELP: Record<InsertMethod, string> = {
  auto: "Урт бичвэрийг буулгаж, дан тэмдэгтийг шууд бичнэ. Ихэнх програмд тохирно.",
  paste: "Түр санах ойгоор дамжуулж буулгана. Бүх хэлд хурдан ажиллана.",
  type: "Тэмдэгт бүрийг тусад нь бичнэ. Буулгахыг хориглосон програмд ашиглана.",
};

const METHODS: SelectOption<InsertMethod>[] = [
  { value: "auto", label: "Автомат" },
  { value: "paste", label: "Буулгах" },
  { value: "type", label: "Шууд бичих" },
];

const programSchema = (os: Os) =>
  z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      os === "windows" ? /^[\w .()-]+\.exe$/ : /^[\w .()+-]+$/,
      `Програмын файлын нэрийг оруулна уу. Жишээ нь ${OS_NAMES[os].programExample}`,
    );

const AddRuleDialog = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const { settings, patch, boot } = useApp();
  const { os } = boot.system;
  const [exe, setExe] = useState("");
  const [method, setMethod] = useState<InsertMethod>("type");
  const [error, setError] = useState<string | null>(null);
  const rules = settings.insertion.appRules;

  const submit = () => {
    const parsed = programSchema(os).safeParse(exe);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Нэр буруу байна");
      return;
    }
    if (rules.length >= boot.limits.appRulesMax) {
      setError(`${boot.limits.appRulesMax} хүртэл дүрэм нэмж болно.`);
      return;
    }
    const others = rules.filter((r) => r.exe !== parsed.data);
    patch("insertion", { appRules: [...others, { exe: parsed.data, method }] });
    setExe("");
    setError(null);
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Програмын дүрэм нэмэх"
      description="Тухайн програмд өөр арга ашиглана."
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
          <Button onClick={submit}>Дүрэм нэмэх</Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Програм
          <Input
            autoFocus
            placeholder={OS_NAMES[os].programExample}
            value={exe}
            aria-invalid={error !== null}
            onChange={(e) => {
              setExe(e.target.value);
              setError(null);
            }}
          />
          {error === null ? null : (
            <span className="text-xs font-normal text-destructive">{error}</span>
          )}
        </label>
        <div className="flex flex-col gap-1.5 text-sm font-medium">
          Арга
          <Select ariaLabel="Арга" value={method} options={METHODS} onChange={setMethod} />
        </div>
      </form>
    </Dialog>
  );
};

/** What this system keeps Sor by Rainy from doing. */
const SystemLimits = () => {
  const { os, desktopShortcut } = useApp().boot.system;
  if (os === "windows") {
    return (
      <Callout title="Админы эрхтэй програмууд">
        Windows энгийн програмаас админы эрхтэй цонх руу бичихийг хориглодог. Бичвэрийг хуулсны
        дараа Ctrl+V дарна уу.
      </Callout>
    );
  }
  return desktopShortcut ? (
    <Callout title="Wayland орчны дүрэм">
      Wayland идэвхтэй програмыг мэдээлдэггүй тул дүрэм зөвхөн X11 програмд үйлчилнэ. Терминалд
      Ctrl+Shift+V дарж буулгана уу.
    </Callout>
  ) : null;
};

/** How text gets into apps, and per-app exceptions. */
export const InsertionPage = () => {
  const { settings, patch, boot } = useApp();
  const ins = settings.insertion;
  const [delay, setDelay] = useState(ins.restoreDelayMs);
  const [adding, setAdding] = useState(false);
  const range = boot.limits.restoreDelayMs;
  return (
    <>
      <PageHeader title="Бичвэр оруулах" description="Ашиглаж буй програмд бичвэр оруулах арга." />
      <SettingsSection title="Арга">
        <SettingRow label="Оруулах арга" description={METHOD_HELP[ins.method]}>
          <Segmented
            ariaLabel="Оруулах арга"
            value={ins.method}
            onChange={(method) => {
              patch("insertion", { method });
            }}
            segments={METHODS.map((m) => ({ value: m.value, label: m.label }))}
          />
        </SettingRow>
        <SettingRow
          label="Түр санах ойн агуулгыг хадгалах"
          description="Буулгасны дараа өмнө хуулсан зүйлээ сэргээнэ. Ярианы бичвэр түр санах ойн түүхэнд орохгүй."
          htmlFor="restore"
        >
          <Switch
            id="restore"
            checked={ins.restoreClipboard}
            onCheckedChange={(v) => {
              patch("insertion", { restoreClipboard: v });
            }}
          />
        </SettingRow>
        <SettingRow
          label="Сэргээх хугацаа"
          description="Өмнө хуулсан зүйл буруу орвол энэ хугацааг нэмнэ үү."
          disabled={!ins.restoreClipboard}
        >
          <Slider
            ariaLabel="Сэргээх хугацаа"
            value={delay}
            min={range.min}
            max={range.max}
            step={50}
            onChange={setDelay}
            onCommit={(v) => {
              patch("insertion", { restoreDelayMs: v });
            }}
          />
          <span className="w-14 text-end text-[13px] text-muted-foreground tabular-nums">
            {delay} ms
          </span>
        </SettingRow>
      </SettingsSection>
      <SettingsSection
        title="Програмын дүрэм"
        description="Өөр арга шаарддаг програмд тусгайлан тохируулна."
        action={
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setAdding(true);
            }}
          >
            <PlusIcon /> Дүрэм нэмэх
          </Button>
        }
      >
        {ins.appRules.length === 0 ? (
          <p className="px-4 py-5 text-[13px] text-muted-foreground">
            Дүрэм алга. Бүх програм дээрх аргыг ашиглана.
          </p>
        ) : (
          ins.appRules.map((rule) => (
            <SettingRow
              key={rule.exe}
              label={<span className="font-mono text-[13px]">{rule.exe}</span>}
            >
              <Select
                ariaLabel={`${rule.exe} програмын арга`}
                value={rule.method}
                options={METHODS}
                className="min-w-32"
                onChange={(method) => {
                  patch("insertion", {
                    appRules: ins.appRules.map((r) => (r.exe === rule.exe ? { ...r, method } : r)),
                  });
                }}
              />
              <Button
                size="icon"
                variant="ghost"
                aria-label={`${rule.exe} програмын дүрмийг устгах`}
                onClick={() => {
                  patch("insertion", { appRules: ins.appRules.filter((r) => r.exe !== rule.exe) });
                }}
              >
                <Trash2Icon />
              </Button>
            </SettingRow>
          ))
        )}
      </SettingsSection>
      <SystemLimits />
      <AddRuleDialog open={adding} onOpenChange={setAdding} />
    </>
  );
};
