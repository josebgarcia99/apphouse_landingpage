"use client";

import type { ReactNode } from "react";
import { FloatingScrollbar } from "@/components/ui/FloatingScrollbar";
import { MotionProvider } from "./MotionProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionProvider>
      <FloatingScrollbar />
      {children}
    </MotionProvider>
  );
}
