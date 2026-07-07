import { connectToDatabase } from "@/lib/mongoose";
import Project from "@/models/Project";
import User from "@/models/User";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const { title, description, techStack, githubLink, type, timeCommitment, teamSize } = await request.json();

    const newProject = await Project.create({
      title,
      description,
      techStack,
      githubLink,
      owner: session.user?.id || session.user?._id || (session.user as any)?.id || (session.user as any)?._id, // Enforce session ID
      type,
      timeCommitment,
      teamSize
    });

    return NextResponse.json({
      message: "Project Created Successfully!",
      project: newProject
    }, { status: 201 });

  } catch (error) {
    console.error("Project Creation Error:", error);
    return NextResponse.json({
      error: "Failed to create project",
      details: error.message
    }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    await connectToDatabase();

    // ✅ Get userId and pagination from query params
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20; // Default limit 20
    const skip = (page - 1) * limit;

    let query = {};

    // If userId provided, filter for that user's projects
    if (userId) {
      query = { owner: userId };
    }

    // ✅ OPTIMIZED: Select only required fields and add pagination
    const projects = await Project.find(query)
      .select('title description techStack githubLink owner type timeCommitment teamSize createdAt team')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('owner', 'name email avatarUrl')
      .lean(); // Use lean() for faster queries

    return NextResponse.json({ projects }, { status: 200 });
  } catch (error) {
    console.error("Fetch Projects Error:", error);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}