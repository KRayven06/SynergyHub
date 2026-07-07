import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import ConnectionRequest from "@/models/ConnectionRequest";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const dynamic = 'force-dynamic';

// ✅ Optimized endpoint to get just the count of accepted connections
export async function GET(req: Request) {
    try {
        await connectDB();
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // @ts-ignore
        const userId = session.user.id || session.user._id;

        // ✅ OPTIMIZED: Count only, no need to fetch full documents
        const count = await ConnectionRequest.countDocuments({
            $or: [{ sender: userId }, { recipient: userId }],
            status: 'accepted'
        });

        return NextResponse.json({ count });

    } catch (error) {
        console.error("Connections Count Error:", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}
