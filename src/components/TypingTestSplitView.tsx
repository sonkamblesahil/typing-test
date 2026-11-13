import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import {
  TestResult,
  DifficultyLevel,
  TypingFontStyle,
} from "../types";

import {
  calculateCharacterWPM,
  calculateRawWPM,
  calculateAccuracy,
  formatTimeRemaining,
  getRelaxedDurationSeconds,
  getBonusSeconds,
} from "../utils/calculations";
import { computeWordEvaluation } from "../utils/alignment";

import { soundFx } from "../utils/sound";

import {
  ArrowLeft,
  Clock,
  Zap,
  Target,
  ZoomIn,
  ZoomOut,
  Type,
  GripVertical,
  CheckCircle2,
  XCircle,
  RotateCcw,
  BarChart2,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Pause,
  Play,
  AlertTriangle,
  Delete,
} from "lucide-react";

interface TypingTestSplitViewProps {
  testId: string;
  testTitle: string;
  category?: string;
  difficulty?: DifficultyLevel;
  testText: string;
  durationSeconds: number;
  bonusTimeEnabled?: boolean;
  backspaceEnabled: boolean;
  backspaceLimit: number | null;
  fontStyle: TypingFontStyle;
  onChangeFontStyle: (fontStyle: TypingFontStyle) => void;
  targetWpm?: number;
  isCustom?: boolean;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  onFinishTest: (result: TestResult) => void;
  onBackToSelection: () => void;
  onNextChapter?: () => void;
  onNavigateToProgress?: () => void;
}

const FONT_SIZES = [
  {
    label: "S",
    sizeClass: "text-base leading-relaxed",
    px: "16px",
  },
  {
    label: "M",
    sizeClass: "text-lg leading-loose",
    px: "18px",
  },
  {
    label: "L",
    sizeClass: "text-xl leading-loose",
    px: "20px",
  },
  {
    label: "XL",
    sizeClass: "text-2xl leading-loose",
    px: "24px",
  },
];

const countTypedCharacters = (input: string): number => {
  // WPM measures typing throughput, not positional matches against the
  // reference. Accuracy is calculated separately by computeWordEvaluation.
  // Array.from counts Unicode code points rather than UTF-16 code units.
  return Array.from(input).length;
};

/*
 * ============================================================
 * VISUAL HIGHLIGHTING ONLY
 * ============================================================
 *
 * This does NOT affect:
 * - WPM
 * - Raw WPM
 * - Accuracy
 * - pass/fail logic
 * - 80% validation
 *
 * It is used only to make the result highlighting visually
 * intelligent when the user inserts/deletes a character.
 *
 * Example:
 *
 * Reference:
 *   another until spring
 *
 * Typed:
 *   annother until spring
 *
 * OLD:
 *   annother until spring
 *      ^^^^^^^^^^^^^^^^^
 *
 * NEW:
 *   annother until spring
 *      ^
 *
 * The extra "n" is highlighted while the rest is realigned.
 */

type HighlightToken =
  | {
      type: "correct";
      char: string;
    }
  | {
      type: "error";
      char: string;
    }
  | {
      type: "skipped";
      char: string;
    };

