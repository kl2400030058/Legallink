
'use client';

import React, { useRef, useState } from 'react';
import { Button } from './ui/button';
import { Eraser, Save } from 'lucide-react';

interface SignaturePadProps {
    onSave: (dataUrl: string) => void;
}

export const SignaturePad: React.FC<SignaturePadProps> = ({ onSave }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);

    const getPosition = (event: React.MouseEvent | React.TouchEvent) => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        if (event.nativeEvent instanceof MouseEvent) {
             return {
                x: event.nativeEvent.clientX - rect.left,
                y: event.nativeEvent.clientY - rect.top,
            };
        } else if (event.nativeEvent instanceof TouchEvent) {
             return {
                x: event.nativeEvent.touches[0].clientX - rect.left,
                y: event.nativeEvent.touches[0].clientY - rect.top,
            };
        }
    };
    
    const startDrawing = (event: React.MouseEvent | React.TouchEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');
        if (!context) return;
        
        const pos = getPosition(event);
        if(!pos) return;

        context.beginPath();
        context.moveTo(pos.x, pos.y);
        setIsDrawing(true);
    };

    const draw = (event: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');
        if (!context) return;
        
        const pos = getPosition(event);
        if(!pos) return;

        context.lineTo(pos.x, pos.y);
        context.stroke();
    };

    const stopDrawing = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');
        if (!context) return;
        
        context.closePath();
        setIsDrawing(false);
    };

    const clearPad = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');
        if (!context) return;
        context.clearRect(0, 0, canvas.width, canvas.height);
    };

    const handleSave = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const dataUrl = canvas.toDataURL('image/png');
        onSave(dataUrl);
    };
    
    return (
        <div className='space-y-2'>
             <canvas
                ref={canvasRef}
                width={400}
                height={200}
                className="border rounded-md bg-white cursor-crosshair"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
            />
            <div className='flex gap-2'>
                <Button variant="outline" size="sm" onClick={clearPad}><Eraser className='mr-2' /> Clear</Button>
                <Button size="sm" onClick={handleSave}><Save className='mr-2' /> Save Signature</Button>
            </div>
        </div>
       
    );
};
