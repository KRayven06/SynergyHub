import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../src/models/User.js";
import Project from "../src/models/Project.js";
import Task from "../src/models/Task.js";
import Request from "../src/models/Request.js";
import ConnectionRequest from "../src/models/ConnectionRequest.js";

dotenv.config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
}

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // 1. Get the current user
    const currentUser = await User.findOne().sort({ createdAt: -1 });
    if (!currentUser) {
      throw new Error("No user found in the database. Please sign up in the UI first.");
    }
    console.log(`👤 Found primary user: ${currentUser.name} (${currentUser.email})`);

    // --- CLEANUP ---
    console.log("🧹 Cleaning up old mock data...");
    // Only delete mock users and their associated data to not ruin the main user's data
    const mockUsers = await User.find({ email: { $regex: /@mock\.com$/ } });
    const mockUserIds = mockUsers.map(u => u._id);
    
    if (mockUserIds.length > 0) {
      await Project.deleteMany({ owner: { $in: mockUserIds } });
      await Task.deleteMany({ createdBy: { $in: mockUserIds } });
      await Request.deleteMany({ $or: [{ applicant: { $in: mockUserIds } }, { owner: { $in: mockUserIds } }] });
      await ConnectionRequest.deleteMany({ $or: [{ sender: { $in: mockUserIds } }, { recipient: { $in: mockUserIds } }] });
      await User.deleteMany({ email: { $regex: /@mock\.com$/ } });
    }

    // --- 2. CREATE MOCK USERS ---
    console.log("👥 Creating Mock Users...");
    
    // Hash password properly so you can actually log in as them!
    const bcrypt = await import("bcryptjs");
    const hashedPassword = await bcrypt.default.hash("password123", 10);

    const mockUserData = [
      {
        name: "Alice Designer",
        email: "alice@mock.com",
        password: hashedPassword,
        jobTitle: "UI/UX Designer",
        bio: "I love making things look beautiful and user-friendly.",
        skills: [{ name: "Figma", level: "Expert" }, { name: "Tailwind", level: "Intermediate" }],
        hasCompletedOnboarding: true,
      },
      {
        name: "Bob Backend",
        email: "bob@mock.com",
        password: hashedPassword,
        jobTitle: "Backend Engineer",
        bio: "Node.js and databases are my jam. Let's build scalable APIs.",
        skills: [{ name: "Node.js", level: "Expert" }, { name: "MongoDB", level: "Expert" }],
        hasCompletedOnboarding: true,
      },
      {
        name: "Charlie DevOps",
        email: "charlie@mock.com",
        password: hashedPassword,
        jobTitle: "DevOps Engineer",
        bio: "Docker, Kubernetes, AWS. I keep the servers running.",
        skills: [{ name: "AWS", level: "Advanced" }, { name: "Docker", level: "Advanced" }],
        hasCompletedOnboarding: true,
      },
      {
        name: "Diana Mobile",
        email: "diana@mock.com",
        password: hashedPassword,
        jobTitle: "Mobile Developer",
        bio: "React Native and Flutter enthusiast.",
        skills: [{ name: "Flutter", level: "Expert" }, { name: "React Native", level: "Intermediate" }],
        hasCompletedOnboarding: true,
      }
    ];

    const createdMockUsers = await User.insertMany(mockUserData);
    const alice = createdMockUsers[0];
    const bob = createdMockUsers[1];
    const charlie = createdMockUsers[2];
    const diana = createdMockUsers[3];

    // --- 3. CREATE PROJECTS ---
    console.log("🚀 Creating Projects...");
    const projectData = [
      // Owned by Current User
      {
        title: "SynergyHub V2",
        description: "Building the next generation collaboration platform.",
        type: "Startup",
        timeCommitment: "Full-time",
        teamSize: 4,
        techStack: ["Next.js", "MongoDB", "Tailwind"],
        owner: currentUser._id,
        team: [{ user: currentUser._id, role: 'Owner' }]
      },
      {
        title: "AI Code Assistant",
        description: "An AI tool that writes code for you based on voice commands.",
        type: "Hackathon",
        timeCommitment: "Part-time",
        teamSize: 2,
        techStack: ["Python", "OpenAI"],
        owner: currentUser._id,
        team: [{ user: currentUser._id, role: 'Owner' }]
      },
      // Owned by Mock Users
      {
        title: "E-Commerce Mobile App",
        description: "A fast and responsive mobile app for a local business.",
        type: "Freelance",
        timeCommitment: "Flexible",
        teamSize: 3,
        techStack: ["Flutter", "Firebase"],
        owner: diana._id,
        team: [{ user: diana._id, role: 'Owner' }, { user: currentUser._id, role: 'Member' }] // User is a member!
      },
      {
        title: "Microservices Architecture Template",
        description: "Open source boilerplate for scalable backend systems.",
        type: "Open Source",
        timeCommitment: "Flexible",
        teamSize: 5,
        techStack: ["Docker", "Node.js", "Kubernetes"],
        owner: charlie._id,
        team: [{ user: charlie._id, role: 'Owner' }]
      }
    ];

    const createdProjects = await Project.insertMany(projectData);
    const synergyHub = createdProjects[0];
    const aiAssistant = createdProjects[1];
    const ecommerce = createdProjects[2];

    // Update User's projectsJoined count
    await User.findByIdAndUpdate(currentUser._id, { $inc: { projectsJoined: 3 } }); // Owns 2, Member of 1

    // --- 4. CREATE TASKS ---
    console.log("📝 Creating Tasks...");
    const taskData = [
      { project: synergyHub._id, title: "Design Landing Page", description: "Create wireframes in Figma", status: "todo", priority: "high", color: "purple", createdBy: currentUser._id, assignedTo: currentUser._id },
      { project: synergyHub._id, title: "Setup Database", description: "Configure MongoDB Atlas", status: "done", priority: "high", color: "blue", createdBy: currentUser._id, assignedTo: currentUser._id },
      { project: synergyHub._id, title: "Implement Authentication", description: "Use NextAuth.js", status: "in-progress", priority: "medium", color: "yellow", createdBy: currentUser._id, assignedTo: currentUser._id },
      { project: aiAssistant._id, title: "Train Model", description: "Gather dataset and train", status: "todo", priority: "high", color: "red", createdBy: currentUser._id, assignedTo: currentUser._id },
      { project: ecommerce._id, title: "Build Cart UI", description: "Flutter cart component", status: "in-progress", priority: "medium", color: "green", createdBy: diana._id, assignedTo: currentUser._id }, // Assigned to User
    ];

    await Task.insertMany(taskData);

    // --- 5. CREATE REQUESTS & CONNECTIONS ---
    console.log("🤝 Creating Connections & Requests...");
    
    // Connection Requests
    await ConnectionRequest.create([
      { sender: alice._id, recipient: currentUser._id, status: "pending" }, // Alice wants to connect with User
      { sender: bob._id, recipient: currentUser._id, status: "pending" },   // Bob wants to connect with User
      { sender: currentUser._id, recipient: charlie._id, status: "pending" } // User wants to connect with Charlie
    ]);

    // Project Applications
    await Request.create([
      { project: synergyHub._id, applicant: alice._id, owner: currentUser._id, status: "pending", message: "I would love to design this!" },
      { project: synergyHub._id, applicant: bob._id, owner: currentUser._id, status: "pending", message: "I can help with the backend APIs." },
      { project: createdProjects[3]._id, applicant: currentUser._id, owner: charlie._id, status: "pending", message: "I want to contribute to this open source project!" }
    ]);

    console.log("🎉 Seeding Complete! Data is ready.");
    process.exit(0);

  } catch (error) {
    console.error("❌ Seeding Error:", error);
    process.exit(1);
  }
}

seed();
