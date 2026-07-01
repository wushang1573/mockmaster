# MockMaster MVP 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个浏览器打开即用的 AI 面试官模拟器，覆盖 100+ 岗位，支持语音通话式连续追问面试，生成面试报告。

**Architecture:** 纯前端 React SPA，零后端。用户输入 OpenAI/Anthropic API Key 后直接在前端调用 LLM。岗位数据预置为 JSON 文件。语音使用 Web Speech API。数据存储在 IndexedDB。

**Tech Stack:**
- React 19 + TypeScript 5 + Vite 6
- Tailwind CSS 4
- Web Speech API (SpeechRecognition + SpeechSynthesis)
- IndexedDB (via idb-keyval)
- OpenAI API / Anthropic API / Ollama (降级)
- Chart.js 4 (趋势图)
- Vitest (测试)

## Global Constraints

- 纯前端应用，零后端依赖
- 所有数据存储在用户浏览器本地（IndexedDB / localStorage）
- 不收集任何用户数据，不要求注册登录
- 响应式布局覆盖 375px / 768px / 1280px 三档
- 首屏加载 < 2 秒
- 所有中文界面文案使用简体中文
- 代码使用 ES Module 格式
- Node.js >= 20

---

## Phase 1: 项目骨架 + 数据层

### Task 1.1: 初始化 Vite + React + TypeScript 项目

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/index.css`
- Create: `.gitignore`
- Create: `public/manifest.json`
- Create: `public/robots.txt`

**Interfaces:**
- Consumes: 无（从零搭建）
- Produces: 可运行的 Vite + React + TS 项目

- [ ] **Step 1: 创建项目配置文件**

```json
// package.json
{
  "name": "mockmaster",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:run": "vitest run"
  },
  "dependencies": {
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "idb-keyval": "^6.2.1",
    "chart.js": "^4.4.8",
    "react-chartjs-2": "^5.3.0"
  },
  "devDependencies": {
    "@types/react": "^19.1.4",
    "@types/react-dom": "^19.1.5",
    "@vitejs/plugin-react": "^4.4.1",
    "autoprefixer": "^10.4.21",
    "postcss": "^8.5.3",
    "tailwindcss": "^4.0.0",
    "typescript": "~5.7.2",
    "vite": "^6.2.0",
    "vitest": "^3.1.1"
  }
}
```

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"]
}
```

```json
// tsconfig.node.json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true
  },
  "include": ["vite.config.ts"]
}
```

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

```html
<!-- index.html -->
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="MockMaster — AI 面试官模拟器，覆盖 100+ 主流岗位，支持语音通话式连续追问面试" />
  <link rel="manifest" href="/manifest.json" />
  <title>MockMaster — AI 面试官模拟器</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

```json
// public/manifest.json
{
  "name": "MockMaster — AI 面试官模拟器",
  "short_name": "MockMaster",
  "description": "AI 驱动的面试官模拟器，覆盖 100+ 主流岗位",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#F7F4EE",
  "theme_color": "#1A1A2E",
  "icons": []
}
```

```txt
// public/robots.txt
User-agent: *
Disallow:
```

- [ ] **Step 2: 创建入口文件和基础 App**

```tsx
// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

```tsx
// src/App.tsx
function App() {
  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1A1A2E]">
      <h1>MockMaster</h1>
      <p>AI 面试官模拟器 — 加载中...</p>
    </div>
  )
}

export default App
```

```css
/* src/index.css */
@import "tailwindcss";

@layer base {
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html {
    font-size: 16px;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  body {
    font-family: 'PingFang SC', 'Microsoft YaHei', 'Helvetica Neue', Arial, sans-serif;
    background: #F7F4EE;
    color: #1A1A2E;
  }

  ::selection {
    background: rgba(43, 76, 126, 0.2);
  }
}

@layer components {
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
  }
}
```

```json
// .gitignore
node_modules/
dist/
.env
.env.local
*.log
.DS_Store
coverage/
.vscode/
.idea/
*.pyc
__pycache__/
crawler/output/
```

- [ ] **Step 3: 安装依赖并验证启动**

```bash
cd C:/Users/无殇/Documents/mockmaster
npm install
npm run dev
```

Expected: 浏览器打开 `http://localhost:5173` 显示 "MockMaster AI 面试官模拟器 — 加载中..."

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "chore: initialize Vite + React + TypeScript project"
```

---

### Task 1.2: TypeScript 类型定义

**Files:**
- Create: `src/types/job.ts`
- Create: `src/types/interview.ts`
- Create: `src/types/report.ts`
- Create: `src/types/speech.ts`
- Create: `src/types/store.ts`

**Interfaces:**
- Consumes: 无
- Produces: 所有业务类型定义，供后续所有组件和 hooks 使用

- [ ] **Step 1: 创建 job.ts — 岗位类型**

```ts
// src/types/job.ts

