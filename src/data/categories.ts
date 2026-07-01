import type { JobCategory } from '@/types/job';

export const CATEGORY_LABELS: Record<JobCategory, string> = {
  tech: '技术研发',
  product: '产品',
  design: '设计',
  operations: '运营',
  marketing: '市场',
  sales: '销售',
  function: '职能',
  emerging: '新兴',
  finance: '金融',
  education: '教育',
  healthcare: '医疗',
  other: '其他',
};

export const CATEGORY_ICONS: Record<JobCategory, string> = {
  tech: '⌨',
  product: '◈',
  design: '◇',
  operations: '◎',
  marketing: '✦',
  sales: '◆',
  function: '╣',
  emerging: '⟐',
  finance: '$',
  education: '♟',
  healthcare: '✚',
  other: '•',
};

export const JOB_CATEGORIES: JobCategory[] = [
  'tech', 'product', 'design', 'operations',
  'marketing', 'sales', 'function', 'emerging',
  'finance', 'education', 'healthcare', 'other',
];
