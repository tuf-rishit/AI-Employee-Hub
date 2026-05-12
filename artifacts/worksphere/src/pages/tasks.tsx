import { useGetTasksByStatus, useCreateTask, useUpdateTask, useDeleteTask } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, GripVertical } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Tasks() {
  const { data: tasksByStatus, isLoading } = useGetTasksByStatus();

  const columns = [
    { id: "pending", title: "Pending" },
    { id: "ongoing", title: "Ongoing" },
    { id: "completed", title: "Completed" },
    { id: "cancelled", title: "Cancelled" }
  ];

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground">Manage project tasks and assignments.</p>
        </div>
        <Button><Plus className="w-4 h-4 mr-2" /> New Task</Button>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 overflow-hidden min-h-[500px]">
        {columns.map((col) => (
          <div key={col.id} className="bg-muted/50 rounded-lg p-4 flex flex-col">
            <h3 className="font-semibold mb-4 capitalize flex items-center justify-between">
              {col.title}
              <Badge variant="secondary">
                {tasksByStatus?.[col.id as keyof typeof tasksByStatus]?.length || 0}
              </Badge>
            </h3>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {isLoading ? (
                [1,2].map(i => <Skeleton key={i} className="h-32 w-full rounded-lg" />)
              ) : tasksByStatus?.[col.id as keyof typeof tasksByStatus]?.map((task) => (
                <div key={task.id} className="bg-card border rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow cursor-grab">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant={task.priority === 'high' || task.priority === 'critical' ? 'destructive' : 'default'} className="text-[10px] px-1.5 py-0 h-4">
                      {task.priority}
                    </Badge>
                    <GripVertical className="w-4 h-4 text-muted-foreground/50" />
                  </div>
                  <h4 className="font-medium text-sm mb-1">{task.title}</h4>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{task.description}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex -space-x-2">
                      <Avatar className="w-6 h-6 border-2 border-background">
                        <AvatarImage src={task.assigneeImage || ""} />
                        <AvatarFallback className="text-[10px]">{task.assigneeName?.charAt(0) || "?"}</AvatarFallback>
                      </Avatar>
                    </div>
                    {task.dueDate && (
                      <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                        {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
