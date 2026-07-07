'use client';

import * as React from 'react';
import { useSession } from '../../node_modules/next-auth/react';
import { demoUser } from '@/lib/data';

export interface User {
    id?: string;
    _id?: string;
    name: string;
    email: string;
    avatarUrl?: string;
    image?: string;
    jobTitle?: string;
    bio?: string;
    experienceLevel?: string;
    skills?: string[];
    location?: string;
    hasCompletedOnboarding?: boolean;
    availability?: string;
    provider?: string; // 'credentials', 'google', or 'both'
    socialLinks?: {
        github?: string;
        linkedin?: string;
        portfolio?: string;
    };
    // Community Stats
    projectsJoined?: number;
    contributions?: number;
    reputation?: string;
    createdAt?: string | Date;
}

interface UserContextType {
    user: User | null;
    updateUser: (updates: Partial<User>) => void;
    uploadProfileImage: (file: File) => Promise<void>;
    isLoading: boolean;
    refreshUser: () => void;
}

const UserContext = React.createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
    const { data: session, status } = useSession();
    const [user, setUser] = React.useState<User | null>(null);
    const [isLoading, setIsLoading] = React.useState(false);

    const abortControllerRef = React.useRef<AbortController | null>(null);
    const hasFetchedRef = React.useRef<Record<string, boolean>>({});

    // Sync user data from session and localStorage
    const syncUserData = React.useCallback(async () => {
        let userData: User | null = null;

        // Priority 1: Session data
        if (session?.user) {
            userData = {
                // @ts-ignore
                id: session.user.id || session.user._id,
                // @ts-ignore
                _id: session.user._id || session.user.id,
                name: session.user.name || '',
                email: session.user.email || '',
                avatarUrl: session.user.image || '',
                image: session.user.image || '',
                // @ts-ignore
                jobTitle: session.user.jobTitle,
                // @ts-ignore
                bio: session.user.bio,
                // @ts-ignore
                experienceLevel: session.user.experienceLevel || 'Beginner',
                // @ts-ignore
                skills: session.user.skills || [],
                // @ts-ignore
                location: session.user.location,
                // @ts-ignore
                hasCompletedOnboarding: session.user.hasCompletedOnboarding,
                // @ts-ignore
                projectsJoined: session.user.projectsJoined,
                // @ts-ignore
                contributions: session.user.contributions,
            };

            // Fetch fresh stats from API ONLY if missing from session
            try {
                const userId = userData.id || userData._id;
                // Optimization: If session already has stats, skip the API call
                const hasStats = userData.projectsJoined !== undefined;

                if (userId && !hasStats && !hasFetchedRef.current[userId]) {
                    hasFetchedRef.current[userId] = true;
                    if (abortControllerRef.current) abortControllerRef.current.abort();
                    abortControllerRef.current = new AbortController();

                    const response = await fetch(`/api/users/${userId}`, { signal: abortControllerRef.current.signal });
                    if (response.ok) {
                        const apiData = await response.json();
                        // Merge API data (which includes calculated stats)
                        userData = { ...userData, ...apiData };
                    }
                }
            } catch (error: any) {
                if (error.name === 'AbortError') return;
                console.error('Error fetching user stats:', error);
            }
        }

        // Priority 2: LocalStorage (for updates)
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const parsed = JSON.parse(storedUser);
                userData = { ...userData, ...parsed };
            } catch (e) {
                console.error('Error parsing stored user:', e);
            }
        }

        // Fallback to demo user
        if (!userData) {
            const skills = demoUser.skills.map(s => typeof s === 'string' ? s : s.name);
            userData = { ...demoUser, skills };
        }

        setUser(userData);
    }, [session]);

    // Sync on mount and when session changes
    React.useEffect(() => {
        if (status !== 'loading') {
            syncUserData();
        }
    }, [status, session, syncUserData]);

    // Listen for user-updated events
    React.useEffect(() => {
        let timeoutId: NodeJS.Timeout;
        const handleUserUpdate = () => {
            // Debounce the update event so rapid syncs don't crash
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                syncUserData();
            }, 100);
        };

        window.addEventListener('user-updated', handleUserUpdate);
        return () => {
            window.removeEventListener('user-updated', handleUserUpdate);
            clearTimeout(timeoutId);
        };
    }, [syncUserData]);

    // Update user data
    const updateUser = React.useCallback((updates: Partial<User>) => {
        setUser((prev) => {
            if (!prev) return null;
            const updated = { ...prev, ...updates };

            // Persist to localStorage
            localStorage.setItem('user', JSON.stringify(updated));

            // Dispatch event for other components
            window.dispatchEvent(new Event('user-updated'));

            return updated;
        });
    }, []);

    // Upload profile image
    const uploadProfileImage = React.useCallback(async (file: File) => {
        setIsLoading(true);
        try {
            // Create preview URL for optimistic update
            const previewUrl = URL.createObjectURL(file);

            // Optimistic update
            updateUser({ avatarUrl: previewUrl, image: previewUrl });

            // Simulate upload (replace with actual API call)
            await new Promise((resolve) => setTimeout(resolve, 1000));

            // In a real app, you would upload to server and get back URL
            // const formData = new FormData();
            // formData.append('image', file);
            // const response = await fetch('/api/upload', { method: 'POST', body: formData });
            // const { url } = await response.json();
            // updateUser({ avatarUrl: url, image: url });

        } catch (error) {
            console.error('Error uploading image:', error);
            // Revert on error
            syncUserData();
        } finally {
            setIsLoading(false);
        }
    }, [updateUser, syncUserData]);

    const refreshUser = React.useCallback(() => {
        syncUserData();
    }, [syncUserData]);

    const value = React.useMemo(
        () => ({
            user,
            updateUser,
            uploadProfileImage,
            isLoading,
            refreshUser,
        }),
        [user, updateUser, uploadProfileImage, isLoading, refreshUser]
    );

    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
    const context = React.useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
}
