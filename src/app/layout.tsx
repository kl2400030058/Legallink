
'use client';

import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { AppSidebar } from '@/components/app-sidebar';
import { AppHeader } from '@/components/app-header';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { getUserData } from '@/services/user-service';
import type { UserProfile } from '@/services/user-service';
import { ChatWidget } from '@/components/chat-widget';


function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        const profile = await getUserData();
        setUserProfile(profile);
      } else {
        setUserProfile(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const authRoutes = ['/auth/sign-in', '/auth/sign-up'];
  if (authRoutes.includes(pathname)) {
    return (
        <main>{children}</main>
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
