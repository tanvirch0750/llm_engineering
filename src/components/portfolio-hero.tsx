import Link from "next/link";

export function PortfolioHero() {
  return (
    <section className="flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-8 inline-block border-[3px] border-border bg-secondary px-4 py-2 text-sm font-black uppercase tracking-[0.2em] text-secondary-foreground shadow-[4px_4px_0_0_#111]">
        TANVIR // LLM PROJECT PORTFOLIO
      </div>
      
      <div className="flex flex-col items-center justify-center space-y-4">
        <h1 className="text-6xl font-black uppercase tracking-tighter text-foreground sm:text-7xl md:text-8xl lg:text-9xl">
          LLM
        </h1>
        <div className="rotate-[-2deg] border-[5px] border-border bg-primary px-8 py-3 shadow-[8px_8px_0_0_#111] transition-transform hover:rotate-0">
          <span className="text-5xl font-black uppercase tracking-tighter text-primary-foreground sm:text-6xl md:text-7xl lg:text-8xl">
            SHOWCASE
          </span>
        </div>
      </div>

      <p className="mx-auto mt-14 max-w-3xl text-xl font-bold leading-relaxed text-foreground/90">
        Small-to-medium LLM products, rebuilt as focused interactive demos.
        This site collects practical experiments in scraping, reasoning, content
        generation, and workflow automation.
      </p>

      <div className="mt-12 flex flex-col gap-6 sm:flex-row">
        <Link href="/projects" className="border-[4px] border-border bg-primary px-10 py-5 text-xl font-black uppercase tracking-wider text-primary-foreground shadow-[6px_6px_0_0_#111] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_0_#111]">
          BROWSE PROJECTS
        </Link>
        <Link href="/" className="border-[4px] border-border bg-secondary px-10 py-5 text-xl font-black uppercase tracking-wider text-secondary-foreground shadow-[6px_6px_0_0_#111] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_0_#111]">
          GO TO MAIN WEBSITE
        </Link>
      </div>
    </section>
  );
}
