import {
  CloudOffIcon,
  DownloadIcon,
  EyeOffIcon,
  FolderOpenIcon,
  HardDriveIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { call } from "@/shared/ipc/transport";
import { useApp } from "@/shared/state/app-store";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { PageHeader } from "@/shared/ui/page-header";
import { SettingRow, SettingsSection } from "@/shared/ui/settings-section";
import { Switch } from "@/shared/ui/switch";

const Pledge = ({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) => (
  <div className="flex gap-3">
    <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground [&_svg]:size-[18px]">
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{children}</p>
    </div>
  </div>
);

const Path = ({ label, path, onOpen }: { label: string; path: string; onOpen?: () => void }) => (
  <SettingRow
    label={label}
    description={<span className="selectable font-mono text-[12px] break-all">{path}</span>}
  >
    {onOpen === undefined ? null : (
      <Button size="sm" variant="outline" onClick={onOpen}>
        <FolderOpenIcon /> Нээх
      </Button>
    )}
  </SettingRow>
);

/** What stays on this computer, and where. */
export const PrivacyPage = () => {
  const { boot, settings, patch } = useApp();
  const source = boot.catalog.source;
  return (
    <>
      <PageHeader title="Нууцлал" description="Sor by Rainy интернэтгүй үед ажиллана." />
      <Card className="grid gap-5 p-5 sm:grid-cols-2">
        <Pledge icon={<CloudOffIcon />} title="Таны дуу хоолой энэ компьютерт үлдэнэ">
          Яриа болон хэл таних, бичвэр засах бүх үйлдлийг төхөөрөмж дээр гүйцэтгэнэ.
        </Pledge>
        <Pledge icon={<EyeOffIcon />} title="Бүртгэл, хэрэглээний хяналтгүй">
          Хэрэглээний өгөгдөл, гацалтын тайлан цуглуулахгүй.
        </Pledge>
        <Pledge icon={<DownloadIcon />} title="Зөвхөн загвар болон шинэчлэлтэд сүлжээ ашиглана">
          Загварыг Hugging Face дахь {source.repo} сангаас татаж SHA-256 утгаар шалгана. GitHub
          шинэчлэлтийн гарын үсгийг шалгана.
        </Pledge>
        <Pledge icon={<HardDriveIcon />} title="Түүхээ та удирдана">
          Бичвэрийг төхөөрөмж дээр сонгосон хугацаагаар хадгална. Хадгалахгүй байж болно.
        </Pledge>
      </Card>
      <SettingsSection title="Шинэчлэлт">
        <SettingRow
          label="Автоматаар шинэчлэх"
          description="GitHub дээр шинэ хувилбар гарсан эсэхийг үе үе шалгаж суулгана."
          htmlFor="update-checks"
        >
          <Switch
            id="update-checks"
            checked={settings.privacy.updateChecks}
            onCheckedChange={(updateChecks) => {
              patch("privacy", { updateChecks });
            }}
          />
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Өгөгдлийн байршил">
        <Path label="Тохиргоо ба түүх" path={boot.app.dataDir} />
        <Path
          label="Ярианы загварууд"
          path={boot.app.modelsDir}
          onOpen={() => void call("openModelsDir")}
        />
        <Path label="Бүртгэл" path={boot.app.logsDir} onOpen={() => void call("openLogs")} />
      </SettingsSection>
    </>
  );
};
