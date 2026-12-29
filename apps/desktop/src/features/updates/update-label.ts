import type { Os } from "@/shared/ipc/generated/Os";
import type { UpdateStatus } from "@/shared/ipc/generated/UpdateStatus";

interface Context {
  os: Os;
  /** The "Автоматаар шинэчлэх" setting. */
  updatesOn: boolean;
}

const readyMessage = (version: string, automatic: boolean, { os, updatesOn }: Context): string => {
  if (automatic && updatesOn) {
    return `Энэ цонхыг хаахад Sor by Rainy ${version} суух болно.`;
  }
  const ready = `Sor by Rainy ${version} бэлэн боллоо.`;
  return os === "macos" ? `${ready} macOS дахин бичих эрх хүсэж магадгүй.` : ready;
};

/** The line that says where the updater stands; `null` when there is nothing to say. */
export const updateMessage = (status: UpdateStatus, context: Context): string | null => {
  switch (status.kind) {
    case "idle": {
      return null;
    }
    case "checking": {
      return "Шинэчлэлт шалгаж байна…";
    }
    case "upToDate": {
      return "Хамгийн сүүлийн хувилбар суусан байна.";
    }
    case "downloading": {
      return `Sor by Rainy ${status.version} татаж байна…`;
    }
    case "ready": {
      return readyMessage(status.version, status.automatic, context);
    }
    case "available": {
      return `Sor by Rainy ${status.version} гарлаа.`;
    }
    case "failed": {
      return `Шинэчилж чадсангүй — ${status.message}`;
    }
  }
};
