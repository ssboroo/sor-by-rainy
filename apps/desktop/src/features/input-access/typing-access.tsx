import type { Os } from "@/shared/ipc/generated/Os";
import { call } from "@/shared/ipc/transport";
import { useApp } from "@/shared/state/app-store";
import { useInputStatus } from "@/shared/state/use-input-status";
import { Button } from "@/shared/ui/button";
import { Callout } from "@/shared/ui/callout";

const HOW: Record<Os, string> = {
  windows: "",
  macos:
    "Товчны хослол болон бичих эрхийг идэвхжүүлэхийн тулд Sor by Rainy-г дараах хэсэгт зөвшөөрнө үү — System Settings → Privacy & Security → Accessibility.",
  linux:
    "Бусад програмд бичихийн тулд системийн алсын удирдлагын зөвшөөрөл хэрэгтэй. Тэр хүртэл хуулсан бичвэрийг өөрөө буулгана уу.",
};

/** Asks for the permission to type into other apps, where the system wants one and it is missing. */
export const TypingAccess = () => {
  const { os } = useApp().boot.system;
  const status = useInputStatus();
  if (status?.typingMissing !== true) {
    return null;
  }
  return (
    <Callout title="Бусад програмд бичих эрх өгөх">
      <p>{HOW[os]}</p>
      <Button
        size="sm"
        className="mt-3"
        onClick={() => {
          void call("requestTyping");
        }}
      >
        Зөвшөөрөх
      </Button>
    </Callout>
  );
};
