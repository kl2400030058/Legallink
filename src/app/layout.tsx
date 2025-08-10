
'use client';

import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { AppSidebar } from '@/components/app-sidebar';
import { AppHeader } from '@/app/app-header';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { ChatWidget } from '@/components/chat-widget';
import { NetworkStatus } from '@/components/network-status';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { FullScreenLoader } from '@/components/full-screen-loader';

function AppContent({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();
  const { loading, user } = useAuth();
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const authRoutes = ['/auth/sign-in', '/auth/sign-up'];
  if (authRoutes.includes(pathname)) {
    return <main>{children}</main>;
  }

  if (loading) {
    return <FullScreenLoader />;
  }

  return (
    <div className='min-h-screen bg-background flex'>
      {user && <AppSidebar 
        sidebarOpen={sidebarOpen} 
        toggleSidebar={toggleSidebar}
      />}
      <div className={cn("flex-1 flex flex-col transition-all duration-300 ease-in-out", (user && sidebarOpen) ? "ml-64" : "ml-0")}>
        {user && <AppHeader />}
        <main className="flex-grow overflow-y-auto p-4 md:p-6 relative">
          <NetworkStatus />
          {children}
        </main>
        {user && <ChatWidget />}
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
        <AuthProvider>
            <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
            >
                <AppContent>
                    {children}
                </AppContent>
            <Toaster />
            </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
