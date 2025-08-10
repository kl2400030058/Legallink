
'use client';

import { Gavel } from 'lucide-react';
import { cn } from '@/lib/utils';

export function FullScreenLoader() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-24 w-24 rounded-full bg-primary/10 animate-ping" />
        <Gavel className="h-16 w-16 text-primary drop-shadow-glow" />
      </div>
      <p className="mt-4 text-lg font-semibold text-muted-foreground">Loading Legal-Link AI...</p>
    </div>
  );
}
