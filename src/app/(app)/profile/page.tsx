"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    User, Award, Book, Loader2, Edit3, Mail, Globe, Github, Linkedin,
    Briefcase, Clock, Calendar, Users as UsersIcon, ArrowRight
} from 'lucide-react';
import { useUser } from '@/contexts/UserContext';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

export default function ProfilePage() {
    const router = useRouter();
    const { user, isLoading: userLoading } = useUser();
    const { data: session, status } = useSession();
    const [mounted, setMounted] = useState(false);
    const [connectionsCount, setConnectionsCount] = useState(0);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Fetch connections count
    useEffect(() => {
        const fetchConnectionsCount = async () => {
            try {
                const res = await fetch("/api/connections");
                if (res.ok) {
                    const data = await res.json();
                    const accepted = data.requests.filter((r: any) => r.status === "accepted");
                    setConnectionsCount(accepted.length);
                }
            } catch (error) {
                console.error("Failed to fetch connections count", error);
            }
        };

        if (mounted && user) {
            fetchConnectionsCount();
        }
    }, [mounted, user]);

    // Only redirect if we're sure there's no session (not just loading)
    useEffect(() => {
        if (mounted && status !== 'loading' && !session && !user) {
            router.push("/login");
        }
    }, [mounted, status, session, user, router]);

    // Show loading while checking authentication
    if (!mounted || status === 'loading' || userLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    // If no user after loading, show nothing (redirect will happen)
    if (!user) {
        return null;
    }

    const hasSocials = user.socialLinks && Object.values(user.socialLinks).some(link => link);

    return (
        <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Hero Section */}
            <div className="relative rounded-2xl overflow-hidden border border-border/40 bg-zinc-50/50 dark:bg-zinc-950/50 backdrop-blur-xl shadow-lg">
                {/* Cover Gradient/Image Simulation */}
                <div className="h-32 bg-gradient-to-r from-primary/20 via-violet-500/10 to-blue-500/20" />

                <div className="px-8 pb-8 flex flex-col md:flex-row gap-6 items-start -mt-12">
                    <Avatar className="h-28 w-28 border-4 border-background shadow-xl">
                        <AvatarImage src={user.avatarUrl} alt={user.name} className="object-cover" />
                        <AvatarFallback className="text-3xl bg-primary text-primary-foreground">{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</AvatarFallback>
                    </Avatar>

                    <div className="flex-1 space-y-2 mt-12 md:mt-14">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <h1 className="text-3xl font-bold font-headline">{user.name}</h1>
                                <p className="text-muted-foreground font-medium text-lg">{user.jobTitle || "Member"}</p>
                                <Link href="/network" className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium mt-1 inline-flex items-center gap-1 transition-colors">
                                    <UsersIcon className="w-4 h-4" />
                                    {connectionsCount > 0 ? (
                                        connectionsCount >= 500 ? '500+ connections' : `${connectionsCount} ${connectionsCount === 1 ? 'connection' : 'connections'}`
                                    ) : '0 connections'}
                                </Link>
                            </div>
                            <Button variant="outline" className="shadow-sm gap-2" asChild>
                                <Link href="/profile/edit">
                                    <Edit3 className="w-4 h-4" /> Edit Profile
                                </Link>
                            </Button>
                        </div>

                        {/* ✅ UPDATED: User Details Row */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground pt-2">
                            <span className="flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5" />
                                {user.email}
                            </span>

                            {/* Experience Level Badge */}
                            <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-foreground text-xs font-medium border border-border flex items-center gap-1.5">
                                <Briefcase className="w-3 h-3 text-primary" />
                                {user.experienceLevel || "Beginner"}
                            </span>

                            {/* ✅ Availability Badge (New) */}
                            <span className="px-2 py-0.5 rounded-md bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 text-xs font-medium border border-green-200 dark:border-green-900 flex items-center gap-1.5">
                                <Clock className="w-3 h-3" />
                                {user.availability || "Part-time"}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Content: Bio & Skills */}
                <div className="md:col-span-2 space-y-6">
                    <Card className="bg-zinc-50/50 dark:bg-zinc-950/50 backdrop-blur-xl border-border/40">
                        <CardHeader>
                            <CardTitle className="font-headline text-xl">About Me</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                {user.bio || "This user hasn't written a bio yet. They are likely busy building awesome things."}
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-zinc-50/50 dark:bg-zinc-950/50 backdrop-blur-xl border-border/40">
                        <CardHeader>
                            <CardTitle className="font-headline text-xl flex items-center gap-2"><Award className="w-5 h-5 text-yellow-500" /> Skills & Expertise</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {user.skills && user.skills.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {user.skills.map((skill: any, index: number) => {
                                        // Handle both legacy string format and new object format
                                        const isObj = typeof skill !== 'string';
                                        const skillName = isObj ? skill.name : skill;
                                        const skillLevel = isObj ? skill.level : null;
                                        const skillMode = isObj ? skill.mode : null;

                                        return (
                                            <Badge key={index} variant="secondary" className="pl-3 pr-2 py-1.5 text-sm border-border/50 bg-background/50 gap-2 items-center hover:bg-background/80 transition-colors">
                                                <span>{skillName}</span>

                                                {/* ✅ Show Level (Beginner/Intermediate/Advanced) */}
                                                {skillLevel && (
                                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary uppercase font-bold tracking-wider">
                                                        {skillLevel}
                                                    </span>
                                                )}

                                                {/* ✅ Show Expert Star */}
                                                {skillMode === 'Expert' && (
                                                    <div className="bg-yellow-500/10 p-0.5 rounded-full" title="Expert">
                                                        <Award className="w-3 h-3 text-yellow-500" />
                                                    </div>
                                                )}
                                            </Badge>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center p-6 border-2 border-dashed border-border/30 rounded-lg">
                                    <p className="text-muted-foreground">No skills added yet.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar: Stats/Info (Placeholder for now) */}
                <div className="space-y-6">
                    <Card className="bg-zinc-50/50 dark:bg-zinc-950/50 backdrop-blur-xl border-border/40">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Award className="w-5 h-5 text-primary" />
                                Community Stats
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                                <span className="text-sm font-medium text-muted-foreground">Projects Joined</span>
                                <span className="font-bold text-xl text-foreground">{(user as any).projectsJoined || 0}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 rounded-lg bg-background/50 dark:bg-background/30 border border-border/50 dark:border-white/10 hover:bg-background/80 dark:hover:bg-background/50 transition-colors">
                                <span className="text-sm font-medium text-muted-foreground">Contributions</span>
                                <span className="font-bold text-xl text-foreground">{(user as any).contributions || 0}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 rounded-lg bg-primary/10 dark:bg-primary/20 border border-primary/30">
                                <span className="text-sm font-medium text-foreground">Reputation</span>
                                <span className="font-bold text-lg text-primary flex items-center gap-1.5">
                                    {(user as any).reputation || 'Newcomer'}
                                    {((user as any).reputation === 'Expert' || (user as any).reputation === 'Veteran') && (
                                        <Award className="w-4 h-4 text-yellow-500" />
                                    )}
                                </span>
                            </div>

                            {/* Member Since */}
                            <div className="pt-2 border-t border-border/50">
                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="w-3.5 h-3.5" />
                                        Member Since
                                    </span>
                                    <span className="font-medium">
                                        {(user as any).createdAt
                                            ? new Date((user as any).createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                                            : new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                                        }
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Network Section */}
                    <Card className="bg-zinc-50/50 dark:bg-zinc-950/50 backdrop-blur-xl border-border/40 hover:border-primary/30 transition-all">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <UsersIcon className="w-5 h-5 text-blue-600" />
                                Network
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="text-center py-4">
                                <div className="text-4xl font-bold text-blue-600 mb-2">
                                    {connectionsCount > 0 ? (
                                        connectionsCount >= 500 ? '500+' : connectionsCount
                                    ) : '0'}
                                </div>
                                <p className="text-sm text-muted-foreground mb-4">
                                    {connectionsCount === 1 ? 'Connection' : 'Connections'}
                                </p>
                                <Button variant="outline" className="w-full gap-2 group" asChild>
                                    <Link href="/network">
                                        View all connections
                                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Social Links Card */}
                    {hasSocials && (
                        <Card className="bg-zinc-50/50 dark:bg-zinc-950/50 backdrop-blur-xl border-border/40">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2"><Globe className="w-4 h-4 text-muted-foreground" /> Connect</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {user.socialLinks?.github && (
                                    <a href={user.socialLinks.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors group">
                                        <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-md group-hover:scale-105 transition-transform"><Github className="w-4 h-4" /></div>
                                        <span className="text-sm font-medium">GitHub</span>
                                    </a>
                                )}
                                {user.socialLinks?.linkedin && (
                                    <a href={user.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors group">
                                        <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-md group-hover:scale-105 transition-transform"><Linkedin className="w-4 h-4 text-blue-600 dark:text-blue-400" /></div>
                                        <span className="text-sm font-medium">LinkedIn</span>
                                    </a>
                                )}
                                {user.socialLinks?.portfolio && (
                                    <a href={user.socialLinks.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors group">
                                        <div className="p-2 bg-purple-50 dark:bg-purple-900/30 rounded-md group-hover:scale-105 transition-transform"><Globe className="w-4 h-4 text-purple-600 dark:text-purple-400" /></div>
                                        <span className="text-sm font-medium">Portfolio</span>
                                    </a>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}