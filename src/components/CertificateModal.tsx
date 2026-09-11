import React, { useState, useEffect, useRef } from "react";
import { TypingCertificate } from "../types";
import {
  getTierConfig,
  downloadCertificateImage,
  drawCertificateToCanvas,
} from "../utils/certificates";
import {
  saveStoredCertificate,
  saveRecipientName,
  getSavedRecipientName,
} from "../utils/storage";
import confetti from "canvas-confetti";
import {
  Award,
  Download,
  Printer,
  Copy,
  Check,
  Share2,
  X,
  Sparkles,
  ShieldCheck,
  User,
  ExternalLink,
} from "lucide-react";

interface CertificateModalProps {
  certificate: TypingCertificate | null;
  isOpen: boolean;
  onClose: () => void;
  onCertificateSaved?: (cert: TypingCertificate) => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  certificate,
  isOpen,
  onClose,
  onCertificateSaved,
}) => {
  const [recipientName, setRecipientName] = useState<string>("");
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"preview" | "details">("preview");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize recipient name on certificate open
  useEffect(() => {
    if (certificate && isOpen) {
      const savedName = getSavedRecipientName();
      setRecipientName(
        savedName || certificate.recipientName || "Typist Achiever",
      );
      setIsSaved(false);
      setIsCopied(false);

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
          colors: ["#ffa116", "#10b981", "#38bdf8", "#fbbf24", "#f43f5e"],
        });
      } catch {
        // ignore
      }
    }
  }, [certificate, isOpen]);

  // Update canvas preview when certificate or recipient name changes
  useEffect(() => {
    if (certificate && canvasRef.current) {
      const updatedCert: TypingCertificate = {
        ...certificate,
        recipientName: recipientName.trim() || "Typist Achiever",
      };
      drawCertificateToCanvas(updatedCert, canvasRef.current);
    }
  }, [certificate, recipientName]);

  if (!isOpen || !certificate) return null;

  const currentCert: TypingCertificate = {
    ...certificate,
    recipientName: recipientName.trim() || "Typist Achiever",
  };

  const tier = getTierConfig(currentCert.wpm);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setRecipientName(val);
    saveRecipientName(val);
  };

  const handleDownload = () => {
    downloadCertificateImage(currentCert);
    handleSaveToVault();
  };

  const handleSaveToVault = () => {
    saveStoredCertificate(currentCert);
    setIsSaved(true);
    if (onCertificateSaved) {
      onCertificateSaved(currentCert);
    }
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleCopyLink = () => {
    const verificationUrl = `https://typingspeedometer.vercel.app/#certificates?id=${currentCert.id}`;
    navigator.clipboard.writeText(verificationUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handlePrint = () => {
    const canvas = document.createElement("canvas");
    drawCertificateToCanvas(currentCert, canvas);
    const dataUrl = canvas.toDataURL("image/png");

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Official Typing Certificate — ${currentCert.recipientName}</title>
            <style>
              @page { size: landscape; margin: 0; }
              body { margin: 0; padding: 0; display: flex; align-items: center; justify-content: center; background: #000; height: 100vh; }
              img { width: 100%; height: 100%; object-fit: contain; }
            </style>
          </head>
          <body>
            <img src="${dataUrl}" onload="window.print();" />
          </body>
        </html>
      `);
      printWindow.document.close();
    }
    handleSaveToVault();
  };

  const handleShareLinkedIn = () => {
    const text = `I just earned my official ${tier.title} Certification on Typing Speedometer with ${currentCert.wpm} WPM and ${currentCert.accuracy}% Accuracy! 🚀\nCertificate ID: ${currentCert.id}\nVerify at https://typingspeedometer.vercel.app/`;
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent("https://typingspeedometer.vercel.app/")}&summary=${encodeURIComponent(text)}`;
    window.open(shareUrl, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#1e1e1e] border border-zinc-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[94vh]">
        {/* Modal Top Bar */}
        <div className="px-5 py-3.5 bg-[#252525] border-b border-zinc-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-[#ffa116]">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-zinc-100 flex items-center gap-2">
                Official Typing Certificate
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] bg-emerald-500/15 text-emerald-400 font-semibold px-2 py-0.5 rounded border border-emerald-500/30">
                  <ShieldCheck className="w-3 h-3" />
                  Verified
                </span>
              </h2>
              <p className="text-[11px] text-zinc-400 font-mono">
                ID: {currentCert.id} • Issued {currentCert.issueDate}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Scrollable Area */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {/* Recipient Customization Form */}
          <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div className="flex-1">
              <label
                htmlFor="recipient-name-input"
                className="block text-xs font-semibold text-zinc-300 mb-1 flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5 text-[#ffa116]" />
                Name on Certificate (Edit for Official Credentials):
              </label>
              <input
                id="recipient-name-input"
                type="text"
                value={recipientName}
                onChange={handleNameChange}
                placeholder="Enter your full name..."
                maxLength={40}
                className="w-full bg-[#242424] border border-zinc-700 rounded-xl px-3.5 py-2 text-sm text-zinc-100 font-medium focus:outline-none focus:border-[#ffa116] transition-colors"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div
                className={`px-3 py-2 rounded-xl border flex items-center gap-2 ${tier.badgeBg} ${tier.badgeBorder}`}
              >
                <Sparkles className={`w-4 h-4 ${tier.badgeColor}`} />
                <div className="text-left">
                  <div className="text-[10px] uppercase font-bold text-zinc-400 leading-none">
                    Honor Rank
                  </div>
                  <div className={`text-xs font-bold ${tier.badgeColor}`}>
                    {tier.title}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Certificate Canvas / Live Preview Container */}
          <div className="relative bg-[#0d0f15] border-2 border-amber-500/40 rounded-2xl p-2 sm:p-3 shadow-inner flex flex-col items-center justify-center overflow-hidden">
            {/* Visual Canvas Render */}
            <canvas
              ref={canvasRef}
              className="w-full h-auto max-h-[50vh] object-contain rounded-xl shadow-2xl border border-zinc-800"
              style={{ aspectRatio: "3 / 2" }}
            />
          </div>

          {/* Metrics Overview Pill Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="bg-[#242424] border border-zinc-800 p-2.5 rounded-xl">
              <span className="text-[10px] uppercase font-semibold text-zinc-400">
                Typing Speed
              </span>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
                {currentCert.wpm} WPM
              </div>
              <span className="text-[9px] text-zinc-500 font-mono">
                Raw: {currentCert.rawWpm} WPM
              </span>
            </div>

            <div className="bg-[#242424] border border-zinc-800 p-2.5 rounded-xl">
              <span className="text-[10px] uppercase font-semibold text-zinc-400">
                Match Accuracy
              </span>
              <div className="text-xl font-bold font-mono text-cyan-400 mt-0.5">
                {currentCert.accuracy}%
              </div>
              <span className="text-[9px] text-zinc-500 font-mono">
                Standard Metric
              </span>
            </div>

            <div className="bg-[#242424] border border-zinc-800 p-2.5 rounded-xl">
              <span className="text-[10px] uppercase font-semibold text-zinc-400">
                Exam Length
              </span>
              <div className="text-xl font-bold font-mono text-amber-400 mt-0.5">
                {Math.round(currentCert.durationSeconds / 60)} min
              </div>
              <span className="text-[9px] text-zinc-500 font-mono">
                {currentCert.durationSeconds}s timed test
              </span>
            </div>

            <div className="bg-[#242424] border border-zinc-800 p-2.5 rounded-xl">
              <span className="text-[10px] uppercase font-semibold text-zinc-400">
                Credential ID
              </span>
              <div className="text-xs font-bold font-mono text-zinc-200 mt-1 truncate">
                {currentCert.id}
              </div>
              <span className="text-[9px] text-emerald-400/90 font-mono">
                Verifiable Online
              </span>
            </div>
          </div>
        </div>

        {/* Modal Bottom Actions Footer */}
        <div className="px-5 py-3.5 bg-[#252525] border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveToVault}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                isSaved
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                  : "bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700"
              }`}
            >
              {isSaved ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 text-[#ffa116]" />
              )}
              <span>{isSaved ? "Saved to Vault!" : "Save to Vault"}</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Copy verification link"
            >
              {isCopied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{isCopied ? "Link Copied!" : "Copy Link"}</span>
            </button>

            <button
              onClick={handleShareLinkedIn}
              className="hidden sm:flex px-3 py-2 rounded-xl text-xs font-semibold bg-[#0077b5]/15 hover:bg-[#0077b5]/25 text-[#38bdf8] border border-[#0077b5]/30 transition-colors items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              onClick={handleDownload}
              className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-[#ffa116] hover:bg-[#ff8f00] transition-all shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Download High-Res PNG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
