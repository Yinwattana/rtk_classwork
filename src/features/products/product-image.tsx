"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductImage({ src, name, className }: {
  src?: string | null; name: string; className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const source = typeof src === "string" && /^https?:\/\//i.test(src) ? src : null;

  return (
    <div className={cn("flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-1.5", className)}>
      {source && failedSrc !== source ? (
        <img src={source} alt={name} width={160} height={160} loading="lazy"
          className="size-full object-contain" onError={() => setFailedSrc(source)} />
      ) : <Package aria-hidden="true" className="size-6 text-slate-400" />}
    </div>
  );
}
