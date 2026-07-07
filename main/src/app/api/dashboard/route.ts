import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Project from '@/models/Project';
import Request from '@/models/Request';
import User from '@/models/User';

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

/**
 * Aggregated Dashboard API
 * 
 * This endpoint combines multiple dashboard data fetches into a single request
 * to reduce network overhead and improve page load performance.
 * 
 * Returns:
 * - projects: AI-matched recommended projects
 * - myRequests: User's sent collaboration requests
 * - incomingRequests: Requests received for user's projects
 * - myProjects: Projects owned by the user
 */
export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        
        await connectDB();

        const userId = (session.user as any).id || (session.user as any)._id;

        // ✅ First get user's project IDs for incoming requests query
        const userProjectIds = await Project.find({ owner: userId })
            .select('_id')
            .lean();
        const projectIds = userProjectIds.map(p => p._id);

        // ✅ Fetch all data in parallel for maximum performance
        const [user, projects, myRequests, incomingRequests, myProjects] = await Promise.all([
            // Get user data for AI matching
            User.findById(userId)
                .select('name email avatarUrl skills interests experienceLevel')
                .lean(),

            // Get AI-matched projects (optimized with field selection)
            Project.find({
                owner: { $ne: userId },
                'team.user': { $ne: userId }
            })
                .select('title description techStack owner createdAt')
                .populate('owner', 'name email avatarUrl')
                .sort({ createdAt: -1 })
                .limit(10)
                .lean(),

            // Get user's sent requests
            Request.find({ applicant: userId })
                .select('project status createdAt')
                .populate('project', 'title')
                .sort({ createdAt: -1 })
                .lean(),

            // Get incoming requests for user's projects (now truly parallel)
            // ✅ CRITICAL FIX: Only fetch PENDING requests for inbox
            Request.find({
                project: { $in: projectIds },
                status: 'pending'  // Only show pending requests in inbox
            })
                .select('applicant project status message createdAt')
                .populate('applicant', 'name email avatarUrl experienceLevel')
                .populate('project', 'title')
                .sort({ createdAt: -1 })
                .lean(),

            // Get user's own projects
            Project.find({ owner: userId })
                .select('title description techStack owner team createdAt')
                .populate('owner', 'name email avatarUrl')
                .lean()
        ]);

        return NextResponse.json({
            success: true,
            data: {
                projects: projects || [],
                myRequests: myRequests || [],
                incomingRequests: incomingRequests || [],
                myProjects: myProjects || []
            }
        });

    } catch (error) {
        console.error('Dashboard API Error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch dashboard data' },
            { status: 500 }
        );
    }
}
