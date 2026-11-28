"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { analyticsEnabled, captureAnalytics } from "@/lib/analytics";

export function MenuSection({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const captured = useRef(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!analyticsEnabled || !section || captured.current || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || captured.current) return;
      captured.current = true;
      observer.disconnect();
      captureAnalytics({ name: "menu_viewed" });
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="menu" className="scroll-mt-24 border-t border-line bg-paper">
      {children}
    </section>
  );
}
