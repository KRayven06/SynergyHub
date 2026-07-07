'use client';

import React from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
    title: string;
    value: string | number;
    subtext: string;
    icon?: LucideIcon;
    color?: string;
    className?: string;
    isLoading?: boolean;
}

export function MetricCard({ title, value, subtext, icon: Icon, color, className, isLoading }: MetricCardProps) {
    return (
        <GlassCard className={cn("p-6 relative overflow-hidden", className)}>
            {Icon && (
                <div
                    className="absolute top-0 right-0 p-4 opacity-10 dark:opacity-20 transition-transform duration-500 hover:scale-110 hover:rotate-12"
                    style={{ color }}
                >
                    <Icon className="h-24 w-24 -mr-8 -mt-8" />
                </div>
            )}

            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                    {Icon && (
                        <div
                            className="p-2.5 rounded-xl bg-secondary/50 dark:bg-white/5 backdrop-blur-md shadow-inner"
                            style={{ color }}
                        >
                            <Icon className="h-5 w-5" />
                        </div>
                    )}
                    <span className="text-sm font-medium text-muted-foreground">{title}</span>
                </div>

                <div className="flex items-end justify-between gap-4 mt-2">
                    <div>
                        <h3 className="font-headline text-4xl font-bold tracking-tight text-foreground">
                            {isLoading ? (
                                <div className="h-10 w-24 bg-muted/50 rounded animate-pulse" />
                            ) : (
                                value
                            )}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1.5 font-medium">{subtext}</p>
                    </div>

                </div>
            </div>
        </GlassCard>
    );
}
