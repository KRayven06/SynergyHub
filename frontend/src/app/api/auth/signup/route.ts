import connectDB from "@/lib/db";
import User from "@/models/User";
import OTP from "@/models/OTP";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sendEmail } from "@/lib/mail";

export async function POST(request: Request) {
    try {
        await connectDB();

        const { name, email, password, experienceLevel, bio, skills, otp } = await request.json();

        if (!email || !otp) {
            return NextResponse.json({ error: "Email and OTP are required" }, { status: 400 });
        }

        // 1. Verify the OTP
        const otpRecord = await OTP.findOne({ email });

        if (!otpRecord) {
            return NextResponse.json({ error: "OTP expired or not found. Please request a new one." }, { status: 400 });
        }

        if (otpRecord.otp !== otp) {
            return NextResponse.json({ error: "Invalid OTP" }, { status: 400 });
        }

        // 2. Check if a user with this email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ error: "User with this email already exists" }, { status: 400 });
        }

        // 3. Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Save the new user to MongoDB
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            experienceLevel,
            bio,
            skills,
            hasCompletedOnboarding: false,
        });

        // 5. Delete the OTP record so it can't be reused
        await OTP.deleteOne({ email });

        // 6. Send Welcome Email
        await sendEmail({
            to: email,
            type: 'welcome',
            data: { name }
        });

        return NextResponse.json({ message: "User created successfully", user: newUser }, { status: 201 });

    } catch (error: any) {
        console.error("Signup Error:", error);
        return NextResponse.json({ error: "Signup failed", details: error.message }, { status: 500 });
    }
}
