"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, X, UserPlus, MessageSquare, Users, Send, Inbox, Trash2, Search, Grid3x3, List, UserMinus } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from "sonner";

interface ConnectionRequest {
    _id: string;
    sender: { _id: string; name: string; email: string; image?: string; avatarUrl?: string; jobTitle?: string };
    recipient: { _id: string; name: string; email: string; image?: string; avatarUrl?: string; jobTitle?: string };
    status: "pending" | "accepted" | "rejected";
    createdAt: string;
}

export default function NetworkPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [requests, setRequests] = useState<ConnectionRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const fetchConnections = useCallback(async (signal?: AbortSignal) => {
        try {
            const res = await fetch("/api/connections", { signal });
            if (res.ok) {
                const data = await res.json();
                setRequests(data.requests || []);
            }
        } catch (error: any) {
            if (error.name === 'AbortError') return;
            console.error("Failed to fetch connections", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Only run if session is fully loaded
        if (!session?.user) return;
        
        const controller = new AbortController();
        fetchConnections(controller.signal);
        
        return () => controller.abort();
    }, [(session?.user as any)?.id, fetchConnections]);

    const handleResponse = async (requestId: string, action: "accept" | "reject") => {
        try {
            const res = await fetch("/api/connections/respond", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ requestId, action }),
            });

            if (res.ok) {
                toast.success(action === "accept" ? "Connection accepted!" : "Request ignored");
                fetchConnections();
            }
        } catch (error) {
            console.error("Failed to respond", error);
            toast.error("Failed to respond to request");
        }
    };

    const handleRemoveConnection = async (requestId: string, userName: string) => {
        if (!confirm(`Remove ${userName} from your connections?`)) return;

        try {
            const res = await fetch("/api/connections/remove", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ requestId }),
            });

            if (res.ok) {
                toast.success("Connection removed");
                fetchConnections();
            } else {
                toast.error("Failed to remove connection");
            }
        } catch (error) {
            console.error("Failed to remove connection", error);
            toast.error("Failed to remove connection");
        }
    };

    // @ts-ignore
    const myId = session?.user?.id || session?.user?._id;

    // ✅ Filter out ghost requests (deleted users) before processing
    // Re-applied fix after git reset
    const validRequests = useMemo(() => requests.filter(req => req?.sender?._id && req?.recipient?._id), [requests]);

    // ✅ Memoize filtered lists BEFORE any early returns (Rules of Hooks)
    const pendingRequests = useMemo(() =>
        validRequests.filter((req) => req.status === "pending" && req.recipient._id === myId),
        [validRequests, myId]
    );

    const sentRequests = useMemo(() =>
        validRequests.filter((req) => req.status === "pending" && req.sender._id === myId),
        [validRequests, myId]
    );

    const myConnections = useMemo(() =>
        validRequests.filter((req) => req.status === "accepted"),
        [validRequests]
    );

    // ✅ Memoize search filter with optional chaining for safety
    const filteredConnections = useMemo(() => {
        return myConnections.filter((req) => {
            const otherUser = req.sender._id === myId ? req.recipient : req.sender;
            if (!otherUser) return false;
            
            return otherUser.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                otherUser.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (otherUser.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
        });
    }, [myConnections, myId, searchQuery]);

    if (loading) {
        return <div className="p-8 text-center text-muted-foreground">Loading network...</div>;
    }

    const ConnectionCard = ({ req, showRemove = false }: { req: ConnectionRequest; showRemove?: boolean }) => {
        const otherUser = req.sender._id === myId ? req.recipient : req.sender;

        return viewMode === 'grid' ? (
            <Card className="border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5 hover:bg-card/100 dark:hover:bg-white/10 backdrop-blur-md transition-all duration-200 group hover:shadow-lg hover:shadow-primary/5">
                <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                        <Link href={`/users/${otherUser._id}`}>
                            <Avatar className="h-20 w-20 border-2 border-border/50 dark:border-white/10 ring-2 ring-transparent group-hover:ring-primary/20 transition-all cursor-pointer">
                                <AvatarImage src={otherUser.avatarUrl || otherUser.image || ""} alt={otherUser.name} className="object-cover" />
                                <AvatarFallback className="text-xl bg-primary/10 text-primary font-bold">
                                    {otherUser.name.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                        </Link>
                        <div className="space-y-1 w-full">
                            <Link href={`/users/${otherUser._id}`} className="font-semibold text-base hover:text-primary transition-colors block truncate">
                                {otherUser.name}
                            </Link>
                            <p className="text-xs text-muted-foreground truncate">{otherUser.jobTitle || "No Title"}</p>
                            <p className="text-xs text-muted-foreground truncate">{otherUser.email}</p>
                        </div>
                        <div className="flex gap-2 w-full">
                            <Button variant="outline" size="sm" className="flex-1" asChild>
                                <Link href={`/users/${otherUser._id}`}>
                                    View Profile
                                </Link>
                            </Button>
                            {showRemove && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRemoveConnection(req._id, otherUser.name)}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                                >
                                    <UserMinus className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
        ) : (
            <Card className="border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5 hover:bg-card/100 dark:hover:bg-white/10 backdrop-blur-md transition-all duration-200 group">
                <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                            <Link href={`/users/${otherUser._id}`}>
                                <Avatar className="h-12 w-12 border-2 border-border/50 dark:border-white/10 cursor-pointer shrink-0">
                                    <AvatarImage src={otherUser.avatarUrl || otherUser.image || ""} alt={otherUser.name} className="object-cover" />
                                    <AvatarFallback className="bg-primary/10 text-primary font-bold">
                                        {otherUser.name.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                            </Link>
                            <div className="flex-1 min-w-0">
                                <Link href={`/users/${otherUser._id}`} className="font-semibold hover:text-primary transition-colors block truncate">
                                    {otherUser.name}
                                </Link>
                                <p className="text-sm text-muted-foreground truncate">{otherUser.jobTitle || "No Title"}</p>
                                <p className="text-xs text-muted-foreground truncate">{otherUser.email}</p>
                            </div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                            <Button variant="outline" size="sm" asChild>
                                <Link href={`/users/${otherUser._id}`}>
                                    View Profile
                                </Link>
                            </Button>
                            {showRemove && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRemoveConnection(req._id, otherUser.name)}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                                >
                                    <UserMinus className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    };

    return (
        <div className="max-w-6xl mx-auto p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h1 className="text-4xl font-bold font-headline bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-white/60">Connections</h1>
                <p className="text-muted-foreground mt-2">Manage your professional connections</p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="border-border/50 dark:border-white/5 bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/20 dark:to-transparent backdrop-blur-xl">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Users className="h-4 w-4 text-blue-600" />
                            Total Connections
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-blue-600">{myConnections.length}</div>
                    </CardContent>
                </Card>
                <Card className="border-border/50 dark:border-white/5 bg-gradient-to-br from-yellow-50/50 to-transparent dark:from-yellow-950/20 dark:to-transparent backdrop-blur-xl">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Inbox className="h-4 w-4 text-yellow-600" />
                            Pending Invitations
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-yellow-600">{pendingRequests.length}</div>
                    </CardContent>
                </Card>
                <Card className="border-border/50 dark:border-white/5 bg-gradient-to-br from-purple-50/50 to-transparent dark:from-purple-950/20 dark:to-transparent backdrop-blur-xl">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Send className="h-4 w-4 text-purple-600" />
                            Sent Requests
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-purple-600">{sentRequests.length}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="connections" className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <TabsList className="bg-secondary/40 dark:bg-white/5 p-1 h-auto rounded-full border border-border/40 dark:border-white/5">
                        <TabsTrigger value="connections" className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                            <Users className="h-4 w-4 mr-2" />
                            Connections ({myConnections.length})
                        </TabsTrigger>
                        <TabsTrigger value="pending" className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground relative">
                            Invitations
                            {pendingRequests.length > 0 && <span className="ml-2 bg-red-500 text-white rounded-full text-[10px] h-5 w-5 flex items-center justify-center">{pendingRequests.length}</span>}
                        </TabsTrigger>
                        <TabsTrigger value="sent" className="rounded-full px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                            Sent ({sentRequests.length})
                        </TabsTrigger>
                    </TabsList>
                </div>

                {/* Connections Tab */}
                <TabsContent value="connections" className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                        <div className="relative w-full sm:w-80">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search connections..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <div className="flex items-center gap-2 bg-secondary/40 dark:bg-white/5 p-1 rounded-full border border-border/40 dark:border-white/5">
                            <Button
                                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                                size="sm"
                                onClick={() => setViewMode('grid')}
                                className="rounded-full px-4"
                            >
                                <Grid3x3 className="h-4 w-4" />
                            </Button>
                            <Button
                                variant={viewMode === 'list' ? 'default' : 'ghost'}
                                size="sm"
                                onClick={() => setViewMode('list')}
                                className="rounded-full px-4"
                            >
                                <List className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {filteredConnections.length === 0 ? (
                        <Card className="border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5 p-12">
                            <div className="text-center text-muted-foreground">
                                <Users className="h-12 w-12 mx-auto mb-4 opacity-20" />
                                <p className="text-lg font-medium mb-2">No connections yet</p>
                                <p className="text-sm">Start connecting with other professionals!</p>
                            </div>
                        </Card>
                    ) : (
                        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
                            {filteredConnections.map((req) => (
                                <ConnectionCard key={req._id} req={req} showRemove={true} />
                            ))}
                        </div>
                    )}
                </TabsContent>

                {/* Pending Invitations Tab */}
                <TabsContent value="pending" className="space-y-4">
                    {pendingRequests.length === 0 ? (
                        <Card className="border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5 p-12">
                            <div className="text-center text-muted-foreground">
                                <Inbox className="h-12 w-12 mx-auto mb-4 opacity-20" />
                                <p className="text-lg font-medium mb-2">No pending invitations</p>
                                <p className="text-sm">You're all caught up!</p>
                            </div>
                        </Card>
                    ) : (
                        <div className="space-y-3">
                            {pendingRequests.map((req) => (
                                <Card key={req._id} className="border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5 hover:bg-card/100 dark:hover:bg-white/10 transition-all">
                                    <CardContent className="p-4">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-4 flex-1">
                                                <Avatar className="h-12 w-12 border-2 border-border/50 dark:border-white/10">
                                                    <AvatarImage src={req.sender.avatarUrl || req.sender.image || ""} alt={req.sender.name} className="object-cover" />
                                                    <AvatarFallback className="bg-primary/10 text-primary font-bold">
                                                        {req.sender.name.charAt(0).toUpperCase()}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1">
                                                    <h3 className="font-semibold">{req.sender.name}</h3>
                                                    <p className="text-sm text-muted-foreground">{req.sender.jobTitle || "No Title"}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    onClick={() => handleResponse(req._id, "accept")}
                                                    className="bg-blue-600 hover:bg-blue-700 text-white"
                                                    size="sm"
                                                >
                                                    <Check className="h-4 w-4 mr-2" />
                                                    Accept
                                                </Button>
                                                <Button
                                                    onClick={() => handleResponse(req._id, "reject")}
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    <X className="h-4 w-4 mr-2" />
                                                    Ignore
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>

                {/* Sent Requests Tab */}
                <TabsContent value="sent" className="space-y-4">
                    {sentRequests.length === 0 ? (
                        <Card className="border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5 p-12">
                            <div className="text-center text-muted-foreground">
                                <Send className="h-12 w-12 mx-auto mb-4 opacity-20" />
                                <p className="text-lg font-medium mb-2">No sent requests</p>
                                <p className="text-sm">Start connecting with people!</p>
                            </div>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {sentRequests.map((req) => (
                                <Card key={req._id} className="border-border/50 dark:border-white/5 bg-card/80 dark:bg-white/5">
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-4">
                                            <Avatar className="h-12 w-12 border-2 border-border/50 dark:border-white/10">
                                                <AvatarImage src={req.recipient.avatarUrl || req.recipient.image || ""} alt={req.recipient.name} className="object-cover" />
                                                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                                                    {req.recipient.name.charAt(0).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1">
                                                <h3 className="font-semibold">{req.recipient.name}</h3>
                                                <p className="text-sm text-muted-foreground">{req.recipient.jobTitle || "No Title"}</p>
                                                <Badge variant="outline" className="mt-1 text-xs">Pending</Badge>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
