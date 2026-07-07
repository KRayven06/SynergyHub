import connectDB from "@/lib/db";
import Request from "@/models/Request";
import Project from "@/models/Project";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const userId = session.user.id || session.user._id;

    // 1. Find all projects owned by this user
    const myProjects = await Project.find({ owner: userId }).select('_id');

    if (!myProjects || myProjects.length === 0) {
      return NextResponse.json({ requests: [] });
    }

    const projectIds = myProjects.map(p => p._id);

    // 2. Find pending requests for these projects
    const requests = await Request.find({
      project: { $in: projectIds },
      status: 'pending'
    })
      .select('applicant project status message createdAt')
      .populate('applicant', 'name email experienceLevel avatarUrl')
      .populate('project', 'title')
      .sort({ createdAt: -1 })
      .lean(); // Use lean() for faster queries

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Inbox Fetch Error:", error);
    return NextResponse.json({ error: "Failed to fetch inbox" }, { status: 500 });
  }
}