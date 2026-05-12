import { useParams, useLocation } from "wouter";
import { useGetEmployee, useGetEmployeeActivity, getGetEmployeeQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Mail, Phone, MapPin, Calendar, Star, Zap, Briefcase } from "lucide-react";

const statusColors: Record<string, string> = {
  active: "bg-green-100 text-green-800",
  on_leave: "bg-yellow-100 text-yellow-800",
  inactive: "bg-gray-100 text-gray-600",
};

const typeIcons: Record<string, string> = {
  task: "bg-blue-100 text-blue-700",
  leave: "bg-yellow-100 text-yellow-700",
  employee: "bg-purple-100 text-purple-700",
  ai: "bg-indigo-100 text-indigo-700",
};

export default function EmployeeProfile() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const id = parseInt(params.id ?? "0");

  const { data: employee, isLoading } = useGetEmployee(id, { query: { enabled: !!id, queryKey: getGetEmployeeQueryKey(id) } });
  const { data: activity, isLoading: loadingActivity } = useGetEmployeeActivity(id, { query: { enabled: !!id, queryKey: ["getEmployeeActivity", id] } });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <div className="flex gap-6">
          <Skeleton className="w-24 h-24 rounded-full" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Employee not found</p>
        <Button variant="outline" className="mt-4" onClick={() => setLocation("/employees")}>Back to Employees</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <Button variant="ghost" size="sm" onClick={() => setLocation("/employees")} data-testid="button-back-employees">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Employees
      </Button>

      {/* Profile header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <Avatar className="w-20 h-20">
              <AvatarImage src={employee.profileImage ?? ""} />
              <AvatarFallback className="text-2xl">{employee.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{employee.name}</h2>
                  <p className="text-muted-foreground capitalize">{employee.role.replace("_", " ")} · {employee.department}</p>
                </div>
                <Badge className={statusColors[employee.status] + " capitalize"}>{employee.status.replace("_", " ")}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="w-4 h-4" /> {employee.email}
                </div>
                {employee.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="w-4 h-4" /> {employee.phone}
                  </div>
                )}
                {employee.location && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4" /> {employee.location}
                  </div>
                )}
                {employee.joinDate && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" /> Joined {employee.joinDate}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Star className="w-5 h-5 text-yellow-500" />
              <span className="text-2xl font-bold">{employee.productivityScore ?? "—"}%</span>
            </div>
            <p className="text-sm text-muted-foreground">Productivity Score</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-primary" />
              <span className="text-2xl font-bold">{employee.xpPoints?.toLocaleString() ?? 0}</span>
            </div>
            <p className="text-sm text-muted-foreground">XP Points</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Briefcase className="w-5 h-5 text-blue-500" />
              <span className="text-2xl font-bold">{employee.salary ? `$${(employee.salary / 1000).toFixed(0)}k` : "—"}</span>
            </div>
            <p className="text-sm text-muted-foreground">Annual Salary</p>
          </CardContent>
        </Card>
      </div>

      {/* Activity */}
      <Card>
        <CardHeader><CardTitle>Activity Log</CardTitle></CardHeader>
        <CardContent>
          {loadingActivity ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 rounded" />)}</div>
          ) : !activity?.length ? (
            <p className="text-muted-foreground text-center py-8">No activity recorded yet</p>
          ) : (
            <div className="space-y-3">
              {activity.map(log => (
                <div key={log.id} className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${typeIcons[log.type] ?? "bg-gray-200"}`} />
                  <div>
                    <p className="text-sm">{log.message}</p>
                    <p className="text-xs text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
