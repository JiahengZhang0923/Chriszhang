'use client';

import { ChangeEvent, useMemo, useState } from 'react';
import Papa from 'papaparse';
import {
  AlertCircle,
  ChartColumnBig,
  FileSpreadsheet,
  Loader2,
  MessageSquareHeart,
  ScanSearch,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  TriangleAlert,
  UploadCloud,
  WandSparkles,
  Target,
  Siren,
  Compass,
  BadgeCheck,
  Ban
} from 'lucide-react';
import { sampleComments } from '@/lib/sample-data';
import { AnalysisResponse, ParsedComment } from '@/lib/types';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const exampleFallback: AnalysisResponse = {
  summary: '这批评论整体偏正面，但用户关注点并不只是好不好看，而是值不值得专门排队去一次，因此更适合做真实测评和决策型内容。',
  emotion: { positive: 42, neutral: 25, negative: 33 },
  likes: ['环境好看', '适合拍照', '服务态度不错', '部分甜品稳定', '位置方便'],
  complaints: ['排队久', '价格偏高', '味道普通', '人多嘈杂', '宣传图与实物有落差'],
  needsInsight: {
    coreNeeds: ['拍照出片', '周末放松', '社交分享', '情绪价值', '性价比判断'],
    anxieties: ['害怕踩雷', '害怕排队太久', '害怕只有滤镜', '害怕价格不值', '担心味道普通'],
    decisionFactors: ['排队时长', '是否适合拍照', '回购意愿', '服务态度', '价格是否合理']
  },
  authenticitySignals: sampleComments.map((comment, index) => {
    const preset = [
      [85, '真实体验', '提到排队时长、拍照效果和价格，细节充分，且同时有优点和保留意见。'],
      [88, '真实体验', '出现和朋友同行、周末到店、二刷意愿等个人经历信息，表达自然。'],
      [82, '真实体验', '明确写出排队一小时和主观落差，属于具体体验反馈。'],
      [16, '疑似营销化表达', '密集感叹号和模板词明显，几乎只有夸赞，没有具体体验细节。'],
      [79, '中性表达', '有复购背景和本次点单信息，但评价较克制、细节中等。'],
      [84, '真实体验', '围绕价格、人流和聊天体验给出具体感受，像真实吐槽。'],
      [86, '真实体验', '描述了香氛、窗边座位和服务动作，细节丰富。'],
      [12, '疑似营销化表达', '典型种草模板句，只有强烈号召，没有个人经历和具体信息。'],
      [87, '真实体验', '说明了到店时间、等位情况和口味偏好，真实性较高。'],
      [83, '真实体验', '有宣传图对比、咖啡温度和补做处理，像真实消费过程。'],
      [91, '真实体验', '出现不会再来、排队久、桌子挤等强体验信号，优缺点并存。'],
      [80, '中性表达', '给出适合和不适合的人群判断，比较像理性中性总结。']
    ][index];

    return {
      comment,
      score: preset[0] as number,
      label: preset[1] as '真实体验' | '中性表达' | '疑似营销化表达',
      reason: preset[2] as string
    };
  }),
  creatorStrategy: {
    trustedDirections: ['真实测评', '避雷向', '打卡攻略', '性价比讨论'],
    avoidDirections: ['纯种草', '只强调环境', '过度滤镜', '空泛夸赞'],
    annoyingExpressions: ['绝绝子', '闭眼冲', '不会踩雷', '姐妹们冲'],
    trustBuildingExpressions: ['明确排队时间', '给出价格', '同时提优缺点', '提供真实场景'],
    recommendedTitle: '《这家网红店真的值得排队吗？我翻完评论区后沉默了》'
  }
};