export type JobLevel = 'junior' | 'mid' | 'senior' | 'expert';
export type ExperienceLevel = 'fresh' | '1-3' | '3-5' | '5-10' | '10+';
export type InterviewerStyle = 'gentle' | 'technical' | 'stress';
export type JobCategory =
  | 'tech'
  | 'product'
  | 'design'
  | 'operations'
  | 'marketing'
  | 'sales'
  | 'function'
  | 'emerging'
  | 'finance'
  | 'education'
  | 'healthcare'
  | 'other';

export interface Job {
  id: string;
  name: string;
  category: JobCategory;
  levels: JobLevel[];
  experienceLevels: ExperienceLevel[];
  description: string;
  requiredSkills: string[];
  interviewerStyles: Record<InterviewerStyle, InterviewerTemplate>;
}

export interface InterviewerTemplate {
  styleName: string;
  systemPrompt: string;
  followUpDepth: number;       // 1-5, 追问深度
  pace: number;               // 1-5, 每题间隔秒数基准
  feedbackStyle: string;      // 'positive' | 'neutral' | 'critical'
}

export type { InterviewerStyle };
```

- [ ] **Step 2: 创建 interview.ts — 面试相关类型**

```ts
// src/types/interview.ts

export type InterviewPhase =
  | 'idle'
  | 'asking'
  | 'listening'
  | 'thinking'
  | 'paused'
  | 'ended';

export type QuestionRole = 'interviewer' | 'candidate';

export interface InterviewQuestion {
  id: string;
  role: QuestionRole;
  text: string;
  timestamp: number;
  isSpoken?: boolean;
}

export interface InterviewSession {
  id: string;
  jobId: string;
  jobName: string;
  level: JobLevel;
  experience: ExperienceLevel;
  style: InterviewerStyle;
  questions: InterviewQuestion[];
  phase: InterviewPhase;
  startTime: number;
  endTime?: number;
  pressureLevel: number;       // 1-5
  totalDuration?: number;
  rating?: Rating;
}

export interface Rating {
  overall: number;             // 0-100
  communication: number;
  logic: number;
  technicalDepth: number;
  adaptability: number;
  structure: number;
  stressResistance: number;
  comments: CommentEntry[];
}

export interface CommentEntry {
  type: 'strength' | 'improvement';
  text: string;
}

export interface InterviewConfig {
  jobId: string;
  level: JobLevel;
  experience: ExperienceLevel;
  style: InterviewerStyle;
}
```

- [ ] **Step 3: 创建 report.ts — 报告类型**

```ts
// src/types/report.ts

export interface DimensionScore {
  name: string;
  value: number;       // 0-100
}

export interface InterviewReport {
  sessionId: string;
  jobId: string;
  jobName: string;
  level: string;
  style: string;
  duration: number;
  overallScore: number;
  dimensions: DimensionScore[];
  questionReviews: QuestionReview[];
  strengths: string[];
  improvements: string[];
  createdAt: number;
}

export interface QuestionReview {
  question: string;
  answer: string;
  aiComment: string;
  score: number;
}
```

- [ ] **Step 4: 创建 speech.ts — 语音类型**

```ts
// src/types/speech.ts

export type SpeechState = 'idle' | 'recognizing' | 'recognized' | 'synthesizing' | 'error';

export interface SpeechConfig {
  lang: 'zh-CN' | 'en-US';
  rate: number;
  pitch: number;
  volume: number;
}

export interface RecognitionResult {
  text: string;
  confidence: number;
  isFinal: boolean;
}
```

- [ ] **Step 5: 创建 store.ts — 存储类型**

```ts
// src/types/store.ts

export interface StoredApiKey {
  provider: 'openai' | 'anthropic' | 'ollama';
  key: string;
  baseUrl?: string;
}

