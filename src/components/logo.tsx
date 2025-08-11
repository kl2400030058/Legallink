
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
    return (
        <div className={cn("relative group", className)}>
            <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                    <linearGradient id="gavel-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style={{ stopColor: "hsl(var(--accent))", stopOpacity: 1 }} />
                        <stop offset="100%" style={{ stopColor: "hsl(var(--accent))", stopOpacity: 0.7 }} />
                    </linearGradient>
                     <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                
                {/* Gavel and Base group */}
                <g className="transition-transform duration-300 ease-in-out group-hover:scale-110">
                     {/* Base - appears on hover */}
                    <path 
                        d="M20 85 H 80 C 85 85, 90 80, 90 75 V 70 H 10 V 75 C 10 80, 15 85, 20 85 Z"
                        fill="hsl(var(--logo-color-primary) / 0.5)"
                        className="opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    />

                    {/* Gavel */}
                    <g transform="translate(15, -5) rotate(45 50 50)" className="group-hover:drop-shadow-glow-accent">
                         <path 
                            d="M60,8.5c-3,0-5.8,1.4-7.6,3.8L32.2,40.4c-0.5,0.6-0.5,1.5,0,2.1l5.5,5.5c0.6,0.6,1.5,0.6,2.1,0L68,19.8c0.6-0.6,0.6-1.5,0-2.1l-5.5-5.5C61.6,11.3,60.8,10.9,60,10.9z M32.2,40.4L18.6,54c-3.8,3.8-10,3.8-13.8,0s-3.8-10,0-13.8L18.6,26.6L32.2,40.4z M81.4,18.6L67.8,32.2l13.8,13.8c3.8,3.8,10,3.8,13.8,0s3.8-10,0-13.8L81.4,18.6z"
                            fill="url(#gavel-gradient)"
                        />
                    </g>
                </g>
            </svg>
        </div>
    );
}
