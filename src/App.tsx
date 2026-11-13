import { useState, useEffect } from "react";
import {
  ActiveSection,
  UserSettings,
  PredefinedTest,
  CustomTest,
  TestResult,
  DifficultyLevel,
} from "./types";
import {
  getStoredSettings,
  saveStoredSettings,
  getCustomTests,
  saveCustomTest,
  deleteCustomTest,
  saveStoredHistory,
  clearAllTypingData,
} from "./utils/storage";
import { Header } from "./components/Header";
import { TestSelectionList } from "./components/TestSelectionList";
import { CustomTestsList } from "./components/CustomTestsList";
import { TypingTestSplitView } from "./components/TypingTestSplitView";
import { ProgressDashboard } from "./components/ProgressDashboard";
import { TypingGuidePage } from "./components/TypingGuidePage";
import { AboutPage } from "./components/AboutPage";
import { PrivacyPolicyPage } from "./components/PrivacyPolicyPage";
import { TermsOfServicePage } from "./components/TermsOfServicePage";
import { Footer } from "./components/Footer";
import { CreateCustomTestModal } from "./components/CreateCustomTestModal";
import { ResetConfirmModal } from "./components/ResetConfirmModal";
import { loadTypingDataset } from "./data/typingDataset";

interface ActiveRunningTest {
  id: string;
  title: string;
  category?: string;
  difficulty?: DifficultyLevel;
  text: string;
  durationSeconds: number;
  targetWpm?: number;
  isCustom?: boolean;
}

