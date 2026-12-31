import React from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

type BannerTone = "info" | "success" | "warning" | "error";

interface StatusBannerProps {
  tone?: BannerTone;
  title?: string;
  message: string;
  action?: React.ReactNode;
}

const TONE_STYLES: Record<
  BannerTone,
  { container: string; icon: React.ReactNode }
> = {
  info: {
    container:
      "border-[#667B9A]/40 bg-[#667B9A]/15 text-[#EAE7DE]",
    icon: <Info className="h-4 w-4 shrink-0 text-[#667B9A]" />,
  },
  success: {
    container:
      "border-[#8BA99A]/40 bg-[#8BA99A]/15 text-[#EAE7DE]",
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8BA99A]" />,
  },
  warning: {
    container:
      "border-[#C5A46D]/40 bg-[#C5A46D]/15 text-[#EAE7DE]",
    icon: <AlertTriangle className="h-4 w-4 shrink-0 text-[#C5A46D]" />,
  },
  error: {
    container:
      "border-[#B87561]/50 bg-[#B87561]/15 text-[#EAE7DE]",
    icon: <AlertCircle className="h-4 w-4 shrink-0 text-[#B87561]" />,
  },
};

export function StatusBanner({
  tone = "info",
  title,
  message,
  action,
}: StatusBannerProps) {
  const styles = TONE_STYLES[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex flex-col gap-3 rounded-lg border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between ${styles.container}`}
    >
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5">{styles.icon}</div>
        <div>
          {title ? <p className="font-medium text-[#EAE7DE]">{title}</p> : null}
          <p className={title ? "mt-0.5 text-[#A4B0AA]" : ""}>{message}</p>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