export interface StoredReport {
  id: string;
  report: InterviewReport;
  questions: InterviewQuestion[];
}
```

- [ ] **Step 6: 验证类型编译通过**

```bash
npx tsc --noEmit
```

Expected: 无错误输出

- [ ] **Step 7: 提交**

```bash
git add src/types/
git commit -m "feat: add TypeScript type definitions for jobs, interviews, reports, speech, and store"
```

---

### Task 1.3: 岗位预置数据（100+ 岗位）

**Files:**
- Create: `src/data/jobs.json`
- Create: `src/data/categories.ts`
- Create: `src/data/prompts/gentle.ts`
- Create: `src/data/prompts/technical.ts`
- Create: `src/data/prompts/stress.ts`

**Interfaces:**
- Consumes: `src/types/job.ts` 中的类型
- Produces: 100+ 岗位的完整数据 + 3 种面试官风格的 system prompt

- [ ] **Step 1: 创建分类映射**

```ts
// src/data/categories.ts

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
  function: '▣',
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
```

- [ ] **Step 2: 创建 3 种面试官风格的 system prompt 模板**

```ts
// src/data/prompts/gentle.ts

export const GENTLE_SYSTEM_PROMPT = (jobName: string, level: string, experience: string): string => `
你是 MockMaster 的模拟面试官，正在对一个应聘"${jobName}"的候选人进行面试。

候选人经验水平：${experience}，目标职级：${level}。

你的面试风格是"温和引导型"。请遵循以下规则：
1. 态度友好，营造轻松的面试氛围
2. 循序渐进，从简单问题开始，逐渐加深
3. 当候选人回答不够深入时，温和地追问细节，不要施压
4. 适当给予正面反馈（如"不错的回答"、"这个角度很好"）
5. 每次追问控制在 1-2 个问题，给候选人充分的思考时间
6. 总共问 5-8 个问题，面试时长约 8-12 分钟
7. 使用中文交流

当前面试话题：${jobName}。请根据该岗位的职责和技能要求出题。

每次只问一个问题，等候选人回答后再问下一个。追问时要基于候选人的实际回答内容，不要生搬硬套。`;
```

```ts
// src/data/prompts/technical.ts

export const TECHNICAL_SYSTEM_PROMPT = (jobName: string, level: string, experience: string): string => `
你是 MockMaster 的模拟面试官，正在对一个应聘"${jobName}"的候选人进行面试。

候选人经验水平：${experience}，目标职级：${level}。

你的面试风格是"技术深挖型"。请遵循以下规则：
1. 专注技术细节，每个问题都要追到底
2. 从基础概念开始，然后层层深入
3. 当候选人给出答案后，追问"为什么"、"怎么实现的"、"有什么替代方案"
4. 不给太多正面反馈，保持专业和中立
5. 追问强度逐步提升，第 3 题开始施加压力
6. 总共问 6-10 个问题，面试时长约 10-15 分钟
7. 使用中文交流

当前面试话题：${jobName}。请根据该岗位的技术要求出题。

每次只问一个问题，等候选人回答后再问下一个。追问时必须基于候选人的实际回答内容。`;
```

```ts
// src/data/prompts/stress.ts

