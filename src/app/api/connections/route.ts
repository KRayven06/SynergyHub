import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import ConnectionRequest from "@/models/ConnectionRequest";
import User from "@/models/User";
import Notification from "@/models/Notification";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req: Request) {
    try {
        await connectDB();
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // @ts-ignore
        const userId = session.user.id || session.user._id;

        // ✅ OPTIMIZED: Get all requests with field selection and lean queries
        const requests = await ConnectionRequest.find({
            $or: [{ sender: userId }, { recipient: userId }]
        })
            .select('sender recipient status createdAt')
            .populate("sender", "name email image avatarUrl jobTitle")
            .populate("recipient", "name email image avatarUrl jobTitle")
            .sort({ createdAt: -1 })
            .limit(200) // Limit to prevent massive data transfer
            .lean(); // Use lean() for faster queries

        return NextResponse.json({ requests });

    } catch (error) {
        console.error("Fetch Connections Error:", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        await connectDB();
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // @ts-ignore
        const userId = session.user.id || session.user._id;
        const { recipientId } = await req.json();

        if (!recipientId) {
            return NextResponse.json({ error: "Recipient ID is required" }, { status: 400 });
        }

        if (userId === recipientId) {
            return NextResponse.json({ error: "Cannot connect with yourself" }, { status: 400 });
        }

        // Check if request already exists
        const existingRequest = await ConnectionRequest.findOne({
            $or: [
                { sender: userId, recipient: recipientId },
                { sender: recipientId, recipient: userId }
            ]
        });

        if (existingRequest) {
            if (existingRequest.status === 'accepted') {
                return NextResponse.json({ error: "Already connected" }, { status: 400 });
            }
            if (existingRequest.status === 'pending') {
                return NextResponse.json({ error: "Request already pending" }, { status: 400 });
            }
            // If rejected, we might allow re-sending or not. For now, let's treat it as needing to handle manually or allow if sufficient time passed.
            // For simplicity, let's just say "Request already exists" or update status to pending again if rejected?
            // Let's stick to "Request already exists" to keep it simple.
            return NextResponse.json({ error: "Request already exists" }, { status: 400 });
        }

        const newRequest = await ConnectionRequest.create({
            sender: userId,
            recipient: recipientId,
            status: "pending"
        });

        // Get sender's name for notification
        const sender = await User.findById(userId).select("name");

        // Create notification for recipient
        await Notification.create({
            userId: recipientId,
            message: `${sender?.name || 'Someone'} sent you a connection request`,
            type: "connection",
            relatedId: userId,
            read: false,
        });

        return NextResponse.json({ message: "Connection request sent", request: newRequest });

    } catch (error) {
        console.error("Send Connection Request Error:", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}
