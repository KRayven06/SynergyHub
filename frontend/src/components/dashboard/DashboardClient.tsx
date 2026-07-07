"use client";

import React, { useState, useCallback } from "react";
import Link from 'next/link';
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, BrainCircuit, Send, Clock, CheckCircle, XCircle, Inbox, Check, X, Layout, Grid3x3, List, RefreshCcw, Plus } from 'lucide-react';
import { toast } from "sonner";
import { MetricCard } from "@/components/dashboard/metric-card";
import { ProjectCardSkeleton } from "@/components/dashboard/project-card-skeleton";
import { NoMatchSuggestions } from "@/components/dashboard/no-match-suggestions";
import { GlassCard } from "@/components/ui/glass-card";

// Props passed from Server Component
interface DashboardClientProps {
    user: any;
    initialProjects: any[];
    initialMyRequests: any[];
    initialIncomingRequests: any[];
    initialMyProjects: any[];
}

export default function DashboardClient({
    user,
    initialProjects,
    initialMyRequests,
    initialIncomingRequests,
    initialMyProjects
}: DashboardClientProps) {
    const router = useRouter();

    // State initialized with Server Data
    const [projects, setProjects] = useState<any[]>(initialProjects);
    const [myRequests, setMyRequests] = useState<any[]>(initialMyRequests);
    const [incomingRequests, setIncomingRequests] = useState<any[]>(initialIncomingRequests);
    const [myProjects, setMyProjects] = useState<any[]>(initialMyProjects);

    // Only needed for manual refreshing
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    // Memoized Metrics to prevent render lag
    const pendingMyRequestsCount = React.useMemo(() => {
        return myRequests.filter(r => r.status === 'pending').length;
    }, [myRequests]);

    const incomingRequestsCount = incomingRequests.length;

    // Helper functions
    const getShortDescription = useCallback((fullDesc: string) => {
        if (!fullDesc) return "No description provided.";
        const [mainText] = fullDesc.split('---');
        return mainText.trim();
    }, []);

    const refreshRequests = useCallback(async (manual: boolean = false) => {
        if (!user.id) return;
        setIsRefreshing(true);
        try {
            const [reqData, incData] = await Promise.all([
                fetch("/api/requests/user").then(res => res.json()),
                fetch("/api/requests/owner").then(res => res.json())
            ]);

            if (reqData.requests) setMyRequests(reqData.requests);
            if (incData.requests) setIncomingRequests(incData.requests);

            if (manual) toast.success("Requests updated");
        } catch (e) { console.error(e) }
        finally { setIsRefreshing(false); }
    }, [user.id]);

    const handleRequestAction = useCallback(async (requestId: string, status: 'accepted' | 'rejected') => {
        try {
            const res = await fetch("/api/requests", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ requestId, status }),
            });

            if (res.ok) {
                setIncomingRequests(prev => prev.filter(r => r._id !== requestId));
                toast.success(`Request ${status}`);
            } else {
                toast.error("Failed to update request");
            }
        } catch (error) {
            console.error("Action failed", error);
            toast.error("Connection error");
        }
    }, []);

    const getStatusBadge = useCallback((status: string) => {
        switch (status.toLowerCase()) {
            case 'accepted': return <Badge className="bg-green-500/15 text-green-600 dark:text-green-400 hover:bg-green-500/25 border-0 rounded-lg py-1 px-2"><CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Accepted</Badge>;
            case 'rejected': return <Badge variant="destructive" className="bg-red-500/15 text-red-600 dark:text-red-400 hover:bg-red-500/25 border-0 rounded-lg py-1 px-2"><XCircle className="w-3.5 h-3.5 mr-1.5" /> Rejected</Badge>;
            default: return <Badge variant="secondary" className="bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-500/25 border-0 rounded-lg py-1 px-2"><Clock className="w-3.5 h-3.5 mr-1.5" /> Pending</Badge>;
        }
    }, []);

    return (
        <div className="space-y-8 pb-10">
            {/* HEADER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground">Overview</h1>
                    <p className="text-muted-foreground mt-1 text-lg">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, <span className="text-foreground font-medium">{user.name?.split(' ')[0] || 'User'}</span>.</p>
                </div>
                <Button asChild className="h-11 px-6 bg-primary hover:bg-primary/90 shadow-[0_0_20px_-5px_var(--primary)] transition-all rounded-xl">
                    <Link href="/projects/new"><Plus className="mr-2 h-4 w-4" /> Post New Project</Link>
                </Button>
            </div>

            {/* HERO METRICS GRID */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <MetricCard title="Total Matches" value={projects.length} subtext="AI-recommended projects" icon={BrainCircuit} color="#8b5cf6" isLoading={false} />
                <MetricCard title="Pending Requests" value={myRequests.filter(r => r.status === 'pending').length} subtext="Applications sent by you" icon={Clock} color="#eab308" isLoading={false} />
                <MetricCard title="Inbox" value={incomingRequests.length} subtext="Incoming applications" icon={Inbox} color="#3b82f6" isLoading={false} />
                <MetricCard title="Active Projects" value={myProjects.length} subtext="Projects managed by you" icon={Layout} color="#22c55e" isLoading={false} />
            </div>

            <Tabs defaultValue="projects" className="space-y-8">
                {/* TAB LIST */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-border/40 pb-6">
                    <TabsList className="bg-secondary/40 dark:bg-white/5 p-1 h-auto rounded-full border border-border/40 dark:border-white/5 backdrop-blur-md">
                        <TabsTrigger value="projects" className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"><BrainCircuit className="h-4 w-4 mr-2" /> Recommended</TabsTrigger>
                        <TabsTrigger value="requests" onClick={() => refreshRequests(false)} className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"><Send className="h-4 w-4 mr-2" /> Applications {pendingMyRequestsCount > 0 && `(${pendingMyRequestsCount})`}</TabsTrigger>
                        <TabsTrigger value="inbox" onClick={() => refreshRequests(false)} className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all relative">
                            Inbox
                            {incomingRequestsCount > 0 && <span className="ml-2 bg-red-500 text-white rounded-full text-[10px] h-5 w-5 flex items-center justify-center">{incomingRequestsCount}</span>}
                        </TabsTrigger>
                    </TabsList>

                    {/* View Toggle Buttons */}
                    <div className="flex items-center gap-2 bg-secondary/40 dark:bg-white/5 p-1 rounded-full border border-border/40 dark:border-white/5">
                        <Button variant={viewMode === 'grid' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('grid')} className={`rounded-full px-4 py-2 transition-all ${viewMode === 'grid' ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-secondary/60 dark:hover:bg-white/10'}`}>
                            <Grid3x3 className="h-4 w-4 mr-2" /> Grid
                        </Button>
                        <Button variant={viewMode === 'list' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('list')} className={`rounded-full px-4 py-2 transition-all ${viewMode === 'list' ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-secondary/60 dark:hover:bg-white/10'}`}>
                            <List className="h-4 w-4 mr-2" /> List
                        </Button>
                    </div>
                </div>

                {/* === AI PROJECTS TAB === */}
                <TabsContent value="projects" className="space-y-6">
                    {projects.length > 0 ? (
                        <div className={viewMode === 'grid' ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-4'}>
                            {projects.map((project, index) => (
                                <GlassCard key={project._id || index} className="flex flex-col h-full bg-card/60 hover:bg-card/80 dark:bg-white/5 dark:hover:bg-white/10" gradient>
                                    <div className="p-6 flex-1 flex flex-col">
                                        <div className="flex justify-between items-start gap-4 mb-3">
                                            <h3 className="font-headline text-xl font-bold line-clamp-1 group-hover:text-primary transition-colors">{project.title}</h3>
                                            {project.matchScore ? (
                                                <Badge variant="outline" className="shrink-0 border-green-500/30 bg-green-500/10 backdrop-blur-md text-green-600 dark:text-green-400 font-bold">
                                                    {project.matchScore}% Match
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="shrink-0 border-primary/20 bg-primary/10 backdrop-blur-md text-primary">
                                                    {project.techStack?.[0] || "Tech"}
                                                </Badge>
                                            )}
                                        </div>
                                        <div className="text-xs text-muted-foreground mb-4">by <span className="font-medium text-foreground">{project.owner?.name || "Unknown"}</span></div>
                                        <p className="text-sm text-muted-foreground line-clamp-3 mb-4 leading-relaxed flex-grow">{getShortDescription(project.description)}</p>
                                        
                                        {project.matchReasoning && (
                                            <div className="mb-4 bg-primary/5 border border-primary/10 rounded-lg p-3 text-xs text-muted-foreground">
                                                <span className="font-semibold text-primary flex items-center gap-1.5 mb-1"><BrainCircuit className="w-3.5 h-3.5" /> AI Insight</span>
                                                {project.matchReasoning}
                                            </div>
                                        )}

                                        <div className="flex flex-wrap gap-1.5 mb-6">
                                            {project.techStack?.slice(0, 3).map((t: any, i: number) => (
                                                <Badge key={i} variant="secondary" className="text-xs font-normal bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-colors">{t}</Badge>
                                            ))}
                                            {(project.techStack?.length || 0) > 3 && <Badge variant="secondary" className="text-xs font-normal bg-primary/10 text-primary border border-primary/20">+ {project.techStack.length - 3}</Badge>}
                                        </div>
                                        <Button className="w-full bg-primary/10 text-primary hover:bg-primary hover:text-white border border-primary/20 transition-all font-medium rounded-xl h-10 shadow-sm dark:shadow-none" asChild>
                                            <Link href={`/projects/${project._id}/collaborate`}>View Project</Link>
                                        </Button>
                                    </div>
                                </GlassCard>
                            ))}
                        </div>
                    ) : (
                        <NoMatchSuggestions />
                    )}
                </TabsContent>

                {/* === SENT REQUESTS TAB === */}
                <TabsContent value="requests" className="mt-4">
                    <GlassCard className="p-0 overflow-hidden">
                        <div className="flex flex-row items-center justify-between p-6 pr-4 border-b border-border/50 dark:border-white/5">
                            <h3 className="font-headline text-xl font-bold flex items-center gap-2"><Send className="h-5 w-5 text-yellow-500" /> Sent Applications</h3>
                            <Button size="icon" variant="ghost" onClick={() => refreshRequests(true)} disabled={isRefreshing} className="rounded-full hover:bg-muted/50">
                                <RefreshCcw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            </Button>
                        </div>
                        <div className="p-0">
                            {myRequests.length === 0 ? (
                                <div className="text-center py-16 px-6 text-muted-foreground">
                                    <div className="h-12 w-12 bg-secondary/50 rounded-full flex items-center justify-center mx-auto mb-4"><Send className="h-6 w-6 opacity-40" /></div>
                                    <p className="mb-2">You haven't applied to any projects yet.</p>
                                    <Button variant="link" asChild className="text-primary p-0"><Link href="/projects/new">Find a project to join</Link></Button>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent border-border/50 dark:border-white/5 bg-muted/20">
                                            <TableHead className="text-muted-foreground font-medium pl-6">Project</TableHead>
                                            <TableHead className="text-muted-foreground font-medium">Date Sent</TableHead>
                                            <TableHead className="text-muted-foreground font-medium">Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {myRequests.map((req) => (
                                            <TableRow key={req._id} className="hover:bg-muted/30 dark:hover:bg-white/5 border-border/50 dark:border-white/5 transition-colors">
                                                <TableCell className="font-medium text-foreground pl-6">{req.project?.title}</TableCell>
                                                <TableCell className="text-muted-foreground">{new Date(req.createdAt).toLocaleDateString()}</TableCell>
                                                <TableCell>{getStatusBadge(req.status)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </div>
                    </GlassCard>
                </TabsContent>

                {/* === INCOMING REQUESTS TAB === */}
                <TabsContent value="inbox" className="mt-4">
                    <GlassCard className="p-0 overflow-hidden">
                        <div className="flex flex-row items-center justify-between p-6 pr-4 border-b border-border/50 dark:border-white/5">
                            <h3 className="font-headline text-xl font-bold flex items-center gap-2"><Inbox className="h-5 w-5 text-blue-500" /> Incoming Requests</h3>
                            <Button size="icon" variant="ghost" onClick={() => refreshRequests(true)} disabled={isRefreshing} className="rounded-full hover:bg-muted/50">
                                <RefreshCcw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            </Button>
                        </div>
                        <div className="p-6">
                            {incomingRequests.length > 0 ? (
                                <div className="space-y-4">
                                    {incomingRequests.map((req) => (
                                        <div key={req._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-border/50 dark:border-white/10 bg-secondary/30 dark:bg-black/20 hover:border-primary/30 hover:bg-secondary/50 dark:hover:bg-white/5 transition-all gap-4 group">
                                            <div className="flex items-start gap-4">
                                                <Link href={`/users/${req.applicant?._id}`}>
                                                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shadow-sm cursor-pointer hover:scale-110 transition-transform">
                                                        {req.applicant?.name?.charAt(0) || "U"}
                                                    </div>
                                                </Link>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <Link href={`/users/${req.applicant?._id}`} className="hover:underline">
                                                            <h4 className="font-semibold text-base text-foreground hover:text-primary transition-colors">{req.applicant?.name || "Unknown User"}</h4>
                                                        </Link>
                                                        <Badge variant="outline" className="text-[10px] h-5 border-border/40 bg-background/50 text-muted-foreground">{req.applicant?.experienceLevel || "N/A"}</Badge>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground mt-0.5">wants to join <span className="font-medium text-foreground">{req.project?.title}</span></p>
                                                    {req.message && <div className="text-xs text-muted-foreground mt-2 bg-background/50 p-2.5 rounded-lg border border-border/50 italic max-w-md">"{req.message}"</div>}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 self-end sm:self-center">
                                                <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-9 rounded-lg" onClick={() => handleRequestAction(req._id, 'rejected')}>
                                                    <X className="h-4 w-4 mr-1" /> Reject
                                                </Button>
                                                <Button size="sm" className="h-9 bg-primary/20 text-primary hover:bg-primary hover:text-white border-0 rounded-lg shadow-none" onClick={() => handleRequestAction(req._id, 'accepted')}>
                                                    <Check className="h-4 w-4 mr-1" /> Accept
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 text-muted-foreground">
                                    <div className="h-16 w-16 bg-secondary/50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 animate-float"><Inbox className="h-8 w-8 opacity-30" /></div>
                                    <p>No pending requests.</p>
                                </div>
                            )}
                        </div>
                    </GlassCard>
                </TabsContent>
            </Tabs>
        </div>
    );
}
