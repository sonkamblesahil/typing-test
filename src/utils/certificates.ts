import { TestResult, CertificateTier, TypingCertificate } from '../types';

export interface TierConfig {
  tier: CertificateTier;
  title: string;
  minWpm: number;
  maxWpm: number;
  badgeColor: string;
  badgeBorder: string;
  badgeBg: string;
  accentHex: string;
  sealColor: string;
  description: string;
}

export const CERTIFICATE_TIERS: TierConfig[] = [
  {
    tier: 'Novice',
    title: '30 WPM Foundational',
    minWpm: 30,
    maxWpm: 39,
    badgeColor: 'text-amber-400',
    badgeBorder: 'border-amber-500/40',
    badgeBg: 'bg-amber-500/10',
    accentHex: '#d97706',
    sealColor: '#b45309',
    description: 'Foundational touch typing proficiency with consistent key mapping.',
  },
  {
    tier: 'Intermediate',
    title: '40 WPM Standard',
    minWpm: 40,
    maxWpm: 49,
    badgeColor: 'text-blue-400',
    badgeBorder: 'border-blue-500/40',
    badgeBg: 'bg-blue-500/10',
    accentHex: '#3b82f6',
    sealColor: '#2563eb',
    description: 'Solid everyday typing speed matching standard global workplace baseline.',
  },
  {
    tier: 'Proficient',
    title: '50 WPM Professional',
    minWpm: 50,
    maxWpm: 59,
    badgeColor: 'text-emerald-400',
    badgeBorder: 'border-emerald-500/40',
    badgeBg: 'bg-emerald-500/10',
    accentHex: '#10b981',
    sealColor: '#059669',
    description: 'Fluent keyboarding efficiency exceeding standard office benchmarks.',
  },
  {
    tier: 'Proficient',
    title: '60 WPM High Speed',
    minWpm: 60,
    maxWpm: 69,
    badgeColor: 'text-teal-400',
    badgeBorder: 'border-teal-500/40',
    badgeBg: 'bg-teal-500/10',
    accentHex: '#14b8a6',
    sealColor: '#0d9488',
    description: 'High-speed professional workplace efficiency and keyboard mastery.',
  },
  {
    tier: 'Advanced',
    title: '70 WPM Advanced',
    minWpm: 70,
    maxWpm: 79,
    badgeColor: 'text-cyan-400',
    badgeBorder: 'border-cyan-500/40',
    badgeBg: 'bg-cyan-500/10',
    accentHex: '#06b6d4',
    sealColor: '#0891b2',
    description: 'Elite fluid typing with advanced muscle memory and rapid rhythm.',
  },
  {
    tier: 'Pro',
    title: '80 WPM Specialist',
    minWpm: 80,
    maxWpm: 89,
    badgeColor: 'text-indigo-400',
    badgeBorder: 'border-indigo-500/40',
    badgeBg: 'bg-indigo-500/10',
    accentHex: '#6366f1',
    sealColor: '#4f46e5',
    description: 'Upper 10% typing velocity suitable for intensive transcription and engineering.',
  },
  {
    tier: 'Pro',
    title: '90 WPM Expert Speed',
    minWpm: 90,
    maxWpm: 99,
    badgeColor: 'text-purple-400',
    badgeBorder: 'border-purple-500/40',
    badgeBg: 'bg-purple-500/10',
    accentHex: '#a855f7',
    sealColor: '#9333ea',
    description: 'Upper 5% velocity displaying exceptional keyboard stamina and accuracy.',
  },
  {
    tier: 'Master',
    title: '100 WPM Master Typist',
    minWpm: 100,
    maxWpm: 109,
    badgeColor: 'text-[#ffa116]',
    badgeBorder: 'border-[#ffa116]/50',
    badgeBg: 'bg-[#ffa116]/10',
    accentHex: '#ffa116',
    sealColor: '#ea580c',
    description: 'Prestige Century Club mastery exceeding 100 Words Per Minute.',
  },
  {
    tier: 'Master',
    title: '110 WPM Elite Master',
    minWpm: 110,
    maxWpm: 119,
    badgeColor: 'text-amber-300',
    badgeBorder: 'border-amber-400/50',
    badgeBg: 'bg-amber-400/10',
    accentHex: '#fbbf24',
    sealColor: '#d97706',
    description: 'Remarkable apex speed typing reaching the upper 1% globally.',
  },
  {
    tier: 'Grandmaster',
    title: '120+ WPM Grandmaster',
    minWpm: 120,
    maxWpm: 999,
    badgeColor: 'text-rose-400',
    badgeBorder: 'border-rose-500/50',
    badgeBg: 'bg-rose-500/10',
    accentHex: '#f43f5e',
    sealColor: '#e11d48',
    description: 'Legendary world-class typing speed prowess (Top 0.1% worldwide).',
  },
];

