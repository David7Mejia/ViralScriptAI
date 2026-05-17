"use client";

import * as React from "react";
import { Bot, Compass, FileText, FolderOpen, GalleryVerticalEnd, LayoutGrid, Search, Settings2, Users } from "lucide-react";

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar";
import { ModeToggle } from "@/components/ModeToggle";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Viralize AI",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
  ],
  navMain: [
    {
      title: "Research",
      url: "/dashboard/research",
      icon: Search,
      isActive: true,
      items: [
        {
          title: "Analyze Post",
          url: "/dashboard/research",
        },
        {
          title: "Discover",
          url: "/dashboard/discover",
        },
      ],
    },
    {
      title: "Creators",
      url: "/dashboard/creators",
      icon: Users,
      items: [
        {
          title: "All Creators",
          url: "/dashboard/creators",
        },
        {
          title: "Competitors",
          url: "/dashboard/creators?label=competitor",
        },
      ],
    },
    {
      title: "Videos",
      url: "/dashboard/videos",
      icon: LayoutGrid,
      items: [],
    },
    {
      title: "Channels",
      url: "/dashboard/channels",
      icon: Users,
      items: [],
    },
    {
      title: "Scripts",
      url: "/dashboard/scripts",
      icon: FileText,
      items: [],
    },
    {
      title: "Collections",
      url: "/dashboard/collections",
      icon: FolderOpen,
      items: [],
    },
    {
      title: "AI Chat",
      url: "/copilotkit",
      icon: Bot,
      items: [],
    },
    {
      title: "Settings",
      url: "/dashboard/settings",
      icon: Settings2,
      items: [
        {
          title: "General",
          url: "/dashboard/settings",
        },
        {
          title: "API Keys",
          url: "/dashboard/settings?tab=api-keys",
        },
      ],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <ModeToggle />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
