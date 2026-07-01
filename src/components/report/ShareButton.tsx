import type { InterviewReport } from '@/types/report';

interface ShareButtonProps {
  report: InterviewReport;
}

/**
 * Render an interview report as a 1080x1920 canvas image and trigger download.
 */
export function ShareButton({ report }: ShareButtonProps) {
  const handleClick = async () => {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#F7F4EE';
    ctx.fillRect(0, 0, W, H);

    // Border
    ctx.strokeStyle = '#1A1A2E';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, W - 6, H - 6);

    // Title
    const TITLE_Y = 70;
    ctx.fillStyle = '#1A1A2E';
    ctx.font = 'bold 42px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('面试报告', W / 2, TITLE_Y);

    // Subtitle
    ctx.font = '24px "Courier New", monospace';
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText(`${report.jobName} · ${report.level}级`, W / 2, TITLE_Y + 48);

    // Divider
    const DIV_Y = TITLE_Y + 80;
    ctx.strokeStyle = '#2B4C7E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 4, DIV_Y);
    ctx.lineTo((W / 4) * 3, DIV_Y);
    ctx.stroke();

    // Score ring (draw circle arc + number)
    const RING_X = W / 2;
    const RING_Y = DIV_Y + 140;
    const RING_R = 80;

    // Background ring
    ctx.beginPath();
    ctx.arc(RING_X, RING_Y, RING_R, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(26,26,46,0.1)';
    ctx.lineWidth = 20;
    ctx.stroke();

    // Progress ring
    const score = report.overallScore;
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (score / 100) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(RING_X, RING_Y, RING_R, startAngle, endAngle);

    let ringColor = '#2D6A4F';
    if (score < 85) ringColor = '#E8C547';
    if (score < 70) ringColor = '#E08C3A';
    if (score < 55) ringColor = '#B83B3B';

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Score text
    ctx.fillStyle = '#1A1A2E';
    ctx.font = 'bold 56px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(score), RING_X, RING_Y - 16);

    // Score label
    ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = ringColor;
    ctx.textBaseline = 'alphabetic';
    const labels = score >= 90 ? '卓越' : score >= 80 ? '优秀' : score >= 70 ? '良好' : score >= 55 ? '中等' : score >= 40 ? '薄弱' : '需加强';
    ctx.fillText(labels, RING_X, RING_Y + 32);

    // Dimensions
    const DIM_Y = RING_Y + RING_R + 80;
    ctx.textAlign = 'left';
    ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText('维度评分', 80, DIM_Y);

    const barY = DIM_Y + 40;
    const BAR_W = W - 160;
    const BAR_H = 28;

    for (let i = 0; i < report.dimensions.length; i += 1) {
      const d = report.dimensions[i];
      if (!d) continue;
      const y = barY + i * (BAR_H + 24);
      if (y + BAR_H > H - 200) break; // safeguard

      ctx.textAlign = 'left';
      ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = '#1A1A2E';
      ctx.fillText(d.name, 80, y);

      // Label + value
      ctx.textAlign = 'right';
      ctx.font = 'bold 20px "Courier New", monospace';
      ctx.fillStyle = '#1A1A2E';
      ctx.fillText(String(Math.max(0, Math.min(100, d.value))), W - 80, y);

      // Bar background
      ctx.textAlign = 'left';
      ctx.font = '22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = 'rgba(26,26,46,0.08)';
      ctx.fillRect(80, y + 8, BAR_W, BAR_H);

      // Bar fill
      let barColor = '#2D6A4F';
      const v = Math.max(0, Math.min(100, d.value));
      if (v < 85) barColor = '#E8C547';
      if (v < 70) barColor = '#E08C3A';
      if (v < 55) barColor = '#B83B3B';

      ctx.fillStyle = barColor;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(80, y + 8, BAR_W * (v / 100), BAR_H);
      ctx.globalAlpha = 1;
    }

    // Strengths
    const STRENGTH_SECTION_Y = barY + report.dimensions.slice(0, 3).length * (BAR_H + 24) + 60;
    ctx.textAlign = 'left';
    ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText('亮点', 80, STRENGTH_SECTION_Y);

    const bulletY = STRENGTH_SECTION_Y + 40;
    ctx.font = '24px "PingFang SC", "Microsoft YaHei", sans-serif';
    for (let i = 0; i < Math.min(5, report.strengths.length); i += 1) {
      const sy = bulletY + i * 40;
      ctx.fillStyle = '#2D6A4F';
      ctx.fillText('•', 80, sy);
      ctx.fillStyle = '#1A1A2E';
      const s = report.strengths[i];
      if (s) ctx.fillText(s, 120, sy);
    }

    // Improvements
    const IMPROVE_Y = bulletY + Math.min(5, report.strengths.length) * 40 + 50;
    ctx.textAlign = 'left';
    ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText('改进建议', 80, IMPROVE_Y);

    const impBulletY = IMPROVE_Y + 40;
    ctx.font = '24px "PingFang SC", "Microsoft YaHei", sans-serif';
    for (let i = 0; i < Math.min(5, report.improvements.length); i += 1) {
      const iy = impBulletY + i * 40;
      ctx.fillStyle = '#E08C3A';
      ctx.fillText('•', 80, iy);
      ctx.fillStyle = '#1A1A2E';
      const imp = report.improvements[i];
      if (imp) ctx.fillText(imp, 120, iy);
    }

    // Footer
    const FOOTER_Y = H - 60;
    ctx.textAlign = 'center';
    ctx.font = '18px "Courier New", monospace';
    ctx.fillStyle = '#1A1A2E';
    ctx.globalAlpha = 0.4;
    ctx.fillText('MOCKMASTER · AI 面试模拟', W / 2, FOOTER_Y);
    ctx.globalAlpha = 1;

    // Trigger download
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mockmaster-report-${report.sessionId}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex items-center gap-2 bg-[#2B4C7E] text-white px-6 py-3 text-sm font-mono tracking-wider hover:bg-[#1A1A2E] transition-colors cursor-pointer rounded"
    >
      <span className="text-sm font-bold">PNG</span>
      保存图片分享
    </button>
  );
}
