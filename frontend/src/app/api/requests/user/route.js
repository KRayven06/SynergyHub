import connectDB from "@/lib/db";
import Request from "@/models/Request";
import Project from "@/models/Project"; // Required to populate project details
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

    // Find all requests where the 'applicant' is the current user
    const requests = await Request.find({ applicant: userId })
      .populate("project", "title techStack") // Get project title
      .populate("owner", "name") // Get owner name
      .sort({ createdAt: -1 }); // Newest first

    return NextResponse.json({ requests }, { status: 200 });
  } catch (error) {
    console.error("Error fetching requests:", error);
    return NextResponse.json({ error: "Failed to fetch requests" }, { status: 500 });
  }
}