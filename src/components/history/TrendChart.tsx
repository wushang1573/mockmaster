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
          borderColor: '#2B4C7E',
          backgroundColor: 'rgba(43, 76, 126, 0.08)',
          borderWidth: 2,
          pointBackgroundColor: '#2B4C7E',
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
          backgroundColor: '#1A1A2E',
          titleColor: '#F7F4EE',
          bodyColor: '#F7F4EE',
          titleFont: { family: 'monospace', size: 11 },
          bodyFont: { family: 'monospace', size: 11 },
          padding: 10,
          cornerRadius: 4,
          callbacks: {
            title: (items: Array<{ label: string }>) => `日期: ${items[0]?.label}`,
            label: (tooltipItem: { raw: unknown }) => `总分: ${(tooltipItem.raw as number)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: 'rgba(26,26,46,0.06)' },
          ticks: {
            font: { family: 'monospace', size: 10 },
            color: '#1A1A2E',
          },
        },
        y: {
          min: 0,
          max: 100,
          grid: { color: 'rgba(26,26,46,0.06)' },
          ticks: {
            stepSize: 20,
            font: { family: 'monospace', size: 10 },
            color: '#1A1A2E',
            callback: (v: unknown) => String(v),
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
    <div className="bg-white border border-[#1A1A2E]/12 rounded-lg p-4">
      <h3 className="text-sm font-mono text-[#2B4C7E] tracking-wider mb-4">
        {'──'} 能力趋势 {'──'}
      </h3>
      <div className="h-[180px] sm:h-[220px]">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}
