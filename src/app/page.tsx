import { PortfolioHero } from "@/components/portfolio-hero";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <div className="mx-auto w-full max-w-[1400px] px-6 py-16 md:px-12">
        <PortfolioHero />
      </div>
    </main>
  );
}
