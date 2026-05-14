import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NeuralChat AI — Intelligent Conversations, Powered by AI',
  description: 'Premium AI chat application powered by OpenAI GPT-4o and Google Gemini. Streaming responses, smart conversations, and enterprise-grade security.',
  keywords: ['AI', 'chat', 'GPT-4', 'Gemini', 'artificial intelligence', 'chatbot'],
  authors: [{ name: 'Shubham Kumar' }],
  openGraph: {
    title: 'NeuralChat AI',
    description: 'Premium AI-powered chat with streaming responses',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="page-wrapper">
          {children}
        </div>
      </body>
    </html>
  );
}
