import type { HotkeyBinding } from "@/shared/ipc/generated/HotkeyBinding";
import type { Os } from "@/shared/ipc/generated/Os";
import { OS_NAMES } from "@/shared/lib/os-names";

const VK_RMENU = 0xa5;
const VK_F13 = 0x7c;
const VK_F24 = 0x87;

const EDITING_KEYS = "ACVXZYSFPWTNO".split("").map((c) => c.charCodeAt(0));

/** Shortcuts people use all day; taking them over would break normal typing. */
const RESERVED: { ctrl: boolean; win: boolean; alt: boolean; shift: boolean; key: number }[] = [
  ...EDITING_KEYS.map((key) => ({ ctrl: true, win: false, alt: false, shift: false, key })),
  { ctrl: false, win: true, alt: false, shift: false, key: 0x4c },
  { ctrl: false, win: true, alt: false, shift: false, key: 0x44 },
  { ctrl: false, win: true, alt: false, shift: false, key: 0x56 },
  { ctrl: false, win: false, alt: true, shift: false, key: 0x09 },
  { ctrl: false, win: false, alt: true, shift: false, key: 0x73 },
];

const isMacShortcut = (b: HotkeyBinding): boolean =>
  b.win && !b.ctrl && !b.alt && !b.shift && b.key !== null;

/** Why a chord cannot be the hotkey, or `null` if it can. */
export const bindingProblem = (b: HotkeyBinding, os: Os): string | null => {
  const { ctrl, win, alt } = OS_NAMES[os].modifiers;
  const modifiers = [b.ctrl, b.win, b.alt, b.shift].filter(Boolean).length;
  const standalone = b.key === VK_RMENU || (b.key !== null && b.key >= VK_F13 && b.key <= VK_F24);
  if (modifiers === 0 && !standalone) {
    return `${ctrl}, ${win}, ${alt} товчны аль нэгийг оролцуулна уу. Дан товч бичих үед идэвхжих эрсдэлтэй.`;
  }
  if (modifiers === 1 && b.shift && b.key !== null) {
    return `Shift болон үсэг дарахад том үсэг бичигдэнэ. ${ctrl}, ${win} эсвэл ${alt} нэмнэ үү.`;
  }
  const reserved = RESERVED.some(
    (r) =>
      r.ctrl === b.ctrl &&
      r.win === b.win &&
      r.alt === b.alt &&
      r.shift === b.shift &&
      r.key === b.key,
  );
  if (reserved || (os === "macos" && isMacShortcut(b))) {
    return "Энэ хослолыг систем эсвэл бусад програм ашигладаг. Өөр хослол сонгоно уу.";
  }
  return null;
};
