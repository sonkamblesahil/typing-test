import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  MAX_TARGET_WPM,
  PredefinedTest,
  TestDuration,
} from "../types";
import { DURATION_OPTIONS, isTestDuration } from "../utils/calculations";
import {
  loadTypingDataset,
  loadTestsForDuration,
} from "../data/typingDataset";
import {
  Clock,
  Play,
  FileText,
  Zap,
  Search,
  Filter,
  Layers,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  UserRound,
  SlidersHorizontal,
  Loader2,
  Delete,
} from "lucide-react";

interface TestSelectionListProps {
  selectedDuration: TestDuration;
  bonusTimeEnabled: boolean;
  onToggleBonusTime: () => void;
  backspaceEnabled: boolean;
  backspaceLimit: number | null;
  onToggleBackspace: () => void;
  onChangeBackspaceLimit: (limit: number | null) => void;
  onSelectDuration: (duration: TestDuration | null) => void;
  onStartPredefinedTest: (test: PredefinedTest) => void;
}

type SpeedTier = "all" | "beginner" | "intermediate" | "advanced";
type Difficulty = "all" | "Easy" | "Medium" | "Hard" | "Expert";

const getSpeedTierOptions = (wpms: number[]) => {
  const tiers: { id: SpeedTier; label: string; speeds: number[] }[] = [
    { id: "beginner", label: "Beginner", speeds: wpms.filter((wpm) => wpm <= 35) },
    {
      id: "intermediate",
      label: "Inter.",
      speeds: wpms.filter((wpm) => wpm > 35 && wpm <= 55),
    },
    { id: "advanced", label: "Adv.", speeds: wpms.filter((wpm) => wpm > 55) },
  ];

  return [
    { id: "all" as const, label: "All Speeds" },
    ...tiers
      .filter((tier) => tier.speeds.length > 0)
      .map((tier) => ({
        id: tier.id,
        label: `${tier.speeds[0]}-${tier.speeds[tier.speeds.length - 1]} ${tier.label}`,
      })),
  ];
};

const TEST_PROFILE_KEY = "typing-test-user-profile-v1";

interface RecommendationProfile {
  currentWpm: number;
  preferredDuration: TestDuration | "all";
  preferredCategory: string;
  preferredDifficulty: Difficulty;
}

const DEFAULT_RECOMMENDATION_PROFILE: RecommendationProfile = {
  currentWpm: 40,
  preferredDuration: "all",
  preferredCategory: "all",
  preferredDifficulty: "all",
};

const getRecommendationProfile = (): RecommendationProfile => {
  if (typeof window === "undefined") return DEFAULT_RECOMMENDATION_PROFILE;

  try {
    const raw = window.localStorage.getItem(TEST_PROFILE_KEY);
    if (!raw) return DEFAULT_RECOMMENDATION_PROFILE;
    const parsed = JSON.parse(raw) as Partial<RecommendationProfile>;

    return {
      currentWpm:
        typeof parsed.currentWpm === "number" && parsed.currentWpm > 0
          ? Math.min(MAX_TARGET_WPM, Math.max(10, parsed.currentWpm))
          : DEFAULT_RECOMMENDATION_PROFILE.currentWpm,
      preferredDuration:
        parsed.preferredDuration === "all" || typeof parsed.preferredDuration === "string"
          ? (parsed.preferredDuration as TestDuration | "all")
          : "all",
      preferredCategory:
        typeof parsed.preferredCategory === "string" ? parsed.preferredCategory : "all",
      preferredDifficulty:
        ["all", "Easy", "Medium", "Hard", "Expert"].includes(
          parsed.preferredDifficulty as string,
        )
          ? (parsed.preferredDifficulty as Difficulty)
          : "all",
    };
  } catch {
    return DEFAULT_RECOMMENDATION_PROFILE;
  }
};

const TEST_SELECTION_STATE_KEY = "typing-test-selection-state-v1";

interface PersistedTestSelectionState {
  searchQuery: string;
  selectedSpeedTier: SpeedTier;
  selectedExactWpm: number | "all";
  selectedCategory: string;
  currentPage: number;
  pageSize: number;
  durationFilter: TestDuration | null;
  showRecommendedOnly: boolean;
}

