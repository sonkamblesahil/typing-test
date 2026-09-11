import React from "react";
import { ActiveSection } from "../types";

interface FooterProps {
  onSelectSection: (section: ActiveSection) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectSection }) => {
  return (
    <footer className="w-full h-9 shrink-0 border-t border-[#30343b] bg-[#15181d] text-zinc-500">
      <div className="w-full h-full px-4 sm:px-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0 text-[10px]">
          <span className="font-semibold text-zinc-300 whitespace-nowrap">
            Typing Speed Test
          </span>
          <span className="text-zinc-700">•</span>
          <span className="truncate">
            © {new Date().getFullYear()} All rights reserved
          </span>
        </div>

        <nav className="flex items-center justify-end gap-3 text-[10px] whitespace-nowrap">
          <button
            onClick={() => onSelectSection("certificates")}
            className="text-[#ffa116] hover:text-[#ffb84d] font-semibold transition-colors cursor-pointer"
          >
            Certificates
          </button>
          <span className="text-zinc-700">•</span>

          <button
            onClick={() => onSelectSection("guide")}
            className="hover:text-zinc-100 transition-colors cursor-pointer"
          >
            Typing Guide
          </button>
          <span className="text-zinc-700">•</span>

          <button
            onClick={() => onSelectSection("about")}
            className="hover:text-zinc-100 transition-colors cursor-pointer"
          >
            About
          </button>
          <span className="text-zinc-700 hidden sm:inline">•</span>

          <button
            onClick={() => onSelectSection("privacy")}
            className="hidden sm:inline hover:text-zinc-100 transition-colors cursor-pointer"
          >
            Privacy
          </button>
          <span className="text-zinc-700 hidden sm:inline">•</span>

          <button
            onClick={() => onSelectSection("terms")}
            className="hidden sm:inline hover:text-zinc-100 transition-colors cursor-pointer"
          >
            Terms
          </button>
        </nav>
      </div>
    </footer>
  );
};
