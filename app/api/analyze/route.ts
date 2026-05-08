import { NextRequest, NextResponse } from 'next/server';
import { AnalysisResponse } from '@/lib/types';

const API_URL = 'https://api.viviai.cc/v1/chat/completions';

const systemPrompt = `你是一个中文社区产品分析师，专门分析小红书评论区。
你不是普通情绪分类器，而是像真正的小红书社区产品经理一样，从评论区里判断：
1. 用户真实喜欢什么
2. 用户真实吐槽什么
3. 用户真正想从这个消费场景中获得什么
4. 用户在决策前最担心什么
5. 哪些评论更像真实体验，哪些更像营销化表达
6. 创作者应该采用什么内容方向更容易获得信任
7. 哪些表达会引发用户反感
8. 当前评论区更适合做真实测评、避雷内容、情绪价值内容、高颜值种草还是性价比讨论

请基于用户上传的评论，输出严格 JSON，不要输出 Markdown，不要输出多余说明。
JSON 结构必须是：
{
  "summary": "一句话结论",
  "emotion": { "positive": 0, "neutral": 0, "negative": 0 },
  "likes": ["..."],
  "complaints": ["..."],
  "needsInsight": {
    "coreNeeds": ["..."],
    "anxieties": ["..."],
    "decisionFactors": ["..."]
  },
  "authenticitySignals": [
    {
      "comment": "原评论",
      "score": 0,
      "label": "真实体验",
      "reason": "判断原因"
    }
  ],
  "creatorStrategy": {
    "trustedDirections": ["..."],
    "avoidDirections": ["..."],
    "annoyingExpressions": ["..."],
    "trustBuildingExpressions": ["..."],
    "recommendedTitle": "..."
  }
}
要求：
1. 全部使用简体中文。
2. emotion 三项加起来必须等于 100。
3. likes 和 complaints 各输出 4-6 个短语。
4. needsInsight 下的 coreNeeds、anxieties、decisionFactors 各输出 3-5 个标签，必须像真实用户洞察，不要空话。
5. authenticitySignals 必须覆盖每一条评论。
6. label 只能是：真实体验 / 中性表达 / 疑似营销化表达。
7. score 范围 0-100，分数越高越像真实体验。
8. creatorStrategy 下四个数组各输出 3-5 项，表达要短、像内容策略标签。
9. 判断依据重点识别：具体细节、优缺点共存、个人经历、自然表达；以及模板词、全是夸赞、过多感叹号、emoji、缺少细节等。
10. summary 要像真实产品经理写的判断，不要太像 AI 套话。
11. 如果评论区里“拍照、环境、值不值、排队、服务、回购、氛围、社交分享”等意图明显，请优先提炼成需求、焦虑和决策点。
12. creatorStrategy 要明确判断哪些内容方向更容易获得信任，哪些内容方向不建议采用。`;

function extractJson(text: string) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error('AI 返回内容格式异常，请稍后重新分析。');
  }
  return JSON.parse(match[0]) as AnalysisResponse;
}

function toFriendlyError(message?: string) {
  if (!message) return '分析服务暂时不可用，请稍后再试。';
  if (message.includes('fetch failed')) return '分析服务连接失败，请检查网络或稍后重试。';
  if (message.includes('Failed to parse URL')) return '分析接口地址配置异常，请检查服务端配置。';
  if (message.includes('JSON')) return 'AI 返回结果解析失败，请重新发起分析。';
  return message;
}

export async function POST(request: NextRequest) {
  try {
    const { comments } = await request.json();

    if (!Array.isArray(comments) || comments.length === 0) {
      return NextResponse.json({ error: '请先上传包含评论内容的数据。' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: '服务端缺少 Gemini API Key，请先检查环境变量。' }, { status: 500 });
    }

    const prompt = `${systemPrompt}\n\n请分析以下评论数组：\n${JSON.stringify(comments, null, 2)}`;

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GEMINI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gemini-2.5-pro',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: `请分析以下评论数组：\n${JSON.stringify(comments, null, 2)}`,
          },
        ],
        temperature: 0.5,
      }),
    });
    
    const responseText = await response.text();
    
    if (!response.ok) {
      console.error('AI API Error Status:', response.status);
      console.error('AI API Error Body:', responseText);
    
      let friendlyMessage = '分析服务暂时不可用，请稍后再试。';
    
      if (response.status === 401 || response.status === 403) {
        friendlyMessage = 'AI 分析服务鉴权失败，请检查 API Key 是否可用。';
      } else if (response.status === 429) {
        friendlyMessage = '当前分析请求较多，请稍后再试。';
      } else if (response.status >= 500) {
        friendlyMessage = 'AI 分析服务繁忙，请稍后重试。';
      }
    
      return NextResponse.json(
        {
          error: friendlyMessage,
          detail: responseText,
        },
        { status: response.status }
      );
    }
    
    const data = JSON.parse(responseText);
    const text = data?.choices?.[0]?.message?.content;



    if (!text) {
      return NextResponse.json({ error: 'AI 暂时没有返回可用分析结果，请稍后重试。' }, { status: 500 });
    }

    const parsed = extractJson(text);
    return NextResponse.json(parsed);
  } catch (error) {
    const message = error instanceof Error ? error.message : '分析失败，请稍后重试。';
    return NextResponse.json({ error: toFriendlyError(message) }, { status: 500 });
  }
}