const buildHighlightTokens = (
  reference: string,
  typed: string,
): HighlightToken[] => {
  const referenceLength = reference.length;
  const typedLength = typed.length;

  /*
   * Levenshtein distance table.
   *
   * This is strictly for DISPLAY.
   */
  const dp: number[][] = Array.from(
    {
      length: referenceLength + 1,
    },
    () => new Array(typedLength + 1).fill(0),
  );

  for (let i = 0; i <= referenceLength; i++) {
    dp[i][0] = i;
  }

  for (let j = 0; j <= typedLength; j++) {
    dp[0][j] = j;
  }

  for (let i = 1; i <= referenceLength; i++) {
    for (let j = 1; j <= typedLength; j++) {
      if (reference[i - 1] === typed[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        const substitution =
          dp[i - 1][j - 1] + 1;

        const insertion =
          dp[i][j - 1] + 1;

        const deletion =
          dp[i - 1][j] + 1;

        dp[i][j] = Math.min(
          substitution,
          insertion,
          deletion,
        );
      }
    }
  }

  const reversedTokens: HighlightToken[] = [];

  let i = referenceLength;
  let j = typedLength;

  while (i > 0 || j > 0) {
    /*
     * Exact match.
     */
    if (
      i > 0 &&
      j > 0 &&
      reference[i - 1] === typed[j - 1]
    ) {
      reversedTokens.push({
        type: "correct",
        char: typed[j - 1],
      });

      i--;
      j--;

      continue;
    }

    /*
     * Substitution.
     *
     * Example:
     *
     * Reference: "hello"
     * Typed:     "hallo"
     *
     * Only "a" is marked as an error.
     */
    if (
      i > 0 &&
      j > 0 &&
      dp[i][j] ===
        dp[i - 1][j - 1] + 1
    ) {
      reversedTokens.push({
        type: "error",
        char: typed[j - 1],
      });

      i--;
      j--;

      continue;
    }

    /*
     * Insertion / extra typed character.
     *
     * Example:
     *
     * Reference: "another"
     * Typed:     "annother"
     *
     * The extra "n" is marked as the error.
     */
    if (
      j > 0 &&
      dp[i][j] === dp[i][j - 1] + 1
    ) {
      reversedTokens.push({
        type: "error",
        char: typed[j - 1],
      });

      j--;

      continue;
    }

    /*
     * Deletion / skipped reference character.
     *
     * There is no typed character to highlight, so we render
     * the missing reference character as a skipped character.
     */
    if (i > 0) {
      reversedTokens.push({
        type: "skipped",
        char: reference[i - 1],
      });

      i--;

      continue;
    }
  }

  return reversedTokens.reverse();
};

export const TypingTestSplitView: React.FC<
  TypingTestSplitViewProps
> = ({
  testId,
  testTitle,
  category,
  difficulty,
  testText,
  durationSeconds,
  bonusTimeEnabled = true,
  backspaceEnabled,
  backspaceLimit,
  fontStyle,
  onChangeFontStyle,
  targetWpm,
  isCustom,
  soundEnabled = true,
  onToggleSound,
  onFinishTest,
  onBackToSelection,
  onNextChapter,
  onNavigateToProgress,
}) => {
  const bonusSeconds = getBonusSeconds(durationSeconds);
  const totalAllowedSeconds = bonusTimeEnabled
    ? getRelaxedDurationSeconds(durationSeconds)
    : durationSeconds;

  const [inputBuffer, setInputBuffer] =
    useState<string>("");

  const [isStarted, setIsStarted] =
    useState<boolean>(false);

  const [isPaused, setIsPaused] =
    useState<boolean>(false);

  const [isFinished, setIsFinished] =
    useState<boolean>(false);

  const [timeLeft, setTimeLeft] =
    useState<number>(totalAllowedSeconds);

  const [elapsedSeconds, setElapsedSeconds] =
    useState<number>(0);

  const [backspacesRemaining, setBackspacesRemaining] =
    useState<number | null>(
      () => backspaceLimit,
    );

  const [fontSizeIndex, setFontSizeIndex] =
    useState<number>(1);

  const [inlineResult, setInlineResult] =
    useState<TestResult | null>(null);

  const [isConsoleCollapsed, setIsConsoleCollapsed] =
    useState<boolean>(false);

  const [showSubmitConfirm, setShowSubmitConfirm] =
    useState<boolean>(false);

  const [typedContentScrollTop, setTypedContentScrollTop] =
    useState<number>(0);

  /*
   * Custom user-adjustable split width percentage.
   */
  const [splitPercentage, setSplitPercentage] =
    useState<number>(() => {
      try {
        const saved = localStorage.getItem(
          "typing_split_ratio",
        );

        if (saved) {
          const parsed = Number(saved);

          if (
            !isNaN(parsed) &&
            parsed >= 25 &&
            parsed <= 75
          ) {
            return parsed;
          }
        }
      } catch {
        // Ignore localStorage errors.
      }

      return 50;
    });

  const [isDragging, setIsDragging] =
    useState<boolean>(false);

  useEffect(() => {
    setBackspacesRemaining(backspaceLimit);
  }, [backspaceLimit]);

  const splitWorkspaceRef =
    useRef<HTMLDivElement>(null);

  const textareaRef =
    useRef<HTMLTextAreaElement>(null);

  const typedContentRef =
    useRef<HTMLDivElement>(null);

  const passageContainerRef =
    useRef<HTMLDivElement>(null);

  const currentCharRef =
    useRef<HTMLSpanElement>(null);

  const timerStartTimeRef =
    useRef<number | null>(null);

  const totalPausedDurationMsRef =
    useRef<number>(0);

  const pauseStartTimestampRef =
    useRef<number | null>(null);

  const timerIdRef =
    useRef<number | null>(null);

  const finishedRef =
    useRef<boolean>(false);

  /*
   * ============================================================
   * DRAGGING LISTENER
   * ============================================================
   */

  useEffect(() => {
    const handlePointerMove = (
      e: MouseEvent | TouchEvent,
    ) => {
      if (
        !isDragging ||
        !splitWorkspaceRef.current
      ) {
        return;
      }

      const clientX =
        "touches" in e
          ? e.touches[0].clientX
          : (e as MouseEvent).clientX;

      const rect =
        splitWorkspaceRef.current.getBoundingClientRect();

      const rawPercent =
        ((clientX - rect.left) / rect.width) * 100;

      const clamped = Math.min(
        75,
        Math.max(25, Math.round(rawPercent)),
      );

      setSplitPercentage(clamped);
    };

    const handlePointerUp = () => {
      if (isDragging) {
        setIsDragging(false);

        try {
          localStorage.setItem(
            "typing_split_ratio",
            String(splitPercentage),
          );
        } catch {
          // Ignore localStorage errors.
        }
      }
    };

    if (isDragging) {
      window.addEventListener(
        "mousemove",
        handlePointerMove,
      );

      window.addEventListener(
        "mouseup",
        handlePointerUp,
      );

      window.addEventListener(
        "touchmove",
        handlePointerMove,
      );

      window.addEventListener(
        "touchend",
        handlePointerUp,
      );
    }

    return () => {
      window.removeEventListener(
        "mousemove",
        handlePointerMove,
      );

      window.removeEventListener(
        "mouseup",
        handlePointerUp,
      );

      window.removeEventListener(
        "touchmove",
        handlePointerMove,
      );

      window.removeEventListener(
        "touchend",
        handlePointerUp,
      );
    };
  }, [
    isDragging,
    splitPercentage,
  ]);

  /*
   * ============================================================
   * AUTO-SCROLL REFERENCE
   * ============================================================
   */

  useEffect(() => {
    if (
      currentCharRef.current &&
      passageContainerRef.current
    ) {
      const container =
        passageContainerRef.current;

      const charEl =
        currentCharRef.current;

      const containerRect =
        container.getBoundingClientRect();

      const charRect =
        charEl.getBoundingClientRect();

      const offsetTop =
        charRect.top - containerRect.top;

      const targetMidPoint =
        container.clientHeight * 0.4;

      if (
        offsetTop > targetMidPoint + 40 ||
        offsetTop < 30
      ) {
        const scrollDelta =
          offsetTop - targetMidPoint;

        container.scrollBy({
          top: scrollDelta,
          behavior: "smooth",
        });
      }
    }
  }, [inputBuffer]);

  /*
   * ============================================================
   * NET ELAPSED TIME
   * ============================================================
   */

  const getNetElapsedTimeSeconds =
    useCallback(() => {
      if (!timerStartTimeRef.current) {
        return durationSeconds;
      }

      const now = Date.now();

      let currentPauseExtra = 0;

      if (pauseStartTimestampRef.current) {
        currentPauseExtra =
          now -
          pauseStartTimestampRef.current;
      }

      const netMs =
        now -
        timerStartTimeRef.current -
        totalPausedDurationMsRef.current -
        currentPauseExtra;

      const elapsedSeconds = netMs / 1000;

      if (!Number.isFinite(elapsedSeconds)) {
        return 0;
      }

      return Math.min(
        totalAllowedSeconds,
        Math.max(0, elapsedSeconds),
      );
    }, [totalAllowedSeconds]);

  /*
   * ============================================================
   * FINISH TEST
   *
   * ORIGINAL LOGIC PRESERVED
   * ============================================================
   */

  const handleFinish = useCallback(() => {
    if (finishedRef.current) {
      return;
    }

    finishedRef.current = true;

    setIsFinished(true);
    setIsPaused(false);

    if (timerIdRef.current) {
      clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }

    const elapsed =
      getNetElapsedTimeSeconds();

    const finalWordEvaluation = computeWordEvaluation(
      inputBuffer,
      testText,
    );

    const calculatedAcc =
      calculateAccuracy(
        finalWordEvaluation.correctWords,
        finalWordEvaluation.totalTypedWords,
      );

    const calculatedWpm =
        calculateCharacterWPM(
          countTypedCharacters(inputBuffer),
          elapsed,
        );

    const calculatedRawWpm =
      calculateRawWPM(
        finalWordEvaluation.totalTypedWords,
        elapsed,
      );

    /*
     * ORIGINAL 80% VALIDATION
     */
    const isMatchFailed =
      finalWordEvaluation.totalTypedWords === 0 ||
      calculatedAcc < 80 ||
      finalWordEvaluation.correctWords === 0;

    const failureReason =
      isMatchFailed
        ? `Typing accuracy was ${calculatedAcc}%, which is below the mandatory 80% match threshold. WPM speed is only accredited when at least 80% of typed text accurately matches the reference passage.`
        : undefined;

    const targetAchieved =
      !isMatchFailed &&
      (targetWpm
        ? calculatedWpm >= targetWpm
        : true);

    const result: TestResult = {
      id: `result_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 9)}`,

      timestamp: Date.now(),

      testTitle,

      category,

      difficulty,

      durationSeconds,

      timeSpentSeconds: elapsed,

      wpm: isMatchFailed
        ? 0
        : calculatedWpm,

      rawWpm: calculatedRawWpm,

      accuracy: calculatedAcc,

      totalWords: finalWordEvaluation.totalTypedWords,
      correctWords: finalWordEvaluation.correctWords,
      errorWords: finalWordEvaluation.errorWords,
      marks: finalWordEvaluation.correctWords,
      totalChars: 0,
      correctChars: 0,
      errorChars: 0,

      targetWpm,

      targetAchieved,

      isMatchFailed,

      failureReason,

      isCustom,

      customTestId: isCustom
        ? testId
        : undefined,
    };

    setInlineResult(result);

    onFinishTest(result);
  }, [
    category,
    difficulty,
    durationSeconds,
    getNetElapsedTimeSeconds,
    inputBuffer,
    isCustom,
    onFinishTest,
    targetWpm,
    testId,
    testText,
    testTitle,
  ]);

  /*
   * ============================================================
   * RESTART
   * ============================================================
   */

  const handleRestartTest = () => {
    if (timerIdRef.current) {
      clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }

    setInputBuffer("");

    setIsStarted(false);

    setIsPaused(false);

    setIsFinished(false);

    setInlineResult(null);

    setShowSubmitConfirm(false);

    setTimeLeft(totalAllowedSeconds);

    setElapsedSeconds(0);

    timerStartTimeRef.current = null;

    totalPausedDurationMsRef.current = 0;

    pauseStartTimestampRef.current = null;

    finishedRef.current = false;

    setTimeout(() => {
      textareaRef.current?.focus();
    }, 50);
  };

  /*
   * ============================================================
   * PAUSE / RESUME
   * ============================================================
   */

  const handleTogglePause = () => {
    if (
      !isStarted ||
      isFinished
    ) {
      return;
    }

    if (!isPaused) {
      /*
       * Pause
       */
      setIsPaused(true);

      pauseStartTimestampRef.current =
        Date.now();
    } else {
      /*
       * Resume
       */
      if (
        pauseStartTimestampRef.current
      ) {
        totalPausedDurationMsRef.current +=
          Date.now() -
          pauseStartTimestampRef.current;

        pauseStartTimestampRef.current =
          null;
      }

      setIsPaused(false);

      setTimeout(() => {
        textareaRef.current?.focus();
      }, 50);
    }
  };

  /*
   * ============================================================
   * SUBMIT
   * ============================================================
   */

  const handleSubmit = () => {
    if (
      !isStarted ||
      isFinished
    ) {
      return;
    }

    setShowSubmitConfirm(true);
  };

  const confirmSubmit = () => {
    setShowSubmitConfirm(false);

    handleFinish();
  };

  /*
   * ============================================================
   * INPUT
   * ============================================================
   */

  const handleInputChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
  ) => {
    if (
      isFinished ||
      isPaused
    ) {
      return;
    }

    const value = e.target.value;

    const isDeletion = value.length < inputBuffer.length;

    if (
      isDeletion &&
      (!backspaceEnabled ||
        (backspacesRemaining !== null &&
          backspacesRemaining <= 0))
    ) {
      e.target.value = inputBuffer;
      return;
    }

    if (
      isDeletion &&
      backspacesRemaining !== null
    ) {
      setBackspacesRemaining((remaining) =>
        remaining === null
          ? null
          : Math.max(0, remaining - 1),
      );
    }

    if (
      !isStarted &&
      value.length > 0
    ) {
      setIsStarted(true);

      timerStartTimeRef.current =
        Date.now();
    }

    const lastCharTyped =
      value[value.length - 1];

    const expectedChar =
      testText[value.length - 1];

    if (
      soundEnabled &&
      value.length > inputBuffer.length
    ) {
      soundFx.playKeypress(
        lastCharTyped !== expectedChar,
      );
    }

    setInputBuffer(value);
  };

  const handleInputKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (
      (!backspaceEnabled &&
        (e.key === "Backspace" || e.key === "Delete")) ||
      (e.key === "Backspace" &&
        backspacesRemaining !== null &&
        backspacesRemaining <= 0)
    ) {
      e.preventDefault();
    }
  };

  /*
   * ============================================================
   * ACTIVE TIMER
   * ============================================================
   */

  useEffect(() => {
    if (
      isStarted &&
      !isFinished &&
      !isPaused
    ) {
      timerIdRef.current =
        window.setInterval(() => {
          if (
            !timerStartTimeRef.current
          ) {
            return;
          }

          const now = Date.now();

          const netElapsedSeconds =
            (
              now -
              timerStartTimeRef.current -
              totalPausedDurationMsRef.current
            ) / 1000;

          const remaining = Math.max(
            0,
            totalAllowedSeconds -
              netElapsedSeconds,
          );

          setElapsedSeconds(
            Math.min(totalAllowedSeconds, Math.max(0, netElapsedSeconds)),
          );

          setTimeLeft(
            Math.ceil(remaining),
          );

          if (remaining <= 0) {
            handleFinish();
          }
        }, 100);
    } else {
      if (timerIdRef.current) {
        clearInterval(
          timerIdRef.current,
        );

        timerIdRef.current = null;
      }
    }

    return () => {
      if (timerIdRef.current) {
        clearInterval(
          timerIdRef.current,
        );

        timerIdRef.current = null;
      }
    };
  }, [
    isStarted,
    isFinished,
    isPaused,
    totalAllowedSeconds,
    handleFinish,
  ]);

  /*
   * ============================================================
   * LIVE STATISTICS
   * ============================================================
   */

  const wordEvaluationSoFar = computeWordEvaluation(inputBuffer, testText);

  const liveElapsed = isStarted
    ? getNetElapsedTimeSeconds()
    : 0;

  const correctCharactersSoFar =
    countTypedCharacters(inputBuffer);

  const liveWpm =
    isStarted && liveElapsed > 0
      ? calculateCharacterWPM(
          correctCharactersSoFar,
          liveElapsed,
        )
      : 0;

  const liveAccuracy = isStarted
    ? calculateAccuracy(
        wordEvaluationSoFar.correctWords,
        wordEvaluationSoFar.totalTypedWords,
      )
    : 100;

  const currentFontSize =
    FONT_SIZES[fontSizeIndex];

  const typingFontFamily = {
    mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    sans: "Inter, ui-sans-serif, system-ui, sans-serif",
    serif: "Georgia, Cambria, Times New Roman, serif",
    rounded: "Nunito, Arial Rounded MT Bold, ui-sans-serif, sans-serif",
  }[fontStyle];

  /*
   * ============================================================
   * VISUAL HIGHLIGHT TOKENS
   *
   * Calculated only when results are shown.
   * ============================================================
   */

  const highlightTokens =
    inlineResult
      ? buildHighlightTokens(
          testText,
          inputBuffer,
        )
      : [];

  return (
    <div className="w-full h-[100dvh] overflow-hidden flex flex-col bg-[#0f1115] text-zinc-100">
      {/* ======================================================
          TOP NAVBAR
          ====================================================== */}

      <header className="w-full bg-[#181b21] border-b border-[#30343b] shadow-sm shrink-0 z-30">
        <div className="w-full px-2 sm:px-4 h-12 flex items-center justify-between gap-2">
          {/* Left */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={onBackToSelection}
              className="flex items-center gap-1 sm:gap-1.5 text-xs font-bold text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-2 sm:px-3 py-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />

              <span className="hidden sm:inline">
                Back
              </span>
            </button>

            <div className="flex items-baseline gap-1.5 min-w-0">
              <h2 className="text-xs sm:text-base font-bold text-zinc-100 tracking-tight truncate max-w-[110px] sm:max-w-xs">
                {testTitle}
              </h2>

              {targetWpm && (
                <span className="text-[10px] sm:text-[11px] font-bold text-[#ffa116] font-mono hidden md:inline shrink-0">
                  Goal: {targetWpm} WPM
                </span>
              )}
            </div>
          </div>

          {/* Center Controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {isStarted &&
              !isFinished && (
                <div className="flex items-center gap-1 bg-[#1b1b1b] p-0.5 sm:p-1 rounded-lg border border-zinc-750 shadow-inner">
                  {/* Pause */}
                  <button
                    onClick={
                      handleTogglePause
                    }
                    className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 ${
                      isPaused
                        ? "bg-emerald-600 hover:bg-emerald-500 text-white animate-pulse shadow-xs"
                        : "bg-zinc-800 hover:bg-zinc-700 text-amber-400 hover:text-amber-300 border border-zinc-700"
                    }`}
                    title={
                      isPaused
                        ? "Resume Test"
                        : "Pause Test"
                    }
                  >
                    {isPaused ? (
                      <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                    ) : (
                      <Pause className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    )}

                    <span className="hidden xs:inline">
                      {isPaused
                        ? "Resume"
                        : "Pause"}
                    </span>
                  </button>

                  {/* Submit */}
                  <button
                    onClick={
                      handleSubmit
                    }
                    className="px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500/60 transition-colors cursor-pointer flex items-center gap-1"
                    title="Submit your typing and evaluate the result"
                  >
                    <CheckCircle2 className="w-3 h-3" />

                    <span className="hidden sm:inline">
                      Submit
                    </span>
                  </button>
                </div>
              )}

            <label className="relative hidden items-center gap-1 rounded-lg border border-zinc-800 bg-[#1e1e1e] px-2 py-1.5 text-[10px] font-semibold text-zinc-400 md:flex">
              <span>Font</span>
              <select
                value={fontStyle}
                onChange={(event) =>
                  onChangeFontStyle(
                    event.target.value as TypingFontStyle,
                  )
                }
                aria-label="Typing font style"
                className="w-[4.75rem] cursor-pointer appearance-none rounded-md border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 pr-5 text-[10px] font-semibold text-zinc-100 outline-none transition-colors hover:border-zinc-600 focus:border-emerald-500/60"
              >
                <option value="mono" className="bg-zinc-800 text-zinc-100">
                  Mono
                </option>
                <option value="sans" className="bg-zinc-800 text-zinc-100">
                  Sans
                </option>
                <option value="serif" className="bg-zinc-800 text-zinc-100">
                  Serif
                </option>
                <option value="rounded" className="bg-zinc-800 text-zinc-100">
                  Rounded
                </option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-zinc-400" />
            </label>

            {/* Split Reset */}
            <button
              onClick={() => {
                setSplitPercentage(50);

                try {
                  localStorage.setItem(
                    "typing_split_ratio",
                    "50",
                  );
                } catch {}
              }}
              title="Reset Passage & Input width to 50% / 50%"
              className="hidden xl:flex items-center gap-1 bg-[#1e1e1e] hover:bg-zinc-800 px-2.5 py-1.5 rounded-lg border border-zinc-800 text-[11px] font-mono text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            >
              <span>
                Split: {splitPercentage}% :{" "}
                {100 - splitPercentage}%
              </span>
            </button>
          </div>

          {/* Right Stats */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Time */}
            <div
              className={`flex items-center gap-1 sm:gap-1.5 bg-[#1e1e1e] px-2 sm:px-2.5 py-1 rounded-lg border ${
                isPaused
                  ? "border-amber-500/40"
                  : "border-zinc-800"
              }`}
            >
              <Clock
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                  isPaused
                    ? "text-amber-400"
                    : "text-zinc-400"
                }`}
              />

              <span className="text-[9px] sm:text-[10px] font-semibold text-zinc-400 uppercase hidden xs:inline">
                {isPaused
                  ? "Paused"
                  : "Time"}
              </span>

              <span
                className={`text-xs sm:text-sm font-bold font-mono ${
                  isPaused
                    ? "text-amber-400"
                    : "text-zinc-200"
                }`}
              >
                {formatTimeRemaining(
                  timeLeft,
                )}
              </span>

              {bonusTimeEnabled && (
                <span
                  className="hidden lg:inline-flex items-center text-[9px] font-semibold text-emerald-400 bg-emerald-950/70 border border-emerald-800/70 px-1.5 py-0.5 rounded"
                  title={`Includes +${bonusSeconds}s (1/3 bonus time) so practice is relaxed and not strictly cut off`}
                >
                  +1/3 Time
                </span>
              )}
            </div>

            {/* Speed */}
            <div className="flex items-center gap-1 sm:gap-1.5 bg-[#ffa116]/10 px-2 sm:px-2.5 py-1 rounded-lg border border-[#ffa116]/30">
              <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#ffa116]" />

              <span className="text-[9px] sm:text-[10px] font-semibold text-[#ffa116]/80 uppercase hidden xs:inline">
                Speed
              </span>

              <span className="text-xs sm:text-sm font-bold font-mono text-[#ffa116]">
                {Number.isFinite(liveWpm) ? Math.max(0, Math.round(liveWpm)) : 0}{" "}
                <span className="text-[9px] sm:text-[10px] font-semibold">
                  WPM
                </span>
              </span>
            </div>

            {/* Backspace control */}
            <div className="relative flex items-center gap-1">
              <span
                className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[9px] ${
                  backspaceEnabled
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                }`}
                title={
                  backspaceEnabled
                    ? backspaceLimit === null
                      ? "Backspace enabled with unlimited uses"
                      : `${backspacesRemaining ?? 0} backspace uses remaining`
                    : "Backspace disabled"
                }
              >
                <Delete className="h-3 w-3" />
                <span className="font-sans font-semibold">
                  {backspaceEnabled
                    ? backspaceLimit === null
                      ? "Backspaces left: Unlimited"
                      : `Backspaces left: ${backspacesRemaining ?? 0}`
                    : "Backspace: Off"}
                </span>
              </span>
            </div>

            {/* Goal */}
            {targetWpm && (
              <div className="hidden sm:flex items-center gap-1.5 bg-[#1e1e1e] px-2.5 py-1 rounded-lg border border-zinc-800">
                <Target className="w-3.5 h-3.5 text-emerald-400" />

                <span className="text-[10px] font-semibold text-zinc-400 uppercase">
                  Goal
                </span>

                <span className="text-sm font-bold font-mono text-zinc-300">
                  {targetWpm}{" "}
                  <span className="text-[10px] font-semibold">
                    WPM
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ======================================================
          MAIN WORKSPACE
          ====================================================== */}

      <div className="w-full flex-1 min-h-0 px-2 sm:px-3 md:px-4 py-2 flex flex-col">
        <div
          ref={splitWorkspaceRef}
          className={`w-full h-full min-h-0 flex flex-col md:flex-row items-stretch gap-2 md:gap-0 ${
            isDragging
              ? "cursor-col-resize select-none"
              : ""
          }`}
        >
          {/* ==================================================
              LEFT / REFERENCE
              ================================================== */}

          <div
            className="w-full md:min-w-[240px] h-[44%] md:h-full bg-[#181b21] rounded-lg shadow-sm border border-[#30343b] flex flex-col overflow-hidden transition-[width] duration-75"
            style={{
              width:
                typeof window !==
                  "undefined" &&
                window.innerWidth >= 768
                  ? `calc(${splitPercentage}% - 8px)`
                  : "100%",
            }}
          >
            {/* Header */}
            <div className="px-3 py-2 border-b border-[#30343b] bg-[#12151a] flex items-center justify-between shrink-0">
              <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                Reference Passage{" "}
                <span className="hidden md:inline">
                  ({splitPercentage}%)
                </span>
              </span>

              {category && (
                <span className="text-[10px] font-semibold text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700">
                  {category}
                </span>
              )}
            </div>

            {/* Passage */}
            <div
              ref={
                passageContainerRef
              }
              className={`flex-1 min-h-0 p-3 sm:p-4 md:p-5 overflow-y-auto overflow-x-hidden font-mono select-none leading-relaxed bg-[#181b21] ${currentFontSize.sizeClass}`}
              style={{ fontFamily: typingFontFamily }}
            >
              {(() => {
                /*
                 * Group characters by words so words never
                 * break midway across lines.
                 */
                const words: {
                  startIndex: number;
                  chars: string[];
                }[] = [];

                let currentWordChars: string[] =
                  [];

                let currentWordStartIndex = 0;

                for (
                  let i = 0;
                  i < testText.length;
                  i++
                ) {
                  const ch =
                    testText[i];

                  if (
                    currentWordChars.length ===
                    0
                  ) {
                    currentWordStartIndex =
                      i;
                  }

                  currentWordChars.push(
                    ch,
                  );

                  if (
                    ch === " " ||
                    ch === "\n" ||
                    i ===
                      testText.length - 1
                  ) {
                    words.push({
                      startIndex:
                        currentWordStartIndex,
                      chars: [
                        ...currentWordChars,
                      ],
                    });

                    currentWordChars =
                      [];
                  }
                }

                return words.map(
                  (w, wIdx) => (
                    <span
                      key={wIdx}
                      className="inline-block whitespace-nowrap"
                    >
                      {w.chars.map(
                        (
                          char,
                          cOffset,
                        ) => {
                          const charIndex =
                            w.startIndex +
                            cOffset;

                          return (
                            <span
                              key={
                                charIndex
                              }
                              ref={
                                charIndex ===
                                inputBuffer.length
                                  ? currentCharRef
                                  : null
                              }
                              className="text-zinc-500"
                            >
                              {char ===
                              " "
                                ? "\u00A0"
                                : char}
                            </span>
                          );
                        },
                      )}
                    </span>
                  ),
                );
              })()}
            </div>
          </div>

          {/* ==================================================
              DRAGGABLE DIVIDER
              ================================================== */}

          <div
            onMouseDown={() =>
              setIsDragging(true)
            }
            onTouchStart={() =>
              setIsDragging(true)
            }
            onDoubleClick={() => {
              setSplitPercentage(50);

              try {
                localStorage.setItem(
                  "typing_split_ratio",
                  "50",
                );
              } catch {}
            }}
            title="Drag horizontally to adjust passage / input width. Double-click to reset."
            className={`hidden md:flex w-4 mx-1 items-center justify-center cursor-col-resize group select-none touch-none shrink-0 relative transition-colors ${
              isDragging
                ? "opacity-100"
                : "opacity-70 hover:opacity-100"
            }`}
          >
            <div
              className={`w-1.5 h-12 rounded-full flex flex-col items-center justify-center transition-all ${
                isDragging
                  ? "bg-emerald-500 ring-4 ring-emerald-500/25 scale-y-110"
                  : "bg-zinc-700 group-hover:bg-emerald-400 group-hover:ring-2 group-hover:ring-emerald-400/20"
              }`}
            >
              <GripVertical className="w-2.5 h-2.5 text-zinc-900 stroke-[3]" />
            </div>
          </div>

          {/* ==================================================
              RIGHT / TYPING AREA
              ================================================== */}

          <div
            className="w-full md:min-w-[240px] h-[56%] md:h-full bg-[#181b21] rounded-lg shadow-sm border border-[#30343b] flex flex-col overflow-hidden focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500/30 transition-[width] duration-75 relative"
            style={{
              width:
                typeof window !==
                  "undefined" &&
                window.innerWidth >= 768
                  ? `calc(${100 - splitPercentage}% - 8px)`
                  : "100%",
            }}
          >
            {/* ==================================================
                TYPING HEADER
                ================================================== */}

            <div className="px-3 py-2 border-b border-[#30343b] bg-[#12151a] flex items-center justify-between shrink-0 gap-2">
              <div className="flex items-center gap-2">
                <Type className="w-3.5 h-3.5 text-emerald-400" />

                <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                  Typing Area (
                  {100 - splitPercentage}
                  %)
                </span>
              </div>

              <div className="flex items-center gap-3">
                {/* Font Size */}
                <div className="flex items-center gap-1 bg-[#1a1a1a] px-1 py-0.5 rounded-lg border border-zinc-750">
                  <button
                    onClick={() =>
                      setFontSizeIndex(
                        (prev) =>
                          Math.max(
                            0,
                            prev - 1,
                          ),
                      )
                    }
                    disabled={
                      fontSizeIndex === 0
                    }
                    className="p-1 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 rounded transition-colors cursor-pointer"
                    title="Decrease Font Size"
                  >
                    <ZoomOut className="w-3 h-3" />
                  </button>

                  <span className="text-[11px] font-mono font-bold px-1 text-zinc-300">
                    {
                      currentFontSize.px
                    }
                  </span>

                  <button
                    onClick={() =>
                      setFontSizeIndex(
                        (prev) =>
                          Math.min(
                            FONT_SIZES.length -
                              1,
                            prev + 1,
                          ),
                      )
                    }
                    disabled={
                      fontSizeIndex ===
                      FONT_SIZES.length - 1
                    }
                    className="p-1 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 rounded transition-colors cursor-pointer"
                    title="Increase Font Size"
                  >
                    <ZoomIn className="w-3 h-3" />
                  </button>
                </div>

                {/* Submit */}
                <button
                  onClick={
                    handleSubmit
                  }
                  disabled={
                    !isStarted ||
                    isFinished ||
                    isPaused
                  }
                  className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:border-zinc-700 text-white text-[11px] font-bold py-1.5 px-3 rounded-lg border border-emerald-500/60 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  Submit
                </button>

                <span className="text-[11px] font-semibold text-zinc-400 font-mono hidden sm:inline">
                  {inputBuffer.length}/
                  {testText.length}
                </span>
              </div>
            </div>

            {/* ==================================================
                TEXTAREA
                ================================================== */}

            <div className="flex-1 min-h-0 p-3 sm:p-4 md:p-5 overflow-hidden bg-[#181b21] relative">
              {/* ==================================================
                  FIXED VISUAL HIGHLIGHTING
                  ================================================== */}

              {inlineResult && (
                <div
                  ref={
                    typedContentRef
                  }
                  aria-hidden="true"
                  className={`absolute inset-0 pointer-events-none overflow-hidden whitespace-pre-wrap break-words font-mono leading-relaxed ${currentFontSize.sizeClass}`}
                  style={{ fontFamily: typingFontFamily }}
                >
                  <div
                    className="p-3 sm:p-4 md:p-5"
                    style={{
                      transform: `translateY(-${typedContentScrollTop}px)`,
                    }}
                  >
                    {highlightTokens.map(
                      (
                        token,
                        index,
                      ) => {
                        /*
                         * CORRECT
                         */
                        if (
                          token.type ===
                          "correct"
                        ) {
                          return (
                            <span
                              key={`correct-${index}`}
                              className="text-zinc-100"
                            >
                              {token.char}
                            </span>
                          );
                        }

                        /*
                         * ERROR
                         *
                         * Only the actual incorrect/extra
                         * character receives the red
                         * background.
                         */
                        if (
                          token.type ===
                          "error"
                        ) {
                          return (
                            <span
                              key={`error-${index}`}
                              className="text-rose-100 bg-rose-500/70 rounded-sm"
                            >
                              {token.char}
                            </span>
                          );
                        }

                        /*
                         * SKIPPED REFERENCE CHARACTER
                         *
                         * This is displayed softly so a missing
                         * character does not cause the entire
                         * remaining paragraph to become red.
                         */
                        return (
                          <span
                            key={`skipped-${index}`}
                            className="text-white bg-white/20 rounded-sm"
                          >
                            {token.char}
                          </span>
                        );
                      },
                    )}
                  </div>
                </div>
              )}

              {/* ==================================================
                  ACTUAL TEXTAREA
                  ================================================== */}

              <textarea
                ref={textareaRef}
                value={inputBuffer}
                onChange={
                  handleInputChange
                }
                onKeyDown={handleInputKeyDown}
                onScroll={(event) =>
                  setTypedContentScrollTop(
                    event.currentTarget
                      .scrollTop,
                  )
                }
                disabled={
                  isFinished ||
                  isPaused
                }
                placeholder={
                  isPaused
                    ? "Test paused. Click Resume above to continue typing..."
                    : "Start typing the passage here..."
                }
                className={`relative z-10 w-full h-full p-0 font-mono bg-transparent resize-none focus:outline-none ${
                  inlineResult
                    ? "text-transparent"
                    : "text-zinc-100"
                } caret-zinc-100 placeholder:text-zinc-600 overflow-y-auto leading-relaxed ${currentFontSize.sizeClass}`}
                style={{ fontFamily: typingFontFamily }}
                autoFocus
                spellCheck={false}
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect="off"
              />

              {/* ==================================================
                  PAUSE OVERLAY
                  ================================================== */}

              {isPaused && (
                <div className="absolute inset-0 bg-[#121212]/85 backdrop-blur-xs flex flex-col items-center justify-center gap-3 p-6 text-center z-10">
                  <div className="w-12 h-12 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <Pause className="w-6 h-6" />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-zinc-100 mb-0.5">
                      Test Paused
                    </h3>

                    <p className="text-xs text-zinc-400 max-w-xs">
                      Timer is stopped.
                      Take a breather
                      and click resume
                      whenever you're
                      ready.
                    </p>
                  </div>

                  <button
                    onClick={
                      handleTogglePause
                    }
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-5 rounded-lg shadow-xs transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />

                    <span>
                      Resume Typing
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* ==================================================
                SUBMIT CONFIRMATION
                ================================================== */}

            {showSubmitConfirm && (
              <div className="absolute inset-0 bg-[#0f1115]/85 backdrop-blur-sm z-30 flex items-center justify-center p-4">
                <div className="w-full max-w-md rounded-2xl border border-zinc-700 bg-[#181b21] shadow-2xl p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-zinc-100">
                        Submit typing
                        test?
                      </h3>

                      <p className="text-xs text-zinc-400">
                        Your result will
                        be calculated now.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
                    <div className="bg-[#1e1e1e] border border-zinc-800 rounded-lg p-2.5">
                      <div className="text-[10px] uppercase text-zinc-400">
                        Words
                      </div>

                      <div className="mt-1 text-sm font-bold font-mono text-zinc-100">
                        {
                          wordEvaluationSoFar.totalTypedWords
                        }
                      </div>
                    </div>

                    <div className="bg-[#1e1e1e] border border-zinc-800 rounded-lg p-2.5">
                      <div className="text-[10px] uppercase text-zinc-400">
                        Accuracy
                      </div>

                      <div className="mt-1 text-sm font-bold font-mono text-emerald-400">
                        {
                          liveAccuracy
                        }
                        %
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-300 mb-4">
                    You must match at
                    least{" "}
                    <span className="font-bold text-emerald-400">
                      80%
                    </span>{" "}
                    of the passage to
                    pass.
                  </p>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() =>
                        setShowSubmitConfirm(
                          false,
                        )
                      }
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 font-semibold text-xs py-2 px-3 rounded-lg transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={
                        confirmSubmit
                      }
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-3 rounded-lg shadow-xs transition-all cursor-pointer"
                    >
                      Submit Now
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ==================================================
                RESULTS CONSOLE
                ================================================== */}

            {inlineResult && (
              <div
                className={`w-full bg-[#181b21] border-t border-[#30343b] shadow-2xl transition-all duration-300 shrink-0 z-20 ${
                  isConsoleCollapsed
                    ? "h-9"
                    : "max-h-[48%]"
                }`}
              >
                {/* Console Header */}
                <div className="px-3 py-1.5 bg-[#12151a] border-b border-[#30343b] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {inlineResult.isMatchFailed ? (
                      <span className="inline-flex items-center gap-1.5 text-rose-400 font-bold text-xs bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 rounded">
                        <XCircle className="w-3.5 h-3.5" />

                        <span>
                          Failed • Match
                          Below 80%
                        </span>
                      </span>
                    ) : inlineResult.targetAchieved ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold text-xs bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3.5 h-3.5" />

                        <span>
                          Accepted • Target
                          Met
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-amber-400 font-bold text-xs bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3.5 h-3.5" />

                        <span>
                          Completed • Target
                          Missed
                        </span>
                      </span>
                    )}

                    <span className="text-[11px] font-mono text-zinc-400 hidden sm:inline">
                      Time:{" "}
                      {
                        inlineResult.timeSpentSeconds
                      }
                      s
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setIsConsoleCollapsed(
                          !isConsoleCollapsed,
                        )
                      }
                      className="p-1 text-zinc-400 hover:text-zinc-200 rounded transition-colors cursor-pointer"
                      title={
                        isConsoleCollapsed
                          ? "Expand Results"
                          : "Collapse Results"
                      }
                    >
                      {isConsoleCollapsed ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Console Body */}
                {!isConsoleCollapsed && (
                  <div className="p-2.5 sm:p-3 space-y-2">
                    {/* Failed Banner */}
                    {inlineResult.isMatchFailed && (
                      <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-2.5 flex items-start gap-2.5 text-rose-300 text-xs">
                        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />

                        <div>
                          <p className="font-semibold text-rose-200">
                            Test Failed:
                            Insufficient
                            Paragraph Match (
                            {
                              inlineResult.accuracy
                            }
                            % Accuracy)
                          </p>

                          <p className="text-[11px] text-rose-400/90 mt-0.5">
                            At least{" "}
                            <strong>
                              80%
                            </strong>{" "}
                            of your typed
                            text must
                            accurately match
                            the reference
                            paragraph.
                            Random or
                            mismatched
                            words are
                            not accredited
                            for speed
                            benchmarks.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-xs">
                      {/* Speed */}
                      <div className="bg-[#1e1e1e] border border-zinc-800 p-2 rounded-lg">
                        <div className="text-[10px] text-zinc-400 uppercase font-semibold">
                          Speed
                        </div>

                        <div
                          className={`text-base font-bold font-mono ${
                            inlineResult.isMatchFailed
                              ? "text-zinc-500 line-through"
                              : "text-emerald-400"
                          }`}
                        >
                          {
                            inlineResult.wpm
                          }{" "}
                          <span className="text-[10px] text-zinc-400 font-normal">
                            WPM
                          </span>
                        </div>

                        <div className="text-[9px] text-zinc-500 font-mono">
                          {inlineResult.isMatchFailed
                            ? "Disqualified"
                            : `Raw: ${inlineResult.rawWpm} WPM`}
                        </div>
                      </div>

                      {/* Accuracy */}
                      <div className="bg-[#1e1e1e] border border-zinc-800 p-2 rounded-lg">
                        <div className="text-[10px] text-zinc-400 uppercase font-semibold">
                          Match Accuracy
                        </div>

                        <div
                          className={`text-base font-bold font-mono ${
                            inlineResult.isMatchFailed
                              ? "text-rose-400"
                              : "text-zinc-100"
                          }`}
                        >
                          {
                            inlineResult.accuracy
                          }
                          %
                        </div>

                        <div className="text-[9px] text-zinc-500 font-mono">
                          Req: &ge;80% •{" "}
                          {
                            inlineResult.errorWords
                          }{" "}
                          errors
                        </div>
                      </div>

                      {/* Word marks */}
                      <div className="bg-[#1e1e1e] border border-zinc-800 p-2 rounded-lg">
                        <div className="text-[10px] text-zinc-400 uppercase font-semibold">
                          Marks
                        </div>

                        <div className="text-base font-bold font-mono text-zinc-100">
                          {
                            inlineResult.marks
                          }
                        </div>

                        <div className="text-[9px] text-emerald-400/80 font-mono">
                          {
                            inlineResult.correctWords
                          }{" "}
                          correct words
                        </div>
                      </div>

                      {/* Target */}
                      <div className="bg-[#1e1e1e] border border-zinc-800 p-2 rounded-lg">
                        <div className="text-[10px] text-zinc-400 uppercase font-semibold">
                          Target Goal
                        </div>

                        <div className="text-base font-bold font-mono text-amber-400">
                          {inlineResult.targetWpm
                            ? `${inlineResult.targetWpm} WPM`
                            : "Free"}
                        </div>

                        <div className="text-[9px] text-zinc-400">
                          {inlineResult.isMatchFailed
                            ? "✗ Failed"
                            : inlineResult.targetAchieved
                              ? "✓ Passed"
                              : "Target not met"}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-zinc-800">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={
                            handleRestartTest
                          }
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-1.5 px-3.5 rounded-lg shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />

                          <span>
                            Try Again
                          </span>
                        </button>

                        {onNextChapter && !isCustom && (
                          <button
                            onClick={onNextChapter}
                            className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs py-1.5 px-3.5 rounded-lg shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                            <span>Next Chapter</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {onNavigateToProgress && (
                          <button
                            onClick={
                              onNavigateToProgress
                            }
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 font-semibold text-xs py-1.5 px-3 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                          >
                            <BarChart2 className="w-3.5 h-3.5 text-emerald-400" />

                            <span>
                              View Progress
                            </span>
                          </button>
                        )}

                        <button
                          onClick={
                            onBackToSelection
                          }
                          className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 font-semibold text-xs py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
                        >
                          Back to Tests
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};