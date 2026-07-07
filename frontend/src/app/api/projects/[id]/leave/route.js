import connectDB from "@/lib/db";
import Project from "@/models/Project";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

export async function POST(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid Project ID" }, { status: 404 });
    }

    const { userId } = await request.json();
    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    const project = await Project.findById(id);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Remove user from the team array
    project.team = project.team.filter(member => String(member.user) !== String(userId));
    await project.save();

    return NextResponse.json({ message: "Successfully left the project" }, { status: 200 });
  } catch (error) {
    console.error("Leave Project Error:", error);
    return NextResponse.json({ error: "Failed to leave project" }, { status: 500 });
  }
}
