
'use client';

import { useEffect, useState, useRef } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Camera, FileUp, Paperclip, ShieldCheck, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { updateUserData, getUserData } from '@/services/user-service';
import type { GuarantorProfile } from '@/services/user-service';
import { uploadFiles } from '@/services/storage-service';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function GuarantorPage() {
    const { toast } = useToast();
    const [guarantor, setGuarantor] = useState<Partial<GuarantorProfile>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    
    const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
    const [passportFile, setPassportFile] = useState<File | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

    useEffect(() => {
        const fetchGuarantorData = async () => {
            setIsFetching(true);
            const data = await getUserData();
            if(data?.guarantor) {
                setGuarantor(data.guarantor);
            }
            setIsFetching(false);
        };
        fetchGuarantorData();
    }, []);
    
    useEffect(() => {
        const getCameraPermission = async () => {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({video: true});
            setHasCameraPermission(true);
    
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
            }
          } catch (error) {
            console.error('Error accessing camera:', error);
            setHasCameraPermission(false);
          }
        };
    
        getCameraPermission();
      }, []);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, fileType: 'aadhaar' | 'passport') => {
        if (event.target.files && event.target.files.length > 0) {
            const file = event.target.files[0];
            if (fileType === 'aadhaar') setAadhaarFile(file);
            if (fileType === 'passport') setPassportFile(file);
        }
    };
    
    const removeFile = (fileType: 'aadhaar' | 'passport') => {
        if (fileType === 'aadhaar') {
            setAadhaarFile(null);
            const input = document.getElementById('aadhaar') as HTMLInputElement;
            if(input) input.value = '';
        }
        if (fileType === 'passport') {
            setPassportFile(null);
            const input = document.getElementById('passport') as HTMLInputElement;
            if(input) input.value = '';
        }
    }

    const handleSave = async () => {
        setIsLoading(true);
        try {
            let aadhaarUrl = guarantor.aadhaarUrl;
            let passportUrl = guarantor.passportUrl;

            if (aadhaarFile) {
                const [url] = await uploadFiles([aadhaarFile]);
                aadhaarUrl = url;
            }
            if (passportFile) {
                const [url] = await uploadFiles([passportFile]);
                passportUrl = url;
            }

            const updatedGuarantor = { 
                ...guarantor, 
                aadhaarUrl, 
                passportUrl 
            };
            
            await updateUserData({ guarantor: updatedGuarantor as GuarantorProfile });
            setGuarantor(updatedGuarantor); // update local state with new URLs
            setAadhaarFile(null);
            setPassportFile(null);

            toast({ title: 'Success', description: 'Guarantor details saved successfully.' });
        } catch (error: any) {
            toast({ title: 'Error', description: error.message, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleCaptureFace = () => {
        if (videoRef.current) {
            const canvas = document.createElement('canvas');
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const context = canvas.getContext('2d');
            if (context) {
                context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg');
                // In a real app, you would upload this dataUrl to storage.
                // For now, we'll just show a success message.
                setGuarantor(prev => ({...prev, faceImageUrl: 'placeholder_for_captured_image.jpg'}));
                toast({ title: 'Face Captured!', description: 'In a real app, this image would be saved.'});
            }
        }
    };

    if (isFetching) {
        return <Skeleton className="w-full h-96" />
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><ShieldCheck /> Guarantor Verification</CardTitle>
                    <CardDescription>Provide details for a guarantor to add accountability. This is required to generate legal notices.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Guarantor's Full Name</Label>
                            <Input id="name" placeholder="e.g. Jane Smith" value={guarantor.name || ''} onChange={e => setGuarantor({...guarantor, name: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="dob">Guarantor's Date of Birth</Label>
                            <Input id="dob" type="date" value={guarantor.dob || ''} onChange={e => setGuarantor({...guarantor, dob: e.target.value})} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Guarantor's Gender</Label>
                        <RadioGroup 
                            className="flex gap-4"
                            value={guarantor.gender || ''}
                            onValueChange={value => setGuarantor({...guarantor, gender: value})}
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="male" id="male" />
                                <Label htmlFor="male">Male</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="female" id="female" />
                                <Label htmlFor="female">Female</Label>
                            </div>
                             <div className="flex items-center space-x-2">
                                <RadioGroupItem value="other" id="other" />
                                <Label htmlFor="other">Other</Label>
                            </div>
                        </RadioGroup>
                    </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                           <Label htmlFor="aadhaar">Aadhaar Card</Label>
                           <Input id="aadhaar" type="file" onChange={(e) => handleFileChange(e, 'aadhaar')} />
                           {aadhaarFile ? (
                                <div className="text-sm text-muted-foreground flex items-center justify-between"><span className='flex items-center gap-1'><Paperclip className="w-4 h-4"/>{aadhaarFile.name}</span> <Button variant="ghost" size="icon" onClick={() => removeFile('aadhaar')}><Trash2 className="w-4 h-4" /></Button></div>
                           ): guarantor.aadhaarUrl && <a href={guarantor.aadhaarUrl} target="_blank" className="text-sm text-primary hover:underline">View Uploaded Aadhaar</a>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="passport">Passport (Optional)</Label>
                            <Input id="passport" type="file" onChange={(e) => handleFileChange(e, 'passport')} />
                            {passportFile ? (
                               <div className="text-sm text-muted-foreground flex items-center justify-between"><span className='flex items-center gap-1'><Paperclip className="w-4 h-4"/>{passportFile.name}</span> <Button variant="ghost" size="icon" onClick={() => removeFile('passport')}><Trash2 className="w-4 h-4" /></Button></div>
                           ): guarantor.passportUrl && <a href={guarantor.passportUrl} target="_blank" className="text-sm text-primary hover:underline">View Uploaded Passport</a>}
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <Label>Face Recognition</Label>
                        <div className="border p-2 rounded-md">
                            <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted />
                            {hasCameraPermission === false && (
                                <Alert variant="destructive" className="mt-2">
                                        <AlertTitle>Camera Access Required</AlertTitle>
                                        <AlertDescription>
                                            Please allow camera access in your browser to use this feature.
                                        </AlertDescription>
                                </Alert>
                            )}
                            {guarantor.faceImageUrl && <p className="text-sm text-green-600 mt-2">Face image captured and saved.</p>}
                        </div>
                        <Button onClick={handleCaptureFace} disabled={!hasCameraPermission} className="mt-2">
                            <Camera className="mr-2 h-4 w-4"/> Capture Face
                        </Button>
                    </div>

                    <Button onClick={handleSave} disabled={isLoading} className="w-full">
                        {isLoading ? 'Saving...' : 'Save Guarantor Details'}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}

export default function GuarantorPageWrapper() {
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
            <div className="flex items-center justify-center h-full">
                <Skeleton className="w-full h-96" />
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <GuarantorPage />
    );
}
