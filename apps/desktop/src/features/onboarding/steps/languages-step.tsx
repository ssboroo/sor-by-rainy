import { ArrowRightIcon } from "lucide-react";
import { useEffect } from "react";
import { LanguagePicker } from "@/features/languages/language-picker";
import { supportedLanguages } from "@/features/languages/language-utils";
import { MissingLanguages, PlanCard } from "@/features/languages/plan-card";
import { call } from "@/shared/ipc/transport";
import { formatBytes } from "@/shared/lib/format";
import { useApp } from "@/shared/state/app-store";
import { installProgress } from "@/shared/state/model-progress";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { StepFrame } from "../step-frame";

const DEFAULT_LANGUAGE = "mn";

/** Choose languages; starts the model download. */
export const LanguagesStep = ({ onBack, onNext }: { onBack: () => void; onNext: () => void }) => {
  const { settings, patch, plan, boot, statuses } = useApp();
  const selected = settings.languages.selected;
  const languageCount = supportedLanguages(boot.catalog).length;
  const progress = installProgress(boot.catalog, plan, statuses);

  useEffect(() => {
    if (selected.length === 0) {
      patch("languages", { selected: [DEFAULT_LANGUAGE] });
    }
    // Only on first show: removing every language later must not bring Mongolian back.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  const next = () => {
    if (!progress.complete) {
      void call("installModels");
    }
    onNext();
  };

  return (
    <StepFrame
      title="Та ямар хэлээр ярих вэ?"
      description={`Монгол хэлийг сонгосон. Нийт ${languageCount} хэлээс нэмж сонговол ярьж буй хэлийг автоматаар танина.`}
      footer={
        <>
          <Button variant="ghost" onClick={onBack}>
            Буцах
          </Button>
          <Button onClick={next} disabled={plan.packs.length === 0}>
            {progress.complete
              ? "Үргэлжлүүлэх"
              : `${formatBytes(progress.totalBytes - progress.doneBytes)} татах`}
            <ArrowRightIcon />
          </Button>
        </>
      }
    >
      <Card className="p-4">
        <LanguagePicker
          value={selected}
          suggested={boot.system.suggested}
          onChange={(langs) => {
            patch("languages", { selected: langs });
          }}
        />
      </Card>
      <MissingLanguages plan={plan} />
      <PlanCard plan={plan} readOnly />
      {plan.packs.length > 0 ? (
        <p className="text-[12.5px] text-muted-foreground">
          Тохиргоог дуусгах зуур загварыг цаана нь татна.
        </p>
      ) : null}
    </StepFrame>
  );
};
