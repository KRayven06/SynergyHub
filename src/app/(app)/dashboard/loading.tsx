import { LucideIcon, BrainCircuit, Clock, Inbox, Layout } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { MetricCard } from "@/components/dashboard/metric-card";
import { ProjectCardSkeleton } from "@/components/dashboard/project-card-skeleton";

export default function DashboardLoading() {
    return (
        <div className="space-y-8 pb-10 fade-in-5">
            {/* HEADER SKELETON */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <Skeleton className="h-10 w-48 rounded-lg mb-2" />
                    <Skeleton className="h-6 w-64 rounded-lg" />
                </div>
                <Skeleton className="h-11 w-40 rounded-xl" />
            </div>

            {/* HERO METRICS SKELETON */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <MetricSkeleton icon={BrainCircuit} color="#8b5cf6" />
                <MetricSkeleton icon={Clock} color="#eab308" />
                <MetricSkeleton icon={Inbox} color="#3b82f6" />
                <MetricSkeleton icon={Layout} color="#22c55e" />
            </div>

            {/* TABS SKELETON */}
            <div className="space-y-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-border/40 pb-6">
                    <div className="flex gap-2">
                        <Skeleton className="h-10 w-32 rounded-full" />
                        <Skeleton className="h-10 w-32 rounded-full" />
                        <Skeleton className="h-10 w-24 rounded-full" />
                    </div>
                    <div className="flex gap-2">
                        <Skeleton className="h-9 w-20 rounded-full" />
                        <Skeleton className="h-9 w-20 rounded-full" />
                    </div>
                </div>

                {/* PROJECTS GRID SKELETON */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <ProjectCardSkeleton />
                    <ProjectCardSkeleton />
                    <ProjectCardSkeleton />
                    <ProjectCardSkeleton />
                    <ProjectCardSkeleton />
                    <ProjectCardSkeleton />
                </div>
            </div>
        </div>
    );
}

function MetricSkeleton({ icon: Icon, color }: { icon: LucideIcon, color: string }) {
    return (
        <GlassCard className="p-6 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-3">
                <div className="p-2.5 rounded-xl bg-secondary/50 dark:bg-white/5 backdrop-blur-md shadow-inner">
                    <Icon className="h-5 w-5 opacity-50" style={{ color }} />
                </div>
                <Skeleton className="h-4 w-24 rounded" />
            </div>
            <div className="mt-4 space-y-2">
                <Skeleton className="h-10 w-16 rounded" />
                <Skeleton className="h-3 w-32 rounded" />
            </div>
        </GlassCard>
    )
}
