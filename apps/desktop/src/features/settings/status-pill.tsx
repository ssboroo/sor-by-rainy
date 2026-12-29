import { cn } from "@/shared/lib/cn";
import { formatPercent } from "@/shared/lib/format";
import { useApp } from "@/shared/state/app-store";
import { installProgress } from "@/shared/state/model-progress";

/** The app's state at a glance, under the logo. */
export const StatusPill = () => {
  const { status, boot, plan, statuses } = useApp();
  const progress = installProgress(boot.catalog, plan, statuses);
  const share = progress.totalBytes === 0 ? 0 : progress.doneBytes / progress.totalBytes;
  const view = {
    ready: { dot: "bg-success", label: "Бэлэн" },
    recording: { dot: "bg-destructive animate-pulse", label: "Сонсож байна…" },
    downloading: { dot: "bg-primary animate-pulse", label: `Татаж байна ${formatPercent(share)}` },
    needsModels: { dot: "bg-warning", label: "Тохиргоо шаардлагатай" },
    paused: { dot: "bg-muted-foreground", label: "Хослол түр зогссон" },
  }[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2 py-0.5 text-[11.5px] font-medium text-muted-foreground"
      role="status"
    >
      <span className={cn("size-1.5 rounded-full", view.dot)} />
      {view.label}
    </span>
  );
};
