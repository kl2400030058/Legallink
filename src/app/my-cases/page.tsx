
'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Search, FolderCheck, FolderClock, FolderUp, FolderX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

// Mock data for demonstration purposes
const mockCases = {
    queue: [
        { id: 'C001', title: 'New Client Consultation - Property Dispute', client: 'Alice Johnson' },
    ],
    ongoing: [
        { id: 'C002', title: 'Kesavananda Bharati vs. State of Kerala', client: 'N/A', status: 'Hearing Scheduled' },
        { id: 'C003', title: 'Contract Breach - ABC Corp vs. XYZ Inc.', client: 'ABC Corp', status: 'Discovery Phase' },
    ],
    won: [
        { id: 'C004', title: 'Maneka Gandhi vs. Union of India', client: 'Maneka Gandhi', outcome: 'Favorable Judgement' },
    ],
    lost: [
        { id: 'C005', title: 'A.K. Gopalan vs. State of Madras', client: 'A.K. Gopalan', outcome: 'Appeal Denied' },
    ],
};

const mockHistory = [
    { type: 'case', title: 'Donoghue vs. Stevenson', date: '2 days ago' },
    { type: 'article', title: 'IPC Section 302 - Murder', date: '3 days ago' },
    { type: 'case', title: 'Justice K. S. Puttaswamy (Retd.) vs. Union of India', date: '5 days ago' },
];


function CaseCard({ caseItem }: { caseItem: {id: string, title: string, client: string, status?: string, outcome?: string} }) {
    return (
        <Card className="mb-2 bg-card/50 hover:bg-accent hover:text-accent-foreground cursor-pointer border-l-4 border-transparent hover:border-primary transition-all duration-200">
            <CardContent className="p-3">
                <h4 className="font-semibold text-sm">{caseItem.title}</h4>
                <p className="text-xs text-muted-foreground">Client: {caseItem.client}</p>
                {caseItem.status && <Badge variant="secondary" className="mt-1">{caseItem.status}</Badge>}
                {caseItem.outcome && <Badge variant={caseItem.outcome.includes('Favorable') ? 'default' : 'destructive'} className="mt-1">{caseItem.outcome}</Badge>}
            </CardContent>
        </Card>
    )
}

function MyCasesDashboard() {
    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <div className="relative w-full max-w-sm">
                    <Input placeholder="Search cases..." className="pr-10" />
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </div>
                <Button><PlusCircle className="mr-2 h-4 w-4"/> Add New Case</Button>
            </div>
            
            <div className="w-full">
                <ScrollArea>
                    <div className="flex space-x-6 pb-4">
                        {/* Kanban Columns */}
                        <div className="flex-shrink-0 w-[300px]">
                            <Card className="bg-background/50 h-full">
                                <CardHeader><CardTitle className="flex items-center gap-2"><FolderUp className="text-primary" /> In Queue ({mockCases.queue.length})</CardTitle></CardHeader>
                                <CardContent className="h-full overflow-y-auto">{mockCases.queue.map(c => <CaseCard key={c.id} caseItem={c} />)}</CardContent>
                            </Card>
                        </div>
                        <div className="flex-shrink-0 w-[300px]">
                             <Card className="bg-background/50 h-full">
                                <CardHeader><CardTitle className="flex items-center gap-2"><FolderClock className="text-yellow-500" /> Ongoing ({mockCases.ongoing.length})</CardTitle></CardHeader>
                                <CardContent className="h-full overflow-y-auto">{mockCases.ongoing.map(c => <CaseCard key={c.id} caseItem={c} />)}</CardContent>
                            </Card>
                        </div>
                         <div className="flex-shrink-0 w-[300px]">
                             <Card className="bg-background/50 h-full">
                                <CardHeader><CardTitle className="flex items-center gap-2"><FolderCheck className="text-green-500" /> Won ({mockCases.won.length})</CardTitle></CardHeader>
                                <CardContent className="h-full overflow-y-auto">{mockCases.won.map(c => <CaseCard key={c.id} caseItem={c} />)}</CardContent>
                            </Card>
                        </div>
                         <div className="flex-shrink-0 w-[300px]">
                             <Card className="bg-background/50 h-full">
                                <CardHeader><CardTitle className="flex items-center gap-2"><FolderX className="text-red-500" /> Lost ({mockCases.lost.length})</CardTitle></CardHeader>
                                <CardContent className="h-full overflow-y-auto">{mockCases.lost.map(c => <CaseCard key={c.id} caseItem={c} />)}</CardContent>
                            </Card>
                        </div>
                    </div>
                    <ScrollBar orientation="horizontal" />
                </ScrollArea>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Research & Search History</CardTitle>
                    <CardDescription>Your recent activity across the platform.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-2">
                        {mockHistory.map((item, index) => (
                            <li key={index} className="flex justify-between items-center p-2 rounded-md hover:bg-accent hover:text-accent-foreground">
                                <div>
                                    <Badge variant={item.type === 'case' ? 'secondary' : 'outline'} className="mr-2">{item.type}</Badge>
                                    <span className="font-medium">{item.title}</span>
                                </div>
                                <span className="text-sm text-muted-foreground">{item.date}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </div>
    );
}


export default function MyCasesPageWrapper() {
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
            <div className="flex flex-col gap-4">
                <Skeleton className="w-full h-12" />
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <Skeleton className="w-full h-96" />
                    <Skeleton className="w-full h-96" />
                    <Skeleton className="w-full h-96" />
                    <Skeleton className="w-full h-96" />
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <MyCasesDashboard />
    );
}
