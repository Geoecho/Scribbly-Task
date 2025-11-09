import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/components/ThemeProvider";
import { useToast } from "@/hooks/use-toast";

export function Settings() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [autoSummaries, setAutoSummaries] = useState(() => 
    localStorage.getItem("autoSummaries") === "true"
  );
  const [taskReminders, setTaskReminders] = useState(() => 
    localStorage.getItem("taskReminders") === "true"
  );
  const [dailySummary, setDailySummary] = useState(() => 
    localStorage.getItem("dailySummary") === "true"
  );

  useEffect(() => {
    localStorage.setItem("autoSummaries", String(autoSummaries));
  }, [autoSummaries]);

  useEffect(() => {
    localStorage.setItem("taskReminders", String(taskReminders));
  }, [taskReminders]);

  useEffect(() => {
    localStorage.setItem("dailySummary", String(dailySummary));
  }, [dailySummary]);

  const handleDarkModeToggle = (checked: boolean) => {
    setTheme(checked ? "dark" : "light");
    toast({
      title: "Theme Updated",
      description: `Switched to ${checked ? "dark" : "light"} mode`,
    });
  };

  const handleAutoSummariesToggle = (checked: boolean) => {
    setAutoSummaries(checked);
    toast({
      title: "Setting Updated",
      description: `Auto-generate summaries ${checked ? "enabled" : "disabled"}`,
    });
  };

  const handleTaskRemindersToggle = (checked: boolean) => {
    setTaskReminders(checked);
    toast({
      title: "Notifications Updated",
      description: `Task reminders ${checked ? "enabled" : "disabled"}`,
    });
  };

  const handleDailySummaryToggle = (checked: boolean) => {
    setDailySummary(checked);
    toast({
      title: "Notifications Updated",
      description: `Daily summary ${checked ? "enabled" : "disabled"}`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground mb-3">Manage your preferences</p>
        <div className="h-px bg-border dark:bg-border" />
      </div>

      <Card className="glass-card border border-border dark:border-border">
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize how Scribbly looks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label>Dark Mode</Label>
              <p className="text-sm text-muted-foreground break-words">Switch between light and dark themes</p>
            </div>
            <Switch 
              checked={theme === "dark"} 
              onCheckedChange={handleDarkModeToggle}
              data-testid="switch-dark-mode"
              className="flex-shrink-0"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card border border-border dark:border-border">
        <CardHeader>
          <CardTitle>AI Settings</CardTitle>
          <CardDescription>Configure AI features</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label>Auto-generate Summaries</Label>
              <p className="text-sm text-muted-foreground break-words">
                Automatically create AI summaries for new scribbles
              </p>
            </div>
            <Switch 
              checked={autoSummaries} 
              onCheckedChange={handleAutoSummariesToggle}
              data-testid="switch-auto-summaries"
              className="flex-shrink-0"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card border border-border dark:border-border">
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Manage your notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label>Task Reminders</Label>
              <p className="text-sm text-muted-foreground break-words">Get notified about upcoming tasks</p>
            </div>
            <Switch 
              checked={taskReminders} 
              onCheckedChange={handleTaskRemindersToggle}
              data-testid="switch-task-reminders"
              className="flex-shrink-0"
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label>Daily Summary</Label>
              <p className="text-sm text-muted-foreground break-words">Receive a daily summary of your scribbles</p>
            </div>
            <Switch 
              checked={dailySummary} 
              onCheckedChange={handleDailySummaryToggle}
              data-testid="switch-daily-summary"
              className="flex-shrink-0"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card border border-border dark:border-border">
        <CardHeader>
          <CardTitle>About</CardTitle>
          <CardDescription>Application information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center gap-4">
              <span className="text-muted-foreground">Version</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center gap-4">
              <span className="text-muted-foreground">Built with</span>
              <span className="font-medium">React + TypeScript</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center gap-4">
              <span className="text-muted-foreground">AI Powered by</span>
              <span className="font-medium">OpenAI</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
