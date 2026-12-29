import { CheckCircle2Icon, SparklesIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { call, isTauri, subscribe } from "@/shared/ipc/transport";
import { formatPercent } from "@/shared/lib/format";
import { useApp } from "@/shared/state/app-store";
import { installProgress } from "@/shared/state/model-progress";
import { useHotkeyKeys } from "@/shared/state/use-hotkey-keys";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/input";
import { KeyCombo } from "@/shared/ui/kbd";
import { Progress } from "@/shared/ui/progress";
import { StepFrame } from "../step-frame";

const usePracticeText = () => {
  const [text, setText] = useState("");
  useEffect(() => {
    void call("setPractice", { active: true });
    const off = subscribe("practice://text", (t) => {
      setText((prev) => (prev === "" ? t.trim() : `${prev.trimEnd()} ${t.trim()}`));
    });
    return () => {
      off();
      void call("setPractice", { active: false });
    };
  }, []);
  return [text, setText] as const;
};

/** A safe place for the first dictation. */
export const TryStep = ({ onBack, onNext }: { onBack: () => void; onNext: () => void }) => {
  const { boot, plan, statuses } = useApp();
  const [text, setText] = usePracticeText();
  const area = useRef<HTMLTextAreaElement>(null);
  const progress = installProgress(boot.catalog, plan, statuses);
  const ready = progress.complete;
  const keys = useHotkeyKeys();
  const success = text.trim() !== "";

  useEffect(() => {
    area.current?.focus();
  }, [ready]);

  return (
    <StepFrame
      title="Туршаад үзээрэй"
      description={
        ready ? (
          <>
            Дарна уу <KeyCombo keys={keys} className="mx-0.5 align-middle" /> хослолыг дарж “Өнөөдөр
            сайхан өдөр байна” гэж хэлээрэй.
          </>
        ) : (
          "Ярианы загварыг татаж дуусахад бага зэрэг хугацаа үлдлээ."
        )
      }
      footer={
        <>
          <Button variant="ghost" onClick={onBack}>
            Буцах
          </Button>
          <Button variant={success ? "default" : "ghost"} onClick={onNext}>
            {success ? "Үргэлжлүүлэх" : "Одоохондоо алгасах"}
          </Button>
        </>
      }
    >
      {ready ? null : (
        <div className="flex flex-col gap-2 rounded-xl border bg-card p-4">
          <div className="flex justify-between text-[13px]">
            <span className="font-medium">Бэлдэж байна…</span>
            <span className="text-muted-foreground tabular-nums">
              {formatPercent(
                progress.totalBytes === 0 ? 0 : progress.doneBytes / progress.totalBytes,
              )}
            </span>
          </div>
          <Progress
            value={progress.totalBytes === 0 ? null : progress.doneBytes / progress.totalBytes}
          />
        </div>
      )}
      <div className="relative">
        <Textarea
          ref={area}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
          }}
          placeholder={ready ? "Таны хэлсэн үг энд гарна…" : "Загвар хүлээж байна…"}
          className="min-h-36 p-4 text-[15px]"
          dir="auto"
          aria-label="Турших талбар"
        />
        {success ? (
          <span className="absolute end-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[12px] font-medium text-success animate-in fade-in-0 zoom-in-90">
            <CheckCircle2Icon className="size-3.5" /> Болж байна
          </span>
        ) : null}
      </div>
      {isTauri() ? null : (
        <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <SparklesIcon className="size-3.5" /> Хөтчийн туршилтад Ctrl+Shift+Space дарна уу.
        </p>
      )}
    </StepFrame>
  );
};
