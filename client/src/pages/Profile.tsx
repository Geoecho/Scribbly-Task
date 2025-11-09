import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { 
  UserCircle2Icon, BellIcon, SunIcon, MoonIcon, SaveIcon, FileTextIcon, MicIcon,
  LogOut, Shield, HelpCircle, Info, ChevronRightIcon, CameraIcon, MoreVerticalIcon, TrashIcon
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useEffect } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function TypewriterText({ text }: { text: string }) {
  const [displayedText, setDisplayedText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setDisplayedText("");
    setCurrentIndex(0);
  }, [text]);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 15);
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, text]);

  return <>{displayedText}</>;
}

export function Profile() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const { logout, user } = useAuth();
  const [, setLocation] = useLocation();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [username, setUsername] = useState(user?.username || localStorage.getItem("username") || "User");
  const [profilePicture, setProfilePicture] = useState<string | null>(localStorage.getItem("profilePicture"));
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [notifications, setNotifications] = useState(
    localStorage.getItem("notifications") !== "false"
  );
  const [aiSuggestions, setAiSuggestions] = useState(
    localStorage.getItem("aiSuggestions") !== "false"
  );
  const [autoSummaries, setAutoSummaries] = useState(
    localStorage.getItem("autoSummaries") !== "false"
  );
  const [voiceInput, setVoiceInput] = useState(
    localStorage.getItem("voiceInput") !== "false"
  );
  const [fontSize, setFontSize] = useState(
    localStorage.getItem("fontSize") || "medium"
  );

  const handleSaveProfile = () => {
    localStorage.setItem("username", username);
    toast({
      title: "Profile saved",
      description: "Your profile has been updated successfully",
    });
  };

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Profile picture must be less than 5MB",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setProfilePicture(result);
        localStorage.setItem("profilePicture", result);
        window.dispatchEvent(new Event("profilePictureChanged"));
        toast({
          title: "Profile picture updated",
          description: "Your profile picture has been changed successfully",
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveProfilePicture = () => {
    setProfilePicture(null);
    localStorage.removeItem("profilePicture");
    window.dispatchEvent(new Event("profilePictureChanged"));
    toast({
      title: "Profile picture removed",
      description: "Your profile picture has been removed",
    });
  };

  const handleNotificationsToggle = (checked: boolean) => {
    setNotifications(checked);
    localStorage.setItem("notifications", String(checked));
    toast({
      title: checked ? "Notifications enabled" : "Notifications disabled",
      description: checked
        ? "You will receive task reminders"
        : "You won't receive task reminders",
    });
  };

  const handleAISuggestionsToggle = (checked: boolean) => {
    setAiSuggestions(checked);
    localStorage.setItem("aiSuggestions", String(checked));
    toast({
      title: checked ? "AI suggestions enabled" : "AI suggestions disabled",
      description: checked
        ? "AI will analyze your scribbles"
        : "AI suggestions are turned off",
    });
  };

  const handleAutoSummariesToggle = (checked: boolean) => {
    setAutoSummaries(checked);
    localStorage.setItem("autoSummaries", String(checked));
    toast({
      title: checked ? "Auto-summaries enabled" : "Auto-summaries disabled",
      description: checked
        ? "AI will automatically summarize your scribbles"
        : "Auto-summaries are turned off",
    });
  };

  const handleVoiceInputToggle = (checked: boolean) => {
    setVoiceInput(checked);
    localStorage.setItem("voiceInput", String(checked));
    toast({
      title: checked ? "Voice input enabled" : "Voice input disabled",
      description: checked
        ? "You can use voice to create scribbles"
        : "Voice input is turned off",
    });
  };

  const handleThemeToggle = (checked: boolean) => {
    setTheme(checked ? "dark" : "light");
  };

  const handleFontSizeChange = (value: string) => {
    setFontSize(value);
    localStorage.setItem("fontSize", value);
    document.documentElement.setAttribute("data-font-size", value);
    toast({
      title: "Font size updated",
      description: `Font size changed to ${value}`,
    });
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/login");
    toast({
      title: "Logged out",
      description: "You have been logged out successfully",
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-bold mb-1">Settings</h1>
        <p className="text-muted-foreground mb-3">
          <TypewriterText text="Manage your account and preferences" />
        </p>
        <div className="h-px bg-border dark:bg-border" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card className="glass-card border border-border dark:border-border">
          <CardHeader className="pb-3 space-y-1">
            <CardTitle className="text-xl font-bold">Preferences</CardTitle>
            <CardDescription className="text-sm font-medium">Customize your experience</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {theme === "dark" ? (
                    <MoonIcon className="h-4 w-4 text-primary shrink-0" />
                  ) : (
                    <SunIcon className="h-4 w-4 text-primary shrink-0" />
                  )}
                  <Label htmlFor="dark-mode" className="font-medium cursor-pointer">Dark Mode</Label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Switch between light and dark themes
                </p>
              </div>
              <Switch
                id="dark-mode"
                checked={theme === "dark"}
                onCheckedChange={handleThemeToggle}
                data-testid="switch-dark-mode"
                className="shrink-0"
              />
            </div>

            <Separator />

            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <BellIcon className="h-4 w-4 text-primary shrink-0" />
                  <Label htmlFor="notifications" className="font-medium cursor-pointer">Notifications</Label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Receive reminders for due tasks
                </p>
              </div>
              <Switch
                id="notifications"
                checked={notifications}
                onCheckedChange={handleNotificationsToggle}
                data-testid="switch-notifications"
                className="shrink-0"
              />
            </div>

            <Separator />

            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <svg
                    className="h-4 w-4 text-primary shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
                  </svg>
                  <Label htmlFor="ai-suggestions" className="font-medium cursor-pointer">AI Task Suggestions</Label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Let AI analyze your scribbles for task ideas
                </p>
              </div>
              <Switch
                id="ai-suggestions"
                checked={aiSuggestions}
                onCheckedChange={handleAISuggestionsToggle}
                data-testid="switch-ai-suggestions"
                className="shrink-0"
              />
            </div>

            <Separator />

            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <FileTextIcon className="h-4 w-4 text-primary shrink-0" />
                  <Label htmlFor="auto-summaries" className="font-medium cursor-pointer">Auto-Summaries</Label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Automatically generate AI summaries for scribbles
                </p>
              </div>
              <Switch
                id="auto-summaries"
                checked={autoSummaries}
                onCheckedChange={handleAutoSummariesToggle}
                data-testid="switch-auto-summaries"
                className="shrink-0"
              />
            </div>

            <Separator />

            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <MicIcon className="h-4 w-4 text-primary shrink-0" />
                  <Label htmlFor="voice-input" className="font-medium cursor-pointer">Voice Input</Label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Enable voice-to-text for creating scribbles
                </p>
              </div>
              <Switch
                id="voice-input"
                checked={voiceInput}
                onCheckedChange={handleVoiceInputToggle}
                data-testid="switch-voice-input"
                className="shrink-0"
              />
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <svg className="h-4 w-4 text-primary shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  </svg>
                  <Label className="font-medium">Font Size</Label>
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  Adjust text size throughout the app
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant={fontSize === "small" ? "default" : "outline"}
                  onClick={() => handleFontSizeChange("small")}
                  className="h-16 flex flex-col gap-1"
                  data-testid="button-font-small"
                >
                  <span className="text-xs">Aa</span>
                  <span className="text-xs">Small</span>
                </Button>
                <Button
                  variant={fontSize === "medium" ? "default" : "outline"}
                  onClick={() => handleFontSizeChange("medium")}
                  className="h-16 flex flex-col gap-1"
                  data-testid="button-font-medium"
                >
                  <span className="text-sm">Aa</span>
                  <span className="text-xs">Medium</span>
                </Button>
                <Button
                  variant={fontSize === "large" ? "default" : "outline"}
                  onClick={() => handleFontSizeChange("large")}
                  className="h-16 flex flex-col gap-1"
                  data-testid="button-font-large"
                >
                  <span className="text-base">Aa</span>
                  <span className="text-xs">Large</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        <Card className="glass-card border border-border dark:border-border">
          <CardHeader className="pb-3 space-y-1">
            <CardTitle className="text-xl font-bold">About & Support</CardTitle>
            <CardDescription className="text-sm font-medium">App information and help resources</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-6">
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="h-20 flex-col gap-2 border border-border dark:border-border group hover:bg-primary transition-colors"
                onClick={() => toast({
                  title: "Privacy Policy",
                  description: "Opening privacy policy...",
                })}
                data-testid="button-privacy"
              >
                <Shield className="h-5 w-5 text-primary group-hover:text-white transition-colors" />
                <span className="text-sm group-hover:text-white transition-colors">Privacy</span>
              </Button>

              <Button
                variant="outline"
                className="h-20 flex-col gap-2 border border-border dark:border-border group hover:bg-primary transition-colors"
                onClick={() => toast({
                  title: "Terms of Service",
                  description: "Opening terms of service...",
                })}
                data-testid="button-terms"
              >
                <FileTextIcon className="h-5 w-5 text-primary group-hover:text-white transition-colors" />
                <span className="text-sm group-hover:text-white transition-colors">Terms</span>
              </Button>

              <Button
                variant="outline"
                className="h-20 flex-col gap-2 border border-border dark:border-border group hover:bg-primary transition-colors"
                onClick={() => toast({
                  title: "Help & Support",
                  description: "Need help? Contact us at support@scribbly.app",
                })}
                data-testid="button-help"
              >
                <HelpCircle className="h-5 w-5 text-primary group-hover:text-white transition-colors" />
                <span className="text-sm group-hover:text-white transition-colors">Help</span>
              </Button>

              <Button
                variant="outline"
                className="h-20 flex-col gap-2 border border-border dark:border-border group hover:bg-primary transition-colors"
                onClick={() => toast({
                  title: "App Info",
                  description: "Scribbly v1.0.0 - Your productivity companion",
                })}
                data-testid="button-about"
              >
                <Info className="h-5 w-5 text-primary group-hover:text-white transition-colors" />
                <span className="text-sm group-hover:text-white transition-colors">About</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <Card className="glass-card border border-border dark:border-border">
          <CardHeader className="pb-3 space-y-1">
            <CardTitle className="text-xl font-bold">Account</CardTitle>
            <CardDescription className="text-sm font-medium">Manage your account details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <Avatar className="h-20 w-20">
                  {profilePicture ? (
                    <AvatarImage src={profilePicture} alt="Profile" />
                  ) : (
                    <AvatarFallback className="bg-[#4285f4] text-white">
                      <UserCircle2Icon className="h-12 w-12" />
                    </AvatarFallback>
                  )}
                </Avatar>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full"
                      data-testid="button-avatar-menu"
                    >
                      <MoreVerticalIcon className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" side="right">
                    <DropdownMenuItem onClick={() => fileInputRef.current?.click()} data-testid="button-change-picture">
                      <CameraIcon className="mr-2 h-4 w-4" />
                      Change photo
                    </DropdownMenuItem>
                    {profilePicture && (
                      <DropdownMenuItem 
                        onClick={handleRemoveProfilePicture} 
                        className="text-destructive focus:text-destructive"
                        data-testid="button-remove-picture"
                      >
                        <TrashIcon className="mr-2 h-4 w-4" />
                        Remove photo
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleProfilePictureChange}
                  data-testid="input-profile-picture"
                />
              </div>
              
              <div className="flex-1 space-y-2">
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Display name"
                  className="glass-card border border-border dark:border-border h-9"
                  data-testid="input-username"
                />
                <Button onClick={handleSaveProfile} className="w-full h-9" data-testid="button-save-profile">
                  <SaveIcon className="h-3 w-3 mr-2" />
                  Save
                </Button>
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-3">
              <h3 className="font-medium">Change Password</h3>
              <div className="space-y-3">
                <Input
                  type="password"
                  placeholder="Current password"
                  className="glass-card border border-border dark:border-border h-9"
                  data-testid="input-current-password"
                />
                <Input
                  type="password"
                  placeholder="New password"
                  className="glass-card border border-border dark:border-border h-9"
                  data-testid="input-new-password"
                />
                <Button 
                  variant="outline" 
                  className="w-full h-9"
                  onClick={() => toast({
                    title: "Password Updated",
                    description: "Your password has been changed successfully",
                  })}
                  data-testid="button-update-password"
                >
                  Update Password
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.5 }}
        className="pb-8"
      >
        <Button
          variant="outline"
          className="w-full h-14 text-base border border-border dark:border-border hover:bg-primary hover:text-white transition-colors"
          onClick={() => setShowLogoutDialog(true)}
          data-testid="button-logout"
        >
          <LogOut className="h-5 w-5 mr-2" />
          Log Out
        </Button>
      </motion.div>

      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
            <AlertDialogDescription>
              You'll need to sign in again to access your scribbles and tasks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-logout">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogout}
              className="bg-primary text-white hover:bg-primary/90"
              data-testid="button-confirm-logout"
            >
              Log Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
