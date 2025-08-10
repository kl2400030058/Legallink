
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FileText, Landmark, Clock, Activity, Wifi, WifiOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const mockStats = {
    totalUsers: 125,
    activeCases: 42,
    docsGenerated: 531,
    uptime: 99.98,
};

const mockActivity = [
    { id: 1, user: 'john.doe@example.com', action: 'Signed Up as User', timestamp: '2 minutes ago' },
    { id: 2, user: 'jane.smith@example.com', action: 'Generated a legal notice', timestamp: '15 minutes ago' },
    { id: 3, user: 'lawyer.pro@example.com', action: 'Analyzed case CL002', timestamp: '1 hour ago' },
    { id: 4, user: 'admin@legallink.ai', action: 'Signed In to Server Dashboard', timestamp: '3 hours ago' },
];

function ServerDashboard() {
    const [isOnline, setIsOnline] = useState(true);

    useEffect(() => {
        const checkOnlineStatus = () => setIsOnline(navigator.onLine);
        window.addEventListener('online', checkOnlineStatus);
        window.addEventListener('offline', checkOnlineStatus);
        checkOnlineStatus(); // Initial check
        return () => {
            window.removeEventListener('online', checkOnlineStatus);
            window.removeEventListener('offline', checkOnlineStatus);
        };
    }, []);

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold">Server Dashboard</h1>
                    <p className="text-muted-foreground">High-level overview of the Legal-Link AI platform.</p>
                </div>
                <Badge variant={isOnline ? 'default' : 'destructive'} className="flex items-center gap-2">
                    {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
                    <span>{isOnline ? 'Online' : 'Offline'}</span>
                </Badge>
            </div>

            <Separator />

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{mockStats.totalUsers}</div>
                        <p className="text-xs text-muted-foreground">+5 since last week</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Cases</CardTitle>
                        <Landmark className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{mockStats.activeCases}</div>
                        <p className="text-xs text-muted-foreground">+3 ongoing this month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Documents Generated</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{mockStats.docsGenerated}</div>
                        <p className="text-xs text-muted-foreground">+50 in the last 24 hours</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Platform Uptime</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{mockStats.uptime}%</div>
                        <p className="text-xs text-muted-foreground">Last 30 days</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Activity /> Recent Activity</CardTitle>
                    <CardDescription>A log of the latest actions performed across the platform.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-3">
                        {mockActivity.map((item) => (
                            <li key={item.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 rounded-md bg-muted/50">
                                <div>
                                    <span className="font-semibold">{item.action}</span>
                                    <p className="text-sm text-muted-foreground">by {item.user}</p>
                                </div>
                                <span className="text-xs text-muted-foreground mt-1 sm:mt-0">{item.timestamp}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}

export default function ServerDashboardPageWrapper() {
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                setUser(user);
            } else {
                router.push('/auth/sign-in');
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, [router]);

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-12 w-1/2" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Skeleton className="h-28" />
                    <Skeleton className="h-28" />
                    <Skeleton className="h-28" />
                    <Skeleton className="h-28" />
                </div>
                <Skeleton className="h-64" />
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return <ServerDashboard />;
}
