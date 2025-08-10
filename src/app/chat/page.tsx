
'use client';

import { useEffect, useState, useRef } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Send, User, Bot, Mic, MicOff } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { chat, ChatOutput } from '@/ai/flows/chat-flow';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getInitials } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';


interface Message {
    role: 'user' | 'bot';
    content: string;
}

function ChatInterface() {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: 'Ask something like "What is IPC Section 302?" or "Find cases about negligence".' }
    ]);
    const { toast } = useToast();
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const user = auth.currentUser;
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<any>(null);


    useEffect(() => {
        if (scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
            if (viewport) {
                viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
            }
        }
    }, [messages]);

    const handleSendMessage = async () => {
        if (!query.trim()) return;

        const userMessage: Message = { role: 'user', content: query };
        const newMessages: Message[] = [...messages, userMessage];
        setMessages(newMessages);
        const currentQuery = query;
        setQuery('');
        setIsLoading(true);

        try {
            const response = await chat({ query: currentQuery });
            let botContent = "Sorry, I couldn't process that. Please try again.";

            if (response && response.answer) {
                 try {
                    // THE FIX: Parse the JSON string from the AI's answer
                    const aiData = JSON.parse(response.answer);
                    // Then, format it into a readable string for display
                    if (aiData.answer) {
                        botContent = aiData.answer;
                    }
                } catch(e) {
                    // If it's not a JSON string, just use it directly
                    botContent = response.answer;
                }
            }
            
            setMessages([...newMessages, { role: 'bot', content: botContent }]);
        } catch (error: any) {
            toast({ title: 'Error', description: error.message, variant: 'destructive' });
            setMessages([...newMessages, { role: 'bot', content: 'An error occurred. Please try again later.' }]);
        } finally {
            setIsLoading(false);
        }
    };
    
      const handleVoiceInput = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            toast({ title: 'Voice Recognition Not Supported', description: 'Your browser does not support voice recognition.', variant: 'destructive' });
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognitionRef.current = recognition;

        recognition.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map(result => result[0])
                .map(result => result.transcript)
                .join('');
            setQuery(transcript);
        };
        
        recognition.onerror = (event) => {
            toast({ title: 'Voice Recognition Error', description: event.error, variant: 'destructive' });
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.start();
        setIsListening(true);
    };


    return (
        <Card className="w-full max-w-3xl mx-auto h-[80vh] flex flex-col">
            <CardHeader>
                <CardTitle className='font-headline'>AI Assistant</CardTitle>
                <CardDescription>Ask any legal question, and our AI will assist you.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden">
                 <ScrollArea className="h-full pr-4" ref={scrollAreaRef}>
                    <div className="space-y-6">
                        {messages.map((message, index) => (
                            <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                                {message.role === 'bot' && (
                                    <Avatar className="h-8 w-8">
                                        <AvatarFallback><Bot /></AvatarFallback>
                                    </Avatar>
                                )}
                                <div className={`rounded-lg p-3 max-w-lg ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                     <ReactMarkdown className="prose dark:prose-invert prose-p:my-0 prose-headings:my-0 max-w-none">{message.content}</ReactMarkdown>
                                </div>
                                 {message.role === 'user' && (
                                     <Avatar className="h-8 w-8">
                                        <AvatarImage src={user?.photoURL ?? ''} />
                                        <AvatarFallback>{getInitials(user?.displayName)}</AvatarFallback>
                                    </Avatar>
                                )}
                            </div>
                        ))}
                         {isLoading && (
                            <div className="flex items-start gap-3">
                                 <Avatar className="h-8 w-8">
                                    <AvatarFallback><Bot /></AvatarFallback>
                                </Avatar>
                                <div className="rounded-lg p-3 bg-muted">
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 bg-foreground rounded-full animate-bounce [animation-delay:-0.3s]" />
                                        <div className="h-2 w-2 bg-foreground rounded-full animate-bounce [animation-delay:-0.15s]" />
                                        <div className="h-2 w-2 bg-foreground rounded-full animate-bounce" />
                                    </div>
                                </div>
                            </div>
                         )}
                    </div>
                 </ScrollArea>
            </CardContent>
            <CardFooter className="border-t pt-4">
                <div className="flex w-full items-center space-x-2">
                    <Input
                        id="message"
                        placeholder="Type your message or use the microphone..."
                        className="flex-1"
                        autoComplete="off"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSendMessage();
                        }}
                    />
                     <Button variant="outline" size="icon" onClick={handleVoiceInput}>
                        {isListening ? <MicOff /> : <Mic />}
                        <span className="sr-only">{isListening ? 'Stop listening' : 'Start listening'}</span>
                    </Button>
                    <Button onClick={handleSendMessage} disabled={isLoading}>
                        <Send className="h-4 w-4" />
                        <span className="sr-only">Send</span>
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}


export default function ChatPage() {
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
                <Skeleton className="w-full max-w-3xl h-[80vh]" />
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <ChatInterface />
    );
}
