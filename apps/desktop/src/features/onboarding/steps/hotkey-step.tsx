import { HandIcon, MousePointerClickIcon } from "lucide-react";
import type { ReactNode } from "react";
import { HotkeyRecorder } from "@/features/hotkey/hotkey-recorder";
import { TypingAccess } from "@/features/input-access/typing-access";
import { useApp } from "@/shared/state/app-store";
import { useHotkeyKeys } from "@/shared/state/use-hotkey-keys";
import { Button } from "@/shared/ui/button";
import { Kbd, KeyCombo } from "@/shared/ui/kbd";
import { StepFrame } from "../step-frame";

const Way = ({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) => (
  <div className="flex gap-3 rounded-xl border bg-card p-3.5 shadow-xs">
    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground [&_svg]:size-4">
      {icon}
    </span>
    <div className="text-[13px] leading-relaxed">
      <p className="font-medium">{title}</p>
      <div className="text-muted-foreground">{children}</div>
    </div>
  </div>
);

/** Learn (or change) the hotkey. */
export const HotkeyStep = ({ onBack, onNext }: { onBack: () => void; onNext: () => void }) => {
  const { desktopShortcut } = useApp().boot.system;
  const keys = useHotkeyKeys();
  return (
    <StepFrame
      title="Ярих товчны хослол"
      description="Товчоо дарж яриад тавихад курсор байгаа газарт бичвэр орно."
      footer={
        <>
          <Button variant="ghost" onClick={onBack}>
            Буцах
          </Button>
          <Button onClick={onNext}>Үргэлжлүүлэх</Button>
        </>
      }
    >
      <TypingAccess />
      <HotkeyRecorder />
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Way icon={<HandIcon />} title="Дарж ярих">
          Дарна уу <KeyCombo keys={keys} className="mx-0.5 align-middle" /> хослолыг дарж яриад
          тавина.
        </Way>
        <Way icon={<MousePointerClickIcon />} title="Нэг товшиж гараа чөлөөлөх">
          Нэг товшиж эхлээд дахин товшиж дуусгана.
          {desktopShortcut ? null : (
            <>
              {" "}
              <Kbd>Esc</Kbd> cancels.
            </>
          )}
        </Way>
      </div>
    </StepFrame>
  );
};
