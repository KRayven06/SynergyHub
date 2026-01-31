import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Notification from "@/models/Notification";
import mongoose from "mongoose";

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
    try {
        await connectDB();
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get("userId");

        // Block invalid IDs
        if (!userId || userId === "undefined" || userId === "null") {
            return NextResponse.json({ notifications: [] });
        }

        // Use lean() for performance
        const notifications = await Notification.find({ userId: userId })
            .select('message type relatedId read createdAt userId')
            .sort({ createdAt: -1 })
            .limit(20)
            .lean();

        return NextResponse.json({ notifications });

    } catch (error) {
        console.error("Notification API Error:", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}

// PUT: Mark as Read
export async function PUT(req: Request) {
    try {
        await connectDB();
        const body = await req.json();
        const { notificationId } = body;

        if (!notificationId) {
            return NextResponse.json({ error: "Missing ID" }, { status: 400 });
        }

        await Notification.findByIdAndUpdate(notificationId, { read: true });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Notification Update Error:", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}
