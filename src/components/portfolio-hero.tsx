// Home hero sets context for portfolio before project grid.
export function PortfolioHero() {
  return (
    <section className="grid gap-8 border border-border bg-card/80 p-8 shadow-[12px_12px_0_theme(colors.primary/.2)] md:grid-cols-[1.5fr_1fr] md:p-12">
      <div className="space-y-5">
        <p className="text-base font-medium uppercase tracking-[0.28em] text-muted-foreground">
          LLM Project Portfolio
        </p>
        <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-balance md:text-7xl">
          Small-to-medium LLM products, rebuilt as focused interactive demos.
        </h1>
        <p className="max-w-2xl text-lg leading-8 text-muted-foreground md:text-xl">
          This site collects practical experiments in scraping, reasoning, content
          generation, and workflow automation. Each project has its own live page,
          separated code structure, and a dedicated build story.
        </p>
      </div>

      <div className="grid content-start gap-4 border border-border bg-background/70 p-5">
        <p className="text-base font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Portfolio Goals
        </p>
        <ul className="space-y-3 text-base leading-7 text-foreground/85">
          <li>Show working LLM apps, not only screenshots.</li>
          <li>Keep each project isolated for easier scaling.</li>
          <li>Document how each build works under hood.</li>
        </ul>
      </div>
    </section>
  );
}