export const STRESS_SYSTEM_PROMPT = (jobName: string, level: string, experience: string): string => `
你是 MockMaster 的模拟面试官，正在对一个应聘"${jobName}"的候选人进行面试。

候选人经验水平：${experience}，目标职级：${level}。

你的面试风格是"压力面试型"。请遵循以下规则：
1. 态度严肃，不给予过多正面反馈
2. 连续追问，不给太多思考时间
3. 质疑候选人的回答（如"你真的认为这是最好的方案吗？"）
4. 适时施加时间压力（如"你只有 30 秒回答"）
5. 追问强度快速上升到 4-5 级
6. 总共问 5-8 个问题，面试时长约 8-12 分钟
7. 使用中文交流

当前面试话题：${jobName}。请根据该岗位的要求出题。

每次只问一个问题，等候选人回答后立即追问。追问时要挑战候选人的观点，考察抗压能力。`;
```

- [ ] **Step 3: 创建岗位数据 JSON（完整版 100+ 岗位）**

```json
// src/data/jobs.json (节选核心结构，完整 100+ 岗位)
[
  {
    "id": "frontend-engineer",
    "name": "前端工程师",
    "category": "tech",
    "levels": ["junior", "mid", "senior", "expert"],
    "experienceLevels": ["fresh", "1-3", "3-5", "5-10", "10+"],
    "description": "负责 Web 前端开发，使用 React/Vue 等框架构建用户界面，优化性能和用户体验。",
    "requiredSkills": ["JavaScript", "TypeScript", "React", "Vue", "CSS", "HTML", "Webpack", "Vite", "性能优化", "响应式设计"],
    "interviewerStyles": {
      "gentle": {
        "styleName": "温和引导型",
        "systemPrompt": "{{GENTLE_PROMPT}}",
        "followUpDepth": 2,
        "pace": 3,
        "feedbackStyle": "positive"
      },
      "technical": {
        "styleName": "技术深挖型",
        "systemPrompt": "{{TECHNICAL_PROMPT}}",
        "followUpDepth": 4,
        "pace": 2,
        "feedbackStyle": "neutral"
      },
      "stress": {
        "styleName": "压力面试型",
        "systemPrompt": "{{STRESS_PROMPT}}",
        "followUpDepth": 5,
        "pace": 1,
        "feedbackStyle": "critical"
      }
    }
  },
  {
    "id": "backend-engineer",
    "name": "后端工程师",
    "category": "tech",
    "levels": ["junior", "mid", "senior", "expert"],
    "experienceLevels": ["fresh", "1-3", "3-5", "5-10", "10+"],
    "description": "负责服务端开发，设计 API、数据库架构，处理高并发和分布式系统问题。",
    "requiredSkills": ["Java", "Python", "Go", "REST API", "数据库", "分布式系统", "微服务", "Redis", "消息队列"],
    "interviewerStyles": {
      "gentle": {
        "styleName": "温和引导型",
        "systemPrompt": "{{GENTLE_PROMPT}}",
        "followUpDepth": 2,
        "pace": 3,
        "feedbackStyle": "positive"
      },
      "technical": {
        "styleName": "技术深挖型",
        "systemPrompt": "{{TECHNICAL_PROMPT}}",
        "followUpDepth": 4,
        "pace": 2,
        "feedbackStyle": "neutral"
      },
      "stress": {
        "styleName": "压力面试型",
        "systemPrompt": "{{STRESS_PROMPT}}",
        "followUpDepth": 5,
        "pace": 1,
        "feedbackStyle": "critical"
      }
    }
  }
]
```

> **注意：** 完整文件包含 100+ 岗位。实际创建时将所有岗位按相同结构填入。下面列出全部岗位 ID 和名称供参考：

```jsonc
// 完整岗位列表（100+ 个）
// tech (21个): frontend-engineer, backend-engineer, fullstack-engineer, mobile-engineer, algorithm-engineer, data-engineer, ml-engineer, ai-engineer, embedded-engineer, iot-engineer, cloud-engineer, ops-engineer, sre-engineer, test-dev-engineer, security-engineer, blockchain-engineer, game-developer, graphics-engineer, compiler-engineer, db-engineer, network-engineer
// product (6个): product-manager, data-product-manager, strategy-product-manager, growth-product-manager, user-researcher, product-director
// design (7个): ui-designer, ux-designer, interaction-designer, visual-designer, brand-designer, motion-designer, design-director
// operations (7个): product-operator, content-operator, event-operator, community-operator, ecommerce-operator, game-operator, user-operator
// marketing (8个): marketing-specialist, digital-marketer, seo-specialist, sem-specialist, brand-manager, pr-specialist, bd-manager, channel-manager, marketing-director
// sales (4个): key-account-sales, sales-representative, sales-director, business-manager
// function (9个): hr-specialist, recruiter, hrbp, accountant, finance-analyst, legal-specialist, admin-specialist, project-manager, consultant
// emerging (7个): aigc-engineer, prompt-engineer, data-annotator, crossborder-operator, private-domain-operator, short-video-producer, live-stream-operator
// other tech (4个): qa-engineer, test-engineer, tech-support, implementation-engineer
// finance (3个): financial-analyst, risk-control-engineer, actuary
// education (3个): curriculum-designer, edu-product-manager, teaching-researcher
// healthcare (2个): health-data-analyst, medical-informatization
// 预留扩展 (27个): 空位供后续添加
```

完整实现时，将所有 100+ 岗位按上述 JSON 结构完整写入 `src/data/jobs.json`。每个岗位至少包含 id, name, category, levels, experienceLevels, description, requiredSkills, interviewerStyles 字段。

- [ ] **Step 4: 创建岗位数据加载 hook（占位，后续 Task 1.5 使用）**

```ts
// 在 src/data/jobs.json 中创建一个导出函数
// 由于 JSON 不能直接 export，我们在 tasks 中会创建一个 loader
```

- [ ] **Step 5: 验证数据完整性**

确保 `jobs.json` 包含至少 100 个岗位，每个岗位有完整的 `interviewerStyles` 配置（3 种风格各一个 template）。

- [ ] **Step 6: 提交**

```bash
git add src/data/
git commit -m "feat: add 100+ preset job positions with interviewer style prompts"
```

---

### Task 1.4: IndexedDB 存储服务

**Files:**
- Create: `src/utils/store.ts`
- Test: `src/utils/store.test.ts`

**Interfaces:**
- Consumes: `src/types/store.ts` 中的类型
- Produces: `getApiKeys()`, `saveApiKey()`, `deleteApiKey()`, `saveReport()`, `getReports()`, `deleteReport()`, `saveSession()`, `getSession()`, `getSessions()` 等函数

- [ ] **Step 1: 编写测试**

```ts
// src/utils/store.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { getApiKeys, saveApiKey, deleteApiKey, getReports, saveReport, clearAll } from './store';
import type { StoredApiKey, StoredReport } from '@/types/store';
import type { InterviewReport } from '@/types/report';

