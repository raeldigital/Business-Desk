import React from "react";
import { BRAND } from "@/config/brand";
import { cn } from "@/lib/utils";

interface RefineryLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  className?: string;
}

export function RefineryLogo({
  variant = "dark",
  size = "md",
  showSubtitle = true,
  className,
}: RefineryLogoProps) {
  const imgDims =
    size === "sm"
      ? "h-9 w-9"
      : size === "lg"
      ? "h-14 w-14"
      : "h-11 w-11";

  return (
    <div className={cn("inline-flex items-center gap-3 select-none", className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border shadow-sm shrink-0 bg-white",
          variant === "dark"
            ? "border-[#C59B47]/40 shadow-black/30"
            : "border-slate-200 shadow-slate-200/60",
          imgDims
        )}
      >
        {/* Official uploaded Refinery crest logo */}
        <img
          src={BRAND.logoUrl}
          alt="The Refinery Transformation Crest"
          className="h-full w-full object-cover object-center scale-110"
        />
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-bold tracking-wider uppercase",
            size === "sm"
              ? "text-sm"
              : size === "lg"
              ? "text-xl"
              : "text-base",
            variant === "dark" ? "text-white" : "text-[#1E2235]"
          )}
        >
          {BRAND.name}
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "font-semibold tracking-[0.22em] uppercase mt-1",
              size === "sm" ? "text-[9px]" : "text-[10px]",
              variant === "dark" ? "text-[#DCBA6A]" : "text-[#9A7428]"
            )}
          >
            {BRAND.tagline}
          </span>
        )}
      </div>
    </div>
  );
}
