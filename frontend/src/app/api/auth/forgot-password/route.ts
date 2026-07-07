import connectDB from "@/lib/db";
import User from "@/models/User";
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/mail";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { email } = await req.json();

        const user = await User.findOne({ email });
        // Always return success to prevent email enumeration
        if (!user) return NextResponse.json({ message: "Sent" }, { status: 200 });

        // 1. Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // 2. Save to DB
        user.resetOtp = otp;
        user.resetOtpExpire = Date.now() + 10 * 60 * 1000; // 10 Minutes
        await user.save();

        // 3. LOG OTP TO CONSOLE (For dev usage)
        if (process.env.NODE_ENV !== 'production') {
            console.log("========================================");
            console.log(`🔐 OTP FOR ${email}: ${otp}`);
            console.log("========================================");
        }

        // 4. Send Email
        await sendEmail({
            to: email,
            type: 'reset-password',
            data: { otp } // Pass OTP to template
        });

        return NextResponse.json({ message: "OTP Sent" }, { status: 200 });

    } catch (error) {
        console.error("Forgot Password Error:", error);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}
