
'use client';

import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { AppSidebar } from '@/components/app-sidebar';
import { AppHeader } from '@/components/app-header';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className='group flex min-h-screen' data-state={sidebarOpen ? 'expanded' : 'collapsed'}>
      <AppSidebar />
      <div className="flex flex-1 flex-col">
        <AppHeader />
        <main className="flex-grow overflow-y-auto p-4 md:p-6 relative">
          <button
            onClick={toggleSidebar}
            className={cn(
                "group/button absolute z-50 flex h-24 w-6 items-center justify-center bg-background border-2 border-primary rounded-r-lg transition-all duration-300 ease-in-out",
                "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                sidebarOpen ? "left-64 top-1/2 -translate-y-1/2 -translate-x-full" : "left-0 top-1/2 -translate-y-1/2"
            )}
            >
            {sidebarOpen ? (
                <ChevronLeft className="h-6 w-6 text-primary stroke-[3]" />
            ) : (
                <ChevronRight className="h-6 w-6 text-primary stroke-[3]" />
            )}
          </button>
          {children}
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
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
            <AppLayout>
                {children}
            </AppLayout>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
