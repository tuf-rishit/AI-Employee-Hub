import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, getListNotificationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Bell, CheckCheck, CheckCircle, Zap, Calendar, Clock, Settings, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";

const typeConfig = {
  task: { icon: Zap, color: "text-blue-500", bg: "bg-blue-50" },
  leave: { icon: Calendar, color: "text-yellow-500", bg: "bg-yellow-50" },
  attendance: { icon: Clock, color: "text-green-500", bg: "bg-green-50" },
  system: { icon: Settings, color: "text-gray-500", bg: "bg-gray-50" },
  ai: { icon: Cpu, color: "text-purple-500", bg: "bg-purple-50" },
};

export default function Notifications() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: notifications, isLoading } = useListNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const unread = notifications?.filter(n => !n.isRead).length ?? 0;

  async function handleMarkRead(id: number) {
    await markRead.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
  }

  async function handleMarkAll() {
    await markAllRead.mutateAsync();
    queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
    toast({ title: "All notifications marked as read" });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
            <p className="text-muted-foreground">{unread} unread notification{unread !== 1 ? "s" : ""}</p>
          </div>
        </div>
        {unread > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAll} data-testid="button-mark-all-read">
            <CheckCheck className="w-4 h-4 mr-2" /> Mark all read
          </Button>
        )}
      </div>

      <Card>
        <CardHeader><CardTitle>All Notifications</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
          ) : !notifications?.length ? (
            <div className="text-center py-16">
              <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No notifications yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {notifications.map(notif => {
                const cfg = typeConfig[notif.type as keyof typeof typeConfig] ?? typeConfig.system;
                const Icon = cfg.icon;
                return (
                  <div
                    key={notif.id}
                    data-testid={`notification-${notif.id}`}
                    className={cn(
                      "flex items-start gap-4 p-4 rounded-lg border transition-colors cursor-pointer",
                      notif.isRead ? "bg-card" : "bg-primary/5 border-primary/20"
                    )}
                    onClick={() => !notif.isRead && handleMarkRead(notif.id)}
                  >
                    <div className={`w-9 h-9 rounded-full ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-4 h-4 ${cfg.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className={`text-sm font-medium ${!notif.isRead ? "" : "text-muted-foreground"}`}>{notif.title}</p>
                        {!notif.isRead && <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />}
                        <Badge variant="outline" className="text-xs capitalize ml-auto">{notif.type}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{notif.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{new Date(notif.createdAt).toLocaleString()}</p>
                    </div>
                    {!notif.isRead && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 flex-shrink-0"
                        onClick={e => { e.stopPropagation(); handleMarkRead(notif.id); }}
                        data-testid={`button-mark-read-${notif.id}`}
                      >
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
