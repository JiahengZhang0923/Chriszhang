import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CommentAlpha',
  description: '面向小红书评论区的 AI 洞察 Demo，识别真实反馈、情绪趋势与疑似营销化表达。'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