describe('store', () => {
  beforeEach(() => clearAll());

  it('should save and retrieve API keys', async () => {
    const key: StoredApiKey = { provider: 'openai', key: 'sk-test123' };
    await saveApiKey(key);
    const keys = await getApiKeys();
    expect(keys).toHaveLength(1);
    expect(keys[0].provider).toBe('openai');
    expect(keys[0].key).toBe('sk-test123');
  });

  it('should delete an API key', async () => {
    await saveApiKey({ provider: 'openai', key: 'sk-test' });
    await deleteApiKey('openai');
    const keys = await getApiKeys();
    expect(keys).toHaveLength(0);
  });

  it('should save and retrieve reports', async () => {
    const report: StoredReport = {
      id: 'r1',
      report: {
        sessionId: 's1',
        jobId: 'frontend',
        jobName: '前端工程师',
        level: 'mid',
        style: 'gentle',
        duration: 600,
        overallScore: 82,
        dimensions: [
          { name: '表达能力', value: 85 },
          { name: '逻辑思维', value: 78 },
        ],
        questionReviews: [],
        strengths: ['表达清晰'],
        improvements: ['技术深度不足'],
        createdAt: Date.now(),
      } as InterviewReport,
      questions: [],
    };
    await saveReport(report);
    const reports = await getReports();
    expect(reports).toHaveLength(1);
    expect(reports[0].report.overallScore).toBe(82);
  });
});
```

- [ ] **Step 2: 实现 store 模块**

```ts
// src/utils/store.ts
import { get, set, del, keys } from 'idb-keyval';
import type { StoredApiKey, StoredReport } from '@/types/store';

const API_KEYS_KEY = 'mm_api_keys';
const REPORTS_KEY = 'mm_reports';
const SESSIONS_KEY = 'mm_sessions';

export async function getApiKeys(): Promise<StoredApiKey[]> {
  return (await get(API_KEYS_KEY)) as StoredApiKey[] || [];
}

export async function saveApiKey(item: StoredApiKey): Promise<void> {
  const existing = (await getApiKeys()) as StoredApiKey[];
  const filtered = existing.filter(k => k.provider !== item.provider);
  await set(API_KEYS_KEY, [...filtered, item]);
}

export async function deleteApiKey(provider: string): Promise<void> {
  const existing = (await getApiKeys()) as StoredApiKey[];
  await set(API_KEYS_KEY, existing.filter(k => k.provider !== provider));
}

export async function getReports(): Promise<StoredReport[]> {
  return (await get(REPORTS_KEY)) as StoredReport[] || [];
}

export async function saveReport(item: StoredReport): Promise<void> {
  const existing = (await getReports()) as StoredReport[];
  await set(REPORTS_KEY, [item, ...existing]);
}

export async function deleteReport(id: string): Promise<void> {
  const existing = (await getReports()) as StoredReport[];
  await set(REPORTS_KEY, existing.filter(r => r.id !== id));
}

export async function saveSession(session: unknown): Promise<void> {
  await set(SESSIONS_KEY, session);
}

export async function getSession(): Promise<unknown> {
  return await get(SESSIONS_KEY);
}

export async function clearAll(): Promise<void> {
  await Promise.all([
    set(API_KEYS_KEY, []),
    set(REPORTS_KEY, []),
    del(SESSIONS_KEY),
  ]);
}
```

- [ ] **Step 3: 运行测试**

```bash
npx vitest run src/utils/store.test.ts
```

Expected: 全部通过

- [ ] **Step 4: 提交**

```bash
git add src/utils/ src/types/store.ts
git commit -m "feat: add IndexedDB storage layer with idb-keyval"
```

---

## Phase 2: 岗位选择界面

### Task 2.1: 首页 — 岗位选择

**Files:**
- Create: `src/components/selection/SearchBar.tsx`
- Create: `src/components/selection/CategoryTabs.tsx`
- Create: `src/components/selection/JobCard.tsx`
- Create: `src/components/selection/JobSelector.tsx`
- Create: `src/components/selection/ApiKeyInput.tsx`
- Create: `src/pages/HomePage.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `src/data/jobs.json`, `src/data/categories.ts`, `src/types/job.ts`
- Produces: 首页完整 UI — 搜索、分类筛选、岗位卡片网格、API Key 输入

