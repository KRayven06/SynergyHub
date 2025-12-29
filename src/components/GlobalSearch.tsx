'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2, User, FolderKanban, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface SearchResult {
    _id: string;
    name?: string;
    title?: string;
    avatarUrl?: string;
    jobTitle?: string;
    bio?: string;
    description?: string;
    techStack?: string[];
    owner?: { name: string };
    type: 'profile' | 'project';
}

// ✅ Memoized GlobalSearch component for better performance
export const GlobalSearch = React.memo(function GlobalSearch() {
    const router = useRouter();
    const [query, setQuery] = React.useState('');
    const [isOpen, setIsOpen] = React.useState(false);
    const [results, setResults] = React.useState<SearchResult[]>([]);
    const [loading, setLoading] = React.useState(false);
    const [selectedIndex, setSelectedIndex] = React.useState(-1);
    const searchRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);

    // Debounced search
    React.useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            setIsOpen(false);
            return;
        }

        const handler = setTimeout(async () => {
            setLoading(true);
            try {
                // Search both profiles and projects in parallel
                const [profilesRes, projectsRes] = await Promise.all([
                    fetch(`/api/users/search?q=${encodeURIComponent(query)}`),
                    fetch(`/api/projects/search?q=${encodeURIComponent(query)}`)
                ]);

                const profilesData = await profilesRes.json();
                const projectsData = await projectsRes.json();

                const profiles: SearchResult[] = (profilesData.users || []).slice(0, 5).map((user: any) => ({
                    ...user,
                    type: 'profile' as const
                }));

                const projects: SearchResult[] = (projectsData.projects || []).slice(0, 5).map((project: any) => ({
                    ...project,
                    type: 'project' as const
                }));

                setResults([...profiles, ...projects]);
                setIsOpen(true);
                setSelectedIndex(-1);
            } catch (error) {
                console.error('Search failed:', error);
                setResults([]);
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => clearTimeout(handler);
    }, [query]);

    // Click outside to close
    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isOpen || results.length === 0) {
            if (e.key === 'Escape') {
                setIsOpen(false);
                inputRef.current?.blur();
            }
            return;
        }

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(prev => (prev < results.length ? prev + 1 : prev));
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(prev => (prev > -1 ? prev - 1 : -1));
                break;
            case 'Enter':
                e.preventDefault();
                if (selectedIndex === results.length) {
                    // "View all results" option
                    handleViewAll();
                } else if (selectedIndex >= 0 && selectedIndex < results.length) {
                    handleResultClick(results[selectedIndex]);
                } else if (results.length > 0) {
                    handleResultClick(results[0]);
                }
                break;
            case 'Escape':
                e.preventDefault();
                setIsOpen(false);
                inputRef.current?.blur();
                break;
        }
    };

    const handleResultClick = (result: SearchResult) => {
        if (result.type === 'profile') {
            router.push(`/users/${result._id}`);
        } else {
            router.push(`/projects/${result._id}`);
        }
        setIsOpen(false);
        setQuery('');
    };

    const handleViewAll = () => {
        router.push(`/search?q=${encodeURIComponent(query)}`);
        setIsOpen(false);
    };

    // ✅ Memoize filtered results to prevent recalculation on every render
    const profiles = React.useMemo(() => results.filter(r => r.type === 'profile'), [results]);
    const projects = React.useMemo(() => results.filter(r => r.type === 'project'), [results]);

    return (
        <div ref={searchRef} className="relative w-full max-w-md">
            <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors z-10" />
                <Input
                    ref={inputRef}
                    type="search"
                    placeholder="Search profiles, projects..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => query.trim() && setIsOpen(true)}
                    className="pl-10 pr-10 h-10 bg-muted/50 dark:bg-white/5 border-border/50 dark:border-white/10 focus:border-primary/50 transition-all rounded-full placeholder:text-muted-foreground/50"
                />
                {loading && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
                )}
            </div>

            {/* Dropdown Results */}
            {isOpen && (query.trim() || results.length > 0) && (
                <div className="absolute top-full mt-2 w-full bg-popover/95 dark:bg-black/95 backdrop-blur-xl border border-border/50 dark:border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 max-h-[500px] overflow-y-auto">
                    {loading ? (
                        <div className="p-8 text-center">
                            <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                            <p className="text-sm text-muted-foreground mt-2">Searching...</p>
                        </div>
                    ) : results.length === 0 ? (
                        <div className="p-8 text-center">
                            <Search className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
                            <p className="text-sm text-muted-foreground">No results found</p>
                            <p className="text-xs text-muted-foreground/70 mt-1">Try different keywords</p>
                        </div>
                    ) : (
                        <>
                            {/* Profiles Section */}
                            {profiles.length > 0 && (
                                <div className="border-b border-border/50 dark:border-white/5">
                                    <div className="px-3 py-2 text-xs font-semibold text-muted-foreground flex items-center gap-2">
                                        <User className="h-3 w-3" />
                                        PROFILES
                                    </div>
                                    {profiles.map((result, index) => {
                                        const globalIndex = index;
                                        return (
                                            <button
                                                key={result._id}
                                                onClick={() => handleResultClick(result)}
                                                className={cn(
                                                    "w-full px-3 py-2.5 flex items-center gap-3 hover:bg-muted/50 dark:hover:bg-white/5 transition-colors text-left",
                                                    selectedIndex === globalIndex && "bg-muted/50 dark:bg-white/5"
                                                )}
                                            >
                                                <Avatar className="h-9 w-9 border border-border/50 dark:border-white/10">
                                                    <AvatarImage src={result.avatarUrl} />
                                                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                                        {result.name?.charAt(0) || 'U'}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <div className="font-medium text-sm truncate">{result.name}</div>
                                                    <div className="text-xs text-muted-foreground truncate">
                                                        {result.jobTitle || result.bio || 'Member'}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Projects Section */}
                            {projects.length > 0 && (
                                <div className="border-b border-border/50 dark:border-white/5">
                                    <div className="px-3 py-2 text-xs font-semibold text-muted-foreground flex items-center gap-2">
                                        <FolderKanban className="h-3 w-3" />
                                        PROJECTS
                                    </div>
                                    {projects.map((result, index) => {
                                        const globalIndex = profiles.length + index;
                                        return (
                                            <button
                                                key={result._id}
                                                onClick={() => handleResultClick(result)}
                                                className={cn(
                                                    "w-full px-3 py-2.5 flex items-start gap-3 hover:bg-muted/50 dark:hover:bg-white/5 transition-colors text-left",
                                                    selectedIndex === globalIndex && "bg-muted/50 dark:bg-white/5"
                                                )}
                                            >
                                                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                                    <FolderKanban className="h-4 w-4 text-primary" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="font-medium text-sm truncate">{result.title}</div>
                                                    <div className="text-xs text-muted-foreground truncate">
                                                        {result.owner?.name && `by ${result.owner.name}`}
                                                    </div>
                                                    {result.techStack && result.techStack.length > 0 && (
                                                        <div className="flex gap-1 mt-1">
                                                            {result.techStack.slice(0, 2).map((tech, i) => (
                                                                <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                                                                    {tech}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* View All Results */}
                            <button
                                onClick={handleViewAll}
                                className={cn(
                                    "w-full px-3 py-3 flex items-center justify-center gap-2 hover:bg-muted/50 dark:hover:bg-white/5 transition-colors text-sm font-medium text-primary",
                                    selectedIndex === results.length && "bg-muted/50 dark:bg-white/5"
                                )}
                            >
                                View all results
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
});
