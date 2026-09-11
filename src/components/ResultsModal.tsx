import React from 'react';
import { TestResult } from '../types';
import { getDurationLabel } from '../utils/calculations';
import { isResultEligibleForCertificate } from '../utils/certificates';
import { Award } from 'lucide-react';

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
  const isGoalAchieved = result.targetWpm ? result.wpm >= result.targetWpm : false;
  const certificateEligibility = isResultEligibleForCertificate(result);

  return (
    <div className="w-full max-w-4xl mx-auto py-8 px-4 flex flex-col items-center">
      <div className="w-full bg-[#262626] rounded-3xl shadow-xl border border-zinc-800 overflow-hidden">
        <div className="bg-[#1e1e1e] border-b border-zinc-800 p-6 flex flex-col items-center text-center">
          <span className="bg-[#ffa116]/15 text-[#ffa116] border border-[#ffa116]/30 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
            Test Completed
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100">{result.testTitle}</h2>
          {isGoalAchieved && result.targetWpm && (
            <p className="mt-2 text-emerald-400 font-semibold bg-emerald-500/10 px-4 py-1 rounded-full border border-emerald-500/30">
              🎯 Target Achieved!
            </p>
          )}
        </div>
        
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Main Stat */}
          <div className="flex flex-col justify-center items-center p-8 bg-[#1e1e1e] rounded-2xl border border-zinc-800">
            <span className="text-zinc-400 font-semibold uppercase tracking-wider text-xs mb-2">Typing Speed</span>
            <div className="flex items-baseline gap-2">
              <span className={`text-6xl font-bold ${isGoalAchieved || !result.targetWpm ? 'text-[#ffa116]' : 'text-zinc-300'}`}>
                {result.wpm}
              </span>
              <span className="text-xl font-semibold text-zinc-400">WPM</span>
            </div>
            {result.targetWpm && (
              <div className="mt-4 text-xs font-semibold text-zinc-400 bg-[#262626] px-3 py-1 rounded-lg border border-zinc-750">
                Target: {result.targetWpm} WPM
              </div>
            )}
          </div>

          {/* Secondary Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#1e1e1e] p-4 rounded-xl border border-zinc-800 flex flex-col items-center justify-center text-center">
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-1">Accuracy</span>
              <span className="text-2xl font-bold text-emerald-400">{result.accuracy}%</span>
            </div>
            <div className="bg-[#1e1e1e] p-4 rounded-xl border border-zinc-800 flex flex-col items-center justify-center text-center">
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-1">Time</span>
              <span className="text-2xl font-bold text-zinc-200">{getDurationLabel(result.durationSeconds)}</span>
            </div>
            <div className="bg-[#1e1e1e] p-4 rounded-xl border border-zinc-800 flex flex-col items-center justify-center text-center">
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-1">Characters</span>
              <span className="text-2xl font-bold text-zinc-200">{result.correctChars} <span className="text-sm text-zinc-400 font-medium">/ {result.totalChars}</span></span>
            </div>
            <div className="bg-[#1e1e1e] p-4 rounded-xl border border-zinc-800 flex flex-col items-center justify-center text-center">
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-1">Errors</span>
              <span className={`text-2xl font-bold ${result.errorChars > 0 ? 'text-rose-400' : 'text-zinc-400'}`}>{result.errorChars}</span>
            </div>
          </div>
        </div>

        {/* Certificate Claim Banner if eligible */}
        {certificateEligibility.eligible && onClaimCertificate && (
          <div className="mx-6 mb-6 p-4 bg-gradient-to-r from-amber-500/15 via-emerald-500/10 to-amber-500/15 border border-amber-500/40 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-[#ffa116] flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-zinc-100">You Qualified for Official Certification!</h4>
                <p className="text-xs text-zinc-400">
                  {result.wpm} WPM • {result.accuracy}% Accuracy meets standard benchmark criteria.
                </p>
              </div>
            </div>
            <button
              onClick={() => onClaimCertificate(result)}
              className="bg-[#ffa116] hover:bg-[#ff8f00] text-black font-bold text-xs py-2.5 px-5 rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer shrink-0 active:scale-95"
            >
              <Award className="w-4 h-4" />
              <span>Claim Certificate</span>
            </button>
          </div>
        )}

        <div className="p-6 bg-[#1e1e1e] border-t border-zinc-800 flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={onTestAgain}
            className="flex-1 max-w-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-6 rounded-xl shadow-xs transition-transform active:scale-95 text-center cursor-pointer"
          >
            Test Again
          </button>
          <button
            onClick={onBackToSelection}
            className="flex-1 max-w-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold border border-zinc-700 py-3 px-6 rounded-xl transition-transform active:scale-95 text-center cursor-pointer"
          >
            Back to Tests
          </button>
        </div>
      </div>
    </div>
  );
};