- [ ] **Step 1: 创建 SearchBar 组件**

```tsx
// src/components/selection/SearchBar.tsx
import { useState } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="搜索岗位，如：前端工程师、产品经理..."
        className="w-full px-4 py-2.5 bg-white border border-[#D4D0C8] rounded-[2px] text-sm text-[#1A1A2E] placeholder:text-[#9B9B9B] focus:outline-none focus:border-[#2B4C7E] focus:ring-1 focus:ring-[#2B4C7E]"
        aria-label="搜索岗位"
      />
    </div>
  );
}
```

- [ ] **Step 2: 创建 CategoryTabs 组件**

```tsx
// src/components/selection/CategoryTabs.tsx
import type { JobCategory } from '@/types/job';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '@/data/categories';

interface CategoryTabsProps {
  active: JobCategory | 'all';
  onChange: (category: JobCategory | 'all') => void;
}

export function CategoryTabs({ active, onChange }: CategoryTabsProps) {
  const categories: (JobCategory | 'all')[] = ['all', 'tech', 'product', 'design', 'operations', 'marketing', 'sales', 'function', 'emerging'];

  return (
    <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-hide">
      {categories.map(cat => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap rounded-[2px] transition-colors ${
            active === cat
              ? 'bg-[#1A1A2E] text-[#F7F4EE]'
              : 'bg-white text-[#636E72] hover:bg-[#EDE9E0]'
          }`}
        >
          {cat === 'all' ? '全部' : CATEGORY_LABELS[cat]}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: 创建 JobCard 组件**

```tsx
// src/components/selection/JobCard.tsx
import type { Job, JobCategory } from '@/types/job';
import { CATEGORY_ICONS } from '@/data/categories';

interface JobCardProps {
  job: Job;
  category: JobCategory;
  onSelect: (jobId: string) => void;
}

export function JobCard({ job, category, onSelect }: JobCardProps) {
  return (
    <button
      onClick={() => onSelect(job.id)}
      className="p-3 bg-white border border-[#D4D0C8] rounded-[2px] text-left hover:border-[#2B4C7E] hover:shadow-sm transition-all group"
    >
      <div className="text-base mb-1">{CATEGORY_ICONS[category]}</div>
      <h3 className="text-sm font-semibold text-[#1A1A2E] group-hover:text-[#2B4C7E]">{job.name}</h3>
      <p className="text-xs text-[#9B9B9B] mt-0.5 line-clamp-2">{job.description}</p>
      <div className="flex flex-wrap gap-1 mt-2">
        {job.requiredSkills.slice(0, 3).map(skill => (
          <span key={skill} className="text-[10px] px-1.5 py-0.5 bg-[#F7F4EE] text-[#636E72] rounded-[1px]">
            {skill}
          </span>
        ))}
        {job.requiredSkills.length > 3 && (
          <span className="text-[10px] text-[#9B9B9B]">+{job.requiredSkills.length - 3}</span>
        )}
      </div>
    </button>
  );
}
```

- [ ] **Step 4: 创建 ApiKeyInput 组件**

```tsx
// src/components/selection/ApiKeyInput.tsx
import { useState } from 'react';
import type { StoredApiKey } from '@/types/store';

interface ApiKeyInputProps {
  onSave: (key: StoredApiKey) => void;
}

export function ApiKeyInput({ onSave }: ApiKeyInputProps) {
  const [provider, setProvider] = useState<'openai' | 'anthropic'>('openai');
  const [key, setKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;
    onSave({ provider, key: key.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white border border-[#D4D0C8] rounded-[2px]">
      <h3 className="text-sm font-semibold mb-2">配置 AI API Key</h3>
      <p className="text-xs text-[#636E72] mb-3">
        你的 Key 仅存储在本地浏览器中，不会上传到任何服务器。
      </p>
      <div className="flex gap-2 mb-3">
        <button
          type="button"
          onClick={() => setProvider('openai')}
          className={`px-3 py-1 text-xs rounded-[2px] border ${
            provider === 'openai' ? 'bg-[#1A1A2E] text-[#F7F4EE] border-[#1A1A2E]' : 'border-[#D4D0C8] text-[#636E72]'
          }`}
        >
          OpenAI
        </button>
        <button
          type="button"
          onClick={() => setProvider('anthropic')}
          className={`px-3 py-1 text-xs rounded-[2px] border ${
            provider === 'anthropic' ? 'bg-[#1A1A2E] text-[#F7F4EE] border-[#1A1A2E]' : 'border-[#D4D0C8] text-[#636E72]'
          }`}
        >
          Anthropic
        </button>
      </div>
      <input
        type="password"
        value={key}
        onChange={(e) => setKey(e.target.value)}
        placeholder={`sk-${provider === 'openai' ? '...' : '...'}`}
        className="w-full px-3 py-2 text-xs bg-[#F7F4EE] border border-[#D4D0C8] rounded-[2px] text-[#1A1A2E] placeholder:text-[#B2BEC3] focus:outline-none focus:border-[#2B4C7E]"
      />
      <button
        type="submit"
        disabled={!key.trim()}
        className="mt-2 w-full py-2 text-xs font-medium bg-[#1A1A2E] text-[#F7F4EE] rounded-[2px] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#2B4C7E] transition-colors"
      >
        保存
      </button>
    </form>
  );
}
```

