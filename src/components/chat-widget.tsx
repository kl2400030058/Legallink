
'use client';

import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Send, User, Bot, X, Gavel, Mic, MicOff, Move } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { chat } from '@/ai/flows/chat-flow';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getInitials } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

interface Message {
    role: 'user' | 'bot';
    content: string;
}

export function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: 'Welcome to Legal-Link AI! How can I assist you today?' }
    ]);
    const { toast } = useToast();
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const { user } = useAuth();
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<any>(null);

    // For dragging functionality
    const [position, setPosition] = useState({ x: 16, y: 16 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStartPos = useRef({ x: 0, y: 0 });
    const widgetRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
            if (viewport) {
                viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
            }
        }
    }, [messages, isOpen]);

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
                    const aiData = JSON.parse(response.answer);
                    if (aiData.answer) {
                        botContent = aiData.answer;
                    }
                } catch(e) {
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

    const onMouseDown = (e: React.MouseEvent) => {
        if ((e.target as HTMLElement).closest('button')) return; // Prevents dragging from close button
        setIsDragging(true);
        dragStartPos.current = {
            x: e.clientX - position.x,
            y: e.clientY - position.y,
        };
        document.body.style.userSelect = 'none';
    };

    const onMouseMove = (e: MouseEvent) => {
        if (!isDragging || !widgetRef.current) return;

        const parentRect = widgetRef.current.parentElement?.getBoundingClientRect();
        if(!parentRect) return;

        const widgetRect = widgetRef.current.getBoundingClientRect();
        
        let newX = e.clientX - dragStartPos.current.x;
        let newY = e.clientY - dragStartPos.current.y;

        // Boundary checks
        newX = Math.max(0, Math.min(newX, parentRect.width - widgetRect.width));
        newY = Math.max(0, Math.min(newY, parentRect.height - widgetRect.height));

        setPosition({ x: newX, y: newY });
    };

    const onMouseUp = () => {
        setIsDragging(false);
        document.body.style.userSelect = '';
    };

    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', onMouseMove);
            window.addEventListener('mouseup', onMouseUp);
        } else {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };
    }, [isDragging]);

    if (!user) {
        return null;
    }

    return (
        <>
            <div className={cn(
                "fixed bottom-4 right-4 z-50 transition-all duration-300",
                isOpen ? "opacity-0 scale-90 pointer-events-none" : "opacity-100 scale-100"
            )}>
                 <Button
                    size="lg"
                    className="rounded-full shadow-lg h-16 w-16 group"
                    onClick={() => setIsOpen(true)}
                >
                    <Gavel className="h-8 w-8 text-primary-foreground transition-transform duration-300 group-hover:scale-110" />
                </Button>
            </div>
            <div
                ref={widgetRef}
                style={{
                    bottom: `${position.y}px`,
                    right: `${position.x}px`,
                }}
                className={cn(
                    "fixed z-[60] transition-opacity duration-300 ease-in-out w-[calc(100%-2rem)] max-w-md",
                    isOpen ? "opacity-100 scale-100" : "opacity-0 scale-90 pointer-events-none"
            )}>
                <Card className="h-[70vh] max-h-[600px] w-full flex flex-col shadow-2xl">
                    <CardHeader 
                        onMouseDown={onMouseDown}
                        className="flex flex-row items-center justify-between border-b cursor-grab active:cursor-grabbing"
                    >
                        <div className="flex items-center gap-2">
                             <Move className="h-4 w-4 text-muted-foreground" />
                             <div className="space-y-1">
                                <CardTitle className="text-xl">AI Assistant</CardTitle>
                                <CardDescription>Your legal research partner.</CardDescription>
                            </div>
                        </div>
                         <Button variant="ghost" size="icon" className='h-8 w-8' onClick={() => setIsOpen(false)}>
                            <X className="h-5 w-5" />
                        </Button>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden p-4">
                        <ScrollArea className="h-full pr-4" ref={scrollAreaRef}>
                            <div className="space-y-4">
                                {messages.map((message, index) => (
                                    <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                                        {message.role === 'bot' && (
                                            <Avatar className="h-8 w-8">
                                                <AvatarFallback><Bot /></AvatarFallback>
                                            </Avatar>
                                        )}
                                        <div className={`rounded-lg p-3 max-w-sm ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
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
                                placeholder="Ask a legal question..."
                                className="flex-1"
                                autoComplete="off"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter' && !isListening) handleSendMessage(); }}
                                disabled={isLoading}
                            />
                             <Button variant="outline" size="icon" onClick={handleVoiceInput} disabled={isLoading}>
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
            </div>
        </>
    );
}
