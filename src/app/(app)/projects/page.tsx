import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/lib/db";
import Project from "@/models/Project";
import MyProjectsClient from "@/components/projects/MyProjectsClient";
import React from 'react';

export const dynamic = 'force-dynamic';

export default async function MyProjectsPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/auth/signin");
  }

  // @ts-ignore
  const userId = session.user.id || session.user._id;

  await connectDB();

  // Parallel Fetch: efficient indexed queries
  const [createdProjects, joinedProjects] = await Promise.all([
    Project.find({ owner: userId })
      .populate('owner', 'name avatarUrl email') // Populate owner for card display
      .lean(),
    Project.find({
      'team.user': userId,
      owner: { $ne: userId } // Exclude projects I own even if I'm in team (safeguard)
    })
      .populate('owner', 'name avatarUrl email')
      .lean()
  ]);

  const serialize = (obj: any) => JSON.parse(JSON.stringify(obj));

  return (
    <MyProjectsClient
      createdProjects={serialize(createdProjects)}
      joinedProjects={serialize(joinedProjects)}
      userName={session.user.name || "User"}
    />
  );
}