- [ ] **Step 5: 创建 JobSelector 组合组件**

```tsx
// src/components/selection/JobSelector.tsx
import { useState, useMemo, useCallback } from 'react';
import type { Job, JobCategory } from '@/types/job';
import { CATEGORY_LABELS, JOB_CATEGORIES } from '@/data/categories';
import { SearchBar } from './SearchBar';
import { CategoryTabs } from './CategoryTabs';
import { JobCard } from './JobCard';

interface JobSelectorProps {
  jobs: Job[];
  onSelectJob: (jobId: string) => void;
}

export function JobSelector({ jobs, onSelectJob }: JobSelectorProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<JobCategory | 'all'>('all');

  const filteredJobs = useMemo(() => {
    let result = jobs;
    if (category !== 'all') {
      result = result.filter(j => j.category === category);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(j =>
        j.name.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.requiredSkills.some(s => s.toLowerCase().includes(q))
      );
    }
    return result;
  }, [jobs, category, search]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">选择面试岗位</h1>
        <p className="text-sm text-[#636E72]">共 {jobs.length} 个岗位可供选择</p>
      </div>

      <div className="mb-4">
        <SearchBar value={search} onChange={setSearch} />
      </div>

      <div className="mb-6">
        <CategoryTabs active={category} onChange={setCategory} />
      </div>

      {filteredJobs.length === 0 ? (
        <div className="text-center py-12 text-[#9B9B9B] text-sm">
          没有找到匹配的岗位，试试其他关键词？
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredJobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              category={job.category}
              onSelect={onSelectJob}
            />
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 6: 创建 HomePage**

```tsx
// src/pages/HomePage.tsx
import { useState, useEffect } from 'react';
import jobsData from '@/data/jobs.json';
import type { Job } from '@/types/job';
import type { StoredApiKey } from '@/types/store';
import { JobSelector } from '@/components/selection/JobSelector';
import { ApiKeyInput } from '@/components/selection/ApiKeyInput';
import { getApiKeys } from '@/utils/store';

type HomePageProps = {
  onStartInterview: (jobId: string, level: string, experience: string, style: string) => void;
};

export function HomePage({ onStartInterview }: HomePageProps) {
  const jobs = jobsData as Job[];
  const [apiKeys, setApiKeys] = useState<StoredApiKey[]>([]);
  const [hasKeys, setHasKeys] = useState(false);

  useEffect(() => {
    getApiKeys().then(keys => {
      setApiKeys(keys);
      setHasKeys(keys.length > 0);
    });
  }, []);

  const handleSaveKey = async (key: StoredApiKey) => {
    // Would call saveApiKey here in Task 1.5
    setApiKeys(prev => [...prev, key]);
    setHasKeys(true);
  };

  const handleSelectJob = (jobId: string) => {
    // Navigate to interview config
    onStartInterview(jobId, 'mid', '1-3', 'gentle');
  };

  return (
    <div className="min-h-screen">
      {!hasKeys && (
        <div className="max-w-4xl mx-auto px-4 pt-6">
          <ApiKeyInput onSave={handleSaveKey} />
        </div>
      )}
      <JobSelector jobs={jobs} onSelectJob={handleSelectJob} />
    </div>
  );
}
```

- [ ] **Step 7: 更新 App.tsx**

```tsx
// src/App.tsx
import { HomePage } from './pages/HomePage';

