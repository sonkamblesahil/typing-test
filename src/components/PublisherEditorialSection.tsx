import React, { useState } from 'react';
import { BookOpen, Award, CheckCircle2, HelpCircle, ChevronDown, ChevronUp, Zap, Sparkles } from 'lucide-react';

type TabKey = 'formula' | 'tiers' | 'rules' | 'faq';

export const PublisherEditorialSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('formula');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'How is Words Per Minute (WPM) calculated on this platform?',
      answer:
        'Words Per Minute (WPM) is computed using the international standard formula where one standardized "word" equals exactly 5 keystrokes (including characters, spaces, and punctuation). Net WPM is calculated as (Gross Keystrokes / 5) minus Uncorrected Errors, divided by total test elapsed minutes.',
    },
    {
      question: 'What is the mandatory 80% accuracy match rule?',
      answer:
        'To prevent artificial speed inflation from random keystrokes or skipping words, our testing engine requires at least 80% accuracy against the reference passage for a session to be certified.',
    },
    {
      question: 'Why do practice tests and drills include +1/3 extra relaxed time?',
      answer:
        'To reduce typing anxiety and avoid strict abrupt cutoffs mid-word, every practice drill and test includes a +1/3 extra bonus time allowance (e.g. 80s for 1 min, 560s for 7 min). Your final WPM is always calculated from your precise net elapsed time, giving you a calm, realistic typing environment.',
    },
    {
      question: 'What is considered a good typing speed for programmers and professionals?',
      answer:
        'The global average typing speed is approximately 40 WPM. For software engineers, data analysts, and writers, a productive range is 60–80 WPM with 95%+ accuracy. Competitive typists often exceed 100–120 WPM.',
    },
    {
      question: 'How does touch typing improve coding efficiency and focus?',
      answer:
        'Touch typing removes cognitive friction. When your fingers instinctively find brackets, operators, and alphanumeric characters through tactile muscle memory, your cognitive bandwidth remains entirely focused on problem-solving.',
    },
    {
      question: 'Are my typing tests and custom passages stored securely?',
      answer:
        'Yes. All typing test histories, speed records, and custom drill passages are saved locally within your browser using secure client-side storage with zero remote keystroke logging.',
    },
  ];

  const speedTiers = [
    { level: 'Beginner', range: '20 – 35 WPM', desc: 'Developing home row familiarity and reducing hunt-and-peck habits.', color: 'text-zinc-300 border-zinc-700 bg-zinc-800/40' },
    { level: 'Intermediate', range: '36 – 55 WPM', desc: 'Standard conversational speed with solid accuracy on common vocabulary.', color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' },
    { level: 'Proficient', range: '56 – 75 WPM', desc: 'Professional office & developer benchmark with fluent muscle memory.', color: 'text-amber-400 border-amber-500/20 bg-amber-500/5' },
    { level: 'Advanced', range: '76 – 95 WPM', desc: 'Rapid keyboard navigation with high symbol precision.', color: 'text-rose-400 border-rose-500/20 bg-rose-500/5' },
    { level: 'Competitive', range: '96+ WPM', desc: 'Elite tournament speed tier with exceptional burst velocity.', color: 'text-purple-400 border-purple-500/20 bg-purple-500/5' },
  ];

  return (
    <section className="w-full mt-4 bg-[#222222] border border-zinc-800 rounded-xl p-3.5 sm:p-4 text-zinc-300 shadow-xs">
      {/* Compact Header & Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-zinc-800/80 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-zinc-200">
              Typing Standards & Reference Guide
            </h2>
            <span className="text-[10px] text-zinc-400 hidden sm:inline">
              International WPM formulas, benchmark tiers, ergonomic rules, and FAQs
            </span>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none bg-[#1a1a1a] p-0.5 rounded-lg border border-zinc-800 shrink-0 text-[11px]">
          <button
            onClick={() => setActiveTab('formula')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'formula'
                ? 'bg-zinc-800 text-emerald-400 font-semibold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            WPM Formula
          </button>
          <button
            onClick={() => setActiveTab('tiers')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'tiers'
                ? 'bg-zinc-800 text-emerald-400 font-semibold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Skill Tiers
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'rules'
                ? 'bg-zinc-800 text-emerald-400 font-semibold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Touch Typing Rules
          </button>
          <button
            onClick={() => setActiveTab('faq')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'faq'
                ? 'bg-zinc-800 text-emerald-400 font-semibold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            FAQ
          </button>
        </div>
      </div>

      {/* Tab Content 1: WPM Formula & Calculation */}
      {activeTab === 'formula' && (
        <div className="pt-3 grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          <div className="bg-[#1a1a1a] border border-zinc-800/80 rounded-lg p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
              <Zap className="w-3.5 h-3.5" />
              <span>Standard 5-Key Formula</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Standardized as <strong className="text-zinc-200">5 keystrokes = 1 word</strong> (including spaces and punctuation) for consistent cross-language comparability.
            </p>
          </div>

          <div className="bg-[#1a1a1a] border border-zinc-800/80 rounded-lg p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs">
              <Award className="w-3.5 h-3.5" />
              <span>Accuracy Over Speed</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Fixing errors takes 3–4 corrective strokes. Targeting <strong className="text-zinc-200">95%+ accuracy</strong> produces faster net WPM than fast, sloppy typing.
            </p>
          </div>

          <div className="bg-[#1a1a1a] border border-zinc-800/80 rounded-lg p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-purple-400 font-bold text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pacing & Smooth Rhythm</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              A smooth, steady cadence prevents finger fatigue and allows tactile muscle memory to handle complex symbol combinations effortlessly.
            </p>
          </div>
        </div>
      )}

      {/* Tab Content 2: Speed Tiers & Benchmarks */}
      {activeTab === 'tiers' && (
        <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs">
          {speedTiers.map((tier, idx) => (
            <div
              key={idx}
              className={`border rounded-lg p-2.5 flex flex-col justify-between space-y-1 ${tier.color}`}
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider block opacity-90">
                  {tier.level}
                </span>
                <div className="text-sm font-bold font-mono text-zinc-100 mt-0.5">
                  {tier.range}
                </div>
              </div>
              <p className="text-[10px] text-zinc-400 leading-snug">
                {tier.desc}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tab Content 3: 5 Core Rules */}
      {activeTab === 'rules' && (
        <div className="pt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          <div className="bg-[#1a1a1a] border border-zinc-800/80 rounded-lg p-2.5 flex items-start gap-2">
            <span className="w-5 h-5 rounded bg-zinc-800 text-emerald-400 font-bold text-[10px] flex items-center justify-center shrink-0">1</span>
            <div>
              <strong className="text-zinc-200 text-xs block">Home Row Anchor (ASDF - JKL;)</strong>
              <p className="text-[11px] text-zinc-400">Keep index fingers anchored to the physical bumps on F and J keys between words.</p>
            </div>
          </div>

          <div className="bg-[#1a1a1a] border border-zinc-800/80 rounded-lg p-2.5 flex items-start gap-2">
            <span className="w-5 h-5 rounded bg-zinc-800 text-emerald-400 font-bold text-[10px] flex items-center justify-center shrink-0">2</span>
            <div>
              <strong className="text-zinc-200 text-xs block">Eyes on the Passage</strong>
              <p className="text-[11px] text-zinc-400">Avoid looking down at the keyboard to train tactile neural pathways.</p>
            </div>
          </div>

          <div className="bg-[#1a1a1a] border border-zinc-800/80 rounded-lg p-2.5 flex items-start gap-2">
            <span className="w-5 h-5 rounded bg-zinc-800 text-emerald-400 font-bold text-[10px] flex items-center justify-center shrink-0">3</span>
            <div>
              <strong className="text-zinc-200 text-xs block">Floating Wrist Posture</strong>
              <p className="text-[11px] text-zinc-400">Keep wrists hovering gently above the desk to prevent carpal pressure.</p>
            </div>
          </div>

          <div className="bg-[#1a1a1a] border border-zinc-800/80 rounded-lg p-2.5 flex items-start gap-2">
            <span className="w-5 h-5 rounded bg-zinc-800 text-emerald-400 font-bold text-[10px] flex items-center justify-center shrink-0">4</span>
            <div>
              <strong className="text-zinc-200 text-xs block">Dedicated Finger Mapping</strong>
              <p className="text-[11px] text-zinc-400">Allocate pinkies for Shift/Enter/Backspace and thumbs for Spacebar.</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 4: Interactive FAQ */}
      {activeTab === 'faq' && (
        <div className="pt-3 space-y-1.5">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={idx}
                className="border border-zinc-800/80 rounded-lg overflow-hidden bg-[#1a1a1a]"
              >
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full px-3 py-2 text-left font-semibold text-xs text-zinc-300 hover:text-white flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span>{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-3 pb-2.5 text-[11px] text-zinc-400 leading-relaxed border-t border-zinc-800/60 pt-1.5">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