const getPersistedTestSelectionState = (): Partial<PersistedTestSelectionState> => {
  if (typeof window === "undefined") return {};

  try {
    const raw = window.localStorage.getItem(TEST_SELECTION_STATE_KEY);
    if (!raw) return {};

    const parsed = JSON.parse(raw) as Partial<PersistedTestSelectionState>;

    return {
      ...(typeof parsed.searchQuery === "string"
        ? { searchQuery: parsed.searchQuery }
        : {}),
      ...(["all", "beginner", "intermediate", "advanced"].includes(
        parsed.selectedSpeedTier as string,
      )
        ? { selectedSpeedTier: parsed.selectedSpeedTier as SpeedTier }
        : {}),
      ...(parsed.selectedExactWpm === "all" ||
      (typeof parsed.selectedExactWpm === "number" &&
        parsed.selectedExactWpm <= MAX_TARGET_WPM)
        ? { selectedExactWpm: parsed.selectedExactWpm }
        : {}),
      ...(typeof parsed.selectedCategory === "string"
        ? { selectedCategory: parsed.selectedCategory }
        : {}),
      ...(typeof parsed.currentPage === "number" && parsed.currentPage >= 1
        ? { currentPage: Math.floor(parsed.currentPage) }
        : {}),
      ...(typeof parsed.pageSize === "number" &&
      [0, 10, 15, 25, 50].includes(parsed.pageSize)
        ? { pageSize: parsed.pageSize }
        : {}),
      ...(parsed.durationFilter === null || isTestDuration(parsed.durationFilter)
        ? { durationFilter: parsed.durationFilter as TestDuration | null }
        : {}),
      ...(typeof parsed.showRecommendedOnly === "boolean"
        ? { showRecommendedOnly: parsed.showRecommendedOnly }
        : {}),
    };
  } catch {
    return {};
  }
};

const persistTestSelectionState = (state: PersistedTestSelectionState) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      TEST_SELECTION_STATE_KEY,
      JSON.stringify(state),
    );
  } catch {
    // Ignore storage failures (private mode, quota, disabled storage, etc.).
  }
};

