import { useState } from "react";
import { useListAttendance, useCreateAttendance, useUpdateAttendance, useGetAttendanceStats, useListEmployees, getListAttendanceQueryKey, getGetAttendanceStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/auth";
import { Clock, UserCheck, UserX, Timer, TrendingUp } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Attendance() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [clockedInId, setClockedInId] = useState<number | null>(null);

  const today = new Date().toISOString().split("T")[0];
  const { data: attendance, isLoading } = useListAttendance({});
  const { data: stats, isLoading: loadingStats } = useGetAttendanceStats();
  const { data: employees } = useListEmployees({});
  const createAttendance = useCreateAttendance();
  const updateAttendance = useUpdateAttendance();

  const todayRecords = attendance?.filter(a => a.date === today) ?? [];

  function getCurrentTime() {
    return new Date().toTimeString().slice(0, 5);
  }

  async function handleClockIn() {
    if (!user) return;
    try {
      const record = await createAttendance.mutateAsync({
        data: { employeeId: user.id, date: today, clockIn: getCurrentTime(), status: "present" }
      });
      setClockedInId(record.id);
      queryClient.invalidateQueries({ queryKey: getListAttendanceQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetAttendanceStatsQueryKey() });
      toast({ title: "Clocked in successfully" });
    } catch {
      toast({ title: "Error clocking in", variant: "destructive" });
    }
  }

  async function handleClockOut() {
    if (!clockedInId && !user) return;
    const myRecord = todayRecords.find(a => a.employeeId === user?.id);
    const recordId = clockedInId ?? myRecord?.id;
    if (!recordId) { toast({ title: "No active clock-in found", variant: "destructive" }); return; }
    const clockInTime = myRecord?.clockIn ?? "09:00";
    const clockOut = getCurrentTime();
    const [inH, inM] = clockInTime.split(":").map(Number);
    const [outH, outM] = clockOut.split(":").map(Number);
    const totalHours = Math.round(((outH * 60 + outM) - (inH * 60 + inM)) / 60 * 10) / 10;
    try {
      await updateAttendance.mutateAsync({ id: recordId, data: { clockOut, totalHours, status: "present" } });
      setClockedInId(null);
      queryClient.invalidateQueries({ queryKey: getListAttendanceQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetAttendanceStatsQueryKey() });
      toast({ title: `Clocked out — ${totalHours}h logged` });
    } catch {
      toast({ title: "Error clocking out", variant: "destructive" });
    }
  }

  const myTodayRecord = todayRecords.find(a => a.employeeId === user?.id);
  const isClockedIn = myTodayRecord && !myTodayRecord.clockOut;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
          <p className="text-muted-foreground">Track daily attendance and work hours</p>
        </div>
        <div className="flex gap-2">
          {!isClockedIn ? (
            <Button data-testid="button-clock-in" onClick={handleClockIn} disabled={createAttendance.isPending}>
              <Clock className="w-4 h-4 mr-2" /> Clock In
            </Button>
          ) : (
            <Button data-testid="button-clock-out" variant="outline" onClick={handleClockOut} disabled={updateAttendance.isPending}>
              <Timer className="w-4 h-4 mr-2" /> Clock Out
            </Button>
          )}
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {loadingStats ? [1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />) : (
          [
            { label: "Present Today", value: stats?.totalPresent ?? 0, icon: UserCheck, color: "text-green-600" },
            { label: "Absent Today", value: stats?.totalAbsent ?? 0, icon: UserX, color: "text-red-500" },
            { label: "On Leave", value: stats?.totalOnLeave ?? 0, icon: Clock, color: "text-yellow-500" },
            { label: "Attendance Rate", value: `${stats?.attendanceRate ?? 0}%`, icon: TrendingUp, color: "text-blue-600" },
          ].map(item => {
            const Icon = item.icon;
            return (
              <Card key={item.label}>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <Icon className={`w-8 h-8 ${item.color}`} />
                    <div>
                      <p className="text-2xl font-bold">{item.value}</p>
                      <p className="text-sm text-muted-foreground">{item.label}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Today's summary */}
      <Card>
        <CardHeader><CardTitle>Today — {today}</CardTitle></CardHeader>
        <CardContent>
          {todayRecords.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No attendance records for today yet</p>
          ) : (
            <div className="space-y-3">
              {todayRecords.map(record => {
                const emp = employees?.find(e => e.id === record.employeeId);
                return (
                  <div key={record.id} data-testid={`row-attendance-${record.id}`} className="flex items-center gap-4 p-3 rounded-lg border">
                    <Avatar className="w-9 h-9">
                      <AvatarImage src={record.employeeImage ?? emp?.profileImage ?? ""} />
                      <AvatarFallback>{(record.employeeName ?? emp?.name ?? "?").charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{record.employeeName ?? emp?.name}</p>
                      <p className="text-xs text-muted-foreground">{emp?.department}</p>
                    </div>
                    <div className="text-sm text-muted-foreground">In: <span className="font-medium text-foreground">{record.clockIn}</span></div>
                    <div className="text-sm text-muted-foreground">Out: <span className="font-medium text-foreground">{record.clockOut ?? "—"}</span></div>
                    {record.totalHours && <div className="text-sm font-medium">{record.totalHours}h</div>}
                    <Badge className={record.clockOut ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                      {record.clockOut ? "Done" : "In Progress"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Full log */}
      <Card>
        <CardHeader><CardTitle>Attendance Log</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12 rounded-lg" />)}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left py-2 px-3">Employee</th>
                    <th className="text-left py-2 px-3">Date</th>
                    <th className="text-left py-2 px-3">Clock In</th>
                    <th className="text-left py-2 px-3">Clock Out</th>
                    <th className="text-left py-2 px-3">Hours</th>
                    <th className="text-left py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance?.slice(0, 30).map(record => {
                    const emp = employees?.find(e => e.id === record.employeeId);
                    return (
                      <tr key={record.id} className="border-b hover:bg-accent/30 transition-colors">
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-6 h-6">
                              <AvatarFallback className="text-xs">{(record.employeeName ?? emp?.name ?? "?").charAt(0)}</AvatarFallback>
                            </Avatar>
                            {record.employeeName ?? emp?.name}
                          </div>
                        </td>
                        <td className="py-2 px-3">{record.date}</td>
                        <td className="py-2 px-3">{record.clockIn}</td>
                        <td className="py-2 px-3">{record.clockOut ?? "—"}</td>
                        <td className="py-2 px-3">{record.totalHours ? `${record.totalHours}h` : "—"}</td>
                        <td className="py-2 px-3">
                          <Badge className={record.status === "present" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"}>{record.status}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
