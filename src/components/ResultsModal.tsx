import React from "react";
import { TestResult } from "../types";
import { getDurationLabel } from "../utils/calculations";
import { isResultEligibleForCertificate } from "../utils/certificates";
import {
  Award,
  ArrowLeft,
  RotateCcw,
  Target,
  Timer,
  Type,
  AlertCircle,
} from "lucide-react";

interface ResultsModalProps {
  result: TestResult;
  onTestAgain: () => void;
  onBackToSelection: () => void;
  onClaimCertificate?: (result: TestResult) => void;
}

export const ResultsModal: React.FC<ResultsModalProps> = ({
  result,
  onTestAgain,
  onBackToSelection,
  onClaimCertificate,
}) => {
  const isGoalAchieved = result.targetWpm
    ? result.wpm >= result.targetWpm
    : false;
  const certificateEligibility = isResultEligibleForCertificate(result);

  return (
    <div className="w-full h-full min-h-0 overflow-hidden bg-[#0f1115] text-zinc-300 px-4 sm:px-6 py-4 flex flex-col">
      <div className="w-full h-full min-h-0 flex flex-col rounded-xl border border-[#30343b] bg-[#181b21] overflow-hidden">
        {/* Header */}
        <header className="shrink-0 h-14 px-4 sm:px-6 border-b border-[#30343b] flex items-center justify-between gap-4 bg-[#15181d]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[9px] uppercase tracking-widest font-bold text-emerald-400">
                Test Completed
              </span>
              {isGoalAchieved && (
                <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 rounded">
                  Target Achieved
                </span>
              )}
            </div>
            <h2 className="truncate text-base sm:text-lg font-bold text-zinc-100">
              {result.testTitle}
            </h2>
          </div>
          <div className="hidden sm:block text-[10px] font-mono text-zinc-500">
            PERFORMANCE RESULT
          </div>
        </header>

        {/* Results body */}
        <main className="min-h-0 flex-1 p-4 sm:p-5 grid grid-cols-12 gap-3">
          {/* Primary score */}
          <section className="col-span-12 lg:col-span-5 rounded-lg border border-[#30343b] bg-[#12151a] p-5 flex flex-col justify-center items-center text-center">
            <span className="text-[10px] uppercase tracking-widest font-bold text-zinc-500">
              Typing Speed
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                className={`text-6xl sm:text-7xl leading-none font-bold tracking-tight ${
                  isGoalAchieved || !result.targetWpm
                    ? "text-[#ffa116]"
                    : "text-zinc-200"
                }`}
              >
                {result.wpm}
              </span>
              <span className="text-base font-bold text-zinc-500">WPM</span>
            </div>

            {result.targetWpm && (
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#30343b] bg-[#181b21] px-2.5 py-1 text-[10px] font-semibold text-zinc-400">
                <Target className="w-3 h-3" />
                Target {result.targetWpm} WPM
              </div>
            )}

            {isGoalAchieved && result.targetWpm && (
              <div className="mt-3 text-xs font-semibold text-emerald-400">
                Excellent — you hit your target pace.
              </div>
            )}
          </section>

          {/* Secondary metrics */}
          <section className="col-span-12 lg:col-span-7 grid grid-cols-2 gap-3 min-h-0">
            <div className="rounded-lg border border-[#30343b] bg-[#12151a] p-4 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-zinc-500">
                <span className="w-7 h-7 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <span className="text-emerald-400 text-xs font-bold">%</span>
                </span>
                <span className="text-[10px] uppercase tracking-wider font-bold">
                  Accuracy
                </span>
              </div>
              <span className="mt-2 text-2xl font-bold text-emerald-400">
                {result.accuracy}%
              </span>
            </div>

            <div className="rounded-lg border border-[#30343b] bg-[#12151a] p-4 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-zinc-500">
                <span className="w-7 h-7 rounded-md bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                  <Timer className="w-3.5 h-3.5 text-sky-400" />
                </span>
                <span className="text-[10px] uppercase tracking-wider font-bold">
                  Time
                </span>
              </div>
              <span className="mt-2 text-2xl font-bold text-zinc-100">
                {getDurationLabel(result.durationSeconds)}
              </span>
            </div>

            <div className="rounded-lg border border-[#30343b] bg-[#12151a] p-4 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-zinc-500">
                <span className="w-7 h-7 rounded-md bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                  <Type className="w-3.5 h-3.5 text-violet-400" />
                </span>
                <span className="text-[10px] uppercase tracking-wider font-bold">
                  Characters
                </span>
              </div>
              <span className="mt-2 text-2xl font-bold text-zinc-100">
                {result.correctChars}
                <span className="text-sm font-medium text-zinc-500">
                  {" "}
                  / {result.totalChars}
                </span>
              </span>
            </div>

            <div className="rounded-lg border border-[#30343b] bg-[#12151a] p-4 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-zinc-500">
                <span className="w-7 h-7 rounded-md bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                </span>
                <span className="text-[10px] uppercase tracking-wider font-bold">
                  Errors
                </span>
              </div>
              <span
                className={`mt-2 text-2xl font-bold ${result.errorChars > 0 ? "text-rose-400" : "text-zinc-400"}`}
              >
                {result.errorChars}
              </span>
            </div>
          </section>

          {/* Certificate */}
          {certificateEligibility.eligible && onClaimCertificate && (
            <section className="col-span-12 rounded-lg border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-md bg-[#ffa116]/10 border border-[#ffa116]/25 text-[#ffa116] flex items-center justify-center shrink-0">
                  <Award className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-zinc-100">
                    Official Certification Available
                  </h4>
                  <p className="text-[10px] text-zinc-500 truncate">
                    {result.wpm} WPM • {result.accuracy}% Accuracy meets
                    standard benchmark criteria.
                  </p>
                </div>
              </div>
              <button
                onClick={() => onClaimCertificate(result)}
                className="shrink-0 inline-flex items-center gap-1.5 bg-[#ffa116] hover:bg-[#ff8f00] text-black font-bold text-xs py-2 px-4 rounded-md transition-colors cursor-pointer active:scale-95"
              >
                <Award className="w-3.5 h-3.5" />
                Claim Certificate
              </button>
            </section>
          )}
        </main>

        {/* Actions */}
        <footer className="shrink-0 border-t border-[#30343b] bg-[#15181d] p-3 flex flex-col sm:flex-row justify-end gap-2">
          <button
            onClick={onBackToSelection}
            className="order-2 sm:order-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md border border-[#30343b] bg-[#22262d] text-zinc-300 hover:text-white hover:border-zinc-600 text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Tests
          </button>
          <button
            onClick={onTestAgain}
            className="order-1 sm:order-2 inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Test Again
          </button>
        </footer>
      </div>
    </div>
  );
};
