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
    container: "border-[#CDE4DC] bg-[#E6F2EE] text-[#172B3A]",
    icon: <Info className="h-4 w-4 shrink-0 text-[#16856B]" />,
  },
  success: {
    container: "border-[#CDE4DC] bg-[#E6F2EE] text-[#172B3A]",
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16856B]" />,
  },
  warning: {
    container: "border-amber-200 bg-[#FEF3C7]/70 text-[#172B3A]",
    icon: <AlertTriangle className="h-4 w-4 shrink-0 text-[#B45309]" />,
  },
  error: {
    container: "border-red-200 bg-[#FEE2E2]/80 text-[#7F1D1D]",
    icon: <AlertCircle className="h-4 w-4 shrink-0 text-[#B91C1C]" />,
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
          {title ? <p className="font-medium">{title}</p> : null}
          <p className={title ? "mt-0.5 text-[#516270]" : ""}>{message}</p>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
