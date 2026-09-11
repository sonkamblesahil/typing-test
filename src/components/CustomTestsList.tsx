import React, { useState, useMemo, useEffect } from "react";
import { CustomTest } from "../types";
import { DURATION_OPTIONS } from "../utils/calculations";
import {
  Play,
  Trash2,
  FileText,
  Plus,
  Trophy,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { PublisherEditorialSection } from "./PublisherEditorialSection";

interface CustomTestsListProps {
  customTests: CustomTest[];
  onOpenCreateModal: () => void;
  onDeleteCustomTest: (id: string) => void;
  onStartCustomTest: (test: CustomTest, customDurationSeconds: number) => void;
}

export const CustomTestsList: React.FC<CustomTestsListProps> = ({
  customTests,
  onOpenCreateModal,
  onDeleteCustomTest,
  onStartCustomTest,
}) => {
  const [durationOverrides, setDurationOverrides] = useState<
    Record<string, number>
  >({});
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(15);

  const handleDurationChange = (testId: string, duration: number) => {
    setDurationOverrides((prev) => ({ ...prev, [testId]: duration }));
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [customTests.length, pageSize]);

  const effectivePageSize =
    pageSize === 0 ? Math.max(1, customTests.length) : pageSize;
  const totalPages = Math.max(
    1,
    Math.ceil(customTests.length / effectivePageSize),
  );
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedCustomTests = useMemo(() => {
    if (pageSize === 0) return customTests;
    const startIdx = (safePage - 1) * pageSize;
    return customTests.slice(startIdx, startIdx + pageSize);
  }, [customTests, safePage, pageSize]);

  const startIndex =
    customTests.length === 0 ? 0 : (safePage - 1) * effectivePageSize + 1;
  const endIndex = Math.min(safePage * effectivePageSize, customTests.length);

  return (
    <div className="w-full h-[calc(100dvh-56px)] overflow-hidden px-2 sm:px-3 md:px-4 py-2 flex flex-col bg-[#0f1115] text-zinc-100">
      {/* Full-Width Main Content Area */}
      <div className="w-full min-h-0 flex flex-col gap-2 flex-1">
        {/* Compact Title & Create Header */}
        <div className="bg-[#181b21] rounded-lg px-3 py-2 shadow-sm border border-[#30343b] shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-zinc-100 tracking-tight leading-tight">
                  Custom Typing Speed Drills & Passages
                </h1>
                <span className="bg-[#1e1e1e] text-emerald-400 text-xs px-2.5 py-0.5 rounded-md border border-emerald-500/20 font-mono font-semibold">
                  {customTests.length} Created
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">
                Paste your own code snippets, study notes, or custom text
                passages to practice specialized vocabulary.
              </p>
            </div>

            <button
              onClick={onOpenCreateModal}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-1.5 px-3 rounded-lg shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Create New Drill</span>
            </button>
          </div>
        </div>

        {/* Main Custom Test List */}
        <div className="w-full min-h-0 flex flex-col gap-1.5 min-w-0 flex-1 overflow-hidden">
          {/* Desktop Column Header Alignment Row */}
          <div className="hidden sm:flex px-3 py-1.5 bg-[#12151a] border border-[#30343b] rounded-lg items-center text-[11px] font-semibold uppercase tracking-wider text-zinc-400 shrink-0">
            <div className="w-24 shrink-0 flex items-center gap-2">
              <span className="w-5 text-right">#</span>
              <span>Target</span>
            </div>
            <div className="flex-1 min-w-[140px] px-2">Test Title</div>
            <div className="w-24 shrink-0 hidden md:block text-center">
              Best Record
            </div>
            <div className="w-32 shrink-0 text-center">Duration</div>
            <div className="w-28 shrink-0 text-right pr-2">Actions</div>
          </div>

          {/* Single-Column Structured List */}
          <div className="flex flex-col gap-1.5 min-h-0 flex-1 overflow-y-auto pr-0.5">
            {customTests.length === 0 ? (
              <div className="text-center p-6 bg-[#181b21] border border-[#30343b] rounded-lg shadow-sm flex flex-col items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-zinc-800/80 border border-zinc-700 flex items-center justify-center text-zinc-500">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-sm text-zinc-200">
                    No custom drills created yet
                  </p>
                  <p className="text-xs text-zinc-400 mt-1 max-w-sm">
                    Create custom practice tests with tailored passages, target
                    WPM goals, and custom duration settings.
                  </p>
                </div>
                <button
                  onClick={onOpenCreateModal}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-1.5 px-3 rounded-lg shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 mt-1"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Create Your First Custom Drill</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {paginatedCustomTests.map((test, idx) => {
                  const wordCount = test.text
                    .split(/\s+/)
                    .filter(Boolean).length;
                  const currentDuration =
                    durationOverrides[test.id] ||
                    test.defaultDurationSeconds ||
                    60;
                  const itemIndex =
                    (safePage - 1) * effectivePageSize + idx + 1;

                  return (
                    <div key={test.id}>
                      {/* 1. Mobile Optimized Card Layout (< sm) */}
                      <div className="sm:hidden bg-[#181b21] rounded-lg p-2.5 shadow-sm border border-[#30343b] hover:border-zinc-700 transition-all flex flex-col gap-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-zinc-500">
                              #{itemIndex}
                            </span>
                            <div className="px-2 py-0.5 bg-[#1e1e1e] rounded-md border border-zinc-800 text-center">
                              <span className="text-xs font-bold text-amber-400 font-mono">
                                {test.targetWpm} WPM Goal
                              </span>
                            </div>
                          </div>

                          {test.bestWpm ? (
                            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                              <Trophy className="w-3 h-3 text-amber-400" />
                              <span>{test.bestWpm} WPM</span>
                            </span>
                          ) : null}
                        </div>

                        <div>
                          <h3 className="font-semibold text-zinc-100 text-sm leading-snug">
                            {test.name}
                          </h3>
                          <p className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1.5">
                            <FileText className="w-3 h-3 text-zinc-500" />
                            <span>{wordCount} words</span>
                          </p>
                        </div>

                        {/* Duration selector & Start / Delete Action row */}
                        <div className="flex items-center gap-2 pt-1 border-t border-zinc-800/80">
                          <select
                            aria-label="Select test duration"
                            value={currentDuration}
                            onChange={(e) =>
                              handleDurationChange(
                                test.id,
                                Number(e.target.value),
                              )
                            }
                            className="bg-[#1e1e1e] border border-zinc-700 text-zinc-200 font-medium rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 outline-none cursor-pointer flex-1"
                          >
                            {DURATION_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() =>
                              onStartCustomTest(test, currentDuration)
                            }
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-1.5 px-3 rounded-lg shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 min-h-[34px]"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Start</span>
                          </button>

                          <button
                            onClick={() => onDeleteCustomTest(test.id)}
                            className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 border border-zinc-800 hover:border-rose-500/20 transition-colors cursor-pointer"
                            title="Delete custom drill"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* 2. Desktop / Tablet Row (>= sm) */}
                      <div className="hidden sm:flex bg-[#181b21] rounded-lg px-3 py-2 shadow-sm border border-[#30343b] hover:border-zinc-700 hover:bg-[#2a2a2a] transition-all items-center group">
                        {/* Column 1: Index + Target Speed Badge */}
                        <div className="w-24 shrink-0 flex items-center gap-2">
                          <span className="text-xs font-mono font-semibold text-zinc-400 w-5 shrink-0 text-right">
                            {itemIndex}.
                          </span>
                          <div className="px-2 py-1 bg-[#1e1e1e] group-hover:bg-[#181818] rounded-lg border border-zinc-800 group-hover:border-zinc-700 text-center min-w-[54px] transition-colors">
                            <span className="text-sm font-bold text-amber-400 font-mono block leading-none">
                              {test.targetWpm}
                            </span>
                            <span className="text-[9px] font-medium text-zinc-400 uppercase leading-none block mt-0.5">
                              Goal WPM
                            </span>
                          </div>
                        </div>

                        {/* Column 2: Test Title & Word Count */}
                        <div className="flex-1 min-w-[140px] px-2 space-y-0.5">
                          <h3 className="font-semibold text-zinc-100 text-sm truncate group-hover:text-emerald-300 transition-colors">
                            {test.name}
                          </h3>
                          <div className="flex items-center gap-2 text-[11px] text-zinc-400 font-medium">
                            <span className="flex items-center gap-1">
                              <FileText className="w-3 h-3 text-zinc-400" />
                              <strong className="text-zinc-300 font-semibold">
                                {wordCount}
                              </strong>{" "}
                              words
                            </span>
                          </div>
                        </div>

                        {/* Column 3: Best Record */}
                        <div className="w-24 shrink-0 hidden md:flex items-center justify-center font-mono">
                          {test.bestWpm ? (
                            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                              <Trophy className="w-3 h-3 text-amber-400" />
                              <span>{test.bestWpm} WPM</span>
                            </span>
                          ) : (
                            <span className="text-xs text-zinc-500">—</span>
                          )}
                        </div>

                        {/* Column 4: Duration Selector */}
                        <div className="w-32 shrink-0 flex items-center justify-center px-1">
                          <select
                            aria-label="Select test duration"
                            value={currentDuration}
                            onChange={(e) =>
                              handleDurationChange(
                                test.id,
                                Number(e.target.value),
                              )
                            }
                            className="bg-[#1e1e1e] border border-zinc-700 text-zinc-200 font-medium rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-emerald-500 outline-none cursor-pointer w-full text-center"
                          >
                            {DURATION_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Column 5: Action Buttons (Start + Delete) */}
                        <div className="w-28 shrink-0 flex items-center justify-end gap-1.5">
                          <button
                            onClick={() =>
                              onStartCustomTest(test, currentDuration)
                            }
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-1.5 px-3 rounded-lg shadow-xs transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Start</span>
                          </button>
                          <button
                            onClick={() => onDeleteCustomTest(test.id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-colors cursor-pointer"
                            title="Delete custom drill"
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
          </div>
        </div>

        {/* Bottom Pagination Controls if multiple pages */}
        {customTests.length > pageSize && (
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2 bg-[#181b21] px-3 py-1.5 rounded-lg border border-[#30343b] shrink-0 text-xs text-zinc-300">
            <span className="text-zinc-400">
              Showing{" "}
              <strong className="text-zinc-100 font-semibold">
                {startIndex}
              </strong>{" "}
              -{" "}
              <strong className="text-zinc-100 font-semibold">
                {endIndex}
              </strong>{" "}
              of{" "}
              <strong className="text-zinc-100 font-semibold">
                {customTests.length}
              </strong>
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={safePage === 1}
                className="p-1.5 rounded-lg border border-zinc-700 bg-[#181818] hover:bg-zinc-700 disabled:opacity-30 text-zinc-300 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="p-1.5 rounded-lg border border-zinc-700 bg-[#181818] hover:bg-zinc-700 disabled:opacity-30 text-zinc-300 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 font-medium text-zinc-300">
                Page {safePage} of {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={safePage === totalPages}
                className="p-1.5 rounded-lg border border-zinc-700 bg-[#181818] hover:bg-zinc-700 disabled:opacity-30 text-zinc-300 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={safePage === totalPages}
                className="p-1.5 rounded-lg border border-zinc-700 bg-[#181818] hover:bg-zinc-700 disabled:opacity-30 text-zinc-300 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Editorial content intentionally omitted from the single-viewport list surface. */}
      </div>
    </div>
  );
};
