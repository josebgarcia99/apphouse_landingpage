"use client";

import type { ReactNode } from "react";
import { FloatingScrollbar } from "@/components/ui/FloatingScrollbar";
import { DemoProvider } from "./DemoProvider";
import { MotionProvider } from "./MotionProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionProvider>
      <DemoProvider>
        <FloatingScrollbar />
        {children}
      </DemoProvider>
    </MotionProvider>
  );
}
