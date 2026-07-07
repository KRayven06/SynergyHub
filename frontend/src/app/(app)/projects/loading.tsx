import { Skeleton } from "@/components/ui/skeleton";
import { GlassCard } from "@/components/ui/glass-card";
import { Sparkles, Users } from "lucide-react";

export default function ProjectsLoading() {
    return (
        <div className="space-y-12 pb-20 fade-in-5">
            {/* Header Skeleton */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-border/40 pb-8">
                <div>
                    <Skeleton className="h-10 w-48 rounded-lg mb-2" />
                    <Skeleton className="h-6 w-64 rounded-lg" />
                </div>
                <Skeleton className="h-11 w-40 rounded-xl" />
            </div>

            {/* Created Projects Skeleton */}
            <section className="space-y-6">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-secondary/50 rounded-xl flex items-center justify-center">
                        <Sparkles className="h-5 w-5 opacity-50" />
                    </div>
                    <Skeleton className="h-8 w-40 rounded-lg" />
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <ProjectSkeleton />
                    <ProjectSkeleton />
                    <ProjectSkeleton />
                </div>
            </section>

            {/* Joined Projects Skeleton */}
            <section className="space-y-6">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-secondary/50 rounded-xl flex items-center justify-center">
                        <Users className="h-5 w-5 opacity-50" />
                    </div>
                    <Skeleton className="h-8 w-40 rounded-lg" />
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <ProjectSkeleton />
                    <ProjectSkeleton />
                </div>
            </section>
        </div>
    );
}

function ProjectSkeleton() {
    return (
        <GlassCard className="h-64 flex flex-col p-6 space-y-4">
            <div className="flex justify-between">
                <Skeleton className="h-6 w-3/4 rounded-md" />
                <Skeleton className="h-6 w-12 rounded-full" />
            </div>
            <div className="space-y-2 flex-grow">
                <Skeleton className="h-4 w-full rounded" />
                <Skeleton className="h-4 w-5/6 rounded" />
                <Skeleton className="h-4 w-4/6 rounded" />
            </div>
            <div className="flex gap-2">
                <Skeleton className="h-6 w-16 rounded" />
                <Skeleton className="h-6 w-16 rounded" />
            </div>
            <Skeleton className="h-10 w-full rounded-xl" />
        </GlassCard>
    )
}
