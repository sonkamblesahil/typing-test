import React, { useState, useMemo } from "react";
import { TypingCertificate, PredefinedTest, TestDuration } from "../types";
import {
  CERTIFICATE_TIERS,
  getTierConfig,
  downloadCertificateImage,
} from "../utils/certificates";
import {
  getStoredCertificates,
  deleteStoredCertificate,
  getStoredHistory,
} from "../utils/storage";
import { loadTestsForDuration } from "../data/typingDataset";
import {
  Award,
  ShieldCheck,
  Download,
  Trash2,
  Play,
  CheckCircle2,
  Clock,
  Sparkles,
  Zap,
} from "lucide-react";

interface CertificatesHubProps {
  onStartExam: (test: PredefinedTest) => void;
  onViewCertificate: (cert: TypingCertificate) => void;
  onBackToTests: () => void;
}

// Speed-wise exam targets requested: 30, 40, 50, 60, 70, 80, 90, 100, 110, 120 WPM
const SPEED_TIER_TARGETS = [
  {
    wpm: 30,
    title: "30 WPM Foundational",
    color: "text-amber-400",
    border: "border-amber-500/30",
    bg: "bg-amber-500/10",
    level: "Beginner",
  },
  {
    wpm: 40,
    title: "40 WPM Standard",
    color: "text-blue-400",
    border: "border-blue-500/30",
    bg: "bg-blue-500/10",
    level: "Intermediate",
  },
  {
    wpm: 50,
    title: "50 WPM Professional",
    color: "text-emerald-400",
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/10",
    level: "Proficient",
  },
  {
    wpm: 60,
    title: "60 WPM High Speed",
    color: "text-teal-400",
    border: "border-teal-500/30",
    bg: "bg-teal-500/10",
    level: "Advanced",
  },
  {
    wpm: 70,
    title: "70 WPM Advanced",
    color: "text-cyan-400",
    border: "border-cyan-500/30",
    bg: "bg-cyan-500/10",
    level: "Elite",
  },
  {
    wpm: 80,
    title: "80 WPM Specialist",
    color: "text-indigo-400",
    border: "border-indigo-500/30",
    bg: "bg-indigo-500/10",
    level: "Pro",
  },
  {
    wpm: 90,
    title: "90 WPM Expert Speed",
    color: "text-purple-400",
    border: "border-purple-500/30",
    bg: "bg-purple-500/10",
    level: "Expert",
  },
  {
    wpm: 100,
    title: "100 WPM Master",
    color: "text-[#ffa116]",
    border: "border-[#ffa116]/40",
    bg: "bg-[#ffa116]/10",
    level: "Master",
  },
  {
    wpm: 110,
    title: "110 WPM Elite Master",
    color: "text-amber-300",
    border: "border-amber-400/40",
    bg: "bg-amber-400/10",
    level: "Apex",
  },
  {
    wpm: 120,
    title: "120+ WPM Grandmaster",
    color: "text-rose-400",
    border: "border-rose-500/40",
    bg: "bg-rose-500/10",
    level: "Legend",
  },
];

