'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Lightbulb, Zap } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';

export function NoMatchSuggestions() {
    return (
        <GlassCard className="flex flex-col items-center justify-center p-12 text-center border-dashed border-2 border-primary/20 bg-primary/5">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 text-primary shadow-[0_0_20px_-5px_var(--primary)] animate-pulse-slow">
                <Lightbulb className="w-8 h-8" />
            </div>
            <h3 className="font-headline text-xl font-bold mb-2">No Projects Found</h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-8 leading-relaxed">
                Be the first to post a project in this category or wait for others to join! The future is built by those who take initiative.
            </p>
            <Button asChild size="lg" className="gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
                <Link href="/projects/new">
                    <Zap className="w-4 h-4" /> Create a Project
                </Link>
            </Button>
        </GlassCard>
    );
}
