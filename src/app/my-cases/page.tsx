
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/use-auth';
import { FullScreenLoader } from '@/components/full-screen-loader';
import { Activity, PlusCircle, Users, FileText, Landmark, BarChart3, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

// Mock data for demonstration purposes
const mockStats = {
    totalUsers: 125,
    activeCases: 42,
    docsGenerated: 531,
};

const mockActivity = [
    { id: 1, user: 'john.doe@example.com', action: 'Signed Up as User', timestamp: '2 minutes ago', status: 'Completed' },
    { id: 2, user: 'jane.smith@example.com', action: 'Generated a legal notice for rental dispute', timestamp: '15 minutes ago', status: 'Generated' },
    { id: 3, user: 'lawyer.pro@example.com', action: 'Analyzed case CL002 for breach of contract', timestamp: '1 hour ago', status: 'Analyzed' },
    { id: 4, user: 'test.user@example.com', action: 'Uploaded a document for tamper detection', timestamp: '3 hours ago', status: 'Checked' },
];


function MyCasesDashboard() {
    return (
        <div className="max-w-7xl mx-auto space-y-6">
             <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold font-headline">Lawyer Dashboard</h1>
                    <p className="text-muted-foreground">High-level overview of your activity and cases.</p>
                </div>
                 <div className="flex items-center gap-2">
                    <div className="relative w-full max-w-xs">
                        <Input placeholder="Search cases, clients..." className="pr-10" />
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    </div>
                    <Button><PlusCircle className="mr-2 h-4 w-4"/> Add New Case</Button>
                </div>
            </div>
            
            <Separator />

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Activity /> Recent Activity</CardTitle>
                        <CardDescription>A log of the latest actions across the platform.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-3">
                            {mockActivity.map((item) => (
                                <li key={item.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 rounded-md bg-muted/50">
                                    <div>
                                        <p className="text-sm font-semibold">{item.action}</p>
                                        <p className="text-xs text-muted-foreground">by {item.user}</p>
                                    </div>
                                    <div className="flex items-center gap-2 mt-1 sm:mt-0">
                                        <Badge variant="secondary">{item.status}</Badge>
                                        <span className="text-xs text-muted-foreground">{item.timestamp}</span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
                <Card>
                     <CardHeader>
                        <CardTitle className="flex items-center gap-2"><BarChart3 /> Case Analytics</CardTitle>
                        <CardDescription>Visual representation of your case data.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center justify-center h-[200px] text-muted-foreground">
                        <p>Analytics chart coming soon.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}


export default function MyCasesPageWrapper() {
    const { user, loading, role } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.push('/auth/sign-in');
            } else if (role !== 'lawyer') {
                router.push('/'); // Redirect non-lawyers to the main page
            }
        }
    }, [user, loading, role, router]);

    if (loading || !user || role !== 'lawyer') {
        return <FullScreenLoader />;
    }

    return (
        <MyCasesDashboard />
    );
}
