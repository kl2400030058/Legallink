
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProfileSettings } from '@/components/profile-settings';
import { PersonalizeSettings } from '@/components/personalize-settings';
import { useAuth } from '@/hooks/use-auth';
import { FullScreenLoader } from '@/components/full-screen-loader';

function Settings() {
    return (
        <div className="max-w-4xl mx-auto">
            <Tabs defaultValue="profile">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="personalize">Personalize</TabsTrigger>
                </TabsList>
                <TabsContent value="profile">
                    <ProfileSettings />
                </TabsContent>
                <TabsContent value="personalize">
                    <PersonalizeSettings />
                </TabsContent>
            </Tabs>
        </div>
    );
}


export default function SettingsPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/auth/sign-in');
        }
    }, [user, loading, router]);

    if (loading) {
        return <FullScreenLoader />;
    }

    if (!user) {
        return null;
    }

    return <Settings />;
}
