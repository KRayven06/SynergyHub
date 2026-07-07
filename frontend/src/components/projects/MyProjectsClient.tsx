"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Users, PlusCircle, FolderKanban, Briefcase, FolderOpen } from "lucide-react";
import { ProjectCard } from "@/components/project-card";
import { GlassCard } from "@/components/ui/glass-card";

interface MyProjectsClientProps {
    createdProjects: any[];
    joinedProjects: any[];
    userName: string;
}

export default function MyProjectsClient({ createdProjects, joinedProjects, userName }: MyProjectsClientProps) {
    return (
        <div className="space-y-12 pb-20 fade-in-5">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-border/40 pb-8">
                <div>
                    <h1 className="font-headline text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-white/60">My Projects</h1>
                    <p className="text-muted-foreground text-lg mt-2 font-light">
                        Manage your innovations and collaborations.
                    </p>
                </div>
                <Button asChild className="h-11 px-6 bg-primary hover:bg-primary/90 shadow-[0_0_20px_-5px_var(--primary)] transition-all hover:scale-105 group rounded-xl">
                    <Link href="/projects/new">
                        <PlusCircle className="mr-2 h-5 w-5 group-hover:rotate-90 transition-transform" />
                        Create New Project
                    </Link>
                </Button>
            </div>

            {/* Created Projects */}
            <section className="space-y-6">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 number-lg bg-yellow-500/10 rounded-xl flex items-center justify-center border border-yellow-500/20">
                        <Briefcase className="h-5 w-5 text-yellow-500" />
                    </div>
                    <h2 className="font-headline text-2xl font-semibold">Created by Me</h2>
                </div>

                {createdProjects.length > 0 ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {createdProjects.map((project) => (
                            <ProjectCard key={project._id} project={project} isCreator />
                        ))}
                    </div>
                ) : (
                    <GlassCard className="flex flex-col items-center justify-center py-16 border-dashed border-2 bg-secondary/20 dark:bg-white/5 hover:bg-secondary/40 dark:hover:bg-white/10 transition-colors gap-4 text-center group cursor-pointer relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform relative z-10 shadow-[0_0_20px_-5px_var(--primary)]">
                            <FolderKanban className="h-8 w-8 text-primary" />
                        </div>
                        <div className="relative z-10">
                            <h3 className="font-semibold text-xl mb-1">No projects created yet</h3>
                            <p className="text-muted-foreground max-w-sm mx-auto">Start your journey by creating your first AI-powered project workspace.</p>
                        </div>
                        <Button variant="outline" asChild className="mt-4 border-border/50 bg-background/50 relative z-10 hover:bg-primary hover:text-white transition-all">
                            <Link href="/projects/new">Create Project</Link>
                        </Button>
                    </GlassCard>
                )}
            </section>

            {/* Joined Projects */}
            <section className="space-y-6">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 number-lg bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/20">
                        <Users className="h-5 w-5 text-blue-500" />
                    </div>
                    <h2 className="font-headline text-2xl font-semibold">Joined Projects</h2>
                </div>

                {joinedProjects.length > 0 ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {joinedProjects.map((project) => (
                            <ProjectCard key={project._id} project={project} />
                        ))}
                    </div>
                ) : (
                    <GlassCard className="flex flex-col items-center justify-center py-12 bg-secondary/10 dark:bg-white/5 gap-3 text-center">
                        <div className="h-12 w-12 rounded-full bg-secondary dark:bg-white/5 flex items-center justify-center">
                            <FolderOpen className="h-6 w-6 text-muted-foreground/50" />
                        </div>
                        <p className="text-muted-foreground">You haven&apos;t joined any external projects yet.</p>
                        <Button variant="link" asChild className="text-primary h-auto p-0 hover:text-primary/80">
                            <Link href="/search?type=projects">Find Projects to Join</Link>
                        </Button>
                    </GlassCard>
                )}
            </section>
        </div>
    );
}
