
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
    return (
        <div className={cn("relative", className)}>
            <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                    <linearGradient id="gavel-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style={{ stopColor: "hsl(var(--accent))", stopOpacity: 1 }} />
                        <stop offset="100%" style={{ stopColor: "hsl(var(--logo-color-secondary))", stopOpacity: 1 }} />
                    </linearGradient>
                </defs>
                
                <g className="gavel-group">
                    <g className="gavel-icon group-hover:drop-shadow-glow-accent">
                         <g transform="translate(10, 0) rotate(45 50 50)">
                            {/* Gavel Head */}
                            <path d="M 20,25 L 80,25 C 85,25 85,30 80,30 L 75,45 L 25,45 L 20,30 C 15,30 15,25 20,25 Z" fill="url(#gavel-gradient)" />
                            {/* Gavel Handle */}
                            <path d="M 45,45 L 55,45 L 55,75 L 45,75 Z" fill="url(#gavel-gradient)" />
                         </g>
                    </g>
                    {/* Gavel Base */}
                    <path 
                        className="gavel-base"
                        d="M 15 95 L 85 95 L 90 80 L 10 80 Z"
                        fill="hsl(var(--logo-color-primary) / 0.7)"
                    />
                </g>
            </svg>
        </div>
    );
}
