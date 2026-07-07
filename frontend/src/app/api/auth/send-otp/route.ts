import connectDB from "@/lib/db";
import User from "@/models/User";
import OTP from "@/models/OTP";
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/mail";

// Generate a 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

export async function POST(request: Request) {
    try {
        await connectDB();

        const { email } = await request.json();

        if (!email) {
            return NextResponse.json({ error: "Email is required" }, { status: 400 });
        }

        // 1. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ error: "User with this email already exists" }, { status: 400 });
        }

        // 2. Generate OTP
        const otpCode = generateOTP();

        // 3. Save OTP to DB (Upsert: Update if exists, otherwise create)
        await OTP.findOneAndUpdate(
            { email },
            { otp: otpCode, createdAt: Date.now() },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        // 4. Send Email
        console.log(`Sending OTP ${otpCode} to ${email}`);
        await sendEmail({
            to: email,
            type: 'signup-otp',
            data: { otp: otpCode }
        });

        return NextResponse.json({ message: "OTP sent successfully" }, { status: 200 });

    } catch (error: any) {
        console.error("Send OTP Error:", error);
        return NextResponse.json({ error: "Failed to send OTP", details: error.message }, { status: 500 });
    }
}
