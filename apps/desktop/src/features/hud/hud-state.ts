import type { CopyReason } from "@/shared/ipc/generated/CopyReason";
import type { HudMessage } from "@/shared/ipc/generated/HudMessage";

/** The end of a recording, as the HUD shows it. */
export interface HudFinal {
  tone: "success" | "info" | "muted" | "danger";
  icon: "check" | "clipboard" | "x" | "ear" | "alert";
  title: string;
  detail: string | null;
}

/** Everything the HUD renders. */
export interface HudView {
  visible: boolean;
  phase: "live" | "processing" | "final";
  lang: string | null;
  rtl: boolean;
  pinned: boolean;
  locked: boolean;
  /** Increments when language ID switched, to replay the chip's highlight. */
  switches: number;
  committed: string;
  open: string;
  tail: string;
  final: HudFinal | null;
  ttlMs: number | null;
  /** Increments on every message, so timers can tell if they are stale. */
  stamp: number;
}

export const HIDDEN_VIEW: HudView = {
  visible: false,
  phase: "live",
  lang: null,
  rtl: false,
  pinned: false,
  locked: false,
  switches: 0,
  committed: "",
  open: "",
  tail: "",
  final: null,
  ttlMs: null,
  stamp: 0,
};

const COPIED: Record<CopyReason, Pick<HudFinal, "title" | "detail">> = {
  elevated: {
    title: "Хууллаа. Одоо буулгана уу",
    detail: "Энэ програм админы эрхтэй тул шууд бичих боломжгүй.",
  },
  noTarget: { title: "Түр санах ойд хууллаа", detail: "Бичих талбар сонгоогүй байна." },
  notAllowed: {
    title: "Хууллаа. Одоо буулгана уу",
    detail: "Тохиргоо → Товчны хослол хэсэгт бичих эрх өгнө үү.",
  },
  insertFailed: { title: "Хууллаа. Одоо буулгана уу", detail: "Энэ програмд бичиж чадсангүй." },
  requested: { title: "Түр санах ойд хууллаа", detail: null },
};

const final = (view: HudView, f: HudFinal, ttlMs: number | null): HudView => ({
  ...view,
  visible: true,
  phase: "final",
  final: f,
  ttlMs,
});

/** Applies one HUD message to the view. */
export const reduceHud = (prev: HudView, msg: HudMessage): HudView => {
  const view = { ...prev, stamp: prev.stamp + 1, ttlMs: msg.ttlMs };
  const e = msg.event;
  switch (e.kind) {
    case "listening":
      return {
        ...HIDDEN_VIEW,
        stamp: view.stamp,
        switches: prev.switches,
        visible: true,
        lang: e.lang,
        pinned: e.pinned,
        rtl: e.rtl,
      };
    case "preview":
      return {
        ...view,
        committed: e.committed,
        open: e.open,
        tail: e.tail,
        lang: e.lang ?? view.lang,
        rtl: e.rtl,
      };
    case "language":
      return {
        ...view,
        lang: e.lang,
        rtl: e.rtl,
        switches: e.switched ? view.switches + 1 : view.switches,
      };
    case "pinned":
      return {
        ...view,
        lang: e.lang,
        pinned: e.lang !== null,
        rtl: e.rtl,
        switches: view.switches + 1,
      };
    case "locked":
      return { ...view, locked: true };
    case "processing":
      return { ...view, phase: "processing" };
    case "inserted":
      return final(
        view,
        { tone: "success", icon: "check", title: "Орууллаа", detail: e.text },
        msg.ttlMs,
      );
    case "copied":
      return final(view, { tone: "info", icon: "clipboard", ...COPIED[e.reason] }, msg.ttlMs);
    case "cancelled":
      return final(view, { tone: "muted", icon: "x", title: "Цуцаллаа", detail: null }, msg.ttlMs);
    case "noSpeech":
      return final(
        view,
        {
          tone: "muted",
          icon: "ear",
          title: "Яриаг таньж чадсангүй",
          detail: "Микрофондоо арай ойртож ярина уу.",
        },
        msg.ttlMs,
      );
    case "error":
      return final(
        view,
        { tone: "danger", icon: "alert", title: e.message, detail: null },
        msg.ttlMs,
      );
    case "hidden":
      return { ...view, visible: false };
  }
};
