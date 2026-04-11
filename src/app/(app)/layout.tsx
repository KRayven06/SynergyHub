'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupContent,
  useSidebar,
} from '@/components/ui/sidebar';
import { ModeToggle } from "@/components/mode-toggle";
import { Logo } from '@/components/logo';
import {
  LayoutDashboard,
  FolderKanban,
  Settings,
  LogOut,
  ArrowLeft,
  User,
  Users,
  ChevronsUpDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { GlobalSearch } from '@/components/GlobalSearch';
import { UserProvider, useUser } from '@/contexts/UserContext';

// ✅ Dynamic imports for better code splitting
import { NotificationBell, SynergyHelp } from '@/components/DynamicImports';

// Fallback data
import { demoUser } from '@/lib/data';

function AppLayoutMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isActive = (path: string) => pathname === path;

  const { state, toggleSidebar } = useSidebar();
  const { data: session } = useSession();
  const { user } = useUser();

  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  React.useEffect(() => {
    if (session?.user && (session.user as any).hasCompletedOnboarding === false) {
      router.push("/onboarding");
    }
  }, [session, router]);

  const handleLogout = React.useCallback(async () => {
    localStorage.removeItem("user");
    await signOut({ callbackUrl: "/" });
  }, []);

  // Memoize navigation items to prevent unnecessary re-renders
  const navItems = React.useMemo(() => [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/projects', label: 'My Projects', icon: FolderKanban },
    { href: '/network', label: 'Connections', icon: Users },
  ], []);

  const rootPages = ['/dashboard', '/projects', '/settings', '/profile', '/network'];
  const showBackButton = !rootPages.includes(pathname);

  // Prevent hydration mismatch for the Back button
  if (!isMounted) return null;

    return (
    <>
      <div className="fixed inset-0 bg-background -z-50" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-50/50 via-white to-white dark:from-slate-900 dark:via-[#0a0a0f] dark:to-black -z-50" style={{ willChange: 'transform', transform: 'translateZ(0)' }} />
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none -z-40" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-primary/20 blur-[120px] rounded-full opacity-20 pointer-events-none -z-40 animate-pulse-slow" style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }} />

      <Sidebar collapsible="icon" className="border-r border-border/50 dark:border-white/5 bg-sidebar/30 backdrop-blur-2xl will-change-transform">
        <SidebarHeader className="border-b border-border/50 dark:border-white/5 px-4 py-4 group-data-[collapsible=icon]:px-2 transition-[padding] duration-300 ease-in-out">
          <div className="flex w-full items-center justify-between group-data-[collapsible=icon]:justify-center transition-all duration-300">
            <div
              className="flex items-center gap-2 overflow-hidden transition-all duration-300 cursor-pointer"
              onClick={() => state === 'collapsed' && toggleSidebar()}
              title={state === 'collapsed' ? "Click to expand sidebar" : "SynergyHub AI"}
            >
              <Logo className="group-data-[collapsible=icon]:[&_span]:opacity-0 group-data-[collapsible=icon]:[&_span]:w-0 group-data-[collapsible=icon]:[&_span]:hidden transition-all duration-300" />
            </div>
            <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-all duration-300 ml-auto group-data-[collapsible=icon]:hidden group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:opacity-0" />
          </div>
        </SidebarHeader>

        <SidebarContent className="px-2 py-4">
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.href} className="mb-1">
                    <Link href={item.href}>
                      <SidebarMenuButton
                        isActive={isActive(item.href)}
                        tooltip={item.label}
                        className={`transition-all duration-300 px-4 py-3 h-auto group relative overflow-hidden ${isActive(item.href)
                          ? 'bg-primary/10 text-primary font-medium shadow-[0_0_20px_-10px_var(--primary)] border-r-2 border-primary'
                          : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                          }`}
                      >
                        {isActive(item.href) && (
                          <div className="absolute inset-0 bg-primary/5 blur-md" />
                        )}
                        <item.icon className={`h-5 w-5 relative z-10 shrink-0 ${isActive(item.href) ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground transition-colors'}`} />
                        <span className="text-sm relative z-10 whitespace-nowrap overflow-hidden transition-all duration-300 group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0">
                          {item.label}
                        </span>
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-3 border-t border-border/50 dark:border-white/5 bg-gradient-to-t from-muted/20 to-transparent">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground hover:bg-white/5 transition-colors border border-transparent hover:border-border/20 dark:hover:border-white/5 overflow-hidden cursor-pointer"
                  >
                    <Avatar className="h-9 w-9 rounded-lg border border-border/50 dark:border-white/10 ring-2 ring-transparent group-hover:ring-primary/20 transition-all shrink-0">
                      <AvatarImage src={user?.avatarUrl || user?.image || ''} alt={user?.name || ''} />
                      <AvatarFallback className="rounded-lg bg-primary/10 text-primary font-medium">
                        {user?.name ? user.name.charAt(0) : 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight ml-2 transition-all duration-300 group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0 overflow-hidden">
                      <span className="truncate font-semibold">{user?.name || 'User'}</span>
                      <span className="truncate text-xs text-muted-foreground">{user?.email || ''}</span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-4 text-muted-foreground shrink-0 transition-all duration-300 group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-64 rounded-2xl border-border/50 dark:border-white/10 bg-popover/95 dark:bg-black/95 backdrop-blur-xl shadow-2xl p-2"
                  side="bottom"
                  align="end"
                  sideOffset={8}
                >
                  <DropdownMenuLabel className="p-0 font-normal mb-2">
                    <Link
                      href="/profile"
                      className="flex items-center gap-3 px-3 py-2.5 text-left text-sm w-full hover:bg-primary/5 dark:hover:bg-white/5 rounded-xl transition-all duration-200 group"
                    >
                      <Avatar className="h-12 w-12 rounded-xl border-2 border-border/50 dark:border-white/10 shadow-sm">
                        <AvatarImage src={user?.avatarUrl || user?.image || ''} alt={user?.name || ''} className="object-cover" />
                        <AvatarFallback className="rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-bold">
                          {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <span className="truncate font-semibold text-base block">{user?.name || 'User'}</span>
                        <span className="truncate text-xs text-muted-foreground block">{user?.email || ''}</span>
                        {(user as any)?.projectsJoined !== undefined && (
                          <span className="text-[10px] text-muted-foreground mt-1 block">
                            {(user as any).projectsJoined} projects • {(user as any).contributions || 0} contributions
                          </span>
                        )}
                      </div>
                    </Link>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border/50 dark:bg-white/10 my-2" />
                  <DropdownMenuItem asChild className="cursor-pointer focus:bg-primary/10 focus:text-primary rounded-lg px-3 py-2.5 transition-all">
                    <Link href="/profile" className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-primary/10">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-medium">View Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer focus:bg-primary/10 focus:text-primary rounded-lg px-3 py-2.5 transition-all">
                    <Link href="/settings" className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-primary/10">
                        <Settings className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-medium">Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border/50 dark:bg-white/10 my-2" />

                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 dark:text-red-400 focus:text-red-700 dark:focus:text-red-400 focus:bg-red-50 dark:focus:bg-red-950/30 rounded-lg px-3 py-2.5 transition-all">
                    <div className="flex items-center gap-3 w-full">
                      <div className="p-1.5 rounded-lg bg-red-100 dark:bg-red-950/50">
                        <LogOut className="h-4 w-4" />
                      </div>
                      <span className="font-medium">Log out</span>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="bg-transparent">
        <header className="flex h-16 items-center gap-4 border-b border-border/50 dark:border-white/5 bg-background/40 backdrop-blur-md px-4 md:px-6 sticky top-0 z-30 transition-all">

          {showBackButton && (
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 pl-2 text-muted-foreground hover:text-foreground mr-2"
              onClick={() => router.back()}
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back</span>
            </Button>
          )}

          <div className="flex-1 flex items-center justify-center px-4">
            <GlobalSearch />
          </div>

          <div className="flex items-center gap-3">
            <ModeToggle />
            <NotificationBell />
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full animate-in fade-in-0 duration-700 slide-in-from-bottom-4">
          {children}
        </main>
      </SidebarInset>

      <SynergyHelp />
    </>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <SidebarProvider>
        <AppLayoutMain>{children}</AppLayoutMain>
      </SidebarProvider>
    </UserProvider>
  );
}