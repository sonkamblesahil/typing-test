import React, { useState, useRef } from "react";
import { CustomTest, MAX_TARGET_WPM } from "../types";
import { DURATION_OPTIONS, getDurationLabel } from "../utils/calculations";
import {
  ArrowLeft,
  Upload,
  FileText,
  Clock,
  Zap,
  Check,
  AlertCircle,
  Sparkles,
} from "lucide-react";

interface CreateCustomTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (test: CustomTest) => void;
}

export const CreateCustomTestModal: React.FC<CreateCustomTestModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [durationSeconds, setDurationSeconds] = useState<number>(60);
  const [targetWpm, setTargetWpm] = useState<number>(60);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const charCount = text.length;
  const minutes = durationSeconds / 60;
  const targetWordsNeeded = Math.round(targetWpm * minutes);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".txt")) {
      setError("Please upload a plain text (.txt) file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setText(content.trim());
        if (!name) {
          setName(file.name.replace(".txt", ""));
        }
        setError(null);
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter a name for this custom test.");
      return;
    }
    if (!text.trim() || text.trim().length < 20) {
      setError("Please provide at least 20 characters of text to type.");
      return;
    }
    if (targetWpm <= 0 || targetWpm > MAX_TARGET_WPM) {
      setError("Please enter a target speed between 10 and 80 WPM.");
      return;
    }

    const newCustomTest: CustomTest = {
      id: "custom_" + Date.now(),
      name: name.trim(),
      text: text.trim(),
      defaultDurationSeconds: durationSeconds,
      targetWpm: Number(targetWpm),
      createdAt: Date.now(),
      totalAttempts: 0,
    };

    onSave(newCustomTest);
    setName("");
    setText("");
    setDurationSeconds(60);
    setTargetWpm(60);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#0f1115] z-50 flex flex-col overflow-hidden text-zinc-100">
      {/* 1. Full-Screen Top Header Bar */}
      <header className="w-full bg-[#181b21] border-b border-[#30343b] shadow-sm px-3 sm:px-4 h-12 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 text-xs font-extrabold text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
          <div>
            <h1 className="text-sm sm:text-base font-bold text-zinc-100 leading-tight">
              Create Custom Speed Test
            </h1>
            <p className="text-zinc-400 text-xs hidden sm:block">
              Configure parameters on the left and enter your full practice
              passage on the right.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSubmit}
            className="bg-[#ffa116] hover:bg-[#ff8f00] text-black font-extrabold text-xs py-2 px-4 rounded-lg shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Save Test</span>
          </button>
        </div>
      </header>

      {/* 2. Full-Screen Split Workspace (Left: Config Fields, Right: Full Long Text Editor) */}
      <form
        onSubmit={handleSubmit}
        className="flex-1 min-h-0 w-full p-2 sm:p-3 md:p-4 flex flex-col md:flex-row gap-2 md:gap-3 overflow-hidden"
      >
        {/* LEFT PANEL: Test Configuration Fields */}
        <div className="w-full md:w-72 lg:w-80 shrink-0 bg-[#181b21] border border-[#30343b] rounded-lg p-3 flex flex-col justify-between overflow-y-auto space-y-3 shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Test Parameters
              </h2>
            </div>

            {error && (
              <div className="bg-rose-950/50 text-rose-300 p-3 rounded-lg border border-rose-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Test Name */}
            <div>
              <label className="block font-semibold text-zinc-300 text-xs uppercase tracking-wider mb-1.5">
                Test Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#12151a] border border-[#30343b] focus:border-emerald-500 rounded-lg p-2 focus:outline-none font-medium text-zinc-100 text-sm placeholder:text-zinc-600"
                placeholder="e.g. Clean Code Chapter 1, React Hooks Intro..."
                autoFocus
              />
            </div>

            {/* Timer Duration */}
            <div>
              <label className="block font-semibold text-zinc-300 text-xs uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>Timer Duration</span>
                <span className="text-emerald-400 font-mono lowercase text-[11px]">
                  {getDurationLabel(durationSeconds)}
                </span>
              </label>
              <div className="relative">
                <select
                  value={durationSeconds}
                  onChange={(e) => setDurationSeconds(Number(e.target.value))}
                  className="w-full bg-[#12151a] border border-[#30343b] focus:border-emerald-500 rounded-lg p-2 focus:outline-none font-medium text-zinc-100 cursor-pointer text-sm"
                >
                  {DURATION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} ({opt.value}s + {Math.round(opt.value / 3)}s bonus)
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1 text-[11px] text-zinc-400">
                ⚡ Includes <strong className="text-emerald-400 font-semibold">+1/3 bonus time</strong> (+{Math.round(durationSeconds / 3)}s extra) so drills are unhurried and relaxed.
              </p>
            </div>

            {/* Target Speed */}
            <div>
              <label className="block font-semibold text-zinc-300 text-xs uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>Target Speed (WPM)</span>
                <span className="text-zinc-400 text-[11px] font-mono">
                  ~{targetWordsNeeded} words needed
                </span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="10"
                  max={MAX_TARGET_WPM}
                  value={targetWpm}
                  onChange={(e) => setTargetWpm(Number(e.target.value))}
                  className="w-full bg-[#12151a] border border-[#30343b] focus:border-emerald-500 rounded-lg p-2 focus:outline-none font-medium text-zinc-100 text-sm"
                />
                <span className="text-xs font-semibold text-zinc-400 font-mono">
                  WPM
                </span>
              </div>
            </div>

            {/* File Upload Box */}
            <div className="pt-2 border-t border-zinc-800">
              <label className="block font-semibold text-zinc-300 text-xs uppercase tracking-wider mb-2">
                Quick File Import
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-[#12151a] hover:bg-[#1d2128] border border-dashed border-[#3a3f47] hover:border-emerald-500 p-2.5 rounded-lg text-center cursor-pointer transition-all group"
              >
                <Upload className="w-4 h-4 text-zinc-400 group-hover:text-emerald-400 mx-auto mb-1" />
                <span className="text-xs font-semibold text-zinc-300 group-hover:text-white block">
                  Upload .txt File
                </span>
                <span className="text-[10px] text-zinc-500 block">
                  Instantly imports file content into the editor
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* Quick Guidance Info at Bottom of Left Panel */}
          <div className="bg-[#12151a] rounded-lg p-2.5 border border-[#30343b] text-[11px] text-zinc-400 space-y-1">
            <div className="flex items-center gap-1 text-zinc-300 font-semibold">
              <Clock className="w-3 h-3 text-emerald-400" />
              <span>Pacing Info</span>
            </div>
            <p>
              At <strong>{targetWpm} WPM</strong> for{" "}
              <strong>{getDurationLabel(durationSeconds)}</strong>, a typist
              will type approximately <strong>{targetWordsNeeded}</strong>{" "}
              words.
            </p>
          </div>
        </div>

        {/* RIGHT PANEL: Full Screen Long-Form Text Editor */}
        <div className="flex-1 min-w-0 h-full bg-[#181b21] border border-[#30343b] rounded-lg flex flex-col overflow-hidden focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500/30 transition-all shadow-md">
          {/* Editor Header Bar */}
          <div className="px-3 py-2 border-b border-[#30343b] bg-[#12151a] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">
                Passage Text (Long-Form Editor)
              </span>
            </div>

            {/* Live Word & Char Count Badges */}
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="bg-[#1e1e1e] text-zinc-300 px-2 py-0.5 rounded border border-zinc-700">
                <strong>{wordCount}</strong> words
              </span>
              <span className="bg-[#1e1e1e] text-zinc-400 px-2 py-0.5 rounded border border-zinc-700">
                <strong>{charCount}</strong> chars
              </span>
            </div>
          </div>

          {/* Large Monospace Textarea occupying 100% of height and width */}
          <div className="flex-1 min-h-0 p-3 sm:p-4 overflow-hidden">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or write your long text passage here... (articles, code snippets, essays, book excerpts, etc.)"
              className="w-full h-full font-mono bg-transparent resize-none focus:outline-none text-zinc-100 placeholder:text-zinc-600 overflow-y-auto leading-relaxed text-sm sm:text-base"
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
            />
          </div>
        </div>
      </form>
    </div>
  );
};
