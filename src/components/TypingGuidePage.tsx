import React from "react";
import {
  BookOpen,
  Target,
  ArrowLeft,
  Zap,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

interface TypingGuidePageProps {
  onBackToHome: () => void;
}

export const TypingGuidePage: React.FC<TypingGuidePageProps> = ({
  onBackToHome,
}) => {
  return (
    <div className="w-full h-[calc(100dvh-56px)] overflow-hidden bg-[#0f1115] text-zinc-300">
      <div className="w-full h-full px-4 sm:px-5 lg:px-6 py-3">
        {/* Compact header */}
        <header className="h-11 flex items-center justify-between gap-3 border-b border-[#30343b]">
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
              Master Touch Typing
              <span className="hidden md:inline text-zinc-500 font-normal">
                {" "}
                — Comprehensive Guide & Workout Plan
              </span>
            </h1>
          </div>

          <span className="shrink-0 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            Educational Guide
          </span>
        </header>

        {/* All content fits inside one viewport; only the inner content region can clip */}
        <main className="h-[calc(100%-44px)] pt-3 grid grid-rows-[auto_1.45fr_0.8fr_1fr] gap-3">
          {/* Intro */}
          <section className="rounded-lg border border-[#30343b] bg-[#181b21] px-4 py-3 flex items-center gap-3 min-h-0">
            <div className="w-9 h-9 rounded-md bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-zinc-100 truncate">
                From 40 WPM to 100+ WPM: The Scientific Framework
              </h2>
              <p className="text-[11px] leading-4 text-zinc-400 truncate">
                Learn tactile muscle memory, key mapping allocation, error
                management protocols, and posture ergonomics to unlock
                effortless high-speed typing.
              </p>
            </div>
          </section>

          {/* Finger assignment matrix */}
          <section className="min-h-0 rounded-lg border border-[#30343b] bg-[#181b21] p-3.5 flex flex-col">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs mb-2">
              <Target className="w-4 h-4" />
              <span>1. The Anatomy of Home Row Touch Typing</span>
            </div>

            <p className="text-[11px] leading-4 text-zinc-300 mb-2.5">
              Touch typing relies on tactile spatial awareness rather than
              visual confirmation. The physical bumps on the <strong>F</strong>{" "}
              and <strong>J</strong> keys act as universal anchor points.
            </p>

            <div className="grid grid-cols-2 gap-2.5 min-h-0 flex-1">
              <div className="min-h-0 rounded-md border border-[#30343b] bg-[#12151a] p-3">
                <span className="text-emerald-400 font-bold block text-[11px] mb-2">
                  Left Hand Assignments
                </span>
                <ul className="space-y-1 text-[10px] leading-3.5 font-mono text-zinc-300">
                  <li>
                    <strong className="text-emerald-400">Left Pinky:</strong> 1,
                    Q, A, Z, Left Shift, Tab, Caps Lock
                  </li>
                  <li>
                    <strong className="text-emerald-400">Left Ring:</strong> 2,
                    W, S, X
                  </li>
                  <li>
                    <strong className="text-emerald-400">Left Middle:</strong>{" "}
                    3, E, D, C
                  </li>
                  <li>
                    <strong className="text-emerald-400">Left Index:</strong> 4,
                    5, R, T, F, G, V, B
                  </li>
                  <li>
                    <strong className="text-emerald-400">Left Thumb:</strong>{" "}
                    Spacebar (Left half)
                  </li>
                </ul>
              </div>

              <div className="min-h-0 rounded-md border border-[#30343b] bg-[#12151a] p-3">
                <span className="text-[#ffa116] font-bold block text-[11px] mb-2">
                  Right Hand Assignments
                </span>
                <ul className="space-y-1 text-[10px] leading-3.5 font-mono text-zinc-300">
                  <li>
                    <strong className="text-[#ffa116]">Right Thumb:</strong>{" "}
                    Spacebar (Right half)
                  </li>
                  <li>
                    <strong className="text-[#ffa116]">Right Index:</strong> 6,
                    7, Y, U, H, J, N, M
                  </li>
                  <li>
                    <strong className="text-[#ffa116]">Right Middle:</strong> 8,
                    I, K, , (Comma)
                  </li>
                  <li>
                    <strong className="text-[#ffa116]">Right Ring:</strong> 9,
                    O, L, . (Period)
                  </li>
                  <li>
                    <strong className="text-[#ffa116]">Right Pinky:</strong> 0,
                    P, ;, ', /, Enter, Backspace, Right Shift
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Accuracy */}
          <section className="min-h-0 rounded-lg border border-[#30343b] bg-[#181b21] p-3.5">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs mb-2">
              <ShieldAlert className="w-4 h-4" />
              <span>
                2. The Accuracy Paradox (Why Slowing Down Makes You Faster)
              </span>
            </div>

            <p className="text-[11px] leading-4 text-zinc-300 mb-2">
              Beginner typists often try to move their fingers rapidly before
              muscle memory pathways are established. This results in high error
              rates.
            </p>

            <div className="rounded-md border border-[#30343b] bg-[#12151a] px-3 py-2 text-[10px] leading-4 text-zinc-400">
              <p>
                <strong className="text-zinc-200">
                  The Math Behind Error Penalties:
                </strong>{" "}
                Typing 80 WPM with 85% accuracy results in an effective net
                speed of only ~55 WPM due to backspacing latency. Conversely,
                typing at a relaxed 70 WPM with 99% accuracy yields ~68 WPM net
                speed with significantly less cognitive fatigue.
              </p>
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold mt-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Target 96%+ accuracy first. Speed naturally follows as muscle
                  memory crystallizes.
                </span>
              </div>
            </div>
          </section>

          {/* Daily workout */}
          <section className="min-h-0 rounded-lg border border-[#30343b] bg-[#181b21] p-3.5 flex flex-col">
            <div className="flex items-center gap-2 text-purple-400 font-bold text-xs mb-2.5">
              <Zap className="w-4 h-4" />
              <span>3. Recommended 10-Minute Daily Workout Protocol</span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 min-h-0 flex-1">
              <div className="rounded-md border border-[#30343b] bg-[#12151a] p-3">
                <span className="text-emerald-400 font-bold text-[9px] uppercase tracking-wider block font-mono mb-1">
                  Stage 1 · 3 Mins
                </span>
                <strong className="text-zinc-200 block text-[11px] leading-4 mb-1">
                  Warmup & Accuracy Calibration
                </strong>
                <p className="text-zinc-400 text-[10px] leading-3.5">
                  Select an Easy 1-minute or 5-minute test. Type with deliberate
                  focus on 100% accuracy without rushing.
                </p>
              </div>

              <div className="rounded-md border border-[#30343b] bg-[#12151a] p-3">
                <span className="text-amber-400 font-bold text-[9px] uppercase tracking-wider block font-mono mb-1">
                  Stage 2 · 4 Mins
                </span>
                <strong className="text-zinc-200 block text-[11px] leading-4 mb-1">
                  Target Pace Push
                </strong>
                <p className="text-zinc-400 text-[10px] leading-3.5">
                  Choose a Medium test with a target WPM 5–10 points above your
                  baseline. Push for cadence while maintaining rhythm.
                </p>
              </div>

              <div className="rounded-md border border-[#30343b] bg-[#12151a] p-3">
                <span className="text-purple-400 font-bold text-[9px] uppercase tracking-wider block font-mono mb-1">
                  Stage 3 · 3 Mins
                </span>
                <strong className="text-zinc-200 block text-[11px] leading-4 mb-1">
                  Endurance & Custom Text
                </strong>
                <p className="text-zinc-400 text-[10px] leading-3.5">
                  Use the Custom Test generator to practice code syntax,
                  technical articles, or literature to solidify stamina.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};
