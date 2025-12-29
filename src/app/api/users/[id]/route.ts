import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import Project from "@/models/Project";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        await dbConnect();
        const { id } = await params;

        const user = await User.findById(id).select("name image avatarUrl jobTitle bio email experienceLevel skills location availability socialLinks provider createdAt");

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // Calculate community stats
        // 1. Count projects where user is owner
        const ownedProjects = await Project.countDocuments({ owner: id });

        // 2. Count projects where user is a team member
        const memberProjects = await Project.countDocuments({
            'team.user': id
        });

        // 3. Total projects joined (owned + member)
        const projectsJoined = ownedProjects + memberProjects;

        // 4. Calculate contributions (tasks, messages, etc.)
        // For now, we'll use a simple calculation based on projects
        // In a real app, you'd count actual tasks completed, messages sent, etc.
        const contributions = projectsJoined * 3; // Rough estimate

        // 5. Determine reputation based on activity
        let reputation = 'Newcomer';
        if (projectsJoined >= 10) {
            reputation = 'Veteran';
        } else if (projectsJoined >= 5) {
            reputation = 'Expert';
        } else if (projectsJoined >= 2) {
            reputation = 'Active';
        }

        // Return user with calculated stats
        const userWithStats = {
            ...user.toObject(),
            projectsJoined,
            contributions,
            reputation,
        };

        return NextResponse.json(userWithStats);
    } catch (error) {
        console.error("Error fetching user:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
