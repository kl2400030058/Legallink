
'use client';

import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { AppSidebar } from '@/components/app-sidebar';
import { AppHeader } from '@/components/app-header';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserDataWithRetry } from '@/services/user-service';
import type { UserProfile } from '@/services/user-service';
import { ChatWidget } from '@/components/chat-widget';
import { Skeleton } from '@/components/ui/skeleton';
import { NetworkStatus } from '@/components/network-status';


function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const profile = await getUserDataWithRetry();
          setUserProfile(profile);
        } catch (error) {
          console.error("Failed to fetch user data:", error);
          setUserProfile({ name: user.displayName || 'User', role: 'user' });
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const authRoutes = ['/auth/sign-in', '/auth/sign-up'];
  if (authRoutes.includes(pathname)) {
    return <main>{children}</main>;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen">
        <Skeleton className="w-64 h-screen" />
        <div className="flex-1 flex flex-col">
          <Skeleton className="h-16 border-b" />
          <div className="flex-1 p-6">
            <Skeleton className="h-full w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-background flex'>
      <AppSidebar 
        sidebarOpen={sidebarOpen} 
        toggleSidebar={toggleSidebar}
        role={userProfile?.role || 'user'}
      />
      <div className={cn("flex-1 flex flex-col transition-all duration-300 ease-in-out", sidebarOpen ? "ml-64" : "ml-0")}>
        <AppHeader />
        <main className="flex-grow overflow-y-auto p-4 md:p-6">
          <NetworkStatus />
          {children}
        </main>
        <ChatWidget />
      </div>
    </div>
  );
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
         <link
          href="https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@400;700&display=swap"
          rel="stylesheet"
        />
         <link
          href="https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased" suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
            <AppLayout>
                {children}
            </AppLayout>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
