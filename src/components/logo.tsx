
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
    return (
        <div className={cn("relative", className)}>
            <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                    <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style={{ stopColor: "hsl(var(--accent))", stopOpacity: 1 }} />
                        <stop offset="100%" style={{ stopColor: "hsl(var(--accent))", stopOpacity: 0.8 }} />
                    </linearGradient>
                     <filter id="glow-primary" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                     <filter id="inner-glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feComponentTransfer in="SourceAlpha">
                            <feFuncA type="gamma" amplitude="5" exponent="1" offset="0"/>
                        </feComponentTransfer>
                        <feGaussianBlur stdDeviation="2"/>
                        <feComposite operator="in" in2="SourceAlpha" result="inner-glow-pre"/>
                        <feComposite operator="in" in2="SourceGraphic" result="inner-glow-clip"/>
                         <feMerge>
                            <feMergeNode in="inner-glow-clip"/>
                            <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                    </filter>
                </defs>
                
                {/* Outer Ring */}
                <circle
                    cx="50"
                    cy="50"
                    r="48"
                    stroke="hsl(var(--logo-color-primary))"
                    strokeWidth="4"
                    fill="transparent"
                    className="drop-shadow-glow-logo-primary"
                />

                 {/* Inner Accent Ring */}
                <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="url(#gold-gradient)"
                    strokeWidth="3"
                    fill="transparent"
                    strokeDasharray="10 5"
                    className="animate-[spin_20s_linear_infinite]"
                 />


                {/* Gavel Shape */}
                <g transform="translate(25, 25) scale(0.5) rotate(45 50 50)">
                    <path 
                        d="M60,8.5c-3,0-5.8,1.4-7.6,3.8L32.2,40.4c-0.5,0.6-0.5,1.5,0,2.1l5.5,5.5c0.6,0.6,1.5,0.6,2.1,0L68,19.8c0.6-0.6,0.6-1.5,0-2.1l-5.5-5.5C61.6,11.3,60.8,10.9,60,10.9z M32.2,40.4L18.6,54c-3.8,3.8-10,3.8-13.8,0s-3.8-10,0-13.8L18.6,26.6L32.2,40.4z M81.4,18.6L67.8,32.2l13.8,13.8c3.8,3.8,10,3.8,13.8,0s3.8-10,0-13.8L81.4,18.6z"
                        fill="hsl(var(--logo-color-primary))"
                        stroke="hsl(var(--logo-color-secondary))"
                        strokeWidth="2"
                        style={{ filter: "url(#inner-glow)" }}
                    />
                </g>
            </svg>
        </div>
    );
}

