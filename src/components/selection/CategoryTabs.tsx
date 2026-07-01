import type { JobCategory } from '@/types/job';
import { CATEGORY_LABELS, JOB_CATEGORIES } from '@/data/categories';

interface CategoryTabsProps {
  active: JobCategory | 'all';
  onChange: (category: JobCategory | 'all') => void;
}

export function CategoryTabs({ active, onChange }: CategoryTabsProps) {
  const categories: (JobCategory | 'all')[] = ['all', ...JOB_CATEGORIES];

  return (
    <div className="flex gap-1 overflow-x-auto pb-2" role="tablist" aria-label="岗位分类筛选">
      {categories.map(cat => (
        <button
          key={cat}
          role="tab"
          type="button"
          onClick={() => onChange(cat)}
          className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap rounded-[2px] transition-colors ${
            active === cat
              ? 'bg-[#1A1A2E] text-[#F7F4EE]'
              : 'bg-white text-[#636E72] hover:bg-[#EDE9E0]'
          }`}
          aria-selected={active === cat}
          aria-label={cat === 'all' ? '全部岗位' : CATEGORY_LABELS[cat] + '岗位'}
        >
          {cat === 'all' ? '全部' : CATEGORY_LABELS[cat]}
        </button>
      ))}
    </div>
  );
}
