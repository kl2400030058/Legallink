
'use client';

import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { AppSidebar } from '@/components/app-sidebar';
import { AppHeader } from '@/app/app-header';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { ChatWidget } from '@/components/chat-widget';
import { NetworkStatus } from '@/components/network-status';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { FullScreenLoader } from '@/components/full-screen-loader';

function AppContent({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { loading, user } = useAuth();
  
  useEffect(() => {
    // Close sidebar on route change on mobile
    setSidebarOpen(false);
  }, [pathname]);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const authRoutes = ['/auth/sign-in', '/auth/sign-up'];
  const isAuthRoute = authRoutes.includes(pathname);

  if (loading && !isAuthRoute) {
    return <FullScreenLoader />;
  }

  if (isAuthRoute) {
    return <main className="flex justify-center items-center min-h-screen">{children}</main>;
  }

  if (!user) {
    // This case should ideally be handled by page-level checks that redirect to sign-in
    return <FullScreenLoader />;
  }

  return (
    <div className='min-h-screen bg-background flex'>
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <AppSidebar 
          sidebarOpen={true} 
        />
      </div>
      {/* Mobile Sidebar */}
       <div className={cn("fixed inset-0 z-50 md:hidden", sidebarOpen ? 'block' : 'hidden')}>
           <AppSidebar 
              sidebarOpen={sidebarOpen} 
              toggleSidebar={toggleSidebar}
            />
       </div>

      <div className={cn("flex-1 flex flex-col transition-all duration-300 ease-in-out")}>
        <AppHeader toggleSidebar={toggleSidebar} />
        <main className="flex-grow overflow-y-auto p-4 md:p-6 flex justify-center">
          <NetworkStatus />
           <div className="w-full max-w-7xl">
              {children}
            </div>
           {user && <ChatWidget />}
        </main>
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
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
         <link
          href="https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@400;700&display=swap"
          rel="stylesheet"
        />
         <link
          href="https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@400&display=swap"
          rel="stylesheet"
        />
        <link
            href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap"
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
          <AuthProvider>
            <AppContent>
              {children}
            </AppContent>
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
