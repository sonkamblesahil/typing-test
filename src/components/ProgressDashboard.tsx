import React, { useMemo, useState } from "react";
import { TestResult, DifficultyLevel } from "../types";
import { getStoredHistory, clearAllTypingData } from "../utils/storage";
import {
  Trophy,
  Zap,
  CheckCircle2,
  XCircle,
  Search,
  RotateCcw,
  Award,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Flame,
  Target,
  Clock,
} from "lucide-react";

interface ProgressDashboardProps {
  onStartNewTest: () => void;
  onClearHistory?: () => void;
  onClaimCertificate?: (result: TestResult) => void;
  onNavigateToCertificates?: () => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  const remaining = mins % 60;
  return `${hours}h ${remaining}m`;
};

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  onStartNewTest,
  onClearHistory,
  onClaimCertificate,
  onNavigateToCertificates,
}) => {
  const [history, setHistory] = useState<TestResult[]>(() =>
    getStoredHistory(),
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [selectedDurationFilter, setSelectedDurationFilter] = useState<
    number | "all"
  >("all");

  // Real month calendar. Clicking arrows changes the visible month.
  const [activityEndDate, setActivityEndDate] = useState(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  });

  const activity = useMemo(() => {
    const map = new Map<string, number>();
    history.forEach((result) => {
      const key = dateKey(new Date(result.timestamp));
      map.set(key, (map.get(key) || 0) + 1);
    });
    return map;
  }, [history]);

  const activityDays = useMemo(() => {
    const end = new Date(activityEndDate);
    end.setHours(0, 0, 0, 0);

    // GitHub-style: show the most recent 52 weeks, Sunday -> Saturday.
    const start = new Date(end);
    start.setDate(start.getDate() - 364);
    start.setDate(start.getDate() - start.getDay());

    const days: Array<{ date: Date; count: number }> = [];
    const cursor = new Date(start);

    while (cursor <= end) {
      days.push({
        date: new Date(cursor),
        count: activity.get(dateKey(cursor)) || 0,
      });
      cursor.setDate(cursor.getDate() + 1);
    }

    return days;
  }, [activityEndDate, activity]);

  const activityWeeks = useMemo(() => {
    const weeks: Array<Array<{ date: Date; count: number }>> = [];
    for (let i = 0; i < activityDays.length; i += 7) {
      weeks.push(activityDays.slice(i, i + 7));
    }
    return weeks;
  }, [activityDays]);

  const activityMonthLabels = useMemo(() => {
    const labels: Array<{ text: string; week: number }> = [];
    let lastMonth = -1;

    activityWeeks.forEach((week, weekIndex) => {
      const first = week[0]?.date;
      if (!first) return;

      const month = first.getMonth();
      if (month !== lastMonth) {
        labels.push({
          text: first.toLocaleDateString(undefined, { month: "short" }),
          week: weekIndex,
        });
        lastMonth = month;
      }
    });

    return labels;
  }, [activityWeeks]);

  const shiftActivityWindow = (weeks: number) => {
    setActivityEndDate((current) => {
      const next = new Date(current);
      next.setDate(next.getDate() + weeks * 7);
      return next;
    });
  };

  const streaks = useMemo(() => {
    const active = new Set(activity.keys());
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let currentStreak = 0;
    const cursor = new Date(today);

    while (active.has(dateKey(cursor))) {
      currentStreak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    const sorted = [...active].sort();
    let longest = 0;
    let running = 0;
    let previous: Date | null = null;

    sorted.forEach((key) => {
      const current = new Date(`${key}T00:00:00`);
      if (previous) {
        const diff = Math.round(
          (current.getTime() - previous.getTime()) / 86400000,
        );
        running = diff === 1 ? running + 1 : 1;
      } else {
        running = 1;
      }
      longest = Math.max(longest, running);
      previous = current;
    });

    return { current: currentStreak, longest };
  }, [activity]);

  const overallStats = useMemo(() => {
    const totalTests = history.length;
    if (!totalTests) {
      return {
        totalTests: 0,
        achievedCount: 0,
        achievedRate: 0,
        highestWpm: 0,
        avgWpm: 0,
        avgAccuracy: 0,
        totalTimeSeconds: 0,
      };
    }

    const achievedCount = history.filter((h) => h.targetAchieved).length;
    return {
      totalTests,
      achievedCount,
      achievedRate: Math.round((achievedCount / totalTests) * 100),
      highestWpm: Math.max(...history.map((h) => h.wpm)),
      avgWpm: Math.round(
        history.reduce((sum, h) => sum + h.wpm, 0) / totalTests,
      ),
      avgAccuracy:
        Math.round(
          (history.reduce((sum, h) => sum + h.accuracy, 0) / totalTests) * 10,
        ) / 10,
      totalTimeSeconds: history.reduce(
        (sum, h) => sum + (h.timeSpentSeconds || h.durationSeconds),
        0,
      ),
    };
  }, [history]);

  const difficultyBreakdown = useMemo(() => {
    const levels: DifficultyLevel[] = ["Easy", "Medium", "Hard", "Expert"];

    return levels.map((level) => {
      const tests = history.filter((h) => {
        if (h.difficulty) return h.difficulty === level;
        const target = h.targetWpm || 0;
        if (level === "Easy") return target < 45;
        if (level === "Medium") return target >= 45 && target <= 70;
        if (level === "Hard") return target > 70 && target <= 95;
        return target > 95;
      });

      const solved = tests.filter((h) => h.targetAchieved).length;
      return {
        level,
        solved,
        total: tests.length,
        rate: tests.length ? Math.round((solved / tests.length) * 100) : 0,
        best: tests.length ? Math.max(...tests.map((h) => h.wpm)) : 0,
      };
    });
  }, [history]);

  const groupedReports = useMemo(() => {
    const groups = new Map<string, TestResult[]>();

    history.forEach((result) => {
      const key = `${result.testTitle}__${result.durationSeconds}__${result.targetWpm || 0}`;
      const existing = groups.get(key) || [];
      existing.push(result);
      groups.set(key, existing);
    });

    return [...groups.values()].map((attempts) => ({
      title: attempts[0].testTitle,
      difficulty: attempts[0].difficulty,
      durationSeconds: attempts[0].durationSeconds,
      targetWpm: attempts[0].targetWpm,
      attempts: attempts.length,
      bestWpm: Math.max(...attempts.map((a) => a.wpm)),
      avgWpm: Math.round(
        attempts.reduce((sum, a) => sum + a.wpm, 0) / attempts.length,
      ),
      accuracy:
        Math.round(
          (attempts.reduce((sum, a) => sum + a.accuracy, 0) / attempts.length) *
            10,
        ) / 10,
      successRate: Math.round(
        (attempts.filter((a) => a.targetAchieved).length / attempts.length) *
          100,
      ),
    }));
  }, [history]);

  const filteredHistory = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return history.filter((item) => {
      const matchesSearch =
        !query ||
        item.testTitle.toLowerCase().includes(query) ||
        item.category?.toLowerCase().includes(query);

      const matchesDifficulty =
        selectedDifficulty === "all" ||
        item.difficulty === selectedDifficulty ||
        (!item.difficulty &&
          selectedDifficulty === "Easy" &&
          (item.targetWpm || 0) < 45);

      const matchesDuration =
        selectedDurationFilter === "all" ||
        item.durationSeconds === selectedDurationFilter;

      return matchesSearch && matchesDifficulty && matchesDuration;
    });
  }, [history, searchQuery, selectedDifficulty, selectedDurationFilter]);

  const bestQualifyingResult = useMemo(() => {
    const eligible = history.filter(
      (h) =>
        !h.isMatchFailed &&
        h.accuracy >= 85 &&
        (h.durationSeconds >= 60 || (h.timeSpentSeconds || 0) >= 60),
    );
    return eligible.length
      ? [...eligible].sort((a, b) => b.wpm - a.wpm)[0]
      : null;
  }, [history]);

  const resetHistory = () => {
    if (!window.confirm("Reset all typing statistics and submission history?"))
      return;
    clearAllTypingData();
    setHistory([]);
    onClearHistory?.();
  };

  const intensityClass = (count: number) => {
    if (!count) return "bg-[#242424]";
    if (count === 1) return "bg-emerald-950";
    if (count <= 3) return "bg-emerald-800";
    if (count <= 5) return "bg-emerald-600";
    return "bg-emerald-400";
  };

  const difficultyColor: Record<string, string> = {
    Easy: "#3ecf8e",
    Medium: "#f2b84b",
    Hard: "#f2716a",
    Expert: "#b38cf2",
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#131313] text-[#e8e8e6]">
      {/* Header */}
      <header className="flex w-full flex-col gap-4 border-b border-[#262626] px-6 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-12">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[#ffa116]/12 text-[#ffa116]">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight">
              Typing progress
            </h1>
            <p className="text-sm text-[#7a7a7a]">
              Speed, accuracy, and practice history
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onStartNewTest}
            className="inline-flex items-center gap-2 rounded-md bg-[#ffa116] px-4 py-2 text-sm font-semibold text-black transition hover:bg-[#ffb13b]"
          >
            <Zap className="h-4 w-4 fill-current" />
            Start test
          </button>

          {history.length > 0 && (
            <button
              onClick={resetHistory}
              title="Reset history"
              className="inline-flex items-center gap-2 rounded-md border border-[#2e2e2e] px-3 py-2 text-sm text-[#8a8a8a] transition hover:border-rose-900 hover:text-rose-400"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </header>

      {history.length === 0 ? (
        <main className="flex flex-1 items-center justify-center px-6">
          <div className="max-w-md text-center">
            <Award className="mx-auto mb-4 h-10 w-10 text-[#4a4a4a]" />
            <h2 className="mb-1 text-lg font-semibold">No submissions yet</h2>
            <p className="mb-5 text-sm text-[#7a7a7a]">
              Complete your first typing test and your progress calendar and
              statistics will appear here.
            </p>
            <button
              onClick={onStartNewTest}
              className="rounded-md bg-[#ffa116] px-4 py-2 text-sm font-semibold text-black hover:bg-[#ffb13b]"
            >
              Take your first test
            </button>
          </div>
        </main>
      ) : (
        <main className="w-full flex-1 px-6 py-6 lg:px-12 lg:py-8">
          {/* Hero stat row: one lead metric + supporting figures */}
          <section className="grid w-full gap-px overflow-hidden rounded-lg border border-[#262626] bg-[#262626] lg:grid-cols-[1.3fr_repeat(5,1fr)]">
            <div className="bg-[#1a1a1a] p-5">
              <p className="text-sm text-[#7a7a7a]">Best WPM</p>
              <p className="mt-2 font-mono text-5xl font-semibold text-[#ffa116]">
                {overallStats.highestWpm}
              </p>
              <p className="mt-2 text-xs text-[#5f5f5f]">
                across {overallStats.totalTests} test
                {overallStats.totalTests === 1 ? "" : "s"}
              </p>
            </div>

            {[
              ["Avg WPM", overallStats.avgWpm, ""],
              ["Accuracy", overallStats.avgAccuracy, "%"],
              [
                "Goals met",
                overallStats.achievedCount,
                `${overallStats.achievedRate}%`,
              ],
              ["Tests taken", overallStats.totalTests, ""],
              [
                "Practice time",
                formatDuration(overallStats.totalTimeSeconds),
                "",
              ],
            ].map(([label, value, suffix]) => (
              <div key={String(label)} className="bg-[#1a1a1a] p-5">
                <p className="text-sm text-[#7a7a7a]">{label}</p>
                <p className="mt-2 font-mono text-2xl font-semibold text-[#e8e8e6]">
                  {value}
                  {suffix ? (
                    <span className="ml-1 text-sm text-[#5f5f5f]">
                      {suffix}
                    </span>
                  ) : null}
                </p>
              </div>
            ))}
          </section>

          {/* Activity + streak */}
          <section className="mt-6 grid w-full gap-6 xl:grid-cols-[1fr_300px]">
            <div className="rounded-lg border border-[#262626] bg-[#1a1a1a] p-5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold">Activity</h2>
                  <p className="text-xs text-[#7a7a7a]">
                    {activity.size} active day{activity.size === 1 ? "" : "s"}{" "}
                    in the last year
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => shiftActivityWindow(-52)}
                    className="rounded p-1.5 text-[#7a7a7a] hover:bg-[#262626] hover:text-[#e8e8e6]"
                    aria-label="Previous year"
                    title="Previous year"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => shiftActivityWindow(52)}
                    className="rounded p-1.5 text-[#7a7a7a] hover:bg-[#262626] hover:text-[#e8e8e6]"
                    aria-label="Next year"
                    title="Next year"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="w-full overflow-x-auto pb-1">
                <div className="min-w-[760px]">
                  <div className="relative ml-8 mb-1 h-4 text-[10px] text-[#7a7a7a]">
                    {activityMonthLabels.map((label, index) => (
                      <span
                        key={`${label.text}-${index}`}
                        className="absolute inline-block whitespace-nowrap bg-[#1a1a1a] px-1 leading-4"
                        style={{ left: `${label.week * 14 + 2}px` }}
                      >
                        {label.text}
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-1">
                    <div className="grid w-7 shrink-0 grid-rows-7 gap-1 text-[9px] text-[#5f5f5f]">
                      <span />
                      <span className="flex items-center">Mon</span>
                      <span />
                      <span className="flex items-center">Wed</span>
                      <span />
                      <span className="flex items-center">Fri</span>
                      <span />
                    </div>

                    <div className="flex gap-1">
                      {activityWeeks.map((week, weekIndex) => (
                        <div
                          key={weekIndex}
                          className="grid w-3 grid-rows-7 gap-1"
                        >
                          {Array.from({ length: 7 }, (_, dayIndex) => {
                            const item = week[dayIndex];
                            if (!item)
                              return (
                                <span key={dayIndex} className="h-3 w-3" />
                              );
                            return (
                              <span
                                key={item.date.toISOString()}
                                title={`${item.date.toLocaleDateString(
                                  undefined,
                                  {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  },
                                )}: ${item.count} test${item.count === 1 ? "" : "s"}`}
                                className={`h-3 w-3 rounded-[2px] ${intensityClass(item.count)} transition hover:ring-1 hover:ring-[#6a6a6a]`}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-1 text-[10px] text-[#7a7a7a]">
                <span className="mr-1">Less</span>
                {[0, 1, 3, 5].map((level) => (
                  <span
                    key={level}
                    className={`h-3 w-3 rounded-[2px] ${intensityClass(level)}`}
                  />
                ))}
                <span className="ml-1">More</span>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="rounded-lg border border-[#262626] bg-[#1a1a1a] p-5">
                <div className="flex items-center gap-2 text-[#ffa116]">
                  <Flame className="h-4 w-4" />
                  <span className="text-sm text-[#7a7a7a]">Current streak</span>
                </div>
                <p className="mt-2 font-mono text-4xl font-bold text-[#e8e8e6]">
                  {streaks.current}
                  <span className="ml-1 text-sm font-normal text-[#7a7a7a]">
                    days
                  </span>
                </p>
              </div>

              <div className="rounded-lg border border-[#262626] bg-[#1a1a1a] p-5">
                <div className="flex items-center gap-2 text-[#7a7a7a]">
                  <CalendarDays className="h-4 w-4" />
                  <span className="text-sm">Longest streak</span>
                </div>
                <p className="mt-2 font-mono text-2xl font-semibold text-[#e8e8e6]">
                  {streaks.longest}
                  <span className="ml-1 text-sm font-normal text-[#7a7a7a]">
                    days
                  </span>
                </p>
              </div>
            </div>
          </section>

          {/* Difficulty */}
          <section className="mt-6 w-full rounded-lg border border-[#262626] bg-[#1a1a1a]">
            <div className="border-b border-[#262626] px-5 py-4">
              <h2 className="font-semibold">Difficulty</h2>
            </div>

            <div className="grid divide-y divide-[#262626] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
              {difficultyBreakdown.map((item) => (
                <div key={item.level} className="p-5">
                  <div className="flex items-center justify-between">
                    <span
                      className="text-sm font-semibold"
                      style={{ color: difficultyColor[item.level] }}
                    >
                      {item.level}
                    </span>
                    <span className="font-mono text-xs text-[#7a7a7a]">
                      {item.solved}/{item.total}
                    </span>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#262626]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${item.rate}%`,
                        backgroundColor: difficultyColor[item.level],
                      }}
                    />
                  </div>

                  <div className="mt-3 flex justify-between text-xs">
                    <span className="text-[#7a7a7a]">{item.rate}% success</span>
                    <span className="font-mono text-[#c6c6c6]">
                      {item.best ? `${item.best} WPM` : "—"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Certificate */}
          {bestQualifyingResult && onClaimCertificate && (
            <section className="mt-6 flex w-full flex-col gap-3 rounded-lg border border-[#3a2f18] bg-[#ffa116]/5 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Target className="mt-0.5 h-5 w-5 shrink-0 text-[#ffa116]" />
                <div>
                  <p className="text-sm font-semibold text-[#e8e8e6]">
                    Certificate unlocked
                  </p>
                  <p className="mt-0.5 text-sm text-[#a8a8a8]">
                    Your best qualifying run: {bestQualifyingResult.wpm} WPM at{" "}
                    {bestQualifyingResult.accuracy}% accuracy
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onClaimCertificate(bestQualifyingResult)}
                  className="rounded-md bg-[#ffa116] px-3 py-2 text-xs font-semibold text-black hover:bg-[#ffb13b]"
                >
                  Issue certificate
                </button>
                {onNavigateToCertificates && (
                  <button
                    onClick={onNavigateToCertificates}
                    className="rounded-md border border-[#2e2e2e] px-3 py-2 text-xs text-[#c6c6c6] hover:bg-[#262626]"
                  >
                    View certificates
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Test performance */}
          <section className="mt-6 w-full rounded-lg border border-[#262626] bg-[#1a1a1a]">
            <div className="flex items-center justify-between border-b border-[#262626] px-5 py-4">
              <h2 className="font-semibold">Test performance</h2>
              <span className="text-xs text-[#7a7a7a]">
                {groupedReports.length} tests
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#1e1e1e] text-xs text-[#7a7a7a]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Test</th>
                    <th className="px-5 py-3 font-medium">Attempts</th>
                    <th className="px-5 py-3 font-medium">Best WPM</th>
                    <th className="px-5 py-3 font-medium">Avg WPM</th>
                    <th className="px-5 py-3 font-medium">Accuracy</th>
                    <th className="px-5 py-3 font-medium">Success</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#262626]">
                  {groupedReports.map((report) => (
                    <tr
                      key={`${report.title}-${report.durationSeconds}-${report.targetWpm}`}
                      className="hover:bg-[#1f1f1f]"
                    >
                      <td className="px-5 py-3">
                        <div className="font-medium text-[#e8e8e6]">
                          {report.title}
                        </div>
                        <div className="mt-0.5 text-xs text-[#5f5f5f]">
                          {report.durationSeconds / 60}m
                          {report.difficulty ? ` · ${report.difficulty}` : ""}
                        </div>
                      </td>
                      <td className="px-5 py-3 font-mono text-[#a8a8a8]">
                        {report.attempts}
                      </td>
                      <td className="px-5 py-3 font-mono font-semibold text-emerald-400">
                        {report.bestWpm}
                      </td>
                      <td className="px-5 py-3 font-mono text-[#c6c6c6]">
                        {report.avgWpm}
                      </td>
                      <td className="px-5 py-3 font-mono text-[#c6c6c6]">
                        {report.accuracy}%
                      </td>
                      <td className="px-5 py-3 font-mono text-[#c6c6c6]">
                        {report.successRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Submission history */}
          <section className="mt-6 mb-6 w-full rounded-lg border border-[#262626] bg-[#1a1a1a]">
            <div className="flex flex-col gap-3 border-b border-[#262626] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-semibold">Submission history</h2>
                <p className="text-xs text-[#7a7a7a]">
                  Showing {filteredHistory.length} of {history.length}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5f5f5f]" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tests"
                    className="h-8 w-44 rounded-md border border-[#2e2e2e] bg-[#131313] pl-8 pr-2 text-xs text-[#e8e8e6] outline-none focus:border-[#ffa116]"
                  />
                </div>

                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="h-8 rounded-md border border-[#2e2e2e] bg-[#131313] px-2 text-xs text-[#c6c6c6] outline-none focus:border-[#ffa116]"
                >
                  <option value="all">All levels</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Expert">Expert</option>
                </select>

                <select
                  value={selectedDurationFilter}
                  onChange={(e) =>
                    setSelectedDurationFilter(
                      e.target.value === "all" ? "all" : Number(e.target.value),
                    )
                  }
                  className="h-8 rounded-md border border-[#2e2e2e] bg-[#131313] px-2 text-xs text-[#c6c6c6] outline-none focus:border-[#ffa116]"
                >
                  <option value="all">All durations</option>
                  <option value="60">1 min</option>
                  <option value="300">5 mins</option>
                  <option value="600">10 mins</option>
                  <option value="900">15 mins</option>
                  <option value="1200">20 mins</option>
                  <option value="1800">30 mins</option>
                </select>
              </div>
            </div>

            {filteredHistory.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[#7a7a7a]">
                No matching submissions.
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#1e1e1e] text-xs text-[#7a7a7a]">
                    <tr>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium">Test</th>
                      <th className="px-5 py-3 font-medium">Speed</th>
                      <th className="px-5 py-3 font-medium">Accuracy</th>
                      <th className="px-5 py-3 font-medium">Errors</th>
                      <th className="px-5 py-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#262626]">
                    {filteredHistory.map((result, index) => {
                      const passed = result.targetAchieved;
                      return (
                        <tr
                          key={`${result.id || "result"}-${index}`}
                          className="hover:bg-[#1f1f1f]"
                        >
                          <td className="px-5 py-3">
                            {result.isMatchFailed ? (
                              <span className="inline-flex items-center gap-1.5 text-xs text-rose-400">
                                <XCircle className="h-3.5 w-3.5" />
                                Failed
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs ${
                                  passed ? "text-emerald-400" : "text-amber-400"
                                }`}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {passed ? "Passed" : "Completed"}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3">
                            <div className="font-medium text-[#e8e8e6]">
                              {result.testTitle}
                            </div>
                            <div className="text-xs text-[#5f5f5f]">
                              {result.durationSeconds / 60}m
                              {result.targetWpm
                                ? ` · target ${result.targetWpm} WPM`
                                : ""}
                            </div>
                          </td>
                          <td
                            className={`px-5 py-3 font-mono font-semibold ${
                              passed ? "text-emerald-400" : "text-[#c6c6c6]"
                            }`}
                          >
                            {result.wpm} WPM
                          </td>
                          <td className="px-5 py-3 font-mono text-[#c6c6c6]">
                            {result.accuracy}%
                          </td>
                          <td className="px-5 py-3 font-mono text-[#5f5f5f]">
                            {result.errorChars}
                          </td>
                          <td className="px-5 py-3 text-xs text-[#7a7a7a]">
                            {new Date(result.timestamp).toLocaleDateString(
                              undefined,
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      )}
    </div>
  );
};
