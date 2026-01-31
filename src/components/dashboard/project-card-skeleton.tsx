'use client';

import React from 'react';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function ProjectCardSkeleton() {
    return (
        <Card className="flex flex-col h-full border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
            <CardHeader className="pb-3 space-y-2">
                <div className="flex justify-between items-start gap-4">
                    <Skeleton className="h-7 w-3/4 rounded-md" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                </div>
                <Skeleton className="h-4 w-1/3 rounded-md" />
            </CardHeader>
            <CardContent className="flex-grow pb-4 space-y-4">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-full rounded-md" />
                    <Skeleton className="h-4 w-5/6 rounded-md" />
                    <Skeleton className="h-4 w-4/6 rounded-md" />
                </div>
                <div className="flex gap-2 pt-2">
                    <Skeleton className="h-6 w-16 rounded-md" />
                    <Skeleton className="h-6 w-16 rounded-md" />
                    <Skeleton className="h-6 w-16 rounded-md" />
                </div>
            </CardContent>
            <CardFooter>
                <Skeleton className="h-10 w-full rounded-xl" />
            </CardFooter>
        </Card>
    );
}
