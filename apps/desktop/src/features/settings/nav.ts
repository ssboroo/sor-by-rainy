import {
  AudioLinesIcon,
  BookTextIcon,
  CpuIcon,
  HistoryIcon,
  InfoIcon,
  KeyboardIcon,
  LanguagesIcon,
  MicIcon,
  MousePointerClickIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  TypeIcon,
  type LucideIcon,
} from "lucide-react";
import type { SettingsPage } from "@/app/routes";

/** One sidebar entry. */
export interface NavItem {
  page: SettingsPage;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  title: string;
  items: readonly NavItem[];
}

/** The sidebar, in display order. */
export const NAV: readonly NavGroup[] = [
  {
    title: "Яриа",
    items: [
      { page: "dictation", label: "Яриа бичих", icon: AudioLinesIcon },
      { page: "general", label: "Ерөнхий", icon: SlidersHorizontalIcon },
      { page: "hotkey", label: "Товчны хослол", icon: KeyboardIcon },
      { page: "microphone", label: "Микрофон", icon: MicIcon },
      { page: "languages", label: "Хэл ба загвар", icon: LanguagesIcon },
    ],
  },
  {
    title: "Бичвэр",
    items: [
      { page: "text", label: "Бичвэр засах", icon: TypeIcon },
      { page: "dictionary", label: "Толь бичиг", icon: BookTextIcon },
      { page: "insertion", label: "Бичвэр оруулах", icon: MousePointerClickIcon },
    ],
  },
  {
    title: "Өгөгдөл ба систем",
    items: [
      { page: "history", label: "Түүх", icon: HistoryIcon },
      { page: "privacy", label: "Нууцлал", icon: ShieldCheckIcon },
      { page: "advanced", label: "Нарийвчилсан", icon: CpuIcon },
      { page: "about", label: "Програмын тухай", icon: InfoIcon },
    ],
  },
];

/** The group title and label of a page, for the top bar. */
export const pageTrail = (page: SettingsPage): { group: string; label: string } | null => {
  for (const group of NAV) {
    const item = group.items.find((i) => i.page === page);
    if (item) {
      return { group: group.title, label: item.label };
    }
  }
  return null;
};
