import { LegalNoticeGenerator } from '@/components/legal-notice-generator';

export default function Home() {
  return (
    <main className="min-h-screen bg-background font-body text-foreground">
      <LegalNoticeGenerator />
    </main>
  );
}
