import { ArrowRightIcon, LanguagesIcon, LockIcon, MousePointerClickIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/shared/ui/button";
import { Logo } from "@/shared/ui/logo";

const Feature = ({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) => (
  <li className="flex gap-3 rounded-xl border bg-card/70 p-3.5 text-start shadow-xs backdrop-blur">
    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground [&_svg]:size-[18px]">
      {icon}
    </span>
    <div>
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-0.5 text-[12.5px] leading-snug text-muted-foreground">{children}</p>
    </div>
  </li>
);

/** The first screen: what Sor by Rainy is. */
export const WelcomeStep = ({ onNext }: { onNext: () => void }) => (
  <div className="flex flex-col items-center gap-6 text-center animate-in fade-in-0 zoom-in-[0.98] duration-500">
    <Logo className="size-16 drop-shadow-xl" />
    <div className="flex flex-col gap-2">
      <h1 className="font-display text-[34px] leading-tight font-semibold tracking-tight">
        Яриагаа бичвэр болгоорой.
      </h1>
      <p className="mx-auto max-w-md text-[15px] leading-relaxed text-muted-foreground">
        Товчоо дарж ярихад Sor by Rainy таны ашиглаж буй програмд хэлсэн үгийг тань бичнэ.
      </p>
    </div>
    <ul className="grid w-full gap-2.5">
      <Feature icon={<LockIcon />} title="Нууцлал">
        Бүх боловсруулалтыг энэ компьютерт хийнэ. Дуу хоолойг тань серверт илгээхгүй.
      </Feature>
      <Feature icon={<LanguagesIcon />} title="Олон хэл">
        Ярианы дундуур хэлээ солиход автоматаар танина.
      </Feature>
      <Feature icon={<MousePointerClickIcon />} title="Бичих талбар бүрд">
        Имэйл, чат, баримт бичиг, код засварлагчид ашиглаарай.
      </Feature>
    </ul>
    <Button size="lg" onClick={onNext} className="min-w-44">
      Эхлэх <ArrowRightIcon />
    </Button>
  </div>
);