export default function App() {
  // Navigation & UI state
  const [activeSection, setActiveSection] = useState<ActiveSection>("standard");
  const [isResetModalOpen, setIsResetModalOpen] = useState<boolean>(false);
  const [isCreateCustomModalOpen, setIsCreateCustomModalOpen] =
    useState<boolean>(false);

  // Persistent settings & Custom tests
  const [settings, setSettings] = useState<UserSettings>(() =>
    getStoredSettings(),
  );
  const [customTests, setCustomTests] = useState<CustomTest[]>(() =>
    getCustomTests(),
  );

  // Active test execution state
  const [activeRunningTest, setActiveRunningTest] =
    useState<ActiveRunningTest | null>(null);

  // Dynamic SEO Page Title & Description Updates
  useEffect(() => {
    if (activeRunningTest) {
      document.title = `Testing: ${activeRunningTest.title} (${activeRunningTest.targetWpm ? `${activeRunningTest.targetWpm} WPM` : "Speed Drill"}) — Free Typing Test`;
      return;
    }

    switch (activeSection) {
      case "standard":
        document.title =
          "Typing Test — Free Online Typing Speed Test & WPM Benchmark";
        break;
      case "custom":
        document.title =
          "Custom Typing Drills — Create & Practice Custom Text Tests | Typing Test";
        break;
      case "progress":
        document.title =
          "Typing Progress & Analytics — WPM Charts & Personal Records | Typing Test";
        break;
      case "guide":
        document.title =
          "Touch Typing Guide & Ergonomics — Finger Placement & Rules | Typing Test";
        break;
      case "about":
        document.title =
          "About Typing Speed Test — Standards, Formulas & Keystroke Metrics";
        break;
      case "privacy":
        document.title = "Privacy Policy — Typing Speed Test Platform";
        break;
      case "terms":
        document.title = "Terms of Service — Typing Speed Test";
        break;
      default:
        document.title =
          "Typing Test — Free Online Typing Speed Test & WPM Benchmark";
    }
  }, [activeSection, activeRunningTest]);

  // Apply dark/light theme to document
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [settings.theme]);

  // Update Settings
  const handleUpdateSettings = (updates: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      saveStoredSettings(next);
      return next;
    });
  };

  // Start Standard Predefined Test
  const handleStartPredefinedTest = (test: PredefinedTest) => {
    const testConfig: ActiveRunningTest = {
      id: test.id,
      title: test.title,
      category: test.category,
      difficulty: test.difficulty,
      text: test.text,
      durationSeconds: test.durationSeconds,
      targetWpm: test.targetWpm,
      isCustom: false,
    };
    setActiveRunningTest(testConfig);
  };

  const handleNextChapter = async () => {
    if (!activeRunningTest || activeRunningTest.isCustom) return;

    let tests: PredefinedTest[];
    try {
      tests = await loadTypingDataset();
    } catch (error) {
      console.error("Unable to load the next chapter:", error);
      return;
    }
    const matchingTests = tests
      .filter(
        (test) =>
          test.durationSeconds === activeRunningTest.durationSeconds &&
          test.targetWpm === activeRunningTest.targetWpm,
      )
      .sort((a, b) => a.testNumber - b.testNumber);
    const currentIndex = matchingTests.findIndex(
      (test) => test.id === activeRunningTest.id,
    );

    if (matchingTests.length === 0 || currentIndex < 0) {
      setActiveRunningTest(null);
      return;
    }

    const nextTest = matchingTests[(currentIndex + 1) % matchingTests.length];
    handleStartPredefinedTest(nextTest);
  };

  // Start Custom Test
  const handleStartCustomTest = (
    test: CustomTest,
    customDurationSeconds: number,
  ) => {
    const testConfig: ActiveRunningTest = {
      id: test.id,
      title: test.name,
      category: "Custom Drill",
      difficulty:
        test.targetWpm > 70 ? "Hard" : test.targetWpm >= 45 ? "Medium" : "Easy",
      text: test.text,
      durationSeconds: customDurationSeconds,
      targetWpm: test.targetWpm,
      isCustom: true,
    };
    setActiveRunningTest(testConfig);
  };

  // Save new custom test
  const handleSaveCustomTest = (newTest: CustomTest) => {
    const updated = saveCustomTest(newTest);
    setCustomTests(updated);
  };

  // Delete custom test
  const handleDeleteCustomTest = (id: string) => {
    const updated = deleteCustomTest(id);
    setCustomTests(updated);
  };

  // Finish test callback (history is saved and handled in LeetCode bottom console)
  const handleFinishTest = (result: TestResult) => {
    saveStoredHistory(result);
    setCustomTests(getCustomTests());
  };

  // Clear all data
  const handleClearAllData = () => {
    clearAllTypingData();
    setCustomTests(getCustomTests());
    setActiveRunningTest(null);
  };

  const isTestRunning = Boolean(activeRunningTest);

  return (
    <div
      className={`${settings.theme === "light" ? "theme-light" : "theme-dark"} min-h-screen w-full bg-[#1a1a1a] text-zinc-100 font-sans antialiased flex flex-col justify-between overflow-x-hidden`}
    >
      {/* Top Header (Shown when not in active typing test) */}
      {!isTestRunning && (
        <Header
          activeSection={activeSection}
          onSelectSection={(sec) => setActiveSection(sec)}
          selectedDuration={settings.selectedDuration}
          onSelectDuration={(dur) =>
            handleUpdateSettings({ selectedDuration: dur })
          }
          onOpenResetModal={() => setIsResetModalOpen(true)}
          onOpenCreateCustomModal={() => setIsCreateCustomModalOpen(true)}
          isTestRunning={isTestRunning}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
        {/* State 1: Active Test Running (Top Navbar integrated + Left Passage + Right Typing + LeetCode Bottom Console) */}
        {activeRunningTest && (
          <TypingTestSplitView
            key={activeRunningTest.id}
            testId={activeRunningTest.id}
            testTitle={activeRunningTest.title}
            category={activeRunningTest.category}
            difficulty={activeRunningTest.difficulty}
            testText={activeRunningTest.text}
            durationSeconds={activeRunningTest.durationSeconds}
            bonusTimeEnabled={settings.bonusTimeEnabled}
            backspaceEnabled={settings.backspaceEnabled}
            backspaceLimit={settings.backspaceLimit}
            fontStyle={settings.fontStyle}
            targetWpm={activeRunningTest.targetWpm}
            isCustom={activeRunningTest.isCustom}
            soundEnabled={settings.soundEnabled}
            onChangeFontStyle={(fontStyle) =>
              handleUpdateSettings({ fontStyle })
            }
            onToggleSound={() =>
              handleUpdateSettings({ soundEnabled: !settings.soundEnabled })
            }
            onFinishTest={handleFinishTest}
            onBackToSelection={() => setActiveRunningTest(null)}
            onNextChapter={handleNextChapter}
            onNavigateToProgress={() => {
              setActiveRunningTest(null);
              setActiveSection("progress");
            }}
          />
        )}

        {/* State 2: Standard Tests Selection */}
        {!activeRunningTest && activeSection === "standard" && (
          <TestSelectionList
            selectedDuration={settings.selectedDuration}
            bonusTimeEnabled={settings.bonusTimeEnabled}
            onToggleBonusTime={() =>
              handleUpdateSettings({
                bonusTimeEnabled: !settings.bonusTimeEnabled,
              })
            }
            backspaceEnabled={settings.backspaceEnabled}
            backspaceLimit={settings.backspaceLimit}
            onToggleBackspace={() =>
              handleUpdateSettings({
                backspaceEnabled: !settings.backspaceEnabled,
              })
            }
            onChangeBackspaceLimit={(backspaceLimit) =>
              handleUpdateSettings({ backspaceLimit })
            }
            onSelectDuration={(dur) =>
              handleUpdateSettings({ selectedDuration: dur })
            }
            onStartPredefinedTest={handleStartPredefinedTest}
          />
        )}

        {/* State 3: Custom Speed Tests List */}
        {!activeRunningTest && activeSection === "custom" && (
          <CustomTestsList
            customTests={customTests}
            onOpenCreateModal={() => setIsCreateCustomModalOpen(true)}
            onDeleteCustomTest={handleDeleteCustomTest}
            onStartCustomTest={handleStartCustomTest}
          />
        )}

        {/* State 4: Progress & Performance Reports Dashboard */}
        {!activeRunningTest && activeSection === "progress" && (
          <ProgressDashboard
            onStartNewTest={() => setActiveSection("standard")}
          />
        )}

        {/* State 5: Educational Typing Guide */}
        {!activeRunningTest && activeSection === "guide" && (
          <TypingGuidePage onBackToHome={() => setActiveSection("standard")} />
        )}

        {/* State 6: About Us & Methodology */}
        {!activeRunningTest && activeSection === "about" && (
          <AboutPage onBackToHome={() => setActiveSection("standard")} />
        )}

        {/* State 7: Privacy Policy (GDPR / CCPA / DART Cookies) */}
        {!activeRunningTest && activeSection === "privacy" && (
          <PrivacyPolicyPage
            onBackToHome={() => setActiveSection("standard")}
          />
        )}

        {/* State 8: Terms of Service */}
        {!activeRunningTest && activeSection === "terms" && (
          <TermsOfServicePage
            onBackToHome={() => setActiveSection("standard")}
          />
        )}
      </main>

      {/* Global Compliance & Navigation Footer */}
      {!isTestRunning && (
        <Footer onSelectSection={(sec) => setActiveSection(sec)} />
      )}

      {/* Create Custom Test Modal */}
      <CreateCustomTestModal
        isOpen={isCreateCustomModalOpen}
        onClose={() => setIsCreateCustomModalOpen(false)}
        onSave={handleSaveCustomTest}
      />

      {/* Reset Confirmation Modal */}
      <ResetConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleClearAllData}
      />
    </div>
  );
}
