import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route"; // Ensure this path is correct
import connectDB from "@/lib/db";
import User from "@/models/User";
import Project from "@/models/Project";
import Request from "@/models/Request";
import DashboardClient from "@/components/dashboard/DashboardClient";
import React from 'react';

// Force dynamic since we use user-specific data
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
    // 1. Server-Side Auth Check
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        redirect("/auth/signin");
    }

    // @ts-ignore
    const userId = session.user.id || session.user._id;

    // 2. Parallel Data Fetching (No waterfalls!)
    await connectDB();

    // We use Promise.all to fetch everything at once
    const [user, projects, myRequests, incomingRequests, myProjects] = await Promise.all([
        User.findById(userId).lean(),
        Project.find({
            // Simple match algorithm: not own project
            owner: { $ne: userId }
        }).limit(10).sort({ createdAt: -1 }).populate('owner', 'name').lean(),
        Request.find({ applicant: userId }).populate('project', 'title').sort({ createdAt: -1 }).lean(),
        Request.find({ owner: userId, status: 'pending' }).populate('applicant', 'name experienceLevel').populate('project', 'title').sort({ createdAt: -1 }).lean(),
        Project.find({ owner: userId }).lean()
    ]);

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