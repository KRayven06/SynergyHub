import connectDB from "@/lib/db";
import User from "@/models/User";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sendEmail } from "@/lib/mail";

export async function POST(request: Request) {
    try {
        // 1. Connect to the database
        await connectDB();

        // 2. Get the data the user typed
        const { name, email, password, experienceLevel, bio, skills } = await request.json();

        // 3. Check if a user with this email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ error: "User with this email already exists" }, { status: 400 });
        }

        // 4. Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 5. Save the new user to MongoDB
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            experienceLevel,
            bio,
            skills
        });

        // 6. Send Welcome Email (Async - don't await strictly if performance matters, but good to await for reliability here)
        await sendEmail({
            to: email,
            type: 'welcome',
            data: { name }
        });

        // 7. Send success message back to the frontend
        return NextResponse.json({ message: "User created successfully", user: newUser }, { status: 201 });

    } catch (error: any) {
        console.error("Signup Error:", error);
        return NextResponse.json({ error: "Signup failed", details: error.message }, { status: 500 });
    }
}
