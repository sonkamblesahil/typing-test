import React from 'react';
import { FileText, ArrowLeft, CheckCircle2, AlertTriangle } from 'lucide-react';

interface TermsOfServicePageProps {
  onBackToHome: () => void;
}

export const TermsOfServicePage: React.FC<TermsOfServicePageProps> = ({ onBackToHome }) => {
  return (
    <div className="w-full h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 max-w-5xl mx-auto text-zinc-300 space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToHome}
            className="flex items-center gap-1.5 text-xs font-bold text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Tests</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">Terms of Service</h1>
        </div>
        <span className="text-xs text-zinc-500 font-mono">Last Updated: August 2026</span>
      </div>

      <div className="bg-[#242424] border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-6 text-xs sm:text-sm leading-relaxed">
        {/* Section 1: Agreement */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>1. Acceptance of Terms</span>
          </h2>
          <p className="text-zinc-400">
            By accessing and utilizing <strong>Typing Speed Test</strong>, you acknowledge that you have read, understood, and agreed to be bound by these Terms of Service and comply with all applicable laws and regulations.
          </p>
        </section>

        {/* Section 2: Use License & Conduct */}
        <section className="space-y-2 border-t border-zinc-800 pt-4">
          <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>2. Permitted Use & Conduct</span>
          </h2>
          <p className="text-zinc-400">
            You are granted a free, non-exclusive license to use the speed testing tools, educational content, and analytics for personal skill development, academic evaluation, or workplace training. You agree not to:
          </p>
          <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-2">
            <li>Deploy automated bots, macro scripts, or programmatic scrapers to falsify speed benchmarks or overload platform resources.</li>
            <li>Attempt to decompile, reverse engineer, or exploit any algorithmic evaluation scripts.</li>
            <li>Use the custom drill generator to input unlawful, abusive, or malicious code.</li>
          </ul>
        </section>

        {/* Section 3: Intellectual Property */}
        <section className="space-y-2 border-t border-zinc-800 pt-4">
          <h2 className="text-base font-bold text-zinc-100">3. Intellectual Property Rights</h2>
          <p className="text-zinc-400">
            All algorithms, UI themes, visual layouts, branding assets, and editorial guides on this website are the proprietary property of Typing Speed Test and protected by copyright and intellectual property treaties.
          </p>
        </section>

        {/* Section 4: Disclaimer of Warranties */}
        <section className="space-y-2 border-t border-zinc-800 pt-4">
          <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>4. Disclaimer & Limitation of Liability</span>
          </h2>
          <p className="text-zinc-400">
            The services and benchmarks are provided on an "AS IS" and "AS AVAILABLE" basis without warranties of any kind. In no event shall Typing Speed Test or its operators be liable for any indirect, incidental, or consequential damages arising from the use or inability to use the platform.
          </p>
        </section>

        {/* Section 5: Governing Law & Updates */}
        <section className="space-y-2 border-t border-zinc-800 pt-4">
          <h2 className="text-base font-bold text-zinc-100">5. Modifications to Terms</h2>
          <p className="text-zinc-400">
            We reserve the right to revise or update these terms at our discretion. Continued use of the platform after updates constitutes acceptance of the modified Terms.
          </p>
        </section>
      </div>
    </div>
  );
};