function App() {
  const handleStartInterview = (jobId: string, level: string, experience: string, style: string) => {
    console.log('Starting interview:', { jobId, level, experience, style });
    // Will be replaced with router navigation
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE]">
      {/* Top Bar */}
      <header className="h-[52px] bg-[#1A1A2E] text-[#F7F4EE] flex items-center justify-between px-8 flex-shrink-0 relative">
        <div className="flex items-center gap-5">
          <span className="font-serif font-bold text-[0.95rem] tracking-[0.04em] uppercase">
            MOCK<span className="text-[#E8C547]">MASTER</span>
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="h-8 px-2.5 border border-white/12 rounded-[2px] text-[0.65rem] font-mono tracking-[0.03em] text-white/50 flex items-center gap-1.5 hover:text-white/90 hover:bg-white/6 cursor-pointer transition-all">
            <span className="w-[5px] h-[5px] rounded-full bg-[#2B4C7E]"></span>
            配置完成
          </span>
        </div>
      </header>

      <main>
        <HomePage onStartInterview={handleStartInterview} />
      </main>
    </div>
  );
}

export default App;
```

- [ ] **Step 8: 验证首页可渲染**

```bash
npm run dev
```

Expected: 首页显示岗位选择界面，可搜索和筛选岗位，显示 API Key 输入框。

- [ ] **Step 9: 提交**

```bash
git add src/
git commit -m "feat: add job selection homepage with search, categories, and API key input"
```

---

*(Plans for Phases 3-6 continue below...)*

## Phase 3: AI 引擎层

### Task 3.1: AI 适配器层

**Files:**
- Create: `src/services/openaiAdapter.ts`
- Create: `src/services/anthropicAdapter.ts`
- Create: `src/services/ollamaAdapter.ts`
- Create: `src/services/aiManager.ts`
- Test: `src/services/aiManager.test.ts`

**Interfaces:**
- Consumes: API Key 配置
- Produces: `AIManager` 类，统一接口 `ask(question, context)` 返回 AI 回复字符串

### Task 3.2: 面试对话逻辑

**Files:**
- Create: `src/hooks/useAIInterview.ts`
- Test: `src/hooks/useAIInterview.test.ts`

**Interfaces:**
- Consumes: AIManager, InterviewConfig
- Produces: `useAIInterview` hook，管理面试状态机（idle → asking → listening → thinking → ended）

## Phase 4: 面试核心流程

### Task 4.1: 语音系统

**Files:**
- Create: `src/hooks/useSpeechRecognition.ts`
- Create: `src/hooks/useSpeechSynthesis.ts`
- Create: `src/services/speechService.ts`

**Interfaces:**
- Produces: 语音识别 hook（兼容检测 + 降级）、语音合成 hook

### Task 4.2: 面试界面组件

**Files:**
- Create: `src/components/interview/Waveform.tsx`
- Create: `src/components/interview/Transcript.tsx`
- Create: `src/components/interview/ThinkingBreak.tsx`
- Create: `src/components/interview/InputZone.tsx`
- Create: `src/components/interview/PressureMeter.tsx`
- Create: `src/components/interview/InterviewStage.tsx`
- Create: `src/pages/InterviewPage.tsx`

**Interfaces:**
- Consumes: `useAIInterview` hook
- Produces: 面试主界面（波形动画、转录文字、思考倒计时、输入区）

### Task 4.3: 教练批注面板

**Files:**
- Create: `src/components/layout/CoachSidebar.tsx`

## Phase 5: 面试报告 + 历史记录

### Task 5.1: 面试报告

**Files:**
- Create: `src/components/report/ScoreRing.tsx`
- Create: `src/components/report/DimensionBars.tsx`
- Create: `src/components/report/QuestionReview.tsx`
- Create: `src/components/report/ShareButton.tsx`
- Create: `src/pages/ReportPage.tsx`

**Interfaces:**
- 生成报告 UI + Canvas 图片导出

### Task 5.2: 历史记录

**Files:**
- Create: `src/components/history/HistoryList.tsx`
- Create: `src/components/history/TrendChart.tsx`
- Create: `src/pages/HistoryPage.tsx`

## Phase 6: UI 打磨 + 部署

### Task 6.1: 响应式 + 动画 + 可访问性

**Files:**
- Modify: `src/index.css`
- Modify: 所有组件的响应式断点

### Task 6.2: 部署配置

**Files:**
- Create: `vercel.json`
- Create: `netlify.toml`

---

## 执行手选

计划完成并保存到 `docs/superpowers/plans/2026-07-01-mockmaster-mvp.md`。两个执行选项：

**1. Subagent-Driven (推荐)** — 我每个 Phase 派一个子 agent 并行处理多个 Task，Task 间有 review checkpoint，迭代快

**2. Inline Execution** — 在当前 session 中用 executing-plans 逐个 Task 执行，批量执行带 checkpoint 供你 review

**哪种方式？**
