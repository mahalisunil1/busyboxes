import type { Metadata } from 'next';
import './globals.css';
import { ClientLayoutWrapper } from '@/components/ClientLayoutWrapper';

export const metadata: Metadata = {
  title: 'BusyBoxes — Career Opportunities & Freelance Services',
  description:
    'Find vetted full-time engineering and design roles or hire specialists for fixed-scope deliverables.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-[#f8f9fb] text-zinc-900 antialiased font-sans">
        <ClientLayoutWrapper>{children}</ClientLayoutWrapper>
      </body>
    </html>
  );
}