export function getTierConfig(wpm: number): TierConfig {
  for (let i = CERTIFICATE_TIERS.length - 1; i >= 0; i--) {
    if (wpm >= CERTIFICATE_TIERS[i].minWpm) {
      return CERTIFICATE_TIERS[i];
    }
  }
  return CERTIFICATE_TIERS[0];
}

export function generateVerificationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const year = new Date().getFullYear();
  return `TS-${year}-${code}`;
}

export function isResultEligibleForCertificate(result: TestResult): { eligible: boolean; reason?: string } {
  if (result.isMatchFailed) {
    return { eligible: false, reason: 'Accuracy match was below the 80% passing threshold.' };
  }
  if (result.durationSeconds < 60 && (result.timeSpentSeconds || 0) < 60) {
    return { eligible: false, reason: 'Test duration must be at least 1 minute (60 seconds) for certification.' };
  }
  if (result.accuracy < 85) {
    return { eligible: false, reason: 'Accuracy must be at least 85% to qualify for an official certificate.' };
  }
  if (result.wpm < 20) {
    return { eligible: false, reason: 'Typing speed must be at least 20 WPM to receive certification.' };
  }
  return { eligible: true };
}

export function createCertificateFromResult(result: TestResult, recipientName: string): TypingCertificate {
  const tierConfig = getTierConfig(result.wpm);
  const now = new Date();
  const issueDate = now.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return {
    id: generateVerificationCode(),
    recipientName: recipientName.trim() || 'Typist Achiever',
    wpm: result.wpm,
    rawWpm: result.rawWpm || result.wpm,
    accuracy: result.accuracy,
    durationSeconds: result.durationSeconds || result.timeSpentSeconds || 60,
    testTitle: result.testTitle || 'Official Typing Benchmark',
    issueDate,
    issueTimestamp: Date.now(),
    tier: tierConfig.tier,
    verificationCode: generateVerificationCode(),
  };
}

/**
 * High-Resolution HTML5 Canvas Renderer (2400x1600, 300 DPI crisp scale)
 */
