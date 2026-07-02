import { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import type { StoredReport } from '@/types/store';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
);

interface TrendChartProps {
  reports: StoredReport[];
}

export function TrendChart({ reports }: TrendChartProps) {
  const chartData = useMemo(() => {
    const sorted = [...reports].sort(
      (a, b) => a.report.createdAt - b.report.createdAt,
    );
    const labels = sorted.map(r => {
      const d = new Date(r.report.createdAt);
      return `${d.getMonth() + 1}/${d.getDate()}`;
    });
    const scores = sorted.map(r => r.report.overallScore);

    return {
      labels,
      datasets: [
        {
          label: '总分',
          data: scores,
          borderColor: '#4F46E5',
          backgroundColor: 'rgba(79, 70, 229, 0.08)',
          borderWidth: 2,
          pointBackgroundColor: '#4F46E5',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.4,
          fill: true,
        },
      ],
    };
  }, [reports]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0F172A',
          titleColor: '#F8FAFC',
          bodyColor: '#F8FAFC',
          titleFont: { size: 12, weight: 'bold' as const },
          bodyFont: { size: 12 },
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            title: (items: Array<{ label: string }>) => `日期: ${items[0]?.label}`,
            label: (tooltipItem: { raw: unknown }) => `总分: ${(tooltipItem.raw as number)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            font: { size: 10 },
            color: '#94A3B8',
          },
        },
        y: {
          min: 0,
          max: 100,
          grid: { color: 'rgba(148,163,184,0.1)' },
          ticks: {
            stepSize: 20,
            font: { size: 10 },
            color: '#94A3B8',
          },
        },
      },
    }) as ChartOptions<'line'>,
    [],
  );

  if (reports.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
      <h3 className="text-sm font-bold text-slate-900 mb-4">能力趋势</h3>
      <div className="h-[180px] sm:h-[220px]">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}
