
'use client';

import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Wifi, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Check initial status
    if (typeof window !== 'undefined') {
      setIsOnline(window.navigator.onLine);
    }
    
    const handleOnline = () => {
        setIsOnline(true);
        toast({
            title: "You're back online!",
            description: "Your connection has been restored.",
            variant: "default"
        });
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [toast]);

  const handleRetry = () => {
    // This doesn't actually "retry" the connection but reloads the page,
    // which is often the simplest way for a web app to re-establish connections.
    window.location.reload();
  };

  return (
    <div
      className={cn(
        'fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md p-3 transition-all duration-500 ease-in-out',
        isOnline ? '-translate-y-24 opacity-0' : 'translate-y-0 opacity-100'
      )}
    >
      <div className="bg-destructive text-destructive-foreground rounded-lg shadow-lg p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <WifiOff className="h-6 w-6" />
          <div>
            <h4 className="font-bold">You are offline</h4>
            <p className="text-sm">Please check your internet connection.</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={handleRetry} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground border-destructive-foreground/50 hover:text-destructive-foreground">
          Retry
        </Button>
      </div>
    </div>
  );
}
