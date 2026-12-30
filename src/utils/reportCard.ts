import {
  MAX_TOTAL_SCORE,
  QUESTIONS,
  getMaturityLevel,
  getSecurityIndexPercent,
} from '../data/questions';
import type { ScoreValue } from '../types';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function printGuestPdf(token: string): void {
  const prevTitle = document.title;
  const dateStamp = new Date().toISOString().slice(0, 10);
  const safeToken = token.replace(/[^a-zA-Z0-9_-]/g, '');
  document.title = `cyber-checkup-report-${safeToken}-${dateStamp}`;

  const restore = () => {
    document.title = prevTitle;
    window.removeEventListener('afterprint', restore);
  };
  window.addEventListener('afterprint', restore);
  window.print();
  // Fallback restore in case afterprint does not fire in some embedded browsers
  setTimeout(restore, 1500);
}

export function downloadReportCardImage(
  token: string,
  answers: Record<string, ScoreValue>,
  totalScore: number,
): void {
  const width = 900;
  const height = 1180;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const percent = getSecurityIndexPercent(totalScore);
  const maturity = getMaturityLevel(totalScore);
  const gapsCount = QUESTIONS.filter((q) => answers[q.id] === 0).length;
  const growthCount = QUESTIONS.filter((q) => answers[q.id] === 1).length;
  const strongCount = QUESTIONS.filter((q) => answers[q.id] === 2).length;

  // Background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, height);

  // Subtle corner glows
  const redGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, 420);
  redGlow.addColorStop(0, 'rgba(239,68,68,0.16)');
  redGlow.addColorStop(1, 'rgba(239,68,68,0)');
  ctx.fillStyle = redGlow;
  ctx.fillRect(0, 0, width, height);

  const greenGlow = ctx.createRadialGradient(width, 0, 10, width, 0, 460);
  greenGlow.addColorStop(0, 'rgba(16,185,129,0.18)');
  greenGlow.addColorStop(1, 'rgba(16,185,129,0)');
  ctx.fillStyle = greenGlow;
  ctx.fillRect(0, 0, width, height);

  // Outer card frame
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  roundRect(ctx, 44, 44, width - 88, height - 88, 28);
  ctx.fillStyle = '#151f33';
  ctx.fill();
  ctx.stroke();

  // Header label
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 22px Manrope, system-ui, sans-serif';
  ctx.fillText('Кибер-Чек-Ап: Атакующий против Защитника', 88, 114);

  // Token on top right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.fillText(`Токен: ${token}`, width - 88, 114);
  ctx.textAlign = 'left';

  // Divider
  ctx.strokeStyle = '#26344c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(88, 148);
  ctx.lineTo(width - 88, 148);
  ctx.stroke();

  // Index title
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 24px Manrope, system-ui, sans-serif';
  ctx.fillText('Индекс защищенности', 88, 214);

  // Big percentage
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 108px Manrope, system-ui, sans-serif';
  ctx.fillText(`${percent}%`, 88, 326);

  // Score & Maturity label
  ctx.fillStyle = maturity.colorHex;
  ctx.font = '700 34px Manrope, system-ui, sans-serif';
  ctx.fillText(maturity.label, 380, 278);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 24px "IBM Plex Mono", monospace';
  ctx.fillText(`${totalScore} из ${MAX_TOTAL_SCORE} баллов`, 380, 322);

  // Summary counts row
  const statY = 382;
  const boxW = (width - 176 - 32) / 3;
  const stats = [
    { label: 'Критические пробелы', value: String(gapsCount), color: '#ef4444' },
    { label: 'Точки роста', value: String(growthCount), color: '#f59e0b' },
    { label: 'Сильные зоны', value: String(strongCount), color: '#10b981' },
  ];

  stats.forEach((item, idx) => {
    const bx = 88 + idx * (boxW + 16);
    roundRect(ctx, bx, statY, boxW, 108, 16);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = '#26344c';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = item.color;
    ctx.font = '700 40px "IBM Plex Mono", monospace';
    ctx.fillText(item.value, bx + 22, statY + 52);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 16px Manrope, system-ui, sans-serif';
    ctx.fillText(item.label, bx + 22, statY + 86);
  });

  // 10 domains breakdown
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 24px Manrope, system-ui, sans-serif';
  ctx.fillText('Профиль по 10 направлениям', 88, 554);

  const startY = 592;
  const rowH = 48;
  QUESTIONS.forEach((q, idx) => {
    const y = startY + idx * rowH;
    const score = typeof answers[q.id] === 'number' ? answers[q.id] : 0;
    const barColor = score === 0 ? '#ef4444' : score === 1 ? '#f59e0b' : '#10b981';

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 19px Manrope, system-ui, sans-serif';
    ctx.fillText(`${q.number}. ${q.service}`, 88, y + 18);

    const barX = 480;
    const barW = 270;
    const barH = 14;
    roundRect(ctx, barX, y + 4, barW, barH, 7);
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    const fillW = score === 0 ? 18 : score === 1 ? barW * 0.52 : barW;
    roundRect(ctx, barX, y + 4, fillW, barH, 7);
    ctx.fillStyle = barColor;
    ctx.fill();

    ctx.textAlign = 'right';
    ctx.fillStyle = barColor;
    ctx.font = '600 18px "IBM Plex Mono", monospace';
    ctx.fillText(`${score}/2`, width - 88, y + 18);
    ctx.textAlign = 'left';
  });

  // Footer
  ctx.strokeStyle = '#26344c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(88, 1084);
  ctx.lineTo(width - 88, 1084);
  ctx.stroke();

  const dateStr = new Date().toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  ctx.fillStyle = '#64748b';
  ctx.font = '500 18px Manrope, system-ui, sans-serif';
  ctx.fillText(`Без персональных данных (152-ФЗ) · ${dateStr}`, 88, 1118);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cyber-checkup-${token}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 'image/png');
}
