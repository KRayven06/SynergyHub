import connectDB from "@/lib/db";
import RequestModel from "@/models/Request";
import Project from "@/models/Project";
import Notification from "@/models/Notification";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { sendEmail } from "@/lib/mail";

export const dynamic = 'force-dynamic';

// ✅ 1. POST: Create a new collaboration request
export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        const body = await req.json();

        const { projectId, ownerId, message } = body;
        const finalApplicantId = (session.user as any).id || (session.user as any)._id; // Secure override

        // Validation
        if (!projectId || !finalApplicantId) {
            console.log("❌ MISSING FIELDS!", { projectId, finalApplicantId });
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Prevent Duplicate Requests
        const existingRequest = await RequestModel.findOne({
            project: projectId,
            applicant: finalApplicantId,
            status: 'pending'
        });

        if (existingRequest) {
            return NextResponse.json({ error: "Request already pending" }, { status: 409 });
        }

        // Prevent applying to own project
        if (ownerId && ownerId.toString() === finalApplicantId.toString()) {
            return NextResponse.json({ error: "You cannot apply to your own project" }, { status: 400 });
        }

        // Prevent applying if already a member
        const project = await Project.findById(projectId);
        if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

        const isMember = project.team.some((member: any) => member.user.toString() === finalApplicantId.toString());
        if (isMember) {
            return NextResponse.json({ error: "You are already a member of this project" }, { status: 400 });
        }

        // Create the Request
        const newRequest = await RequestModel.create({
            project: projectId,
            applicant: finalApplicantId,
            owner: ownerId,
            message: message || "I would like to join your project.",
            status: 'pending'
        });

        // Notify the Project Owner (Internal Notification)
        if (ownerId) {
            try {
                await Notification.create({
                    userId: ownerId,
                    type: "REQUEST_RECEIVED",
                    message: "You have a new project application.",
                    relatedId: projectId
                });
                // Note: Could send an email to Owner here too if desired
            } catch (e) {
                console.error("Notification failed", e);
            }
        }

        return NextResponse.json({ success: true, request: newRequest }, { status: 201 });

    } catch (error) {
        console.error("POST Request Error:", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}

// ✅ 2. PUT: Accept or Reject a request
export async function PUT(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        const { requestId, status } = await req.json();

        const requestToUpdate = await RequestModel.findById(requestId).populate('project');
        if (!requestToUpdate) return NextResponse.json({ error: "Not found" }, { status: 404 });

        // ✅ SECURITY: Verify the person accepting/rejecting is the project owner
        const currentUserId = (session.user as any).id || (session.user as any)._id;
        if (requestToUpdate.project.owner.toString() !== currentUserId.toString()) {
            return NextResponse.json({ error: "Forbidden: You are not the project owner" }, { status: 403 });
        }

        const updatedRequest = await RequestModel.findByIdAndUpdate(
            requestId,
            { status },
            { new: true }
        ).populate('project').populate('applicant');

        if (!updatedRequest) return NextResponse.json({ error: "Not found" }, { status: 404 });

        // Accept Logic
        if (status === 'accepted') {
            await Project.findByIdAndUpdate(updatedRequest.project._id, {
                $addToSet: { team: { user: updatedRequest.applicant._id, role: 'member' } }
            });

            // Send Email Notification to Applicant (if enabled)
            const applicant = updatedRequest.applicant;
            // Check if user has disabled project notifications (default to true if undefined)
            const shouldSendEmail = applicant.preferences?.projectInvites !== false;

            if (applicant && applicant.email && shouldSendEmail) {
                await sendEmail({
                    to: applicant.email,
                    type: 'request-accepted',
                    data: {
                        projectName: updatedRequest.project.title,
                        projectId: updatedRequest.project._id
                    }
                });
            }
        }

        // Create Internal Notification
        try {
            await Notification.create({
                userId: updatedRequest.applicant._id,
                type: status === 'accepted' ? "REQUEST_ACCEPTED" : "REQUEST_REJECTED",
                message: `Your request was ${status}`,
                relatedId: updatedRequest.project._id
            });
        } catch (e) { }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("PUT Request Error:", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}
