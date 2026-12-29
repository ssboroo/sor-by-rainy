import { CheckIcon, CopyIcon, GlobeIcon, Trash2Icon } from "lucide-react";
import { useEffect, useState } from "react";
import { call, subscribe } from "@/shared/ipc/transport";
import { useApp } from "@/shared/state/app-store";
import { useHotkeyKeys } from "@/shared/state/use-hotkey-keys";
import { Button } from "@/shared/ui/button";
import { KeyCombo } from "@/shared/ui/kbd";
import { StatusPill } from "../status-pill";

const emptyBars = () => Array.from({ length: 76 }, () => 0);
const clock = (n: number) => String(n).padStart(2, "0");

const useTranscript = () => {
  const [text, setText] = useState("");
  const [live, setLive] = useState("");
  const [bars, setBars] = useState(emptyBars);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    let timer: number | undefined;
    const reset = () => {
      window.clearInterval(timer);
      setLive("");
      setBars(emptyBars());
    };
    const offLevels = subscribe("hud://levels", (batch) => {
      if (document.hasFocus()) {
        setBars((old) => [...old, ...batch].slice(-76));
      }
    });
    const offPreview = subscribe("hud://event", ({ event }) => {
      if (event.kind === "listening") {
        reset();
        setSeconds(0);
        const started = Date.now();
        timer = window.setInterval(() => {
          setSeconds(Math.floor((Date.now() - started) / 1000));
        }, 500);
      } else if (event.kind === "preview" && document.hasFocus()) {
        setLive([event.committed, event.open, event.tail].filter(Boolean).join(" "));
      } else if (
        ["inserted", "cancelled", "copied", "error", "noSpeech", "hidden"].includes(event.kind)
      ) {
        reset();
      }
    });
    const offText = subscribe("practice://text", (value) => {
      setText((old) => [old.trimEnd(), value.trim()].filter(Boolean).join(" "));
      setLive("");
    });
    const focus = () => {
      void call("setPractice", { active: true });
    };
    const blur = () => {
      reset();
      void call("setPractice", { active: false });
    };
    if (document.hasFocus()) {
      focus();
    }
    window.addEventListener("focus", focus);
    window.addEventListener("blur", blur);
    return () => {
      window.clearInterval(timer);
      offLevels();
      offPreview();
      offText();
      window.removeEventListener("focus", focus);
      window.removeEventListener("blur", blur);
      void call("setPractice", { active: false });
    };
  }, []);
  return { text, setText, live, bars, seconds };
};

export const DictationPage = () => {
  const { settings, boot, status } = useApp();
  const { text, setText, live, bars, seconds } = useTranscript();
  const keys = useHotkeyKeys();
  const [feedback, setFeedback] = useState("");
  const selected = settings.languages.selected;
  const code = settings.languages.pinned ?? (selected.length === 1 ? selected[0] : null);
  const label = boot.catalog.languages.find((l) => l.code === code)?.nativeName ?? "Автомат";
  const recording = status === "recording";
  const copy = () => {
    void navigator.clipboard.writeText(text).then(
      () => {
        setFeedback("Хууллаа");
      },
      () => {
        setFeedback("Хуулж чадсангүй");
      },
    );
  };
  return (
    <>
      <div className="flex items-center justify-between border-b pb-5">
        <h1 className="font-display text-3xl font-bold">Яриа бичих</h1>
        <span className="flex items-center gap-2">
          <GlobeIcon className="size-5" />
          {label}
        </span>
      </div>
      <div aria-hidden className="flex h-32 items-center justify-between gap-1">
        {bars.map((level, i) => (
          <span
            key={i}
            className="w-1 rounded-full bg-brand-from transition-[height] duration-75"
            style={{
              height: 4 + Math.min(1, level * 2) * 118,
              opacity: Math.min(1, 0.15 + Math.min(i, 75 - i) / 12),
            }}
          />
        ))}
      </div>
      <div className="flex items-center justify-center gap-3 tabular-nums">
        <StatusPill />
        {clock(Math.floor(seconds / 60))}:{clock(seconds % 60)}
      </div>
      <div className="flex items-start gap-2">
        <textarea
          className="selectable min-h-40 min-w-0 flex-1 resize-y rounded-xl p-2 text-2xl leading-relaxed caret-primary outline-primary"
          aria-label="Танигдсан бичвэр"
          placeholder="Таны хэлсэн үг энд гарна…"
          value={[text, live].filter(Boolean).join(" ")}
          readOnly={recording || live !== ""}
          onChange={(e) => {
            setText(e.target.value);
            setFeedback("");
          }}
        />
        <Button
          size="icon"
          variant="ghost"
          aria-label="Хуулах"
          disabled={!text || recording}
          onClick={copy}
        >
          {feedback === "Хууллаа" ? <CheckIcon /> : <CopyIcon />}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Арилгах"
          disabled={!text || recording}
          onClick={() => {
            if (window.confirm("Бичвэрийг арилгах уу?")) {
              setText("");
              setFeedback("");
            }
          }}
        >
          <Trash2Icon />
        </Button>
      </div>
      <div className="flex flex-col items-center gap-2">
        <KeyCombo keys={keys} />
        <p className="text-sm text-muted-foreground">
          {recording
            ? "Эхлүүлсэн хослолоороо бичлэгийг дуусгана уу."
            : "Товчны хослолоо ашиглан ярина уу."}
        </p>
        <span role="status">{feedback}</span>
      </div>
    </>
  );
};
