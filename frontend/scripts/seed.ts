// @ts-nocheck
import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../src/models/User.js";
import Project from "../src/models/Project.js";
import Task from "../src/models/Task.js";
import Request from "../src/models/Request.js";
import ConnectionRequest from "../src/models/ConnectionRequest.js";
import Notification from "../src/models/Notification.js";
import Message from "../src/models/Message.js";
import DirectMessage from "../src/models/DirectMessage.js";
import OTP from "../src/models/OTP.js";

dotenv.config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
}

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // 1. Get the current user (if any)
    const currentUser = await User.findOne({ email: { $not: /@mock\.com$/ } }).sort({ createdAt: -1 });
    if (!currentUser) {
      console.warn("⚠️ No non-mock user found in the database. Creating a default main user.");
    } else {
      console.log(`👤 Found primary user: ${currentUser.name} (${currentUser.email})`);
    }

    // --- CLEANUP ---
    console.log("🧹 Cleaning up old database...");
    
    // We are deleting EVERYTHING EXCEPT the main user (if exists)
    await Project.deleteMany({});
    await Task.deleteMany({});
    await Request.deleteMany({});
    await ConnectionRequest.deleteMany({});
    await Notification.deleteMany({});
    await Message.deleteMany({});
    await DirectMessage.deleteMany({});
    await OTP.deleteMany({});

    if (currentUser) {
        await User.deleteMany({ _id: { $ne: currentUser._id } });
    } else {
        await User.deleteMany({});
    }

    // --- 2. CREATE MOCK USERS ---
    console.log("👥 Creating Mock Users...");
    
    const bcrypt = await import("bcryptjs");
    const hashedPassword = await bcrypt.default.hash("password123", 10);

    const mockUserData = [
      {
        name: "Alice Designer", email: "alice@mock.com", password: hashedPassword,
        jobTitle: "Lead UI/UX Designer",
        bio: "Passionate about creating intuitive, beautiful, and accessible user interfaces. With 5 years of experience designing for SaaS and consumer apps, I love turning complex problems into elegant solutions.",
        skills: [{ name: "Figma", level: "Expert" }, { name: "Tailwind CSS", level: "Advanced" }, { name: "Adobe XD", level: "Advanced" }],
        experienceLevel: "Senior", availability: "Full-time", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=1", image: "https://i.pravatar.cc/150?u=1",
        socialLinks: { github: "https://github.com/alice-design", linkedin: "https://linkedin.com/in/alice-designer", portfolio: "https://alicedesign.com" },
        preferences: { projectInvites: true, newMatches: true, marketing: false }
      },
      {
        name: "Bob Backend", email: "bob@mock.com", password: hashedPassword,
        jobTitle: "Senior Backend Engineer",
        bio: "I specialize in building scalable, resilient microservices and distributed systems. Heavily focused on Node.js, Go, and PostgreSQL. Open source contributor.",
        skills: [{ name: "Node.js", level: "Expert" }, { name: "MongoDB", level: "Expert" }, { name: "PostgreSQL", level: "Advanced" }, { name: "Go", level: "Intermediate" }],
        experienceLevel: "Senior", availability: "Part-time", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=2", image: "https://i.pravatar.cc/150?u=2",
        socialLinks: { github: "https://github.com/bob-backend", linkedin: "https://linkedin.com/in/bob-backend", portfolio: "https://bobbackend.dev" },
        preferences: { projectInvites: true, newMatches: true, marketing: true }
      },
      {
        name: "Charlie DevOps", email: "charlie@mock.com", password: hashedPassword,
        jobTitle: "DevOps & SRE",
        bio: "Automating all the things! I keep infrastructure running smoothly and help teams deploy faster and safer. Certified AWS Solutions Architect.",
        skills: [{ name: "AWS", level: "Expert" }, { name: "Docker", level: "Expert" }, { name: "Kubernetes", level: "Advanced" }, { name: "Terraform", level: "Advanced" }],
        experienceLevel: "Senior", availability: "Full-time", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=3", image: "https://i.pravatar.cc/150?u=3",
        socialLinks: { github: "https://github.com/charlie-ops", linkedin: "https://linkedin.com/in/charlie-ops", portfolio: "" },
        preferences: { projectInvites: false, newMatches: true, marketing: false }
      },
      {
        name: "Diana Mobile", email: "diana@mock.com", password: hashedPassword,
        jobTitle: "Lead Mobile Developer",
        bio: "Building cross-platform magic with Flutter and React Native. I enjoy creating pixel-perfect apps with smooth animations.",
        skills: [{ name: "Flutter", level: "Expert" }, { name: "React Native", level: "Advanced" }, { name: "Swift", level: "Intermediate" }],
        experienceLevel: "Mid-level", availability: "Flexible", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=4", image: "https://i.pravatar.cc/150?u=4",
        socialLinks: { github: "https://github.com/diana-mobile", linkedin: "https://linkedin.com/in/diana-mobile", portfolio: "https://dianamobile.dev" },
        preferences: { projectInvites: true, newMatches: true, marketing: false }
      },
      {
        name: "Eve Frontend", email: "eve@mock.com", password: hashedPassword,
        jobTitle: "Frontend Architect",
        bio: "React and Next.js specialist. I care deeply about web performance, accessibility, and clean architecture.",
        skills: [{ name: "React", level: "Expert" }, { name: "Next.js", level: "Expert" }, { name: "TypeScript", level: "Expert" }, { name: "GraphQL", level: "Advanced" }],
        experienceLevel: "Senior", availability: "Full-time", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=5", image: "https://i.pravatar.cc/150?u=5",
        socialLinks: { github: "https://github.com/eve-frontend", linkedin: "https://linkedin.com/in/eve-frontend", portfolio: "https://evefrontend.io" },
        preferences: { projectInvites: true, newMatches: true, marketing: false }
      },
      {
        name: "Frank Data", email: "frank@mock.com", password: hashedPassword,
        jobTitle: "Data Scientist",
        bio: "Extracting insights from data. I build predictive models and machine learning pipelines using Python and TensorFlow.",
        skills: [{ name: "Python", level: "Expert" }, { name: "TensorFlow", level: "Advanced" }, { name: "SQL", level: "Expert" }, { name: "Pandas", level: "Expert" }],
        experienceLevel: "Mid-level", availability: "Flexible", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=6", image: "https://i.pravatar.cc/150?u=6",
        socialLinks: { github: "https://github.com/frank-data", linkedin: "https://linkedin.com/in/frank-data", portfolio: "" },
        preferences: { projectInvites: true, newMatches: false, marketing: false }
      },
      {
        name: "Grace PM", email: "grace@mock.com", password: hashedPassword,
        jobTitle: "Product Manager",
        bio: "I bridge the gap between user needs and technical execution. Focused on agile methodologies and delivering real value.",
        skills: [{ name: "Agile", level: "Expert" }, { name: "Scrum", level: "Expert" }, { name: "Jira", level: "Advanced" }, { name: "Product Strategy", level: "Expert" }],
        experienceLevel: "Senior", availability: "Full-time", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=7", image: "https://i.pravatar.cc/150?u=7",
        socialLinks: { github: "", linkedin: "https://linkedin.com/in/grace-pm", portfolio: "https://grace-pm.com" },
        preferences: { projectInvites: true, newMatches: true, marketing: true }
      },
      {
        name: "Hank Security", email: "hank@mock.com", password: hashedPassword,
        jobTitle: "Cybersecurity Analyst",
        bio: "Securing systems against modern threats. I conduct penetration testing and audits for web and cloud applications.",
        skills: [{ name: "Cybersecurity", level: "Expert" }, { name: "Pen Testing", level: "Advanced" }, { name: "Network Security", level: "Advanced" }],
        experienceLevel: "Senior", availability: "Part-time", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=8", image: "https://i.pravatar.cc/150?u=8",
        socialLinks: { github: "https://github.com/hank-sec", linkedin: "https://linkedin.com/in/hank-sec", portfolio: "" },
        preferences: { projectInvites: false, newMatches: false, marketing: false }
      },
      {
        name: "Ivy QA", email: "ivy@mock.com", password: hashedPassword,
        jobTitle: "QA Automation Engineer",
        bio: "My goal is zero bugs in production. I write comprehensive end-to-end and integration tests to ensure software quality.",
        skills: [{ name: "Selenium", level: "Expert" }, { name: "Cypress", level: "Expert" }, { name: "Jest", level: "Advanced" }],
        experienceLevel: "Mid-level", availability: "Full-time", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=9", image: "https://i.pravatar.cc/150?u=9",
        socialLinks: { github: "https://github.com/ivy-qa", linkedin: "https://linkedin.com/in/ivy-qa", portfolio: "" },
        preferences: { projectInvites: true, newMatches: true, marketing: false }
      },
      {
        name: "Jack Fullstack", email: "jack@mock.com", password: hashedPassword,
        jobTitle: "Full Stack Developer",
        bio: "Jack of all trades! I love building end-to-end applications from the database all the way up to the UI.",
        skills: [{ name: "React", level: "Advanced" }, { name: "Node.js", level: "Advanced" }, { name: "Express", level: "Intermediate" }, { name: "MongoDB", level: "Intermediate" }],
        experienceLevel: "Mid-level", availability: "Flexible", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=10", image: "https://i.pravatar.cc/150?u=10",
        socialLinks: { github: "https://github.com/jack-fullstack", linkedin: "https://linkedin.com/in/jack-fullstack", portfolio: "https://jackfullstack.dev" },
        preferences: { projectInvites: true, newMatches: true, marketing: false }
      },
      {
        name: "Karen AI", email: "karen@mock.com", password: hashedPassword,
        jobTitle: "AI Researcher",
        bio: "Exploring the boundaries of generative AI and LLMs. I actively research and implement cutting-edge AI architectures.",
        skills: [{ name: "PyTorch", level: "Expert" }, { name: "NLP", level: "Expert" }, { name: "Transformers", level: "Advanced" }],
        experienceLevel: "Senior", availability: "Part-time", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=11", image: "https://i.pravatar.cc/150?u=11",
        socialLinks: { github: "https://github.com/karen-ai", linkedin: "https://linkedin.com/in/karen-ai", portfolio: "https://karenai.xyz" },
        preferences: { projectInvites: true, newMatches: true, marketing: false }
      },
      {
        name: "Leo Marketing", email: "leo@mock.com", password: hashedPassword,
        jobTitle: "Growth Hacker",
        bio: "I help startups acquire their first 10,000 users. Focused on SEO, content marketing, and viral growth loops.",
        skills: [{ name: "SEO", level: "Expert" }, { name: "Google Ads", level: "Advanced" }, { name: "Analytics", level: "Advanced" }],
        experienceLevel: "Mid-level", availability: "Full-time", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=12", image: "https://i.pravatar.cc/150?u=12",
        socialLinks: { github: "", linkedin: "https://linkedin.com/in/leo-marketing", portfolio: "https://leogrowth.com" },
        preferences: { projectInvites: true, newMatches: true, marketing: true }
      },
      {
        name: "Mia Content", email: "mia@mock.com", password: hashedPassword,
        jobTitle: "Content Strategist",
        bio: "Words matter. I craft compelling narratives, UX copy, and marketing material that resonates with users.",
        skills: [{ name: "Copywriting", level: "Expert" }, { name: "UX Writing", level: "Advanced" }, { name: "Content Strategy", level: "Expert" }],
        experienceLevel: "Mid-level", availability: "Flexible", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=13", image: "https://i.pravatar.cc/150?u=13",
        socialLinks: { github: "", linkedin: "https://linkedin.com/in/mia-content", portfolio: "https://miacontent.com" },
        preferences: { projectInvites: true, newMatches: true, marketing: false }
      },
      {
        name: "Noah Blockchain", email: "noah@mock.com", password: hashedPassword,
        jobTitle: "Web3 Developer",
        bio: "Building decentralized finance (DeFi) protocols and NFT platforms. Passionate about trustless systems.",
        skills: [{ name: "Solidity", level: "Expert" }, { name: "Ethereum", level: "Advanced" }, { name: "Web3.js", level: "Intermediate" }],
        experienceLevel: "Senior", availability: "Part-time", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=14", image: "https://i.pravatar.cc/150?u=14",
        socialLinks: { github: "https://github.com/noah-web3", linkedin: "https://linkedin.com/in/noah-web3", portfolio: "https://noahblockchain.dev" },
        preferences: { projectInvites: true, newMatches: true, marketing: false }
      },
      {
        name: "Olivia Cloud", email: "olivia@mock.com", password: hashedPassword,
        jobTitle: "Cloud Architect",
        bio: "Designing highly available, scalable, and secure cloud architectures for enterprise clients.",
        skills: [{ name: "GCP", level: "Expert" }, { name: "AWS", level: "Advanced" }, { name: "Cloud Architecture", level: "Expert" }],
        experienceLevel: "Senior", availability: "Full-time", hasCompletedOnboarding: true,
        avatarUrl: "https://i.pravatar.cc/150?u=15", image: "https://i.pravatar.cc/150?u=15",
        socialLinks: { github: "https://github.com/olivia-cloud", linkedin: "https://linkedin.com/in/olivia-cloud", portfolio: "" },
        preferences: { projectInvites: false, newMatches: true, marketing: false }
      },
    ];

    const users = await User.insertMany(mockUserData);
    console.log(`✅ Created ${users.length} mock users`);

    // Ensure we have a main user reference
    let mainUser = currentUser;
    if (!mainUser) {
        mainUser = users[0];
    }

    // --- 3. CREATE PROJECTS ---
    console.log("🚀 Creating Projects...");
    const projectData = [
      { title: "SynergyHub V2", description: "Building the next generation collaboration platform. We need frontend, backend, and design expertise.", type: "Startup", timeCommitment: "Full-time", teamSize: 5, techStack: ["Next.js", "MongoDB", "Tailwind"], owner: mainUser._id, team: [{ user: mainUser._id, role: 'Owner' }, { user: users[0]._id, role: 'Designer' }, { user: users[1]._id, role: 'Backend' }, { user: users[4]._id, role: 'Frontend' }], githubLink: "https://github.com/synergyhub/v2" },
      { title: "AI Code Assistant", description: "An AI tool that writes code for you based on voice commands. Looking for AI researchers and fullstack devs.", type: "Hackathon", timeCommitment: "Part-time", teamSize: 3, techStack: ["Python", "OpenAI", "React"], owner: users[10]._id, team: [{ user: users[10]._id, role: 'Owner' }, { user: mainUser._id, role: 'Fullstack' }, { user: users[5]._id, role: 'Data Science' }], githubLink: "https://github.com/ai-code-assist/core" },
      { title: "E-Commerce Mobile App", description: "A fast and responsive mobile app for a local business. Needs UI/UX and mobile development.", type: "Freelance", timeCommitment: "Flexible", teamSize: 4, techStack: ["Flutter", "Firebase"], owner: users[3]._id, team: [{ user: users[3]._id, role: 'Owner' }, { user: users[0]._id, role: 'UI/UX' }, { user: users[8]._id, role: 'QA' }] },
      { title: "Microservices Architecture Template", description: "Open source boilerplate for scalable backend systems. Perfect for learning Docker and Kubernetes.", type: "Open Source", timeCommitment: "Flexible", teamSize: 5, techStack: ["Docker", "Node.js", "Kubernetes"], owner: users[2]._id, team: [{ user: users[2]._id, role: 'Owner' }, { user: users[1]._id, role: 'Backend' }, { user: users[7]._id, role: 'Security' }], githubLink: "https://github.com/microservices-template" },
      { title: "Defi Exchange", description: "Decentralized crypto trading platform. High security requirements.", type: "Startup", timeCommitment: "Full-time", teamSize: 6, techStack: ["Solidity", "React", "Node.js"], owner: users[13]._id, team: [{ user: users[13]._id, role: 'Owner' }, { user: users[4]._id, role: 'Frontend' }, { user: mainUser._id, role: 'Backend' }] },
      { title: "Marketing Automation SaaS", description: "Email and SMS marketing sequences. Need a growth hacker and fullstack dev.", type: "Startup", timeCommitment: "Full-time", teamSize: 4, techStack: ["Vue", "Ruby on Rails"], owner: users[6]._id, team: [{ user: users[6]._id, role: 'Owner' }, { user: users[11]._id, role: 'Marketing' }, { user: users[9]._id, role: 'Fullstack' }] },
      { title: "Healthcare Analytics Dashboard", description: "Visualizing patient data securely.", type: "Freelance", timeCommitment: "Part-time", teamSize: 3, techStack: ["Python", "React", "PostgreSQL"], owner: users[5]._id, team: [{ user: users[5]._id, role: 'Owner' }, { user: users[4]._id, role: 'Frontend' }] },
      { title: "Smart Home IoT Hub", description: "Centralized control for smart devices. Hardware and software integration.", type: "Startup", timeCommitment: "Full-time", teamSize: 5, techStack: ["C++", "Python", "AWS"], owner: users[14]._id, team: [{ user: users[14]._id, role: 'Owner' }, { user: users[2]._id, role: 'DevOps' }, { user: users[8]._id, role: 'QA' }] },
      { title: "Indie Game Studio Web portal", description: "Community and marketplace for our games.", type: "Personal", timeCommitment: "Flexible", teamSize: 3, techStack: ["Next.js", "Stripe"], owner: mainUser._id, team: [{ user: mainUser._id, role: 'Owner' }, { user: users[0]._id, role: 'Design' }], githubLink: "https://github.com/indie-game-studio" },
      { title: "AI Image Generator", description: "Generate assets for marketing using custom diffusion models.", type: "Hackathon", timeCommitment: "Part-time", teamSize: 3, techStack: ["Python", "PyTorch"], owner: users[10]._id, team: [{ user: users[10]._id, role: 'Owner' }, { user: users[5]._id, role: 'Data' }] },
    ];

    const projects = await Project.insertMany(projectData);
    console.log(`✅ Created ${projects.length} projects`);

    // Update User's projectsJoined count
    // Compute joined counts
    const joinedCounts = new Map();
    projects.forEach(p => {
        p.team.forEach(t => {
            const uid = t.user.toString();
            joinedCounts.set(uid, (joinedCounts.get(uid) || 0) + 1);
        });
    });

    for (const [uid, count] of joinedCounts.entries()) {
        await User.findByIdAndUpdate(uid, { projectsJoined: count });
    }

    // --- 4. CREATE TASKS ---
    console.log("📝 Creating Tasks...");
    const taskData = [];
    
    // Generate tasks for each project
    projects.forEach(p => {
        const teamMembers = p.team.map(t => t.user);
        const ownerId = p.owner;
        
        // Add 3-5 tasks per project
        const numTasks = Math.floor(Math.random() * 3) + 3;
        for (let i = 0; i < numTasks; i++) {
            const statuses = ["todo", "in-progress", "done"];
            const priorities = ["low", "medium", "high"];
            
            taskData.push({
                project: p._id,
                title: `${p.title} - Task ${i + 1}`,
                description: `Complete the ${i + 1}th objective for ${p.title}. Ensure it meets all the requirements and is well tested.`,
                status: statuses[Math.floor(Math.random() * statuses.length)],
                priority: priorities[Math.floor(Math.random() * priorities.length)],
                createdBy: ownerId,
                assignedTo: teamMembers[Math.floor(Math.random() * teamMembers.length)]
            });
        }
    });

    await Task.insertMany(taskData);
    console.log(`✅ Created ${taskData.length} tasks`);

    // --- 5. CREATE REQUESTS & CONNECTIONS ---
    console.log("🤝 Creating Connections & Requests...");
    
    const connectionsToCreate = [];
    
    // Connect everyone heavily
    for (let i = 0; i < users.length; i++) {
        for (let j = i + 1; j < users.length; j++) {
            // 60% chance of being connected
            if (Math.random() < 0.6) {
                connectionsToCreate.push({ sender: users[i]._id, recipient: users[j]._id, status: "accepted" });
            }
        }
    }
    
    // Connect main user to almost ALL mock users to make the network tab rich
    for (let i = 0; i < users.length; i++) {
        if (users[i]._id.toString() !== mainUser._id.toString()) {
            if (Math.random() < 0.8) { // 80% chance
                 connectionsToCreate.push({ sender: mainUser._id, recipient: users[i]._id, status: "accepted" });
                 // also add reverse so it works reliably depending on how backend queries it
                 connectionsToCreate.push({ sender: users[i]._id, recipient: mainUser._id, status: "accepted" });
            } else { // 20% pending request
                 connectionsToCreate.push({ sender: users[i]._id, recipient: mainUser._id, status: "pending" });
            }
        }
    }
    
    // Remove duplicates to prevent Mongo unique index error on (sender, recipient)
    const uniqueConns = [];
    const seen = new Set();
    connectionsToCreate.forEach(c => {
        const key = `${c.sender}-${c.recipient}`;
        if (!seen.has(key)) {
            seen.add(key);
            uniqueConns.push(c);
        }
    });

    await ConnectionRequest.insertMany(uniqueConns);
    console.log(`✅ Created ${uniqueConns.length} connections`);

    // Project Applications (Requests)
    const requestsToCreate = [];
    
    projects.forEach(p => {
        // Some users want to join this project
        const applicants = users.filter(u => !p.team.some(t => t.user.toString() === u._id.toString())).sort(() => 0.5 - Math.random()).slice(0, 3);
        
        applicants.forEach(a => {
             requestsToCreate.push({
                 project: p._id,
                 applicant: a._id,
                 owner: p.owner,
                 status: "pending",
                 message: `I'd love to contribute to ${p.title}! I have the exact skills you're looking for.`
             });
        });
    });

    await Request.insertMany(requestsToCreate);
    console.log(`✅ Created ${requestsToCreate.length} project applications`);

    console.log("🎉 DB Reset and Seeding Complete! Data is ready.");
    process.exit(0);

  } catch (error) {
    console.error("❌ Seeding Error:", error);
    process.exit(1);
  }
}

seed();
