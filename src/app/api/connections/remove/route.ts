import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import ConnectionRequest from "@/models/ConnectionRequest";

export async function POST(req: Request) {
    try {
        await dbConnect();
        const { requestId } = await req.json();

        if (!requestId) {
            return NextResponse.json({ error: "Request ID is required" }, { status: 400 });
        }

        // Find and delete the connection request
        const deletedRequest = await ConnectionRequest.findByIdAndDelete(requestId);

        if (!deletedRequest) {
            return NextResponse.json({ error: "Connection not found" }, { status: 404 });
        }

        return NextResponse.json({
            message: "Connection removed successfully",
            deletedRequest
        });
    } catch (error) {
        console.error("Error removing connection:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
