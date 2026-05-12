import { useState } from "react";
import { useListLeaves, useCreateLeave, useUpdateLeave, useDeleteLeave, useGetLeaveBalance, useListEmployees, getListLeavesQueryKey, getGetLeaveBalanceQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/auth";
import { Plus, Check, X, Trash2, CalendarDays, Clock, Users, AlertCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const leaveFormSchema = z.object({
  employeeId: z.string().min(1, "Employee required"),
  leaveType: z.string().min(1, "Leave type required"),
  startDate: z.string().min(1, "Start date required"),
  endDate: z.string().min(1, "End date required"),
  reason: z.string().optional(),
});

type LeaveForm = z.infer<typeof leaveFormSchema>;

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  approved: "bg-green-100 text-green-800 border-green-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
};

const leaveTypeColors: Record<string, string> = {
  sick: "bg-red-50 text-red-700 border-red-200",
  casual: "bg-blue-50 text-blue-700 border-blue-200",
  paid: "bg-purple-50 text-purple-700 border-purple-200",
  unpaid: "bg-gray-50 text-gray-700 border-gray-200",
};

export default function Leaves() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<string>("all");

  const { data: leaves, isLoading } = useListLeaves({});
  const { data: balance, isLoading: loadingBalance } = useGetLeaveBalance();
  const { data: employees } = useListEmployees({});
  const createLeave = useCreateLeave();
  const updateLeave = useUpdateLeave();
  const deleteLeave = useDeleteLeave();

  const form = useForm<LeaveForm>({
    resolver: zodResolver(leaveFormSchema),
    defaultValues: { employeeId: user?.id?.toString() ?? "", leaveType: "", startDate: "", endDate: "", reason: "" },
  });

  const filtered = filter === "all" ? leaves : leaves?.filter(l => l.approvalStatus === filter);

  async function onSubmit(values: LeaveForm) {
    try {
      await createLeave.mutateAsync({ data: { ...values, employeeId: parseInt(values.employeeId) } });
      queryClient.invalidateQueries({ queryKey: getListLeavesQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetLeaveBalanceQueryKey() });
      toast({ title: "Leave request submitted" });
      setOpen(false);
      form.reset();
    } catch {
      toast({ title: "Error submitting leave", variant: "destructive" });
    }
  }

  async function handleApproval(id: number, status: "approved" | "rejected") {
    try {
      await updateLeave.mutateAsync({ id, data: { approvalStatus: status, approvedBy: user?.id } });
      queryClient.invalidateQueries({ queryKey: getListLeavesQueryKey() });
      toast({ title: `Leave ${status}` });
    } catch {
      toast({ title: "Error updating leave", variant: "destructive" });
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this leave request?")) return;
    await deleteLeave.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: getListLeavesQueryKey() });
    toast({ title: "Leave request deleted" });
  }

  const isAdminOrHR = user?.role === "admin" || user?.role === "hr_manager";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leave Management</h1>
          <p className="text-muted-foreground">Review and manage employee leave requests</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-leave"><Plus className="w-4 h-4 mr-2" /> Request Leave</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Leave Request</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {isAdminOrHR && (
                  <FormField control={form.control} name="employeeId" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Employee</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {employees?.map(e => <SelectItem key={e.id} value={e.id.toString()}>{e.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                )}
                <FormField control={form.control} name="leaveType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Leave Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="sick">Sick Leave</SelectItem>
                        <SelectItem value="casual">Casual Leave</SelectItem>
                        <SelectItem value="paid">Paid Leave</SelectItem>
                        <SelectItem value="unpaid">Unpaid Leave</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="startDate" render={({ field }) => (
                    <FormItem><FormLabel>Start Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="endDate" render={({ field }) => (
                    <FormItem><FormLabel>End Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="reason" render={({ field }) => (
                  <FormItem><FormLabel>Reason (optional)</FormLabel><FormControl><Textarea placeholder="Brief reason..." {...field} /></FormControl></FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={createLeave.isPending}>
                  {createLeave.isPending ? "Submitting..." : "Submit Request"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Balance Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {loadingBalance ? [1,2,3,4].map(i => <Skeleton key={i} className="h-24 rounded-xl" />) : (
          [
            { label: "Sick Leave", key: "sick", icon: AlertCircle, color: "text-red-600" },
            { label: "Casual Leave", key: "casual", icon: CalendarDays, color: "text-blue-600" },
            { label: "Paid Leave", key: "paid", icon: Clock, color: "text-purple-600" },
            { label: "On Leave Now", key: "total", icon: Users, color: "text-orange-600" },
          ].map(item => {
            const Icon = item.icon;
            const total = item.key === "total"
              ? (balance?.reduce((s, b) => s + b.sick + b.casual + b.paid + b.unpaid, 0) ?? 0)
              : (balance?.reduce((s, b) => s + (b[item.key as keyof typeof b] as number ?? 0), 0) ?? 0);
            return (
              <Card key={item.key}>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <Icon className={`w-8 h-8 ${item.color}`} />
                    <div>
                      <p className="text-2xl font-bold">{total}</p>
                      <p className="text-sm text-muted-foreground">{item.label}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {["all", "pending", "approved", "rejected"].map(f => (
          <Button key={f} variant={filter === f ? "default" : "outline"} size="sm" onClick={() => setFilter(f)} className="capitalize">
            {f}
          </Button>
        ))}
      </div>

      {/* Leave requests */}
      <Card>
        <CardHeader><CardTitle>Leave Requests</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
          ) : !filtered?.length ? (
            <div className="text-center py-12 text-muted-foreground">No leave requests found</div>
          ) : (
            <div className="space-y-3">
              {filtered?.map(leave => (
                <div key={leave.id} data-testid={`row-leave-${leave.id}`} className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-accent/30 transition-colors">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={leave.employeeImage ?? ""} />
                    <AvatarFallback>{leave.employeeName?.charAt(0) ?? "?"}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{leave.employeeName}</p>
                    <p className="text-sm text-muted-foreground">{leave.startDate} — {leave.endDate}</p>
                    {leave.reason && <p className="text-xs text-muted-foreground mt-0.5 truncate">{leave.reason}</p>}
                  </div>
                  <Badge className={leaveTypeColors[leave.leaveType] + " border text-xs"}>{leave.leaveType}</Badge>
                  <Badge className={statusColors[leave.approvalStatus] + " border text-xs capitalize"}>{leave.approvalStatus}</Badge>
                  {isAdminOrHR && leave.approvalStatus === "pending" && (
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600 hover:text-green-700" onClick={() => handleApproval(leave.id, "approved")}>
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-red-600 hover:text-red-700" onClick={() => handleApproval(leave.id, "rejected")}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  {isAdminOrHR && (
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={() => handleDelete(leave.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
