import { useTheme } from "@/contexts/theme";
import { useAuth } from "@/contexts/auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Layers, Zap, Building2, Palette, Check, User, Shield, Bell } from "lucide-react";

const themes = [
  {
    id: "enterprise" as const,
    name: "Enterprise",
    description: "Clean corporate dashboard. Structured layouts, minimal elegance.",
    icon: Building2,
    preview: "bg-gradient-to-br from-slate-50 to-gray-100",
    accent: "border-slate-300",
  },
  {
    id: "glassmorphic" as const,
    name: "Glassmorphic",
    description: "Aurora gradients, glass cards, neon glow. Futuristic SaaS aesthetic.",
    icon: Layers,
    preview: "bg-gradient-to-br from-indigo-900 via-purple-900 to-cyan-900",
    accent: "border-cyan-400",
  },
  {
    id: "funky" as const,
    name: "Funky Creative",
    description: "Bold gradients, gamification XP, vibrant energy. Creative agency style.",
    icon: Zap,
    preview: "bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600",
    accent: "border-orange-400",
  },
];

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your workspace preferences</p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><User className="w-4 h-4" /> Profile</CardTitle>
          <CardDescription>Your account information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={user?.profileImage ?? ""} />
              <AvatarFallback className="text-xl">{user?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xl font-semibold">{user?.name}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
              <div className="flex gap-2 mt-2">
                <Badge variant="outline" className="capitalize">{user?.role?.replace("_", " ")}</Badge>
                <Badge variant="outline">{user?.department}</Badge>
                <Badge className={user?.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"} variant="outline">{user?.status}</Badge>
              </div>
            </div>
          </div>
          <Separator className="my-4" />
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><p className="text-muted-foreground">Location</p><p className="font-medium">{user?.location ?? "—"}</p></div>
            <div><p className="text-muted-foreground">Phone</p><p className="font-medium">{user?.phone ?? "—"}</p></div>
            <div><p className="text-muted-foreground">Join Date</p><p className="font-medium">{user?.joinDate ?? "—"}</p></div>
            <div><p className="text-muted-foreground">XP Points</p><p className="font-medium text-primary">{user?.xpPoints?.toLocaleString() ?? 0} XP</p></div>
          </div>
        </CardContent>
      </Card>

      {/* Theme switcher */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Palette className="w-4 h-4" /> Appearance</CardTitle>
          <CardDescription>Choose your preferred visual theme</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {themes.map(t => {
              const Icon = t.icon;
              const isActive = theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  data-testid={`button-theme-${t.id}`}
                  className={`relative text-left rounded-xl border-2 overflow-hidden transition-all ${isActive ? t.accent + " ring-2 ring-primary/30" : "border-border"} hover:border-primary/40`}
                >
                  <div className={`h-20 ${t.preview} flex items-center justify-center`}>
                    <Icon className={`w-8 h-8 ${t.id === "glassmorphic" ? "text-white" : t.id === "funky" ? "text-white" : "text-slate-600"}`} />
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm">{t.name}</p>
                      {isActive && <Check className="w-4 h-4 text-primary" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{t.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Role info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Shield className="w-4 h-4" /> Permissions</CardTitle>
          <CardDescription>Your access level in WorkSphere</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            {[
              { label: "View Employees", allowed: true },
              { label: "Manage Employees", allowed: user?.role === "admin" || user?.role === "hr_manager" },
              { label: "Approve Leave Requests", allowed: user?.role === "admin" || user?.role === "hr_manager" },
              { label: "View Analytics", allowed: true },
              { label: "Manage Tasks", allowed: user?.role !== "employee" },
              { label: "AI Insights Access", allowed: true },
              { label: "System Administration", allowed: user?.role === "admin" },
            ].map(perm => (
              <div key={perm.label} className="flex items-center justify-between">
                <span className="text-muted-foreground">{perm.label}</span>
                <Badge className={perm.allowed ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-500"}>
                  {perm.allowed ? "Allowed" : "Restricted"}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
