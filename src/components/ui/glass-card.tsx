'use client';

import React from 'react';
import { cn } from '@/lib/utils';
// import { motion, HTMLMotionProps } from 'framer-motion';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    className?: string;
    gradient?: boolean;
    noHover?: boolean;
}

export function GlassCard({ children, className, gradient = false, noHover = false, ...props }: GlassCardProps) {
    return (
        <div
            className={cn(
                'relative overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-md shadow-lg',
                'dark:bg-black/20 dark:border-white/5',
                gradient && 'bg-gradient-to-br from-white/10 to-transparent dark:from-white/5 dark:to-transparent',
                // ✅ Replaced framer-motion with pure GPU-accelerated CSS
                !noHover && 'transition-transform duration-300 ease-out will-change-transform hover:scale-[1.005] hover:-translate-y-0.5',
                className
            )}
            {...props}
        >
            {/* Optional: Add a subtle glow/shine effect overlay */}
            {!noHover && (
                <div className="absolute inset-0 z-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            )}

            <div className="relative z-10 w-full">
                {children}
            </div>
        </div>
    );
}
