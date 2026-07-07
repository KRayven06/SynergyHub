import { connectToDatabase } from "@/lib/mongoose";
import Project from "@/models/Project";
import User from "@/models/User";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    await connectToDatabase();

    // ✅ Get the owner ID from the request body
    const { title, description, techStack, githubLink, owner, type, timeCommitment, teamSize } = await request.json();

    const newProject = await Project.create({
      title,
      description,
      techStack,
      githubLink,
      owner,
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

    // ✅ Get userId from query params if provided
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    let query = {};

    // If userId provided, filter for that user's projects
    if (userId) {
      query = { owner: userId };
    }

    // ✅ OPTIMIZED: Select only required fields and limit results
    const projects = await Project.find(query)
      .select('title description techStack githubLink owner type timeCommitment teamSize createdAt team')
      .sort({ createdAt: -1 })
      .limit(100) // Limit to prevent massive data transfer
      .populate('owner', 'name email avatarUrl')
      .lean(); // Use lean() for faster queries

    return NextResponse.json({ projects }, { status: 200 });
  } catch (error) {
    console.error("Fetch Projects Error:", error);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}