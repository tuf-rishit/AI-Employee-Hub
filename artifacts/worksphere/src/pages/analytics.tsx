import { useGetProductivityAnalytics, useGetDepartmentAnalytics, useGetLeaveTrends } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend } from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export default function Analytics() {
  const { data: productivity, isLoading: loadingProd } = useGetProductivityAnalytics();
  const { data: department, isLoading: loadingDept } = useGetDepartmentAnalytics();
  const { data: leaveTrends, isLoading: loadingLeaves } = useGetLeaveTrends();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">In-depth performance insights across your organization</p>
      </div>

      {/* Productivity per employee */}
      <Card>
        <CardHeader><CardTitle>Employee Productivity Scores</CardTitle></CardHeader>
        <CardContent>
          {loadingProd ? <Skeleton className="h-64 w-full" /> : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={productivity} margin={{ top: 4, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="employeeName" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip formatter={(v: number) => [`${v}%`, "Score"]} />
                <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Productivity table */}
      <Card>
        <CardHeader><CardTitle>Detailed Productivity Report</CardTitle></CardHeader>
        <CardContent>
          {loadingProd ? <Skeleton className="h-48 w-full" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left py-2 px-3">Employee</th>
                    <th className="text-left py-2 px-3">Department</th>
                    <th className="text-left py-2 px-3">Score</th>
                    <th className="text-left py-2 px-3">Tasks Done</th>
                    <th className="text-left py-2 px-3">Hours</th>
                    <th className="text-left py-2 px-3">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {productivity?.map(row => (
                    <tr key={row.employeeId} className="border-b hover:bg-accent/30 transition-colors">
                      <td className="py-2 px-3 font-medium">{row.employeeName}</td>
                      <td className="py-2 px-3 text-muted-foreground">{row.department}</td>
                      <td className="py-2 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${row.score}%` }} />
                          </div>
                          <span>{row.score}%</span>
                        </div>
                      </td>
                      <td className="py-2 px-3">{row.tasksCompleted}</td>
                      <td className="py-2 px-3">{row.hoursWorked}h</td>
                      <td className="py-2 px-3">
                        <div className={`flex items-center gap-1 text-xs ${row.trend > 0 ? "text-green-600" : row.trend < 0 ? "text-red-500" : "text-muted-foreground"}`}>
                          {row.trend > 0 ? <TrendingUp className="w-3 h-3" /> : row.trend < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                          {Math.abs(row.trend)}%
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Department performance */}
        <Card>
          <CardHeader><CardTitle>Department Performance</CardTitle></CardHeader>
          <CardContent>
            {loadingDept ? <Skeleton className="h-64 w-full" /> : (
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={department}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="department" tick={{ fontSize: 11 }} />
                  <Radar name="Productivity" dataKey="avgProductivity" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.25} />
                  <Radar name="Tasks" dataKey="tasksCompleted" stroke="hsl(var(--chart-2))" fill="hsl(var(--chart-2))" fillOpacity={0.2} />
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Leave trends */}
        <Card>
          <CardHeader><CardTitle>Leave Trends (Annual)</CardTitle></CardHeader>
          <CardContent>
            {loadingLeaves ? <Skeleton className="h-64 w-full" /> : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={leaveTrends} margin={{ top: 4, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="sick" stroke="#ef4444" fill="#fee2e2" stackId="1" />
                  <Area type="monotone" dataKey="casual" stroke="#3b82f6" fill="#dbeafe" stackId="1" />
                  <Area type="monotone" dataKey="paid" stroke="#8b5cf6" fill="#ede9fe" stackId="1" />
                  <Legend />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Department table */}
      <Card>
        <CardHeader><CardTitle>Department Summary</CardTitle></CardHeader>
        <CardContent>
          {loadingDept ? <Skeleton className="h-40 w-full" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left py-2 px-3">Department</th>
                    <th className="text-left py-2 px-3">Headcount</th>
                    <th className="text-left py-2 px-3">Avg Productivity</th>
                    <th className="text-left py-2 px-3">Tasks Done</th>
                    <th className="text-left py-2 px-3">On Leave</th>
                  </tr>
                </thead>
                <tbody>
                  {department?.map(row => (
                    <tr key={row.department} className="border-b hover:bg-accent/30">
                      <td className="py-2 px-3 font-medium">{row.department}</td>
                      <td className="py-2 px-3">{row.employeeCount}</td>
                      <td className="py-2 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 rounded-full bg-muted overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${row.avgProductivity}%` }} />
                          </div>
                          <span>{row.avgProductivity}%</span>
                        </div>
                      </td>
                      <td className="py-2 px-3">{row.tasksCompleted}</td>
                      <td className="py-2 px-3">
                        {row.onLeave > 0 ? <Badge className="bg-yellow-100 text-yellow-800">{row.onLeave}</Badge> : <span className="text-muted-foreground">0</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
