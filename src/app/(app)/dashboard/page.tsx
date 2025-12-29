"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, Loader2, BrainCircuit, Send, Clock, CheckCircle, XCircle, Inbox, Check, X, Users, Layout, Zap, Grid3x3, List, RefreshCcw } from 'lucide-react';
import { demoUser } from '@/lib/data';
import Link from 'next/link';
import { toast } from "sonner";

// ✅ Memoized NoMatchSuggestions Component
const NoMatchSuggestions = React.memo(() => {
    return (
        <div className="flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-border/50 rounded-xl bg-muted/20">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 text-primary">
                <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-headline text-lg font-semibold mb-1">No Projects Found</h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
                Be the first to post a project or wait for others to join!
            </p>
            <Button asChild className="gap-2">
                <Link href="/projects/new"><Zap className="w-4 h-4" /> Create a Project</Link>
            </Button>
        </div>
    );
});
NoMatchSuggestions.displayName = 'NoMatchSuggestions';

// ✅ Memoized MetricCard for better performance
const MetricCard = React.memo(({ title, value, subtext, icon: Icon, color }: any) => (
    <div
        className="relative overflow-hidden rounded-2xl border border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5 p-6 backdrop-blur-xl transition-all shadow-sm dark:shadow-none"
    >
        {Icon && (
            <div className={`absolute top-0 right-0 p-4 opacity-10 dark:opacity-20`} style={{ color }}>
                <Icon className="h-16 w-16 -mr-4 -mt-4 rotate-12" />
            </div>
        )}

        <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
                {Icon && (
                    <div className={`p-2 rounded-lg bg-secondary/50 dark:bg-white/5`} style={{ color }}>
                        <Icon className="h-5 w-5" />
                    </div>
                )}
                <span className="text-sm font-medium text-muted-foreground">{title}</span>
            </div>
            <div className="flex items-end justify-between gap-4">
                <div>
                    <h3 className="font-headline text-3xl font-bold tracking-tight">{value}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{subtext}</p>
                </div>
                {/* ✅ Replaced recharts with CSS gradient for better performance */}
                <div className="h-10 w-24 opacity-50 rounded" style={{
                    background: `linear-gradient(to top, ${color}20, ${color}40, ${color}60)`,
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div className="absolute inset-0" style={{
                        background: `linear-gradient(90deg, transparent 0%, ${color}30 50%, transparent 100%)`,
                        animation: 'shimmer 2s infinite'
                    }} />
                </div>
            </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-white/40 dark:to-white/5 pointer-events-none" />
    </div>
));
MetricCard.displayName = 'MetricCard';

// ✅ Memoized Skeleton Card for fast perceived loading
const ProjectCardSkeleton = React.memo(() => (
    <Card className="flex flex-col h-full border-border/50 bg-card/80">
        <CardHeader className="pb-3">
            <div className="flex justify-between items-start gap-4">
                <Skeleton className="h-6 w-3/4 rounded-md" />
                <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-4 w-1/2 rounded-md mt-2" />
        </CardHeader>
        <CardContent className="flex-grow pb-4">
            <Skeleton className="h-4 w-full rounded-md mb-2" />
            <Skeleton className="h-4 w-5/6 rounded-md mb-6" />
            <div className="flex gap-2">
                <Skeleton className="h-5 w-12 rounded-md" />
                <Skeleton className="h-5 w-12 rounded-md" />
                <Skeleton className="h-5 w-12 rounded-md" />
            </div>
        </CardContent>
        <CardFooter>
            <Skeleton className="h-10 w-full rounded-md" />
        </CardFooter>
    </Card>
));
ProjectCardSkeleton.displayName = 'ProjectCardSkeleton';

export default function DashboardPage() {
    const router = useRouter();
    const { data: session, status } = useSession();

    const [user, setUser] = useState(demoUser);
    const [projects, setProjects] = useState<any[]>([]);

    const [myRequests, setMyRequests] = useState<any[]>([]);
    const [incomingRequests, setIncomingRequests] = useState<any[]>([]);
    const [myProjects, setMyProjects] = useState<any[]>([]);

    // ✅ SPLIT LOADING STATES
    const [isUserLoading, setIsUserLoading] = useState(true);
    const [isProjectsLoading, setIsProjectsLoading] = useState(true);
    const [isRequestsLoading, setIsRequestsLoading] = useState(true);

    // View mode state for grid/list toggle
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    // ✅ Memoized helper functions
    const getShortDescription = useCallback((fullDesc: string) => {
        if (!fullDesc) return "No description provided.";
        const [mainText] = fullDesc.split('---');
        return mainText.trim();
    }, []);



    // ✅ OPTIMIZED DATA FETCHING
    useEffect(() => {
        if (status === "loading") return;

        let currentUserId: string | null = null;
        let currentUserData: any = null;

        // 1. Get User ID (Session or LocalStorage)
        if (session?.user) {
            currentUserData = {
                // @ts-ignore
                id: session.user.id || session.user._id,
                name: session.user.name,
                email: session.user.email,
                avatarUrl: session.user.image,
                // @ts-ignore
                experienceLevel: session.user.experienceLevel || "Beginner",
                // @ts-ignore
                hasCompletedOnboarding: session.user.hasCompletedOnboarding
            };
        } else {
            const storedUser = localStorage.getItem("user");
            if (storedUser) {
                currentUserData = JSON.parse(storedUser);
            }
        }

        // 2. Set User & STOP BLOCKING UI immediately
        if (currentUserData) {
            localStorage.setItem("user", JSON.stringify(currentUserData));
            setUser({ ...demoUser, ...currentUserData });
            currentUserId = currentUserData.id || currentUserData._id;
            setIsUserLoading(false); // <--- UI APPEARS HERE
        } else {
            setIsUserLoading(false); // Stop loading even if no user (Middleware handles redirect)
        }

        // 3. Fetch Data in Background (Parallel)
        if (currentUserId) {
            // ✅ OPTIMIZED: Single aggregated API call instead of 4 separate calls
            fetch("/api/dashboard", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: currentUserId }),
            })
                .then(res => res.json())
                .then(data => {
                    if (data.success && data.data) {
                        setProjects(data.data.projects || []);
                        setMyRequests(data.data.myRequests || []);
                        setIncomingRequests(data.data.incomingRequests || []);
                        setMyProjects(data.data.myProjects || []);
                    }
                })
                .catch(err => {
                    console.error('Dashboard API error:', err);
                    // Fallback to individual calls if aggregated endpoint fails
                    fetchIndividualData(currentUserId);
                })
                .finally(() => {
                    setIsProjectsLoading(false);
                    setIsRequestsLoading(false);
                });
        }
    }, [status, session]);

    // Fallback function for backward compatibility
    const fetchIndividualData = (userId: string) => {
        // Fetch Projects
        fetch("/api/ai/match", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId }),
        })
            .then(res => res.json())
            .then(data => {
                if (data.projects) setProjects(data.projects);
            })
            .catch(err => console.error(err))
            .finally(() => setIsProjectsLoading(false));

        // Fetch Requests
        Promise.all([
            fetch("/api/requests/user", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId }),
            }).then(res => res.json()).then(data => {
                if (data.requests) setMyRequests(data.requests);
            }),
            fetch("/api/requests/owner", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId }),
            }).then(res => res.json()).then(data => {
                if (data.requests) setIncomingRequests(data.requests);
            }),
            fetch(`/api/projects?userId=${userId}`)
                .then(res => res.json())
                .then(data => {
                    if (data.projects) setMyProjects(data.projects);
                })
        ]).finally(() => setIsRequestsLoading(false));
    };

    const refreshRequests = useCallback(async (manual: boolean = false) => {
        const currentUserId = user.id || (user as any)._id;
        if (!currentUserId) return;

        setIsRequestsLoading(true);
        try {
            // Fetch Requests (Fast)
            const requestsPromise = fetch("/api/requests/user", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: currentUserId }),
            }).then(res => res.json()).then(data => {
                if (data.requests) setMyRequests(data.requests);
            });

            // Fetch Incoming (Fast)
            const incomingPromise = fetch("/api/requests/owner", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: currentUserId }),
            }).then(res => res.json()).then(data => {
                if (data.requests) setIncomingRequests(data.requests);
            });

            await Promise.all([requestsPromise, incomingPromise]);
            if (manual === true) toast.success("Requests updated");
        } catch (e) { console.error(e) }
        finally { setIsRequestsLoading(false); }
    }, [user]);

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
            case 'accepted': return <Badge className="bg-green-500/15 text-green-600 dark:text-green-400 hover:bg-green-500/25 border-0"><CheckCircle className="w-3 h-3 mr-1" /> Accepted</Badge>;
            case 'rejected': return <Badge variant="destructive" className="bg-red-500/15 text-red-600 dark:text-red-400 hover:bg-red-500/25 border-0"><XCircle className="w-3 h-3 mr-1" /> Rejected</Badge>;
            default: return <Badge variant="secondary" className="bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-500/25 border-0"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
        }
    }, []);

    // Show initial loader ONLY for user check (very fast)
    if (isUserLoading) return (
        <div className="flex h-screen items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="h-6 w-6 text-primary animate-spin" />
        </div>
    );

    return (
        <div className="space-y-8 pb-10">
            {/* HEADER */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-headline text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-white/60">Overview</h1>
                    <p className="text-muted-foreground mt-1 text-lg">Welcome back, {user.name?.split(' ')[0] || 'User'}. Here's what's happening.</p>
                </div>
                <Button asChild className="hidden sm:flex h-11 px-6 bg-primary hover:bg-primary/90 shadow-[0_0_20px_-5px_var(--primary)] transition-all">
                    <Link href="/projects/new"><Sparkles className="mr-2 h-4 w-4" /> Post New Project</Link>
                </Button>
            </div>

            {/* HERO METRICS GRID (Shows Skeletons if Requests are loading) */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                    title="Total Matches"
                    value={isProjectsLoading ? "-" : projects.length}
                    subtext="AI-recommended projects"
                    icon={BrainCircuit}
                    color="#8b5cf6"
                />
                <MetricCard
                    title="Pending Requests"
                    value={isRequestsLoading ? "-" : myRequests.filter(r => r.status === 'pending').length}
                    subtext="Applications sent by you"
                    icon={Clock}
                    color="#eab308"
                />
                <MetricCard
                    title="Inbox"
                    value={isRequestsLoading ? "-" : incomingRequests.length}
                    subtext="Incoming applications"
                    icon={Inbox}
                    color="#3b82f6"
                />
                <MetricCard
                    title="Active Projects"
                    value={myProjects.length}
                    subtext="Projects managed by you"
                    icon={Layout}
                    color="#22c55e"
                />


            </div>

            <Tabs defaultValue="projects" className="space-y-8">
                {/* TAB LIST */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-border/40 pb-6">
                    <TabsList className="bg-secondary/40 dark:bg-white/5 p-1 h-auto rounded-full border border-border/40 dark:border-white/5 backdrop-blur-md">
                        <TabsTrigger value="projects" className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"><BrainCircuit className="h-4 w-4 mr-2" /> Recommended</TabsTrigger>
                        <TabsTrigger value="requests" onClick={() => refreshRequests(false)} className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all"><Send className="h-4 w-4 mr-2" /> Applications {myRequests.filter(r => r.status === 'pending').length > 0 && `(${myRequests.filter(r => r.status === 'pending').length})`}</TabsTrigger>
                        <TabsTrigger value="inbox" onClick={() => refreshRequests(false)} className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all relative">
                            Inbox
                            {incomingRequests.length > 0 && <span className="ml-2 bg-red-500 text-white rounded-full text-[10px] h-5 w-5 flex items-center justify-center">{incomingRequests.length}</span>}
                        </TabsTrigger>
                    </TabsList>

                    {/* View Toggle Buttons */}
                    <div className="flex items-center gap-2 bg-secondary/40 dark:bg-white/5 p-1 rounded-full border border-border/40 dark:border-white/5">
                        <Button
                            variant={viewMode === 'grid' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('grid')}
                            className={`rounded-full px-4 py-2 transition-all ${viewMode === 'grid'
                                ? 'bg-primary text-primary-foreground shadow-sm'
                                : 'hover:bg-secondary/60 dark:hover:bg-white/10'
                                }`}
                        >
                            <Grid3x3 className="h-4 w-4 mr-2" />
                            Grid
                        </Button>
                        <Button
                            variant={viewMode === 'list' ? 'default' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('list')}
                            className={`rounded-full px-4 py-2 transition-all ${viewMode === 'list'
                                ? 'bg-primary text-primary-foreground shadow-sm'
                                : 'hover:bg-secondary/60 dark:hover:bg-white/10'
                                }`}
                        >
                            <List className="h-4 w-4 mr-2" />
                            List
                        </Button>
                    </div>
                </div>

                {/* === AI PROJECTS TAB (With Skeletons) === */}
                <TabsContent value="projects" className="space-y-6">
                    {isProjectsLoading ? (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            <ProjectCardSkeleton />
                            <ProjectCardSkeleton />
                            <ProjectCardSkeleton />
                        </div>
                    ) : projects.length > 0 ? (
                        <div className={viewMode === 'grid' ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-4'}>
                            {projects.map((project, index) => (
                                <div key={project._id || index}>
                                    {viewMode === 'grid' ? (
                                        <Card className="flex flex-col h-full border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5 hover:bg-card/100 dark:hover:bg-white/10 backdrop-blur-md transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10 overflow-hidden relative shadow-sm dark:shadow-none">
                                            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                                            <CardHeader className="pb-3 relative z-10">
                                                <div className="flex justify-between items-start gap-4">
                                                    <CardTitle className="font-headline text-xl line-clamp-1 group-hover:text-primary transition-colors">{project.title}</CardTitle>
                                                    <Badge variant="outline" className="shrink-0 border-border/40 dark:border-white/10 bg-secondary/50 dark:bg-black/20 backdrop-blur-md">{project.techStack?.[0] || "Tech"}</Badge>
                                                </div>
                                                <div className="text-xs text-muted-foreground mt-1">by <span className="font-medium text-foreground">{project.owner?.name || "Unknown"}</span></div>
                                            </CardHeader>

                                            <CardContent className="flex-grow pb-4 relative z-10">
                                                <p className="text-sm text-muted-foreground line-clamp-3 mb-6 min-h-[60px] leading-relaxed">
                                                    {getShortDescription(project.description)}
                                                </p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {project.techStack?.slice(0, 3).map((t: any, i: number) => (
                                                        <Badge key={i} variant="secondary" className="text-xs font-normal bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-muted-foreground group-hover:text-foreground transition-colors">
                                                            {t}
                                                        </Badge>
                                                    ))}
                                                    {(project.techStack?.length || 0) > 3 && <Badge variant="secondary" className="text-xs font-normal bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">+{project.techStack.length - 3}</Badge>}
                                                </div>
                                            </CardContent>

                                            <CardFooter className="pt-0 relative z-10">
                                                <Button className="w-full bg-secondary/80 dark:bg-white/5 hover:bg-primary hover:text-white border border-border/50 dark:border-white/10 transition-all font-medium" asChild>
                                                    <Link href={`/projects/${project._id}/collaborate`}>View Project</Link>
                                                </Button>
                                            </CardFooter>
                                        </Card>
                                    ) : (
                                        <Card className="border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5 hover:bg-card/100 dark:hover:bg-white/10 backdrop-blur-md transition-all duration-200 group hover:shadow-lg hover:shadow-primary/5 overflow-hidden relative shadow-sm dark:shadow-none">
                                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                            <div className="flex flex-col md:flex-row gap-6 p-6 relative z-10">
                                                <div className="flex-1 space-y-4">
                                                    <div>
                                                        <div className="flex items-start justify-between gap-4 mb-2">
                                                            <CardTitle className="font-headline text-2xl group-hover:text-primary transition-colors">{project.title}</CardTitle>
                                                            <Badge variant="outline" className="shrink-0 border-border/40 dark:border-white/10 bg-secondary/50 dark:bg-black/20">{project.techStack?.[0] || "Tech"}</Badge>
                                                        </div>
                                                        <div className="text-sm text-muted-foreground">by <span className="font-medium text-foreground">{project.owner?.name || "Unknown"}</span></div>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                                                        {getShortDescription(project.description)}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {project.techStack?.slice(0, 5).map((t: any, i: number) => (
                                                            <Badge key={i} variant="secondary" className="text-xs bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                                                                {t}
                                                            </Badge>
                                                        ))}
                                                        {(project.techStack?.length || 0) > 5 && <Badge variant="secondary" className="text-xs bg-slate-100 dark:bg-white/5">+{project.techStack.length - 5}</Badge>}
                                                    </div>
                                                </div>
                                                <div className="flex md:flex-col gap-3 md:justify-center md:min-w-[140px]">
                                                    <Button className="flex-1 md:flex-none bg-secondary/80 dark:bg-white/5 hover:bg-primary hover:text-white border border-border/50 dark:border-white/10 transition-all font-medium" asChild>
                                                        <Link href={`/projects/${project._id}/collaborate`}>View Project</Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        </Card>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <NoMatchSuggestions />
                    )}
                </TabsContent>

                {/* === SENT REQUESTS TAB === */}
                <TabsContent value="requests" className="mt-4">
                    <Card className="border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5 backdrop-blur-xl shadow-sm dark:shadow-none">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="font-headline flex items-center gap-2"><Send className="h-5 w-5 text-yellow-500" /> Sent Applications</CardTitle>
                            <Button size="icon" variant="ghost" onClick={() => refreshRequests(true)} disabled={isRequestsLoading}>
                                <RefreshCcw className={`h-4 w-4 ${isRequestsLoading ? 'animate-spin' : ''}`} />
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {isRequestsLoading ? (
                                <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>
                            ) : myRequests.length === 0 ? (
                                <div className="text-center py-12 text-muted-foreground">
                                    <p>You haven't applied to any projects yet.</p>
                                    <Button variant="link" asChild className="text-primary"><Link href="/projects/new">Find a project</Link></Button>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-slate-100/50 dark:hover:bg-white/5 border-slate-200 dark:border-white/5">
                                            <TableHead className="text-muted-foreground">Project</TableHead>
                                            <TableHead className="text-muted-foreground">Date Sent</TableHead>
                                            <TableHead className="text-muted-foreground">Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {myRequests.map((req) => (
                                            <TableRow key={req._id} className="hover:bg-muted/50 dark:hover:bg-white/5 border-border/50 dark:border-white/5 transition-colors">
                                                <TableCell className="font-medium text-foreground">{req.project?.title}</TableCell>
                                                <TableCell className="text-muted-foreground">{new Date(req.createdAt).toLocaleDateString()}</TableCell>
                                                <TableCell>{getStatusBadge(req.status)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* === INCOMING REQUESTS TAB === */}
                <TabsContent value="inbox" className="mt-4">
                    <Card className="border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5 backdrop-blur-xl shadow-sm dark:shadow-none">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="font-headline flex items-center gap-2">
                                <Inbox className="h-5 w-5 text-blue-500" /> Incoming Requests
                            </CardTitle>
                            <Button size="icon" variant="ghost" onClick={() => refreshRequests(true)} disabled={isRequestsLoading}>
                                <RefreshCcw className={`h-4 w-4 ${isRequestsLoading ? 'animate-spin' : ''}`} />
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {isRequestsLoading ? (
                                <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>
                            ) : incomingRequests.length > 0 ? (
                                <div className="space-y-4">
                                    {incomingRequests.map((req) => (
                                        <div key={req._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-border/50 dark:border-white/10 bg-secondary/30 dark:bg-black/20 hover:border-primary/30 transition-all gap-4 group">
                                            <div className="flex items-start gap-4">
                                                <Link href={`/users/${req.applicant?._id}`}>
                                                    <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shadow-[0_0_15px_-5px_var(--primary)] cursor-pointer hover:scale-110 transition-transform">
                                                        {req.applicant?.name?.charAt(0) || "U"}
                                                    </div>
                                                </Link>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <Link href={`/users/${req.applicant?._id}`} className="hover:underline">
                                                            <h4 className="font-semibold text-sm text-foreground hover:text-primary transition-colors">{req.applicant?.name || "Unknown User"}</h4>
                                                        </Link>
                                                        <Badge variant="outline" className="text-[10px] h-5 border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 text-muted-foreground">{req.applicant?.experienceLevel || "N/A"}</Badge>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground mt-0.5">wants to join <span className="font-medium text-foreground">{req.project?.title}</span></p>
                                                    {req.message && <p className="text-xs text-muted-foreground mt-2 bg-card/50 dark:bg-white/5 p-2 rounded border border-border/50 dark:border-white/5 italic">"{req.message}"</p>}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 self-end sm:self-center">
                                                <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-9" onClick={() => handleRequestAction(req._id, 'rejected')}>
                                                    <X className="h-4 w-4 mr-1" /> Reject
                                                </Button>
                                                <Button size="sm" className="h-9 bg-primary/20 text-primary hover:bg-primary hover:text-white border-0" onClick={() => handleRequestAction(req._id, 'accepted')}>
                                                    <Check className="h-4 w-4 mr-1" /> Accept
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 text-muted-foreground">
                                    <div className="h-12 w-12 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Inbox className="h-6 w-6 opacity-30" />
                                    </div>
                                    <p>No pending requests.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

            </Tabs>
        </div>
    );
}