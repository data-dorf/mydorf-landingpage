import { Reveal } from "@/components/ui/Reveal";
import type { LegalBlock, LegalSection } from "@/i18n/legal";

/** Renders one content block. Kept separate so the section map stays readable. */
function Block({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case "p":
      return (
        <p className="text-base/8 text-muted">{block.text}</p>
      );

    case "list":
      return (
        <ul className="flex flex-col gap-3">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3 text-base/8 text-muted">
              <span
                aria-hidden
                className="mt-3.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );

    case "table":
      // Wide tables scroll inside their own container so the page body never
      // scrolls horizontally on mobile.
      return (
        <div className="overflow-x-auto rounded-[var(--radius)] border border-border">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
            <thead className="bg-surface-2">
              <tr>
                {block.head.map((cell) => (
                  <th
                    key={cell}
                    scope="col"
                    className="px-5 py-3.5 font-semibold text-foreground"
                  >
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row[0]} className="border-t border-border align-top">
                  {row.map((cell, i) => (
                    <td
                      key={i}
                      className={`px-5 py-4 leading-7 ${
                        i === 0 ? "font-medium text-foreground" : "text-muted"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "note":
      return (
        <div className="rounded-[var(--radius)] border border-accent/25 bg-accent/5 px-5 py-4">
          <p className="text-base/8 text-foreground/80">{block.text}</p>
        </div>
      );
  }
}

export function LegalSections({ sections }: { sections: LegalSection[] }) {
  return (
    <div className="flex flex-col gap-14">
      {sections.map((section) => (
        // `section[id]` picks up scroll-margin-top from globals.css, so anchor
        // jumps stop clear of the fixed navbar.
        <Reveal as="section" key={section.id}>
          <div id={section.id} className="scroll-mt-28">
            <h2 className="text-xl font-semibold tracking-tight th:tracking-normal sm:text-2xl">
              {section.title}
            </h2>

            <div className="mt-5 flex flex-col gap-5">
              {section.blocks.map((block, i) => (
                <Block key={i} block={block} />
              ))}
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
