import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route"; // Ensure this path is correct
import connectDB from "@/lib/db";
import User from "@/models/User";
import Project from "@/models/Project";
import Request from "@/models/Request";
import DashboardClient from "@/components/dashboard/DashboardClient";
import React from 'react';
import { projectMatchingFlow } from "@/ai/flows/ai-project-matching";

// Force dynamic since we use user-specific data
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
    // 1. Server-Side Auth Check
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        redirect("/login");
    }

    // @ts-ignore
    const userId = session.user.id || session.user._id;

    // 2. Parallel Data Fetching (No waterfalls!)
    await connectDB();

    // We use Promise.all to fetch everything at once
    let [user, projects, myRequests, incomingRequests, myProjects] = await Promise.all([
        User.findById(userId).lean(),
        Project.find({
            // Simple match algorithm: not own project
            owner: { $ne: userId }
        }).limit(20).sort({ createdAt: -1 }).populate('owner', 'name').lean(),
        Request.find({ applicant: userId }).populate('project', 'title').sort({ createdAt: -1 }).lean(),
        Request.find({ owner: userId, status: 'pending' }).populate('applicant', 'name experienceLevel').populate('project', 'title').sort({ createdAt: -1 }).lean(),
        Project.find({ owner: userId }).lean()
    ]);

    // Apply AI Matchmaking
    try {
        if (user && projects.length > 0 && process.env.GEMINI_API_KEY) {
            const aiInput = {
                userProfile: {
                    name: (user as any).name || '',
                    bio: (user as any).bio || '',
                    skills: (user as any).skills || [],
                    experienceLevel: (user as any).experienceLevel || 'Beginner',
                },
                availableProjects: projects.map(p => ({
                    id: (p as any)._id.toString(),
                    title: (p as any).title || '',
                    description: (p as any).description || '',
                    techStack: (p as any).techStack || [],
                }))
            };
            
            const aiResult = await projectMatchingFlow(aiInput);
            const matchMap = new Map(aiResult.recommendations.map((r: any) => [r.projectId, r]));
            
            projects = projects.map(p => {
                const matchInfo = matchMap.get((p as any)._id.toString());
                return {
                    ...p,
                    matchScore: matchInfo?.matchScore || 0,
                    matchReasoning: matchInfo?.reasoning || ''
                };
            });
            
            // Sort by match score
            projects.sort((a, b) => ((b as any).matchScore || 0) - ((a as any).matchScore || 0));
        }
    } catch (e) {
        console.error("AI Matching Failed on Dashboard:", e);
        // Fallback to basic sorted projects
    }

    // Serialize data to pass to Client Component (MongoDB Objects need stringifying sometimes, but .lean() helps)
    // We ensure IDs are strings
    const serialize = (obj: any) => JSON.parse(JSON.stringify(obj));

    return (
        <DashboardClient
            user={serialize(user || session.user)}
            initialProjects={serialize(projects)}
            initialMyRequests={serialize(myRequests)}
            initialIncomingRequests={serialize(incomingRequests)}
            initialMyProjects={serialize(myProjects)}
        />
    );
}