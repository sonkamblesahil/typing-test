import React from 'react';
import { ShieldCheck, Lock, Eye, CheckCircle2, ArrowLeft } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onBackToHome: () => void;
}

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({ onBackToHome }) => {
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
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">Privacy Policy</h1>
        </div>
        <span className="text-xs text-zinc-500 font-mono">Last Updated: August 2026</span>
      </div>

      {/* Overview Card */}
      <div className="bg-[#242424] border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-3">
        <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-sm">
          <ShieldCheck className="w-5 h-5" />
          <span>Our Commitment to User Privacy</span>
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-zinc-300">
          At <strong>Typing Speed Test</strong> (accessible at our web domain), the privacy of our visitors is of paramount importance to us. This Privacy Policy document outlines the types of personal and analytical information that is collected and recorded by our platform and how we use it.
        </p>
      </div>

      {/* Main Sections */}
      <div className="bg-[#242424] border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-6 text-xs sm:text-sm leading-relaxed">
        {/* Section 1: Google AdSense & DoubleClick DART Cookies */}
        <section className="space-y-2">
          <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#ffa116]" />
            <span>1. Google AdSense & DoubleClick DART Cookie</span>
          </h2>
          <p className="text-zinc-400">
            Google is one of the third-party vendors on our site. It uses cookies, known as DART cookies, to serve ads to our site visitors based upon their visit to our website and other sites on the internet.
          </p>
          <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-2">
            <li>Google's use of advertising cookies enables it and its partners to serve ads to our users based on their visits to our site and/or other sites on the Internet.</li>
            <li>Users may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-emerald-400 underline hover:text-emerald-300">Google Ads Settings</a>.</li>
            <li>Alternatively, visitors can opt out of third-party vendor's use of cookies for personalized advertising by visiting <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className="text-emerald-400 underline hover:text-emerald-300">aboutads.info</a>.</li>
          </ul>
        </section>

        {/* Section 2: Client-Side Storage & Keystroke Privacy */}
        <section className="space-y-2 border-t border-zinc-800 pt-4">
          <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <span>2. Local Data Storage & Zero Keystroke Logging</span>
          </h2>
          <p className="text-zinc-400">
            We prioritize zero-surveillance design:
          </p>
          <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-2">
            <li>Your test results, typing history, and custom drills are stored exclusively in your browser's local storage (<code className="text-zinc-300 bg-zinc-800 px-1 py-0.5 rounded">localStorage</code>).</li>
            <li>We do <strong>NOT</strong> record, transmit, or store your actual raw keypresses, keystroke timing intervals, or typed text on remote servers.</li>
            <li>You can clear all stored records at any time using the "Reset" button in the navigation bar.</li>
          </ul>
        </section>

        {/* Section 3: Log Files & Standard Web Analytics */}
        <section className="space-y-2 border-t border-zinc-800 pt-4">
          <h2 className="text-base font-bold text-zinc-100">3. Log Files</h2>
          <p className="text-zinc-400">
            Like standard web servers, our hosting infrastructure utilizes log files. These files log visitors when they visit websites. The information collected includes internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date and time stamp, referring/exit pages, and number of clicks. These are not linked to any personally identifiable information.
          </p>
        </section>

        {/* Section 4: GDPR & CCPA Rights */}
        <section className="space-y-2 border-t border-zinc-800 pt-4">
          <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>4. GDPR & CCPA Privacy Rights</span>
          </h2>
          <p className="text-zinc-400">
            Under data protection regulations including the General Data Protection Regulation (GDPR) and California Consumer Privacy Act (CCPA), you have the right to request information on data collected, request deletion of any personal data, and opt out of the sale or sharing of personal data.
          </p>
        </section>

        {/* Section 5: Children's Privacy */}
        <section className="space-y-2 border-t border-zinc-800 pt-4">
          <h2 className="text-base font-bold text-zinc-100">5. Children's Online Privacy Protection Act (COPPA)</h2>
          <p className="text-zinc-400">
            We do not knowingly collect any Personal Identifiable Information from children under the age of 13. If you believe your child provided this kind of information on our website, please contact us immediately and we will promptly remove such information.
          </p>
        </section>

        {/* Section 6: Contact Information */}
        <section className="space-y-2 border-t border-zinc-800 pt-4">
          <h2 className="text-base font-bold text-zinc-100">6. Contact Us</h2>
          <p className="text-zinc-400">
            If you have any questions or suggestions regarding our Privacy Policy, please contact our support team at <strong className="text-zinc-200 font-mono">support@typingspeedtest.app</strong>.
          </p>
        </section>
      </div>
    </div>
  );
};
