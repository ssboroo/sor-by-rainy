import type { Os } from "@/shared/ipc/generated/Os";

/** What each system calls the things Sor by Rainy talks about. */
interface OsNames {
  modifiers: { ctrl: string; win: string; alt: string; shift: string };
  autostart: string;
  /** Where the Sor by Rainy icon is. */
  tray: string;
  microphoneAccess: string;
  programExample: string;
}

export const OS_NAMES: Record<Os, OsNames> = {
  windows: {
    modifiers: { ctrl: "Ctrl", win: "Win", alt: "Alt", shift: "Shift" },
    autostart: "Windows-той хамт эхлүүлэх",
    tray: "мэдэгдлийн",
    microphoneAccess: "Windows Settings → Privacy & security → Microphone",
    programExample: "notepad.exe",
  },
  macos: {
    modifiers: { ctrl: "⌃ Control", win: "⌘ Command", alt: "⌥ Option", shift: "⇧ Shift" },
    autostart: "Нэвтрэхэд нээх",
    tray: "цэсний",
    microphoneAccess: "System Settings → Privacy & Security → Microphone",
    programExample: "TextEdit",
  },
  linux: {
    modifiers: { ctrl: "Ctrl", win: "Super", alt: "Alt", shift: "Shift" },
    autostart: "Нэвтрэхэд эхлүүлэх",
    tray: "дүрсний",
    microphoneAccess: "your desktop's sound settings",
    programExample: "gedit",
  },
};
