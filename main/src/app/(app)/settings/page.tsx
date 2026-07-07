'use client';

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Bell, Shield, Palette, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { signOut, useSession } from "../../../../node_modules/next-auth/react";
import { useUser } from "@/contexts/UserContext";
import { useTheme } from "next-themes";
import { GlassCard } from "@/components/ui/glass-card";

export default function SettingsPage() {
  const { user } = useUser();
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isOAuthUser, setIsOAuthUser] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: ""
  });

  const [preferences, setPreferences] = useState({
    projectInvites: true,
    newMatches: true,
    marketing: false
  });

  // Fetch initial preferences and check OAuth status
  useEffect(() => {
    if (user && (user as any).preferences) {
      setPreferences((user as any).preferences);
    }

    // Check if user signed up with OAuth by checking if they have a password
    const checkOAuthStatus = async () => {
      try {
        const res = await fetch('/api/users/check-password');
        if (res.ok) {
          const data = await res.json();
          setIsOAuthUser(!data.hasPassword); // If no password, they're OAuth only
        }
      } catch (error) {
        console.error('Error checking OAuth status:', error);
        // Fallback: check provider field
        if (user && (user as any).provider === 'google') {
          setIsOAuthUser(true);
        }
      }
    };

    if (user) {
      checkOAuthStatus();
    }
  }, [user]);

  if (!mounted) return null;

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handlePreferenceChange = (key: keyof typeof preferences) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const updatePassword = async () => {
    if (passwords.new !== passwords.confirm) {
      toast.error("New passwords do not match");
      return;
    }
    if (passwords.new.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/users/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: isOAuthUser ? undefined : passwords.current,
          newPassword: passwords.new,
          isOAuthUser: isOAuthUser
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(isOAuthUser ? "Password set successfully! You can now log in with email and password." : "Password updated successfully");
      setPasswords({ current: "", new: "", confirm: "" });
      if (isOAuthUser) setIsOAuthUser(false); // User now has a password
    } catch (error: any) {
      toast.error(error.message || "Failed to update password");
    } finally {
      setIsLoading(false);
    }
  };

  const savePreferences = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/users/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences }),
      });

      if (!res.ok) throw new Error("Failed to save preferences");
      toast.success("Preferences saved");
    } catch (error) {
      toast.error("Failed to save preferences");
    } finally {
      setIsLoading(false);
    }
  };

  const deactivateAccount = async () => {
    if (!confirm("Are you sure you want to deactivate your account? You can reactivate it by logging in again.")) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/users/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: 'deactivate' })
      });
      if (!res.ok) throw new Error("Failed to deactivate");

      toast.success("Account deactivated. Logging out...");
      setTimeout(() => signOut({ callbackUrl: "/" }), 2000);
    } catch (error) {
      toast.error("Failed to deactivate account");
      setIsLoading(false);
    }
  };

  const deleteAccount = async () => {
    const confirmation = prompt("Type 'DELETE' to permanently delete your account. This cannot be undone.");
    if (confirmation !== "DELETE") return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/users/settings", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");

      toast.success("Account deleted. Goodbye.");
      setTimeout(() => signOut({ callbackUrl: "/" }), 2000);
    } catch (error) {
      toast.error("Failed to delete account");
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="font-headline text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-violet-400">Settings</h1>
        <p className="text-muted-foreground text-lg">Manage your account preferences, notifications, and security.</p>
      </div>

      <Tabs defaultValue="account" className="w-full">
        <TabsList className="grid w-full grid-cols-3 lg:w-[400px] bg-secondary/50 p-1 rounded-xl backdrop-blur-md border border-border/50">
          <TabsTrigger value="account" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Account</TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Notifications</TabsTrigger>
          <TabsTrigger value="appearance" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Appearance</TabsTrigger>
        </TabsList>

        {/* ACCOUNT TAB */}
        <TabsContent value="account" className="mt-8 space-y-6">
          <GlassCard noHover>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-primary" /> Security & Login</CardTitle>
              <CardDescription>Update your password and secure your account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {!isOAuthUser && (
                <>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Current Password</Label>
                      <Input
                        type="password"
                        name="current"
                        value={passwords.current}
                        onChange={handlePasswordChange}
                        placeholder="••••••••"
                        className="bg-secondary/30 border-border/50"
                      />
                    </div>
                  </div>
                  <Separator className="bg-border/50" />
                </>
              )}
              {isOAuthUser && (
                <div className="bg-primary/5 dark:bg-primary/10 border border-primary/20 dark:border-primary/30 rounded-lg p-4 mb-4">
                  <p className="text-sm text-foreground flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-primary" />
                    You signed in with Google. Set a password to enable manual login with your email.
                  </p>
                </div>
              )}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>New Password</Label>
                  <Input
                    type="password"
                    name="new"
                    value={passwords.new}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className="bg-secondary/30 border-border/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Confirm New Password</Label>
                  <Input
                    type="password"
                    name="confirm"
                    value={passwords.confirm}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className="bg-secondary/30 border-border/50"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t border-t-border/40 bg-secondary/10 px-6 py-4 flex justify-end">
              <Button onClick={updatePassword} disabled={isLoading} className="bg-primary hover:bg-primary/90">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {isOAuthUser ? "Set Password" : "Update Password"}
              </Button>
            </CardFooter>
          </GlassCard>


          <GlassCard className="border-red-500/20 bg-red-500/5 dark:bg-red-500/5" noHover>
            <CardHeader>
              <CardTitle className="text-red-600 dark:text-red-400 flex items-center gap-2"><AlertCircle className="h-5 w-5" /> Danger Zone</CardTitle>
              <CardDescription>Irreversible actions. Proceed with caution.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-yellow-500/20 rounded-xl bg-background/40">
                <div>
                  <p className="font-semibold text-foreground">Deactivate Account</p>
                  <p className="text-sm text-muted-foreground">Temporarily disable your account. You can reactivate it anytime.</p>
                </div>
                <Button
                  variant="outline"
                  onClick={deactivateAccount}
                  disabled={isLoading}
                  className="border-yellow-500/30 text-yellow-600 dark:text-yellow-500 hover:bg-yellow-500/10"
                >
                  Deactivate
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 border border-red-500/20 rounded-xl bg-background/40">
                <div>
                  <p className="font-semibold text-foreground">Delete Account</p>
                  <p className="text-sm text-muted-foreground">Permanently remove your account and all associated data.</p>
                </div>
                <Button
                  variant="destructive"
                  onClick={deleteAccount}
                  disabled={isLoading}
                >
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </GlassCard>
        </TabsContent>

        {/* NOTIFICATIONS TAB */}
        <TabsContent value="notifications" className="mt-8">
          <GlassCard noHover>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary" /> Email Preferences</CardTitle>
              <CardDescription>Choose exactly what you want to be notified about.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between space-x-2 p-4 rounded-lg hover:bg-secondary/30 transition-colors">
                <Label className="flex flex-col space-y-1 cursor-pointer">
                  <span className="font-medium">Project Invites</span>
                  <span className="font-normal text-sm text-muted-foreground">Receive emails when you are invited to a project.</span>
                </Label>
                <Switch
                  checked={preferences.projectInvites}
                  onCheckedChange={() => handlePreferenceChange('projectInvites')}
                />
              </div>
              <Separator className="bg-border/50" />
              <div className="flex items-center justify-between space-x-2 p-4 rounded-lg hover:bg-secondary/30 transition-colors">
                <Label className="flex flex-col space-y-1 cursor-pointer">
                  <span className="font-medium">New Matches</span>
                  <span className="font-normal text-sm text-muted-foreground">Weekly summary of new AI project matches.</span>
                </Label>
                <Switch
                  checked={preferences.newMatches}
                  onCheckedChange={() => handlePreferenceChange('newMatches')}
                />
              </div>
              <Separator className="bg-border/50" />
              <div className="flex items-center justify-between space-x-2 p-4 rounded-lg hover:bg-secondary/30 transition-colors">
                <Label className="flex flex-col space-y-1 cursor-pointer">
                  <span className="font-medium">Marketing & Tips</span>
                  <span className="font-normal text-sm text-muted-foreground">Receive updates about new features and best practices.</span>
                </Label>
                <Switch
                  checked={preferences.marketing}
                  onCheckedChange={() => handlePreferenceChange('marketing')}
                />
              </div>
            </CardContent>
            <CardFooter className="border-t border-border/40 bg-secondary/10 px-6 py-4 flex justify-end">
              <Button onClick={savePreferences} disabled={isLoading} className="bg-primary hover:bg-primary/90">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save Preferences
              </Button>
            </CardFooter>
          </GlassCard>
        </TabsContent>

        {/* APPEARANCE TAB */}
        <TabsContent value="appearance" className="mt-8">
          <GlassCard noHover>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Palette className="h-5 w-5 text-primary" /> Theme Preferences</CardTitle>
              <CardDescription>Customize the look and feel of the application.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base">Interface Theme</Label>
                  <span className="text-sm text-muted-foreground">Select your preferred color scheme</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* LIGHT */}
                  <div
                    onClick={() => setTheme('light')}
                    className={`h-28 rounded-xl border-2 flex items-center justify-center cursor-pointer transition-all ${theme === 'light' ? 'border-primary bg-secondary/80 ring-2 ring-primary/20' : 'border-border/50 bg-background/50 hover:bg-secondary/40 hover:border-border'}`}
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center">
                        <div className="h-4 w-4 bg-primary rounded-full" />
                      </div>
                      <span className={`text-sm font-semibold ${theme === 'light' ? 'text-primary' : 'text-foreground'}`}>Light</span>
                    </div>
                  </div>

                  {/* DARK */}
                  <div
                    onClick={() => setTheme('dark')}
                    className={`h-28 rounded-xl border-2 flex items-center justify-center cursor-pointer transition-all ${theme === 'dark' ? 'border-primary bg-secondary/80 ring-2 ring-primary/20' : 'border-border/50 bg-background/50 hover:bg-secondary/40 hover:border-border'}`}
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-slate-950 border border-slate-800 shadow-sm flex items-center justify-center">
                        <div className="h-4 w-4 bg-primary rounded-full" />
                      </div>
                      <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-primary' : 'text-foreground'}`}>Dark</span>
                    </div>
                  </div>

                  {/* SYSTEM */}
                  <div
                    onClick={() => setTheme('system')}
                    className={`h-28 rounded-xl border-2 flex items-center justify-center cursor-pointer transition-all ${theme === 'system' ? 'border-primary bg-secondary/80 ring-2 ring-primary/20' : 'border-border/50 bg-background/50 hover:bg-secondary/40 hover:border-border'}`}
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-white to-slate-950 border border-border shadow-sm flex items-center justify-center">
                        <div className="h-4 w-4 bg-primary rounded-full mix-blend-difference" />
                      </div>
                      <span className={`text-sm font-semibold ${theme === 'system' ? 'text-primary' : 'text-foreground'}`}>System</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </GlassCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}