export const TestSelectionList: React.FC<TestSelectionListProps> = ({
  selectedDuration,
  bonusTimeEnabled,
  onToggleBonusTime,
  backspaceEnabled,
  backspaceLimit,
  onToggleBackspace,
  onChangeBackspaceLimit,
  onSelectDuration,
  onStartPredefinedTest,
}) => {
  const persistedState = useMemo(getPersistedTestSelectionState, []);

  const [searchQuery, setSearchQuery] = useState(
    persistedState.searchQuery ?? "",
  );
  const [selectedSpeedTier, setSelectedSpeedTier] = useState<SpeedTier>(
    persistedState.selectedSpeedTier ?? "all",
  );
  const [selectedExactWpm, setSelectedExactWpm] = useState<number | "all">(
    persistedState.selectedExactWpm ?? "all",
  );
  const [selectedCategory, setSelectedCategory] = useState(
    persistedState.selectedCategory ?? "all",
  );
  const [showRecommendedOnly, setShowRecommendedOnly] = useState(
    persistedState.showRecommendedOnly ?? false,
  );
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [recommendationProfile, setRecommendationProfile] = useState<RecommendationProfile>(
    getRecommendationProfile,
  );

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(
    persistedState.currentPage ?? 1,
  );
  const [pageSize, setPageSize] = useState<number>(
    persistedState.pageSize ?? 15,
  );
  const [durationFilter, setDurationFilter] = useState<TestDuration | null>(
    persistedState.durationFilter !== undefined
      ? persistedState.durationFilter
      : selectedDuration,
  );

  const [allTests, setAllTests] = useState<PredefinedTest[]>([]);
  const [isLoadingTests, setIsLoadingTests] = useState(true);
  const [datasetError, setDatasetError] = useState<string | null>(null);
  const skipInitialDurationSync = useRef(true);
  const skipInitialPageReset = useRef(true);

  // Do not overwrite the restored duration with the parent's default on mount.
  // After mount, parent-driven duration changes are still respected.
  useEffect(() => {
    if (skipInitialDurationSync.current) {
      skipInitialDurationSync.current = false;

      if (persistedState.durationFilter !== undefined) {
        onSelectDuration(persistedState.durationFilter);
      }
      return;
    }

    setDurationFilter(selectedDuration);
  }, [selectedDuration, onSelectDuration, persistedState.durationFilter]);

  // Persist the complete selection so leaving the test and returning restores
  // the exact duration, filters, page size, and page.
  useEffect(() => {
    persistTestSelectionState({
      searchQuery,
      selectedSpeedTier,
      selectedExactWpm,
      selectedCategory,
      currentPage,
      pageSize,
      durationFilter,
      showRecommendedOnly,
    });
  }, [
    searchQuery,
    selectedSpeedTier,
    selectedExactWpm,
    selectedCategory,
    currentPage,
    pageSize,
    durationFilter,
    showRecommendedOnly,
  ]);

  useEffect(() => {
    let isCurrent = true;
    setIsLoadingTests(true);
    setDatasetError(null);
    (durationFilter === null
      ? loadTypingDataset()
      : loadTestsForDuration(durationFilter)
    )
      .then((tests) => {
        if (isCurrent) setAllTests(tests);
      })
      .catch(() => {
        if (isCurrent) {
          setAllTests([]);
          setDatasetError("We couldn't load the typing tests. Please refresh and try again.");
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoadingTests(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [durationFilter]);

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    allTests.forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return Array.from(set);
  }, [allTests]);

  const availableTargetWpms = useMemo(
    () =>
      Array.from(
        new Set(
          allTests
            .map((test) => test.targetWpm)
            .filter((wpm): wpm is number => typeof wpm === "number"),
        ),
      ).sort((a, b) => a - b),
    [allTests],
  );
  const speedTierOptions = useMemo(
    () => getSpeedTierOptions(availableTargetWpms),
    [availableTargetWpms],
  );

  useEffect(() => {
    if (
      selectedExactWpm !== "all" &&
      !availableTargetWpms.includes(selectedExactWpm)
    ) {
      setSelectedExactWpm("all");
    }

    if (
      selectedSpeedTier !== "all" &&
      !speedTierOptions.some((tier) => tier.id === selectedSpeedTier)
    ) {
      setSelectedSpeedTier("all");
    }
  }, [
    availableTargetWpms,
    selectedExactWpm,
    selectedSpeedTier,
    speedTierOptions,
  ]);

  // Reset to page 1 whenever any filter or duration changes, but keep the
  // persisted page on the first render when returning from a completed test.
  useEffect(() => {
    if (skipInitialPageReset.current) {
      skipInitialPageReset.current = false;
      return;
    }

    setCurrentPage(1);
  }, [
    durationFilter,
    searchQuery,
    selectedSpeedTier,
    selectedExactWpm,
    selectedCategory,
    pageSize,
  ]);

  // Filtered tests
  const filteredTests = useMemo(() => {
    return allTests.filter((test) => {
      // Search query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = test.title.toLowerCase().includes(q);
        const matchesCat = (test.category || "").toLowerCase().includes(q);
        const matchesDiff = test.difficulty.toLowerCase().includes(q);
        const matchesWpm = test.targetWpm.toString().includes(q);
        const matchesText = (test.text || "").toLowerCase().includes(q);
        if (
          !matchesTitle &&
          !matchesCat &&
          !matchesDiff &&
          !matchesWpm &&
          !matchesText
        ) {
          return false;
        }
      }

      // Exact WPM filter
      if (selectedExactWpm !== "all" && test.targetWpm !== selectedExactWpm) {
        return false;
      }

      // Speed tier filter
      if (selectedSpeedTier !== "all") {
        if (selectedSpeedTier === "beginner" && test.targetWpm > 35)
          return false;
        if (
          selectedSpeedTier === "intermediate" &&
          (test.targetWpm <= 35 || test.targetWpm > 55)
        )
          return false;
        if (
          selectedSpeedTier === "advanced" &&
          test.targetWpm <= 55
        )
          return false;
      }

      // Category filter
      if (selectedCategory !== "all" && test.category !== selectedCategory) {
        return false;
      }

      return true;
    });
  }, [
    allTests,
    searchQuery,
    selectedExactWpm,
    selectedSpeedTier,
    selectedCategory,
  ]);

  const updateRecommendationProfile = (patch: Partial<RecommendationProfile>) => {
    setRecommendationProfile((current) => {
      const next = { ...current, ...patch };
      try {
        window.localStorage.setItem(TEST_PROFILE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage failures.
      }
      return next;
    });
  };

  // Score each test against the user's profile. Higher is a closer match.
  const recommendedTests = useMemo(() => {
    const profile = recommendationProfile;
    const difficultyWeight: Record<Difficulty, number> = {
      all: 0,
      Easy: 1,
      Medium: 2,
      Hard: 3,
      Expert: 4,
    };

    return filteredTests
      .map((test) => {
        const wpmDistance = Math.abs(test.targetWpm - profile.currentWpm);
        const progressiveTargetBonus =
          test.targetWpm >= profile.currentWpm &&
          test.targetWpm <= profile.currentWpm + 10
            ? 25
            : 0;
        const wpmScore = Math.max(0, 45 - wpmDistance * 2) + progressiveTargetBonus;
        const durationScore =
          profile.preferredDuration === "all" || profile.preferredDuration === durationFilter
            ? 15
            : 0;
        const categoryScore =
          profile.preferredCategory === "all" ||
          profile.preferredCategory === test.category
            ? 15
            : 0;
        const difficultyScore =
          profile.preferredDifficulty === "all"
            ? 10
            : profile.preferredDifficulty === test.difficulty
              ? 15
              : Math.max(0, 10 - Math.abs(
                  difficultyWeight[profile.preferredDifficulty] -
                    difficultyWeight[test.difficulty as Difficulty],
                ) * 4);

        return {
          test,
          score: wpmScore + durationScore + categoryScore + difficultyScore,
        };
      })
      .sort((a, b) => b.score - a.score);
  }, [filteredTests, recommendationProfile, durationFilter]);

  const displayedTests = useMemo(
    () =>
      showRecommendedOnly
        ? recommendedTests.filter((item) => item.score >= 55).map((item) => item.test)
        : filteredTests,
    [showRecommendedOnly, recommendedTests, filteredTests],
  );

  // Total pages and safe current page
  const effectivePageSize =
    pageSize === 0 ? Math.max(1, displayedTests.length) : pageSize;
  const totalPages = Math.max(
    1,
    Math.ceil(displayedTests.length / effectivePageSize),
  );
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage !== safePage) setCurrentPage(safePage);
  }, [currentPage, safePage]);

  // Paginated tests slice
  const paginatedTests = useMemo(() => {
    if (pageSize === 0) return displayedTests; // Show all
    const startIdx = (safePage - 1) * pageSize;
    return displayedTests.slice(startIdx, startIdx + pageSize);
  }, [displayedTests, safePage, pageSize]);

  const startIndex =
    displayedTests.length === 0 ? 0 : (safePage - 1) * effectivePageSize + 1;
  const endIndex = Math.min(safePage * effectivePageSize, displayedTests.length);

  // Generate page numbers array for pagination buttons
  const paginationRange = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | string)[] = [];
    const leftSiblingIndex = Math.max(safePage - 1, 1);
    const rightSiblingIndex = Math.min(safePage + 1, totalPages);

    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < totalPages - 2;

    if (!shouldShowLeftDots && shouldShowRightDots) {
      const leftItemCount = 4;
      for (let i = 1; i <= leftItemCount; i++) {
        pages.push(i);
      }
      pages.push("...");
      pages.push(totalPages);
    } else if (shouldShowLeftDots && !shouldShowRightDots) {
      pages.push(1);
      pages.push("...");
      for (let i = totalPages - 3; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      pages.push("...");
      for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
        pages.push(i);
      }
      pages.push("...");
      pages.push(totalPages);
    }

    return pages;
  }, [safePage, totalPages]);

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case "Easy":
        return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
      case "Medium":
        return "bg-amber-500/15 text-amber-400 border-amber-500/30";
      case "Hard":
        return "bg-rose-500/15 text-rose-400 border-rose-500/30";
      case "Expert":
        return "bg-purple-500/15 text-purple-400 border-purple-500/30";
      default:
        return "bg-zinc-800 text-zinc-400 border-zinc-700";
    }
  };

  const renderPaginationControls = () => {
    if (displayedTests.length === 0) return null;

    return (
      <div className="w-full shrink-0 flex flex-col sm:flex-row items-center justify-between gap-2 bg-[#181b21] px-3 py-1.5 rounded-md border border-zinc-800 text-xs text-zinc-300">
        {/* Left Side: Summary & Page Size selector */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-zinc-400">
            Showing{" "}
            <strong className="text-zinc-100 font-semibold">
              {startIndex}
            </strong>{" "}
            -{" "}
            <strong className="text-zinc-100 font-semibold">{endIndex}</strong>{" "}
            of{" "}
            <strong className="text-zinc-100 font-semibold">
              {displayedTests.length}
            </strong>
          </span>

          <div className="flex items-center gap-1.5 border-l border-zinc-700/80 pl-3">
            <span className="text-[11px] text-zinc-400">Per page:</span>
            <select
              aria-label="Items per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
              }}
              className="py-1 px-2 bg-[#181818] text-xs text-zinc-200 rounded-md border border-zinc-700 focus:outline-hidden focus:border-emerald-500 cursor-pointer"
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={0}>All</option>
            </select>
          </div>
        </div>

        {/* Right Side: Page buttons */}
        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            {/* First Page */}
            <button
              onClick={() => setCurrentPage(1)}
              disabled={safePage === 1}
              title="First Page"
              className="p-1.5 rounded-lg border border-zinc-700 bg-[#181818] hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-[#181818] text-zinc-300 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>

            {/* Prev Page */}
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              title="Previous Page"
              className="p-1.5 rounded-lg border border-zinc-700 bg-[#181818] hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-[#181818] text-zinc-300 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {/* Page Number Buttons */}
            <div className="flex items-center gap-1 mx-1">
              {paginationRange.map((pageNumber, idx) => {
                if (typeof pageNumber === "string") {
                  return (
                    <span
                      key={`dots-${idx}`}
                      className="px-1.5 text-zinc-500 text-xs"
                    >
                      …
                    </span>
                  );
                }

                const isActive = pageNumber === safePage;
                return (
                  <button
                    key={pageNumber}
                    onClick={() => setCurrentPage(pageNumber)}
                    className={`min-w-[28px] h-7 px-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                      isActive
                        ? "bg-emerald-600 text-white border-emerald-400 shadow-sm"
                        : "bg-[#181818] hover:bg-zinc-700 text-zinc-300 border-zinc-700"
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}
            </div>

            {/* Next Page */}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              title="Next Page"
              className="p-1.5 rounded-lg border border-zinc-700 bg-[#181818] hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-[#181818] text-zinc-300 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            {/* Last Page */}
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={safePage === totalPages}
              title="Last Page"
              className="p-1.5 rounded-lg border border-zinc-700 bg-[#181818] hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-[#181818] text-zinc-300 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>

          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-56px)] w-full overflow-hidden bg-[#0f1115]">
      {/* Full-Width Main Content Area */}
      <div className="flex h-full w-full min-w-0 flex-col gap-1.5 px-2 py-1.5 sm:px-3 lg:px-4">
        {/* Compact Title & Duration Selector Header */}
        <div className="shrink-0 rounded-lg border border-[#30343b] bg-gradient-to-br from-[#1b1f26] to-[#15181d] p-2 shadow-sm sm:p-2.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-sm sm:text-base font-bold text-zinc-100 tracking-tight leading-tight">
                Online Typing Speed Test & Accuracy Benchmark
              </h1>
              <p className="text-[9px] sm:text-[10px] leading-tight text-zinc-400 mt-0.5">
                Practice 105+ curated tests per duration — 5 unique stories for
                every speed tier from 20 to 80 WPM.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-medium text-zinc-400 shrink-0">
              <span className="bg-[#1e1e1e] text-emerald-400 px-2 py-0.5 rounded-md border border-emerald-500/20 font-mono font-semibold flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                {allTests.length} Tests Available (5 stories/speed)
              </span>
            </div>
          </div>

          {/* Duration and practice-time controls */}
          <div className="mt-2 flex flex-col gap-1.5 border-t border-zinc-800/70 pt-2 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex shrink-0 items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                <span>Duration</span>
              </div>
              <div className="flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-md border border-zinc-800 bg-[#12151a] p-0.5 scrollbar-none">
                {DURATION_OPTIONS.map((opt) => {
                  const isSelected = durationFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => {
                        const nextDuration = isSelected ? null : opt.value;
                        setDurationFilter(nextDuration);
                        onSelectDuration(nextDuration);
                      }}
                      className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                      }`}
                    >
                      <Zap
                        className={`h-3 w-3 ${isSelected ? "fill-current text-white" : "text-zinc-500"}`}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex w-full flex-col gap-1.5 sm:flex-row lg:w-auto">
              <button
                type="button"
                onClick={onToggleBonusTime}
                aria-pressed={bonusTimeEnabled}
                title={
                  bonusTimeEnabled
                    ? "Disable the extra one-third practice time"
                    : "Enable the extra one-third practice time"
                }
                className={`flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left transition-colors cursor-pointer sm:min-w-[230px] ${
                  bonusTimeEnabled
                    ? "border-emerald-500/30 bg-emerald-500/10"
                    : "border-zinc-800 bg-[#12151a] hover:border-zinc-700"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md ${
                      bonusTimeEnabled
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-zinc-800 text-zinc-500"
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    <span className="block text-[10px] font-bold text-zinc-200">
                      Relaxed time
                    </span>
                    <span className="block text-[9px] text-zinc-500">
                      Add one-third extra time
                    </span>
                  </span>
                </span>
                <span
                  className={`relative flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                    bonusTimeEnabled ? "bg-emerald-500" : "bg-zinc-700"
                  }`}
                >
                  <span
                    className={`ml-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform ${
                      bonusTimeEnabled ? "translate-x-4" : "translate-x-0.5"
                    }`}
                  />
                </span>
              </button>

              <div
                className={`flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 sm:min-w-[260px] ${
                  backspaceEnabled
                    ? "border-emerald-500/30 bg-emerald-500/10"
                    : "border-zinc-800 bg-[#12151a]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md ${
                      backspaceEnabled
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-zinc-800 text-zinc-500"
                    }`}
                  >
                    <Delete className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    <span className="block text-[10px] font-bold text-zinc-200">
                      Backspace
                    </span>
                    <span className="block text-[9px] text-zinc-500">
                      Corrections per test
                    </span>
                  </span>
                </span>
                <span className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="0"
                    max="9999"
                    step="1"
                    value={backspaceLimit ?? ""}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (value === "") {
                        onChangeBackspaceLimit(null);
                        return;
                      }
                      const parsed = Number(value);
                      if (
                        Number.isInteger(parsed) &&
                        parsed >= 0 &&
                        parsed <= 9999
                      ) {
                        onChangeBackspaceLimit(parsed);
                      }
                    }}
                    aria-label="Maximum backspace uses per test. Leave blank for unlimited."
                    placeholder="∞"
                    className="w-10 appearance-none rounded-md bg-zinc-700/60 px-1 text-center font-mono text-xs text-zinc-200 outline-none placeholder:text-zinc-400 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={onToggleBackspace}
                    aria-pressed={backspaceEnabled}
                    title={
                      backspaceEnabled
                        ? "Disable backspace corrections"
                        : "Enable backspace corrections"
                    }
                    className={`relative flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      backspaceEnabled ? "bg-emerald-500" : "bg-zinc-700"
                    }`}
                  >
                    <span
                      className={`ml-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform ${
                        backspaceEnabled
                          ? "translate-x-4"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </span>
            </div>

            </div>
          </div>

          {/* Profile-based recommendations */}
          <div className="mt-2 border-t border-zinc-800/80 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowRecommendedOnly((value) => !value)}
                  className={`px-2 py-1 rounded-md border text-[10px] font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                    showRecommendedOnly
                      ? "bg-emerald-600 text-white border-emerald-400"
                      : "bg-[#1e1e1e] text-zinc-300 border-zinc-700 hover:border-zinc-600"
                  }`}
                >
                  <UserRound className="w-3.5 h-3.5" />
                  Recommended for me
                </button>
                <span className="text-[9px] text-zinc-500">
                  Based on {recommendationProfile.currentWpm} WPM profile
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileSettings((value) => !value)}
                className="px-2 py-1 rounded-md border border-zinc-800 bg-[#1e1e1e] text-[10px] font-medium text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 cursor-pointer flex items-center gap-1"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Profile settings
              </button>
            </div>

            {showProfileSettings && (
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-4 gap-2 p-2 rounded-lg border border-zinc-800 bg-[#14171b]">
                <label className="text-[10px] text-zinc-400">
                  Current WPM
                  <input
                    type="number"
                    min={10}
                    max={MAX_TARGET_WPM}
                    value={recommendationProfile.currentWpm}
                    onChange={(e) =>
                      updateRecommendationProfile({
                        currentWpm: Math.min(
                          MAX_TARGET_WPM,
                          Math.max(10, Number(e.target.value) || 10),
                        ),
                      })
                    }
                    className="mt-1 w-full py-1 px-2 bg-[#1c1c1c] text-[11px] text-zinc-200 rounded-md border border-zinc-700 focus:outline-hidden focus:border-emerald-500"
                  />
                </label>
                <label className="text-[10px] text-zinc-400">
                  Preferred duration
                  <select
                    value={recommendationProfile.preferredDuration}
                    onChange={(e) =>
                      updateRecommendationProfile({
                        preferredDuration: e.target.value as TestDuration | "all",
                      })
                    }
                    className="mt-1 w-full py-1 px-2 bg-[#1c1c1c] text-[11px] text-zinc-200 rounded-md border border-zinc-700"
                  >
                    <option value="all">Any duration</option>
                    {DURATION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-[10px] text-zinc-400">
                  Preferred category
                  <select
                    value={recommendationProfile.preferredCategory}
                    onChange={(e) =>
                      updateRecommendationProfile({ preferredCategory: e.target.value })
                    }
                    className="mt-1 w-full py-1 px-2 bg-[#1c1c1c] text-[11px] text-zinc-200 rounded-md border border-zinc-700"
                  >
                    <option value="all">Any category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-[10px] text-zinc-400">
                  Difficulty
                  <select
                    value={recommendationProfile.preferredDifficulty}
                    onChange={(e) =>
                      updateRecommendationProfile({
                        preferredDifficulty: e.target.value as Difficulty,
                      })
                    }
                    className="mt-1 w-full py-1 px-2 bg-[#1c1c1c] text-[11px] text-zinc-200 rounded-md border border-zinc-700"
                  >
                    <option value="all">Any difficulty</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                    <option value="Expert">Expert</option>
                  </select>
                </label>
              </div>
            )}
          </div>

          {/* Search, Speed Tier & Category Controls */}
          <div className="mt-2 border-t border-zinc-800/80 pt-2 flex flex-col gap-1.5">
            {/* Search Input & Dropdowns Row */}
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-12">
              {/* Search Input */}
              <div className="sm:col-span-6 lg:col-span-5 relative">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search test title, keyword, or topic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1 bg-[#1c1c1c] text-[11px] text-zinc-200 placeholder-zinc-500 rounded-md border border-zinc-700 focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              {/* Exact WPM / Category Filter Dropdowns */}
              <div className="sm:col-span-6 lg:col-span-7 grid grid-cols-2 gap-1.5">
                <select
                  aria-label="Filter by exact speed"
                  value={selectedExactWpm}
                  onChange={(e) => {
                    const val =
                      e.target.value === "all" ? "all" : Number(e.target.value);
                    setSelectedExactWpm(val);
                    if (val !== "all") setSelectedSpeedTier("all");
                  }}
                  className="w-full py-1 px-2 bg-[#1c1c1c] text-[11px] text-zinc-300 rounded-md border border-zinc-700 focus:outline-hidden focus:border-emerald-500 cursor-pointer"
                >
                  <option value="all">
                    {availableTargetWpms.length > 0
                      ? `Any Speed (${availableTargetWpms[0]}-${availableTargetWpms[availableTargetWpms.length - 1]})`
                      : "Any Speed"}
                  </option>
                  {availableTargetWpms.map((w) => (
                    <option key={w} value={w}>
                      {w} WPM Target
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full py-1 px-2 bg-[#1c1c1c] text-[11px] text-zinc-300 rounded-md border border-zinc-700 focus:outline-hidden focus:border-emerald-500 cursor-pointer"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Speed Tier Quick Filter Pills (Smooth scroll on mobile) */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0 scrollbar-none">
              <span className="text-[10px] uppercase font-bold text-zinc-400 shrink-0 mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3 text-emerald-400" /> Tier:
              </span>
              {speedTierOptions.map((tier) => (
                <button
                  key={tier.id}
                  onClick={() => {
                    setSelectedSpeedTier(tier.id as SpeedTier);
                    setSelectedExactWpm("all");
                  }}
                  className={`px-2 py-0.5 text-[10px] font-medium rounded-md whitespace-nowrap border transition-all cursor-pointer shrink-0 ${
                    selectedSpeedTier === tier.id && selectedExactWpm === "all"
                      ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/50 font-semibold shadow-sm"
                      : "bg-[#1e1e1e] text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700"
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Test List */}
        <div className="flex min-h-0 w-full flex-1 flex-col gap-1.5 overflow-hidden">
          {/* Desktop Column Header Alignment Row */}
          <div className="hidden sm:flex lg:hidden px-3.5 py-2 bg-[#202020] border border-zinc-800 rounded-xl items-center text-[11px] font-semibold uppercase tracking-wider text-zinc-400 shrink-0">
            <div className="w-24 shrink-0 flex items-center gap-2">
              <span className="w-5 text-right">#</span>
              <span>Speed</span>
            </div>
            <div className="flex-1 min-w-[150px] px-2">Test Title</div>
            <div className="w-28 sm:w-36 shrink-0 hidden md:block px-2">
              Category
            </div>
            <div className="w-20 shrink-0 text-center flex items-center justify-center">
              Difficulty
            </div>
            <div className="w-20 shrink-0 text-right pr-2">Action</div>
          </div>

          {/* Test Items List */}
          <div className="min-h-0 flex-1 overflow-y-auto pr-1 lg:grid lg:grid-cols-2 lg:content-start lg:items-start lg:gap-1.5">
            {isLoadingTests ? (
              <div
                className="min-h-48 flex flex-col items-center justify-center gap-3 rounded-xl border border-zinc-800 bg-[#181b21] text-zinc-300"
                role="status"
                aria-live="polite"
              >
                <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
                <div className="text-center">
                  <p className="text-sm font-semibold text-zinc-200">
                    Preparing your typing tests
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Loading your local dataset. This only takes a moment.
                  </p>
                </div>
              </div>
            ) : datasetError ? (
              <div
                className="min-h-48 flex flex-col items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-[#181b21] px-5 text-center"
                role="alert"
              >
                <p className="text-sm font-semibold text-zinc-200">
                  Unable to prepare typing tests
                </p>
                <p className="text-xs text-zinc-500">{datasetError}</p>
              </div>
            ) : displayedTests.length === 0 ? (
              <div className="p-8 text-center bg-[#262626] rounded-xl border border-zinc-800 text-zinc-400">
                <p className="text-sm font-medium text-zinc-300">
                  No tests match your filter criteria.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedSpeedTier("all");
                    setSelectedExactWpm("all");
                    setSelectedCategory("all");
                  }}
                  className="mt-2 text-xs text-emerald-400 font-semibold hover:underline cursor-pointer"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              paginatedTests.map((test, idx) => {
                const wordCount = test.text.split(/\s+/).filter(Boolean).length;
                const itemIndex =
                  test.testNumber ||
                  (safePage - 1) * effectivePageSize + idx + 1;

                return (
                  <div key={test.id}>
                    {/* 1. Mobile Optimized Card Layout (< sm) */}
                    <div className="sm:hidden rounded-md border border-[#30343b] bg-[#181b21] p-2.5 shadow-sm hover:border-zinc-700 transition-all flex flex-col gap-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-zinc-500">
                            #{itemIndex}
                          </span>
                          <div className="px-2 py-0.5 bg-[#1e1e1e] rounded-md border border-zinc-800 text-center">
                            <span className="text-xs font-bold text-amber-400 font-mono">
                              {test.targetWpm} WPM
                            </span>
                          </div>
                          <span
                            className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border ${getDifficultyBadge(
                              test.difficulty,
                            )}`}
                          >
                            {test.difficulty}
                          </span>
                        </div>

                        {test.category && (
                          <span className="text-[10px] text-zinc-400 bg-[#1e1e1e] border border-zinc-800 px-2 py-0.5 rounded-md truncate max-w-[120px]">
                            {test.category}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="font-semibold text-zinc-100 text-sm leading-snug">
                          {test.title}
                        </h3>
                        <p className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1.5">
                          <FileText className="w-3 h-3 text-zinc-500" />
                          <span>{wordCount} words</span>
                          <span className="text-zinc-600">•</span>
                          <span>Target: {test.targetWpm} WPM</span>
                        </p>
                      </div>

                      <button
                        onClick={() => onStartPredefinedTest(test)}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-3 rounded-lg shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 min-h-[38px]"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start Typing Test</span>
                      </button>
                    </div>

                    {/* 2. Desktop / Tablet Row (>= sm) */}
                    <div className="hidden sm:flex rounded-md border border-[#30343b] bg-[#181b21] px-2.5 py-2 shadow-sm hover:border-zinc-700 hover:bg-[#1d2229] transition-all items-center group">
                      {/* Column 1: Index + Speed Badge */}
                      <div className="w-24 shrink-0 flex items-center gap-2">
                        <span className="text-xs font-mono font-semibold text-zinc-400 w-5 shrink-0 text-right">
                          {itemIndex}.
                        </span>
                        <div className="px-2 py-1 bg-[#1e1e1e] group-hover:bg-[#181818] rounded-lg border border-zinc-800 group-hover:border-zinc-700 text-center min-w-[54px] transition-colors">
                          <span className="text-sm font-bold text-amber-400 font-mono block leading-none">
                            {test.targetWpm}
                          </span>
                          <span className="text-[9px] font-medium text-zinc-400 uppercase leading-none block mt-0.5">
                            WPM
                          </span>
                        </div>
                      </div>

                      {/* Column 2: Test Title & Word Count */}
                      <div className="flex-1 min-w-[150px] px-2 space-y-0.5">
                        <h3 className="font-semibold text-zinc-100 text-sm truncate group-hover:text-emerald-300 transition-colors">
                          {test.title}
                        </h3>
                        <div className="flex items-center gap-2 text-[11px] text-zinc-400 font-medium">
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3 text-zinc-400" />
                            <strong className="text-zinc-300 font-semibold">
                              {wordCount}
                            </strong>{" "}
                            words ({test.targetWpm} WPM target)
                          </span>
                        </div>
                      </div>

                      {/* Column 3: Category */}
                      <div className="w-28 sm:w-36 shrink-0 hidden md:flex items-center px-2">
                        {test.category ? (
                          <span className="text-xs text-zinc-300 font-medium bg-[#1e1e1e] border border-zinc-800 px-2 py-0.5 rounded-md truncate max-w-full">
                            {test.category}
                          </span>
                        ) : (
                          <span className="text-xs text-zinc-400">—</span>
                        )}
                      </div>

                      {/* Column 4: Difficulty Level */}
                      <div className="w-20 shrink-0 flex items-center justify-center">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${getDifficultyBadge(
                            test.difficulty,
                          )}`}
                        >
                          {test.difficulty}
                        </span>
                      </div>

                      {/* Column 5: Action Button */}
                      <div className="w-20 shrink-0 flex items-center justify-end">
                        <button
                          onClick={() => onStartPredefinedTest(test)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] py-1.5 px-3 rounded-md shadow-xs transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Start</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Bottom Pagination Controls */}
        {renderPaginationControls()}

        {/* Editorial content is intentionally omitted from the viewport dashboard. */}
      </div>
    </div>
  );
};
