"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { LegalSection } from "@/i18n/legal";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface LegalTocProps {
  title: string;
  sections: LegalSection[];
}

/**
 * Sticky table of contents for long-form legal pages.
 *
 * The sections it tracks are rendered by a sibling server component, so they
 * are looked up by id rather than by ref — the same approach the Navbar's
 * scroll-spy uses. `scope` is still a ref so the anchor list itself stays
 * scoped for GSAP cleanup.
 */
export function LegalToc({ title, sections }: LegalTocProps) {
  const scope = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string | null>(
    sections[0]?.id ?? null,
  );

  useGSAP(
    () => {
      sections.forEach((section) => {
        const el = document.getElementById(section.id);
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          // The navbar is fixed, so treat 30% down the viewport as "reading here".
          start: "top 30%",
          end: "bottom 30%",
          onToggle: (self) => {
            if (self.isActive) setActiveId(section.id);
          },
        });
      });
    },
    { scope, dependencies: [sections] },
  );

  return (
    <nav
      ref={scope}
      aria-label={title}
      className="lg:sticky lg:top-28 lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto"
    >
      <p className="text-xs font-semibold tracking-widest text-muted uppercase">
        {title}
      </p>

      <ol className="mt-4 flex flex-col gap-0.5 border-l border-border">
        {sections.map((section) => {
          const active = activeId === section.id;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={active ? "true" : undefined}
                className={`-ml-px block border-l py-1.5 pl-4 text-sm transition-colors duration-200 ${
                  active
                    ? "border-accent font-semibold text-accent"
                    : "border-transparent text-muted hover:border-border hover:text-foreground"
                }`}
              >
                {section.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
