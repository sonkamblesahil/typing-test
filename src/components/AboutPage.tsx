import React from "react";
import {
  Info,
  Award,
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
    <div className="w-full h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto text-zinc-300 space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToHome}
            className="flex items-center gap-1.5 text-xs font-bold text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Tests</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
            About Typing Speed Test & Performance Lab
          </h1>
        </div>
        <span className="text-xs text-zinc-500 font-mono">
          Platform Overview
        </span>
      </div>

      {/* Hero Mission */}
      <div className="bg-[#242424] border border-zinc-800 rounded-2xl p-6 shadow-md space-y-3">
        <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-sm">
          <Sparkles className="w-5 h-5" />
          <span>Our Mission</span>
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-zinc-300">
          <strong>Typing Speed Test</strong> was built to provide developers,
          students, writers, and competitive typists with a distraction-free,
          professional-grade benchmarking and training environment. Inspired by
          the sleek, high-contrast aesthetics of modern developer tools, we
          deliver accurate metrics, split-screen ergonomics, and rich historical
          telemetry.
        </p>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="bg-[#242424] border border-zinc-800 rounded-2xl p-5 shadow-md space-y-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Cpu className="w-5 h-5" />
          </div>
          <strong className="text-zinc-100 text-sm block">
            Sub-Millisecond Engine
          </strong>
          <p className="text-zinc-400 leading-relaxed">
            Real-time keystroke processing with non-blocking timers, active
            pause compensations, and instant calculation of Net WPM, Gross WPM,
            and accuracy margins.
          </p>
        </div>

        <div className="bg-[#242424] border border-zinc-800 rounded-2xl p-5 shadow-md space-y-2">
          <div className="w-9 h-9 rounded-xl bg-[#ffa116]/15 border border-[#ffa116]/30 flex items-center justify-center text-[#ffa116]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <strong className="text-zinc-100 text-sm block">
            100% Client-Side Privacy
          </strong>
          <p className="text-zinc-400 leading-relaxed">
            Zero telemetry servers or third-party keystroke logging. Your scores
            and custom tests reside securely on your device in your browser's
            private local storage.
          </p>
        </div>

        <div className="bg-[#242424] border border-zinc-800 rounded-2xl p-5 shadow-md space-y-2">
          <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Globe2 className="w-5 h-5" />
          </div>
          <strong className="text-zinc-100 text-sm block">
            Modular Test Durations
          </strong>
          <p className="text-zinc-400 leading-relaxed">
            From 1-minute sprint benchmarks to 30-minute endurance tests,
            practice across curated literature, technical prose, and
            user-generated custom passages.
          </p>
        </div>
      </div>
    </div>
  );
};
