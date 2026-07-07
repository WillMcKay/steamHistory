import type { CSSProperties } from "react";
import { PlayerSearch } from "../components/search-player";

export const dynamic = "force-dynamic";

const stagger = (i: number) => ({ "--stagger-index": i }) as CSSProperties;

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <main className="mx-auto max-w-3xl px-6 ">
        <div className="text-center pt-28 mb-6 relative z-10">
          <h1 className="rise-in text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-black to-black/60 mb-4 tracking-tight">RustHistory</h1>
          <p className="rise-in text-base md:text-lg max-w-lg mx-auto leading-relaxed" style={stagger(1)}>Search players, view their stats, and track history.</p>
        </div>
        <div className="rise-in" style={stagger(2)}>
          <PlayerSearch />
        </div>
      </main>
    </div>
  );
}
