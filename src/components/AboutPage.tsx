import React from "react";
import {
  Info,
  ShieldCheck,
  ArrowLeft,
  Cpu,
  Globe2,
  Sparkles,
} from "lucide-react";

interface AboutPageProps {
  onBackToHome: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onBackToHome }) => {
  return (
    <div className="w-full h-[calc(100dvh-56px)] overflow-hidden bg-[#0f1115] text-zinc-300 px-4 sm:px-5 lg:px-6 py-3">
      <div className="w-full h-full flex flex-col">
        {/* Header */}
        <header className="h-11 shrink-0 flex items-center justify-between gap-3 border-b border-[#30343b]">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={onBackToHome}
              className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#30343b] bg-[#181b21] text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Tests
            </button>
            <div className="h-4 w-px bg-[#30343b] hidden sm:block" />
            <h1 className="truncate text-sm sm:text-base font-bold tracking-tight text-zinc-100">
              About Typing Speed Test
              <span className="hidden md:inline text-zinc-500 font-normal"> & Performance Lab</span>
            </h1>
          </div>
          <span className="hidden sm:block shrink-0 text-[10px] uppercase tracking-wider font-mono text-zinc-500">
            Platform Overview
          </span>
        </header>

        <main className="min-h-0 flex-1 pt-3 grid grid-rows-[1.05fr_1fr] gap-3">
          {/* Mission */}
          <section className="min-h-0 rounded-lg border border-[#30343b] bg-[#181b21] p-4 sm:p-5 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs mb-2">
              <Sparkles className="w-4 h-4" />
              <span>Our Mission</span>
            </div>
            <p className="max-w-5xl text-[11px] sm:text-xs leading-5 text-zinc-300">
              <strong>Typing Speed Test</strong> was built to provide developers,
              students, writers, and competitive typists with a distraction-free,
              professional-grade benchmarking and training environment. Inspired by
              the sleek, high-contrast aesthetics of modern developer tools, we
              deliver accurate metrics, split-screen ergonomics, and rich historical
              telemetry.
            </p>
          </section>

          {/* Features */}
          <section className="min-h-0 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-lg border border-[#30343b] bg-[#181b21] p-4 flex flex-col">
              <div className="w-8 h-8 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
                <Cpu className="w-4 h-4" />
              </div>
              <strong className="text-xs font-bold text-zinc-100 mb-1.5">
                Sub-Millisecond Engine
              </strong>
              <p className="text-[10px] leading-4 text-zinc-400">
                Real-time keystroke processing with non-blocking timers, active
                pause compensations, and instant calculation of Net WPM, Gross WPM,
                and accuracy margins.
              </p>
            </div>

            <div className="rounded-lg border border-[#30343b] bg-[#181b21] p-4 flex flex-col">
              <div className="w-8 h-8 rounded-md bg-[#ffa116]/10 border border-[#ffa116]/20 flex items-center justify-center text-[#ffa116] mb-3">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <strong className="text-xs font-bold text-zinc-100 mb-1.5">
                100% Client-Side Privacy
              </strong>
              <p className="text-[10px] leading-4 text-zinc-400">
                Zero telemetry servers or third-party keystroke logging. Your scores
                and custom tests reside securely on your device in your browser's
                private local storage.
              </p>
            </div>

            <div className="rounded-lg border border-[#30343b] bg-[#181b21] p-4 flex flex-col">
              <div className="w-8 h-8 rounded-md bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3">
                <Globe2 className="w-4 h-4" />
              </div>
              <strong className="text-xs font-bold text-zinc-100 mb-1.5">
                Modular Test Durations
              </strong>
              <p className="text-[10px] leading-4 text-zinc-400">
                From 1-minute sprint benchmarks to 30-minute endurance tests,
                practice across curated literature, technical prose, and
                user-generated custom passages..
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};