export function drawCertificateToCanvas(cert: TypingCertificate, canvas: HTMLCanvasElement): void {
  const width = 2400;
  const height = 1600;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tier = getTierConfig(cert.wpm);

  // 1. Background (Deep Slate / Obsidian Navy with subtle radial glow)
  ctx.fillStyle = '#0f1117';
  ctx.fillRect(0, 0, width, height);

  const radialGradient = ctx.createRadialGradient(
    width / 2,
    height / 2,
    100,
    width / 2,
    height / 2,
    width * 0.7
  );
  radialGradient.addColorStop(0, '#1c2230');
  radialGradient.addColorStop(0.6, '#11151e');
  radialGradient.addColorStop(1, '#090b10');
  ctx.fillStyle = radialGradient;
  ctx.fillRect(0, 0, width, height);

  // 2. Ornate Double Gold Outer Border
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#d4af37'; // Gold
  ctx.strokeRect(60, 60, width - 120, height - 120);

  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fef08a'; // Bright gold inner pinstripe
  ctx.strokeRect(84, 84, width - 168, height - 168);

  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
  ctx.strokeRect(100, 100, width - 200, height - 200);

  // Corner Ornaments
  const drawCorner = (x: number, y: number, angle: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(60, 0);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 60);
    ctx.moveTo(15, 15);
    ctx.arc(15, 15, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  drawCorner(110, 110, 0);
  drawCorner(width - 110, 110, Math.PI / 2);
  drawCorner(width - 110, height - 110, Math.PI);
  drawCorner(110, height - 110, (3 * Math.PI) / 2);

  // 3. Header Title & Branding
  ctx.textAlign = 'center';

  // Sub-header eyebrow
  ctx.font = '600 32px "Inter", "Segoe UI", sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.letterSpacing = '6px';
  ctx.fillText('TYPING SPEEDOMETER • INTERNATIONAL CERTIFICATION', width / 2, 230);

  // Main Certificate Title
  ctx.font = 'bold 84px "Times New Roman", Georgia, serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('CERTIFICATE OF PROFICIENCY', width / 2, 330);

  // Gold Divider Line with Diamond
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 320, 370);
  ctx.lineTo(width / 2 + 320, 370);
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(width / 2, 370, 8, 0, Math.PI * 2);
  ctx.fill();

  // 4. "This is proudly presented to"
  ctx.font = 'italic 36px "Times New Roman", Georgia, serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('This official certificate is proudly awarded to', width / 2, 450);

  // 5. Recipient Full Name
  ctx.font = 'bold 96px "Times New Roman", Georgia, serif';
  ctx.fillStyle = '#ffa116';
  ctx.fillText(cert.recipientName, width / 2, 570);

  // Recipient Underline
  ctx.strokeStyle = 'rgba(255, 161, 22, 0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 400, 610);
  ctx.lineTo(width / 2 + 400, 610);
  ctx.stroke();

  // 6. Test Achievement Description
  ctx.font = '400 34px "Inter", "Segoe UI", sans-serif';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(
    `for successfully achieving standard typing speed on the ${cert.testTitle}`,
    width / 2,
    680
  );
  ctx.fillText(
    'measured in accordance with the International Standard 5-Character Metric.',
    width / 2,
    730
  );

  // 7. Stat Cards Grid (4 Pill Boxes)
  const cardY = 820;
  const cardW = 380;
  const cardH = 200;
  const gap = 40;
  const startX = (width - (4 * cardW + 3 * gap)) / 2;

  const stats = [
    { label: 'NET TYPING SPEED', val: `${cert.wpm}`, unit: 'WPM', color: '#10b981' },
    { label: 'MATCH ACCURACY', val: `${cert.accuracy}%`, unit: 'ACC', color: '#38bdf8' },
    { label: 'RAW SPEED', val: `${cert.rawWpm}`, unit: 'WPM', color: '#a855f7' },
    { label: 'EXAM DURATION', val: `${Math.round(cert.durationSeconds / 60)}m`, unit: `${cert.durationSeconds}s`, color: '#f59e0b' },
  ];

  stats.forEach((st, idx) => {
    const cx = startX + idx * (cardW + gap);
    
    // Card background
    ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
    ctx.lineWidth = 2;
    
    // Rounded rect
    ctx.beginPath();
    ctx.roundRect(cx, cardY, cardW, cardH, 20);
    ctx.fill();
    ctx.stroke();

    // Card Top Label
    ctx.font = 'bold 22px "Inter", sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(st.label, cx + cardW / 2, cardY + 50);

    // Card Main Value
    ctx.font = 'bold 72px "Inter", sans-serif';
    ctx.fillStyle = st.color;
    ctx.fillText(st.val, cx + cardW / 2, cardY + 130);

    // Card Sub Unit
    ctx.font = '500 20px "Inter", sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText(st.unit, cx + cardW / 2, cardY + 170);
  });

  // 8. Tier Badge Ribbon (Middle Bottom)
  const tierY = 1100;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.strokeStyle = tier.accentHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(width / 2 - 320, tierY, 640, 70, 35);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 28px "Inter", sans-serif';
  ctx.fillStyle = tier.accentHex;
  ctx.fillText(`★ CERTIFIED ${tier.title.toUpperCase()} ★`, width / 2, tierY + 45);

  // 9. Official Gold Stamp / Seal (Left Bottom)
  const sealX = 360;
  const sealY = 1350;
  const sealRadius = 110;

  // Seal outer glow
  ctx.save();
  ctx.beginPath();
  ctx.arc(sealX, sealY, sealRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#b45309';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(sealX, sealY, sealRadius - 10, 0, Math.PI * 2);
  ctx.fillStyle = '#d97706';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(sealX, sealY, sealRadius - 20, 0, Math.PI * 2);
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Seal Star
  ctx.font = 'bold 44px sans-serif';
  ctx.fillStyle = '#fef08a';
  ctx.fillText('★', sealX, sealY - 15);

  ctx.font = 'bold 20px "Inter", sans-serif';
  ctx.fillStyle = '#fffbeb';
  ctx.fillText('VERIFIED', sealX, sealY + 20);
  ctx.font = 'bold 16px "Inter", sans-serif';
  ctx.fillStyle = '#fef08a';
  ctx.fillText('STANDARD', sealX, sealY + 45);
  ctx.restore();

  // 10. Signatures & Verification Details (Right Bottom)
  // Date of Issue
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px "Inter", sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(cert.issueDate, width / 2, 1330);

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 160, 1350);
  ctx.lineTo(width / 2 + 160, 1350);
  ctx.stroke();

  ctx.font = '500 20px "Inter", sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('DATE OF ISSUANCE', width / 2, 1385);

  // Digital Signature
  const sigX = width - 420;
  ctx.font = 'italic bold 38px "Times New Roman", Georgia, cursive';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('Typing Speedometer Board', sigX, 1330);

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sigX - 180, 1350);
  ctx.lineTo(sigX + 180, 1350);
  ctx.stroke();

  ctx.font = '500 20px "Inter", sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('OFFICIAL CERTIFYING ENGINE', sigX, 1385);

  // 11. Bottom Certificate ID & Verification URL
  ctx.textAlign = 'center';
  ctx.font = 'mono 22px monospace';
  ctx.fillStyle = '#64748b';
  ctx.fillText(
    `Certificate ID: ${cert.id}  •  Verify at: typingspeedometer.vercel.app  •  Security Hash: ${cert.verificationCode}`,
    width / 2,
    1480
  );
}

export function downloadCertificateImage(cert: TypingCertificate): void {
  const canvas = document.createElement('canvas');
  drawCertificateToCanvas(cert, canvas);
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const safeName = cert.recipientName.replace(/[^a-zA-Z0-9]/g, '_');
  link.download = `Typing_Certificate_${safeName}_${cert.wpm}WPM_${cert.id}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