const capabilityCards = [
  {
    title: '用户情绪趋势',
    desc: '识别评论区正在累积的真实情绪变化',
    icon: TrendingUp,
    tone: 'from-brand-600 to-brand-500 text-white border-brand-500'
  },
  {
    title: '高频真实反馈',
    desc: '提炼用户反复提到的真实体验信号',
    icon: ChartColumnBig,
    tone: 'bg-white text-ink border-brand-100'
  },
  {
    title: '疑似营销化表达',
    desc: '识别模板化夸赞与非自然种草语气',
    icon: ScanSearch,
    tone: 'bg-white text-ink border-brand-100'
  },
  {
    title: '社区内容策略',
    desc: '识别更容易获得用户信任的内容方向',
    icon: WandSparkles,
    tone: 'bg-white text-ink border-brand-100'
  }
];

export default function HomePage() {
  const [comments, setComments] = useState<ParsedComment[]>(sampleComments.map((comment, index) => ({ id: index + 1, comment })));
  const [fileName, setFileName] = useState('示例数据');
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pieData = useMemo(() => {
    if (!analysis) return [];
    return [
      { name: '正面', value: analysis.emotion.positive, color: '#eb234f' },
      { name: '中性', value: analysis.emotion.neutral, color: '#ff9fb1' },
      { name: '负面', value: analysis.emotion.negative, color: '#3a3139' }
    ];
  }, [analysis]);

  const barData = useMemo(() => {
    if (!analysis) return [];
    return [
      { name: '正面', value: analysis.emotion.positive },
      { name: '中性', value: analysis.emotion.neutral },
      { name: '负面', value: analysis.emotion.negative }
    ];
  }, [analysis]);

  const marketingRisk = useMemo(() => {
    if (!analysis) return null;

    const suspiciousComments = analysis.authenticitySignals.filter((item) => item.label === '疑似营销化表达');
    const suspiciousCount = suspiciousComments.length;
    const totalCount = analysis.authenticitySignals.length || 1;
    const suspiciousRatio = Math.round((suspiciousCount / totalCount) * 100);
    const riskLevel = suspiciousRatio < 20 ? '低' : suspiciousRatio <= 40 ? '中' : '高';

    const rawReasons = suspiciousComments.flatMap((item) => item.reason.split(/[，、；。]/).map((part) => part.trim()).filter(Boolean));

    const reasonBuckets = [
      { label: '过度使用“绝绝子”“闭眼入”等模板词', keywords: ['模板词', '绝绝子', '闭眼入', '种草', '号召'] },
      { label: '全程夸赞但缺少具体体验', keywords: ['只有夸赞', '缺少具体体验', '没有具体体验', '缺少细节'] },
      { label: '感叹号过多，情绪表达过强', keywords: ['感叹号', '强烈', '夸张语气', '情绪'] },
      { label: '缺少价格、等待时间、同行人等真实细节', keywords: ['没有个人经历', '缺少细节', '没有具体信息', '个人经历', '具体信息'] },
      { label: '表达像统一话术，自然感偏弱', keywords: ['典型', '模板句', '不自然', '营销语气'] }
    ];

    const signalCounts = reasonBuckets
      .map((bucket) => ({
        label: bucket.label,
        count: rawReasons.reduce((sum, reason) => {
          const matched = bucket.keywords.some((keyword) => reason.includes(keyword));
          return matched ? sum + 1 : sum;
        }, 0)
      }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const mainSignals = signalCounts.length ? signalCounts.map((item) => item.label) : ['当前样本中疑似营销化表达较少，异常信号不集中'];

    const productJudgment =
      riskLevel === '低'
        ? '当前评论区存在少量营销化表达，但真实体验评论仍占主导，适合继续参考。'
        : riskLevel === '中'
          ? '当前评论区出现一定比例的营销化表达，参考时建议结合具体细节评论交叉判断。'
          : '当前评论区营销化表达比例偏高，建议创作者二次筛选评论，不要直接作为内容依据。';

    return {
      suspiciousCount,
      suspiciousRatio,
      riskLevel,
      mainSignals,
      productJudgment
    };
  }, [analysis]);

  const parseCsvFile = (file: File) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed = (results.data || [])
          .map((row, index) => ({
            id: index + 1,
            comment: String(row.comment || '').trim()
          }))
          .filter((item) => item.comment.length > 0);

        if (!parsed.length) {
          setError('CSV 中没有读到 comment 列，请确认表头包含 comment。');
          return;
        }

        setComments(parsed);
        setFileName(file.name);
        setAnalysis(null);
        setError(null);
      },
      error: () => {
        setError('CSV 解析失败，请检查文件格式。');
      }
    });
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    parseCsvFile(file);
  };

  const useSample = () => {
    setComments(sampleComments.map((comment, index) => ({ id: index + 1, comment })));
    setFileName('示例数据');
    setAnalysis(null);
    setError(null);
  };

  const runAnalysis = async (useFallback = false) => {
    if (!comments.length) {
      setError('请先上传 CSV 或使用示例数据。');
      return;
    }

    if (useFallback) {
      setAnalysis(exampleFallback);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comments: comments.map((item) => item.comment) })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'AI 分析暂时不可用，请稍后再试。');
      }

      setAnalysis(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI 分析暂时不可用，请稍后再试。';
      setError(`${message} 已为你展示示例分析结果。`);
      setAnalysis(exampleFallback);
    } finally {
      setLoading(false);
    }
  };

  const scrollToDashboard = () => {
    document.getElementById('upload')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="min-h-screen">
      <section className="bg-hero">
        <div className="mx-auto max-w-7xl px-6 pb-16 pt-8 lg:px-10 lg:pb-20 lg:pt-10">
          <div className="glass mb-8 flex items-center justify-between rounded-full border border-white/70 px-4 py-3 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-soft">
                <MessageSquareHeart className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">CommentAlpha</p>
                <p className="text-xs text-soft">AI 社区洞察与内容策略平台</p>
              </div>
            </div>
            <div className="hidden rounded-full border border-brand-100 bg-white/80 px-3 py-1 text-xs text-brand-700 md:block">
              Community Insight · Strategy Dashboard
            </div>
          </div>

          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3 py-2 text-sm text-brand-700 shadow-soft">
                <Sparkles className="h-4 w-4" />
                面向创作者与社区研究场景的 AI 洞察平台
              </div>
              <h1 className="max-w-4xl text-5xl font-black tracking-tight text-ink md:text-6xl">
                评论区里，藏着真正的用户需求
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-soft">
                上传评论区数据，AI 自动识别真实体验、消费焦虑与社区情绪，帮助创作者找到更可信的内容方向。
              </p>
              <p className="mt-4 text-sm tracking-[0.08em] text-slate-500">
                真正影响用户决策的，往往藏在评论区。
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <button onClick={scrollToDashboard} className="rounded-2xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700">
                  上传评论 CSV
                </button>
                <button onClick={() => runAnalysis(true)} className="rounded-2xl border border-brand-200 bg-white px-6 py-3 text-sm font-semibold text-brand-700 shadow-soft transition hover:border-brand-300 hover:bg-brand-50">
                  查看示例分析
                </button>
              </div>
            </div>

            <div className="grid-lines relative overflow-hidden rounded-[32px] border border-white/80 bg-white/80 p-6 shadow-card">
              <div className="absolute inset-x-8 top-6 h-24 rounded-full bg-brand-100/60 blur-3xl" />
              <div className="relative space-y-4">
                <div className="flex items-center justify-between rounded-3xl border border-brand-100 bg-white px-5 py-4 shadow-soft">
                  <div>
                    <p className="text-sm font-medium text-brand-700">核心能力展示</p>
                    <p className="mt-1 text-lg font-semibold text-ink">把分散评论转成社区洞察与策略判断</p>
                  </div>
                  <div className="rounded-2xl bg-brand-50 px-3 py-2 text-xs font-medium text-brand-700">
                    AI Dashboard
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {capabilityCards.map((item) => {
                    const Icon = item.icon;
                    const isPrimary = item.tone.includes('from-brand-600');

                    return (
                      <div key={item.title} className={`rounded-3xl border p-5 shadow-soft ${item.tone} ${isPrimary ? 'bg-gradient-to-br' : ''}`}>
                        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${isPrimary ? 'bg-white/15' : 'bg-brand-50 text-brand-700'}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <p className={`mt-4 text-base font-semibold ${isPrimary ? 'text-white' : 'text-ink'}`}>{item.title}</p>
                        <p className={`mt-2 text-sm leading-6 ${isPrimary ? 'text-white/80' : 'text-soft'}`}>{item.desc}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-3xl border border-white/80 bg-gradient-to-r from-brand-600 to-brand-500 p-5 text-white shadow-soft">
                  <p className="text-sm text-white/80">我为什么特殊</p>
                  <p className="mt-3 text-lg font-semibold leading-8">AI 自动提炼评论区真实讨论焦点</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="upload" className="mx-auto max-w-7xl px-6 pb-8 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-[28px] border border-white/80 bg-white p-6 shadow-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-brand-700">数据接入</p>
                <h2 className="mt-2 text-2xl font-bold text-ink">导入评论区样本</h2>
                <p className="mt-3 text-sm leading-6 text-soft">
                  支持本地上传 CSV。文件至少需要一列 comment。没有文件也可以直接使用示例数据。
                </p>
              </div>
              <FileSpreadsheet className="h-6 w-6 text-brand-500" />
            </div>

            <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-[24px] border border-dashed border-brand-200 bg-brand-50/60 px-6 py-10 text-center transition hover:border-brand-300 hover:bg-brand-50">
              <UploadCloud className="h-9 w-9 text-brand-600" />
              <p className="mt-4 text-base font-semibold text-ink">点击上传评论 CSV</p>
              <p className="mt-2 text-sm text-soft">推荐 UTF-8 编码，表头包含 comment</p>
              <input type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
            </label>

            <div className="mt-5 flex flex-wrap gap-3">
              <button onClick={useSample} className="rounded-2xl border border-brand-200 bg-white px-4 py-2 text-sm font-medium text-brand-700 transition hover:bg-brand-50">
                使用示例数据
              </button>
              <button onClick={() => runAnalysis(false)} disabled={loading} className="inline-flex items-center gap-2 rounded-2xl bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                开始 AI 分析
              </button>
            </div>

            <div className="mt-6 rounded-3xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-soft">当前数据源</p>
                  <p className="mt-1 font-semibold text-ink">{fileName}</p>
                </div>
                <div className="rounded-full bg-white px-3 py-1 text-sm text-slate-600">{comments.length} 条评论</div>
              </div>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-3 rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="rounded-[28px] border border-white/80 bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-brand-700">评论预览</p>
                <h2 className="mt-2 text-2xl font-bold text-ink">先看社区里的原始表达</h2>
              </div>
              <div className="rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700">comment 列</div>
            </div>
            <div className="mt-6 grid max-h-[460px] gap-3 overflow-y-auto pr-2">
              {comments.map((item) => (
                <div key={item.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                  <div className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-slate-400">#{item.id}</div>
                  <p className="text-sm leading-7 text-slate-700">{item.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {analysis && marketingRisk && (
        <section className="mx-auto max-w-7xl px-6 pb-16 pt-4 lg:px-10">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-brand-700">分析结果 Dashboard</p>
              <h2 className="mt-2 text-3xl font-bold text-ink">评论区正在释放哪些真实信号</h2>
            </div>
            <div className="rounded-full border border-brand-100 bg-white px-4 py-2 text-sm text-brand-700 shadow-soft">
              已分析 {analysis.authenticitySignals.length} 条评论
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-[30px] border border-white/80 bg-gradient-to-br from-brand-600 to-brand-500 p-7 text-white shadow-card">
              <p className="text-sm text-white/80">一句话结论</p>
              <p className="mt-4 text-2xl font-semibold leading-10">{analysis.summary}</p>
            </div>
            <div className="grid gap-6 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {pieData.map((item) => (
                <div key={item.name} className="rounded-[26px] border border-white/80 bg-white p-5 shadow-soft">
                  <p className="text-sm text-soft">{item.name}评论比例</p>
                  <p className="mt-3 text-3xl font-bold text-ink">{item.value}%</p>
                  <div className="metric-bar mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full" style={{ width: `${item.value}%`, backgroundColor: item.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[28px] border border-white/80 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-brand-700">社区情绪洞察</p>
                  <h3 className="mt-2 text-2xl font-bold text-ink">整体情绪趋势</h3>
                </div>
                <TrendingUp className="h-5 w-5 text-brand-500" />
              </div>
              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                <div className="h-64 rounded-3xl bg-slate-50 p-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={82} paddingAngle={4}>
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value}%`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="h-64 rounded-3xl bg-slate-50 p-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3e3e8" />
                      <XAxis dataKey="name" stroke="#8a7b88" fontSize={12} />
                      <YAxis stroke="#8a7b88" fontSize={12} />
                      <Tooltip formatter={(value) => `${value}%`} />
                      <Bar dataKey="value" radius={[10, 10, 0, 0]} fill="#eb234f" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-[28px] border border-white/80 bg-white p-6 shadow-card">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">
                    <MessageSquareHeart className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-brand-700">高频真实反馈</p>
                    <h3 className="mt-1 text-xl font-bold text-ink">用户真正在夸什么</h3>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  {analysis.likes.map((item) => (
                    <span key={item} className="rounded-full border border-brand-100 bg-brand-50 px-4 py-2 text-sm text-brand-700">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[28px] border border-white/80 bg-white p-6 shadow-card">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                    <ShieldAlert className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-brand-700">消费阻力信号</p>
                    <h3 className="mt-1 text-xl font-bold text-ink">用户卡在哪里</h3>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  {analysis.complaints.map((item) => (
                    <span key={item} className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-[28px] border border-white/80 bg-white p-6 shadow-card">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-brand-700">用户真实需求洞察</p>
                <h3 className="mt-2 text-2xl font-bold text-ink">用户真正想获得什么</h3>
              </div>
              <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">
                <Target className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              <div className="rounded-[24px] bg-brand-50 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-white p-2 text-brand-700">
                    <BadgeCheck className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-medium text-brand-700">用户核心需求</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  {analysis.needsInsight.coreNeeds.map((item) => (
                    <span key={item} className="rounded-full border border-brand-100 bg-white px-4 py-2 text-sm text-brand-700 shadow-soft">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-white p-2 text-amber-700">
                    <Siren className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-medium text-slate-700">用户真实焦虑</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  {analysis.needsInsight.anxieties.map((item) => (
                    <span key={item} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-soft">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-white p-2 text-slate-700">
                    <Compass className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-medium text-slate-700">用户决策关键点</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  {analysis.needsInsight.decisionFactors.map((item) => (
                    <span key={item} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-soft">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-[28px] border border-white/80 bg-white p-6 shadow-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-brand-700">疑似刷评 / 营销化风险</p>
                <h3 className="mt-2 text-2xl font-bold text-ink">评论区是否存在非自然种草信号</h3>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-soft">
                  基于评论语气、细节密度和模板化表达，判断评论区是否存在非自然种草信号。
                </p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-3 text-amber-700">
                <TriangleAlert className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-[24px] border border-slate-100 bg-slate-50 p-5">
                <p className="text-sm text-soft">疑似营销化评论数量</p>
                <p className="mt-3 text-3xl font-bold text-ink">{marketingRisk.suspiciousCount}</p>
                <p className="mt-2 text-sm text-slate-500">共 {analysis.authenticitySignals.length} 条评论</p>
              </div>
              <div className="rounded-[24px] border border-slate-100 bg-slate-50 p-5">
                <p className="text-sm text-soft">占全部评论比例</p>
                <p className="mt-3 text-3xl font-bold text-ink">{marketingRisk.suspiciousRatio}%</p>
                <p className="mt-2 text-sm text-slate-500">按疑似营销化标签汇总</p>
              </div>
              <div className="rounded-[24px] border border-slate-100 bg-slate-50 p-5">
                <p className="text-sm text-soft">整体风险等级</p>
                <div className="mt-3 flex items-center gap-3">
                  <span
                    className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${
                      marketingRisk.riskLevel === '低'
                        ? 'bg-emerald-50 text-emerald-700'
                        : marketingRisk.riskLevel === '中'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {marketingRisk.riskLevel}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-500">依据疑似营销化评论比例自动判断</p>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-[24px] bg-brand-50 p-5">
                <p className="text-sm font-medium text-brand-700">主要异常信号</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {marketingRisk.mainSignals.map((signal) => (
                    <span key={signal} className="rounded-full border border-brand-100 bg-white px-4 py-2 text-sm text-brand-700 shadow-soft">
                      {signal}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-600">平台判断</p>
                <p className="mt-4 text-base leading-8 text-slate-800">{marketingRisk.productJudgment}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-[28px] border border-white/80 bg-white p-6 shadow-card">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-brand-700">真实性信号拆解</p>
                <h3 className="mt-2 text-2xl font-bold text-ink">哪些评论更像真实体验</h3>
              </div>
              <div className="rounded-full bg-slate-50 px-4 py-2 text-sm text-slate-600">分数越高越像真实体验</div>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-3">
                <thead>
                  <tr>
                    <th className="px-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">原评论</th>
                    <th className="px-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">真实性评分</th>
                    <th className="px-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">标签</th>
                    <th className="px-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">判断原因</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.authenticitySignals.map((item, index) => {
                    const chipStyles = item.label === '真实体验'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                      : item.label === '疑似营销化表达'
                        ? 'bg-amber-50 text-amber-700 border-amber-100'
                        : 'bg-slate-50 text-slate-700 border-slate-200';

                    return (
                      <tr key={`${item.comment}-${index}`} className="rounded-3xl bg-slate-50">
                        <td className="rounded-l-3xl px-4 py-4 text-sm leading-7 text-slate-700">{item.comment}</td>
                        <td className="px-4 py-4">
                          <div className="flex min-w-[130px] items-center gap-3">
                            <span className="text-lg font-bold text-ink">{item.score}</span>
                            <div className="h-2 flex-1 rounded-full bg-slate-200">
                              <div className="h-full rounded-full bg-brand-500" style={{ width: `${item.score}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${chipStyles}`}>
                            {item.label}
                          </span>
                        </td>
                        <td className="rounded-r-3xl px-4 py-4 text-sm leading-7 text-slate-600">{item.reason}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 rounded-[28px] border border-white/80 bg-white p-6 shadow-card">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-brand-700">社区内容策略</p>
                <h3 className="mt-2 text-2xl font-bold text-ink">什么内容更容易获得信任</h3>
              </div>
              <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">
                <WandSparkles className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <div className="rounded-[24px] bg-brand-50 p-5 lg:col-span-2">
                <p className="text-sm font-medium text-brand-700">推荐标题</p>
                <p className="mt-3 text-xl font-bold leading-9 text-brand-900">{analysis.creatorStrategy.recommendedTitle}</p>
              </div>

              <div className="rounded-[24px] bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-white p-2 text-emerald-700">
                    <BadgeCheck className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-medium text-slate-700">更适合的内容方向</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  {analysis.creatorStrategy.trustedDirections.map((item) => (
                    <span key={item} className="rounded-full border border-emerald-100 bg-white px-4 py-2 text-sm text-emerald-700 shadow-soft">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-white p-2 text-rose-700">
                    <Ban className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-medium text-slate-700">不建议采用的内容方向</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  {analysis.creatorStrategy.avoidDirections.map((item) => (
                    <span key={item} className="rounded-full border border-rose-100 bg-white px-4 py-2 text-sm text-rose-700 shadow-soft">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-700">用户最容易反感的表达</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {analysis.creatorStrategy.annoyingExpressions.map((item) => (
                    <span key={item} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-soft">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-700">更容易获得信任的表达方式</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {analysis.creatorStrategy.trustBuildingExpressions.map((item) => (
                    <span key={item} className="rounded-full border border-brand-100 bg-white px-4 py-2 text-sm text-brand-700 shadow-soft">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}