export const CertificatesHub: React.FC<CertificatesHubProps> = ({
  onStartExam,
  onViewCertificate,
  onBackToTests,
}) => {
  const [certificates, setCertificates] = useState<TypingCertificate[]>(() =>
    getStoredCertificates(),
  );
  const [selectedDuration, setSelectedDuration] = useState<TestDuration>(60);

  const history = getStoredHistory();
  const bestResult = useMemo(() => {
    if (history.length === 0) return null;
    return [...history].sort((a, b) => b.wpm - a.wpm)[0];
  }, [history]);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Delete this certificate from your local vault?")) {
      const updated = deleteStoredCertificate(id);
      setCertificates(updated);
    }
  };

  // Launch official timed exam for a specific speed target and duration
  const handleLaunchSpeedExam = async (targetWpm: number, title: string) => {
    const candidateTests = await loadTestsForDuration(selectedDuration);
    const matching =
      candidateTests.find((test) => test.targetWpm === targetWpm) ||
      candidateTests[0];

    if (matching) {
      onStartExam({
        ...matching,
        title: `${title} (${Math.round(selectedDuration / 60)} min)`,
        durationSeconds: selectedDuration,
        targetWpm,
      });
    }
  };

  return (
    <div className="w-full h-[calc(100dvh-56px)] overflow-hidden bg-[#0f1115] px-2 sm:px-3 md:px-4 py-2 grid grid-rows-[auto_minmax(0,1fr)] gap-2">
      

      <div className="min-h-150 grid grid-cols-1 xl:grid-cols-[1.25fr_0.95fr] grid-rows-[minmax(0,1fr)_auto] gap-2 overflow-hidden">
      {/* 2. Speed-Wise Certification Tests Grid (30, 40, 50, 60, 70, 80, 90, 100, 110, 120 WPM) */}
      <section className="min-h-0 bg-[#181b21] border border-[#30343b] rounded-lg p-3 flex flex-col gap-2 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-[#30343b] pb-2 shrink-0">
          <div>
            <h2 className="text-sm sm:text-base lg:text-lg font-bold text-zinc-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
              Speed-Wise Certification Exams (30 – 120+ WPM)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Select your exam duration and target WPM to begin the official
              certified benchmark test.
            </p>
          </div>

          {/* Duration Selector Tabs */}
          <div className="flex items-center bg-[#12151a] border border-[#30343b] p-0.5 rounded-lg shrink-0">
            <span className="text-[11px] font-semibold text-zinc-400 px-2 flex items-center gap-1">
              <Clock className="w-3 h-3 text-zinc-400" />
              Duration:
            </span>
            {([60, 300, 420, 600] as TestDuration[]).map((dur) => (
              <button
                key={dur}
                onClick={() => setSelectedDuration(dur)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedDuration === dur
                    ? "bg-[#ffa116] text-black shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {Math.round(dur / 60)} Min
              </button>
            ))}
          </div>
        </div>

        {/* Compact benchmark rows keep the full certification ladder scannable. */}
        <div className="min-h-0 flex-1 grid grid-cols-1 lg:grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
          {SPEED_TIER_TARGETS.map((tier) => {
            const isUnlocked = bestResult
              ? bestResult.wpm >= tier.wpm && bestResult.accuracy >= 85
              : false;
            return (
              <div
                key={tier.wpm}
                className={`bg-[#12151a] border rounded-lg px-2.5 py-2 flex items-center justify-between gap-2 transition-all hover:border-zinc-500 ${
                  isUnlocked
                    ? "border-emerald-500/40 bg-gradient-to-b from-[#1a1a1a] to-emerald-950/10"
                    : "border-zinc-800"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="min-w-[76px]">
                    <div className="text-lg font-black font-mono text-zinc-100 leading-none">
                      {tier.wpm}
                      <span className="text-[10px] font-semibold text-zinc-500 ml-1">
                        WPM
                      </span>
                    </div>
                    <span className="text-[10px] text-zinc-500">
                      Target speed
                    </span>
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <span
                      className={`inline-flex text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${tier.bg} ${tier.border} ${tier.color}`}
                    >
                      {tier.level}
                    </span>
                    <div className="text-xs font-semibold text-zinc-200 truncate">
                      {tier.title}
                    </div>
                    <div className="text-[10px] text-zinc-500">
                      Requires {tier.wpm} WPM and 85% accuracy
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isUnlocked && (
                    <span className="hidden sm:flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                      <CheckCircle2 className="w-3 h-3" />
                      Qualified
                    </span>
                  )}
                  <button
                    onClick={() =>
                      handleLaunchSpeedExam(
                        tier.wpm,
                        `${tier.wpm} WPM Official Exam`,
                      )
                    }
                    className={`p-2 rounded-lg transition-all flex items-center justify-center cursor-pointer active:scale-95 shadow-xs ${
                      isUnlocked
                        ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                        : "bg-zinc-800 hover:bg-[#ffa116] hover:text-black text-zinc-200 border border-zinc-700"
                    }`}
                    title={`Start ${tier.wpm} WPM exam`}
                    aria-label={`Start ${tier.wpm} WPM exam`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Certificate Vault (Earned Certificates) */}
      <section className="min-h-0 bg-[#181b21] border border-[#30343b] rounded-lg p-3 flex flex-col gap-2 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#30343b] pb-2 shrink-0">
          <h2 className="text-sm sm:text-base lg:text-lg font-bold text-zinc-100 flex items-center gap-2">
            <Award className="w-4 h-4 sm:w-5 sm:h-5 text-[#ffa116]" />
            Certificate Vault
            <span className="text-xs font-mono font-medium bg-zinc-800 text-zinc-300 px-2.5 py-0.5 rounded-full border border-zinc-700">
              {certificates.length}
            </span>
          </h2>
          <span className="text-xs text-zinc-400">
            Stored locally in your browser
          </span>
        </div>

        {certificates.length === 0 ? (
          <div className="flex-1 min-h-0 bg-[#12151a] border border-[#30343b] border-dashed rounded-lg p-4 text-center flex flex-col items-center justify-center gap-2">
            <Award className="w-8 h-8 text-zinc-500 mx-auto" />
            <div className="text-sm font-bold text-zinc-300">
              No Certificates Earned Yet
            </div>
            <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
              Take any 1-minute, 5-minute, or speed-wise benchmark test above
              with &ge;85% accuracy to earn and download your official
              certificate.
            </p>
            <div className="pt-1.5">
              <button
                onClick={onBackToTests}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-4 rounded-lg transition-all cursor-pointer active:scale-95"
              >
                Browse Standard Tests
              </button>
            </div>
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-2 content-start pr-0.5">
            {certificates.map((cert) => {
              const tier = getTierConfig(cert.wpm);
              return (
                <div
                  key={cert.id}
                  onClick={() => onViewCertificate(cert)}
                  className="bg-[#12151a] hover:bg-[#1d2128] border border-[#30343b] hover:border-zinc-500 rounded-lg p-2.5 transition-all shadow-xs flex flex-col justify-between gap-2 cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${tier.badgeBg} ${tier.badgeBorder} ${tier.badgeColor}`}
                      >
                        {tier.title}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        {cert.id}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-zinc-100 group-hover:text-[#ffa116] transition-colors truncate">
                        {cert.recipientName}
                      </h4>
                      <p className="text-[11px] text-zinc-400 truncate">
                        {cert.testTitle}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 bg-[#121212] border border-zinc-800 rounded-lg p-2 text-center font-mono">
                      <div>
                        <div className="text-[8px] uppercase text-zinc-500 font-sans font-semibold">
                          Speed
                        </div>
                        <div className="text-xs font-bold text-emerald-400">
                          {cert.wpm} WPM
                        </div>
                      </div>
                      <div>
                        <div className="text-[8px] uppercase text-zinc-500 font-sans font-semibold">
                          Accuracy
                        </div>
                        <div className="text-xs font-bold text-cyan-400">
                          {cert.accuracy}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[8px] uppercase text-zinc-500 font-sans font-semibold">
                          Time
                        </div>
                        <div className="text-xs font-bold text-zinc-300">
                          {Math.round(cert.durationSeconds / 60)}m
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                    <span className="text-[10px] text-zinc-500">
                      {cert.issueDate}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadCertificateImage(cert);
                        }}
                        title="Download PNG"
                        className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-700 rounded transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(cert.id, e)}
                        title="Delete"
                        className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Official Benchmark Tiers Reference */}
      {/* <section className="xl:col-span-2 bg-[#181b21] border border-[#30343b] rounded-lg px-3 py-2 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#30343b] pb-1.5 mb-1.5">
          <h2 className="text-sm sm:text-base font-bold text-zinc-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#ffa116]" />
            Official Speed Benchmark Tiers
          </h2>
          <span className="text-xs text-zinc-400">
            &ge;85% Accuracy Required for All Tiers
          </span>
        </div>
        <div className="grid grid-cols-5 lg:grid-cols-10 gap-1.5">
          {CERTIFICATE_TIERS.map((tier) => (
            <div
              key={tier.title}
              className="bg-[#12151a] border border-[#30343b] rounded-lg px-2 py-1.5 flex flex-col justify-between gap-0.5 min-w-0"
            >
              <span className={`text-xs font-bold truncate ${tier.badgeColor}`}>
                {tier.title}
              </span>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-400">Target</span>
                <span className="font-mono font-bold text-zinc-200">
                  {tier.minWpm}+ WPM
                </span>
              </div>
            </div>
          ))}
        </div>
      </section> */}
      </div>
    </div>
  );
};
