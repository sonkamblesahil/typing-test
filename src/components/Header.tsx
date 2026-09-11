import React from "react";
import { ActiveSection, TestDuration } from "../types";
import { Logo } from "./Logo";
import { BarChart3, Plus, Trash2, BookOpen, Info, Award } from "lucide-react";

interface HeaderProps {
  activeSection: ActiveSection;
  onSelectSection: (section: ActiveSection) => void;
  selectedDuration: TestDuration;
  onSelectDuration: (duration: TestDuration) => void;
  onOpenResetModal: () => void;
  onOpenCreateCustomModal: () => void;
  isTestRunning: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onSelectSection,
  onOpenResetModal,
  onOpenCreateCustomModal,
  isTestRunning,
}) => {
  return (
    <header className="h-14 w-full shrink-0 z-30 border-b border-[#30343b] bg-[#181b21]">
      <div className="h-full w-full px-3 sm:px-5 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="Go to practice tests"
          onClick={() => onSelectSection("standard")}
          className="shrink-0 cursor-pointer"
        >
          <Logo size="md" />
        </button>

        {!isTestRunning && (
          <nav className="min-w-0 flex items-center justify-end gap-1 overflow-x-auto scrollbar-none">
            <button
              onClick={() => onSelectSection("standard")}
              className={`px-2.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                activeSection === "standard"
                  ? "bg-emerald-600 text-white"
                  : "bg-[#22262d] text-zinc-300 border border-[#30343b] hover:text-white hover:border-zinc-600"
              }`}
            >
              <span className="hidden sm:inline">Practice Tests</span>
              <span className="sm:hidden">Tests</span>
            </button>

            <button
              onClick={() => onSelectSection("certificates")}
              className={`px-2.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeSection === "certificates"
                  ? "bg-[#ffa116] text-black"
                  : "bg-[#22262d] text-zinc-300 border border-[#30343b] hover:text-[#ffa116] hover:border-[#4a3a24]"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Certificates
            </button>

            <button
              onClick={() => onSelectSection("custom")}
              className={`px-2.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                activeSection === "custom"
                  ? "bg-emerald-600 text-white"
                  : "bg-[#22262d] text-zinc-300 border border-[#30343b] hover:text-white hover:border-zinc-600"
              }`}
            >
              <span className="hidden sm:inline">Custom Drills</span>
              <span className="sm:hidden">Custom</span>
            </button>

            <button
              onClick={() => onSelectSection("progress")}
              className={`px-2.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeSection === "progress"
                  ? "bg-emerald-600 text-white"
                  : "bg-[#22262d] text-zinc-300 border border-[#30343b] hover:text-white hover:border-zinc-600"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Progress</span>
              <span className="md:hidden">Stats</span>
            </button>

            <button
              onClick={() => onSelectSection("guide")}
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeSection === "guide"
                  ? "bg-emerald-600 text-white"
                  : "bg-[#22262d] text-zinc-300 border border-[#30343b] hover:text-white hover:border-zinc-600"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Guide
            </button>

            <button
              onClick={() => onSelectSection("about")}
              className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeSection === "about"
                  ? "bg-emerald-600 text-white"
                  : "bg-[#22262d] text-zinc-300 border border-[#30343b] hover:text-white hover:border-zinc-600"
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              About
            </button>

            <div className="w-px h-5 bg-[#30343b] mx-0.5 shrink-0" />

            <button
              onClick={onOpenCreateCustomModal}
              title="Create New Custom Typing Drill"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#ffa116] hover:bg-[#ff8f00] text-black text-xs font-bold whitespace-nowrap transition-colors cursor-pointer active:scale-95"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span className="hidden sm:inline">New Drill</span>
            </button>

            <button
              onClick={onOpenResetModal}
              title="Clear all stored history and custom drills"
              aria-label="Reset stored history and custom drills"
              className="p-1.5 rounded-md border border-[#30343b] bg-[#22262d] text-zinc-400 hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </nav>
        )}
      </div>
    </header>
  );
};
