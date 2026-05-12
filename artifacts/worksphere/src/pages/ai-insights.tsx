import { useGetAiInsights, useGetBurnoutRisk, useGetWorkloadBalance } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Brain, AlertTriangle, TrendingDown, TrendingUp, Zap, Scale } from "lucide-react";

const severityConfig = {
  info: { label: "Info", class: "bg-blue-100 text-blue-800 border-blue-200", icon: TrendingUp },
  warning: { label: "Warning", class: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: AlertTriangle },
  critical: { label: "Critical", class: "bg-red-100 text-red-800 border-red-200", icon: TrendingDown },
};

const riskConfig = {
  low: { color: "text-green-600", bg: "bg-green-500", label: "Low Risk" },
  medium: { color: "text-yellow-600", bg: "bg-yellow-500", label: "Medium Risk" },
  high: { color: "text-orange-600", bg: "bg-orange-500", label: "High Risk" },
  critical: { color: "text-red-600", bg: "bg-red-500", label: "Critical" },
};

export default function AiInsights() {
  const { data: insights, isLoading: loadingInsights } = useGetAiInsights();
  const { data: burnoutRisks, isLoading: loadingBurnout } = useGetBurnoutRisk();
  const { data: workload, isLoading: loadingWorkload } = useGetWorkloadBalance();

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Brain className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Insights</h1>
            <p className="text-muted-foreground">AI-powered analysis and recommendations for your team</p>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><Zap className="w-4 h-4 text-primary" /> Productivity Insights</h2>
        {loadingInsights ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-36 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights?.map(insight => {
              const cfg = severityConfig[insight.severity as keyof typeof severityConfig] ?? severityConfig.info;
              const Icon = cfg.icon;
              return (
                <Card key={insight.id} data-testid={`card-insight-${insight.id}`} className="border">
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-muted-foreground" />
                        <span className="font-semibold text-sm">{insight.employeeName}</span>
                        <Badge className="text-xs">{insight.department}</Badge>
                      </div>
                      <Badge className={`${cfg.class} border text-xs`}>{cfg.label}</Badge>
                    </div>
                    <p className="text-sm mb-2">{insight.message}</p>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-muted-foreground">{insight.metric}:</span>
                      <span className={`text-xs font-semibold ${insight.change >= 0 ? "text-green-600" : "text-red-500"}`}>
                        {insight.change >= 0 ? "+" : ""}{insight.change}%
                      </span>
                    </div>
                    <div className="bg-muted/50 rounded-md p-2.5">
                      <p className="text-xs text-muted-foreground font-medium mb-0.5">Recommendation</p>
                      <p className="text-xs">{insight.recommendation}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Burnout Risk */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-orange-500" /> Burnout Risk Assessment</h2>
        {loadingBurnout ? (
          <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
        ) : (
          <div className="space-y-3">
            {burnoutRisks?.sort((a, b) => b.riskScore - a.riskScore).map(risk => {
              const cfg = riskConfig[risk.riskLevel as keyof typeof riskConfig] ?? riskConfig.low;
              return (
                <Card key={risk.employeeId} data-testid={`card-burnout-${risk.employeeId}`}>
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{risk.employeeName}</span>
                            <span className="text-xs text-muted-foreground">{risk.department}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-bold ${cfg.color}`}>{risk.riskScore.toFixed(0)}%</span>
                            <Badge className={`text-xs border ${risk.riskLevel === "critical" ? "bg-red-100 text-red-800 border-red-200" : risk.riskLevel === "high" ? "bg-orange-100 text-orange-800 border-orange-200" : risk.riskLevel === "medium" ? "bg-yellow-100 text-yellow-800 border-yellow-200" : "bg-green-100 text-green-800 border-green-200"}`}>{cfg.label}</Badge>
                          </div>
                        </div>
                        <Progress value={risk.riskScore} className="h-1.5 mb-2" />
                        <p className="text-xs text-muted-foreground">{risk.factors}</p>
                        {risk.riskScore > 40 && <p className="text-xs text-primary mt-1 font-medium">{risk.recommendedAction}</p>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Workload Balance */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><Scale className="w-4 h-4 text-blue-500" /> Workload Balance</h2>
        {loadingWorkload ? (
          <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workload?.map(item => {
              const overloaded = item.currentLoad > item.recommendedLoad + 10;
              const underloaded = item.currentLoad < item.recommendedLoad - 20;
              return (
                <Card key={item.employeeId} data-testid={`card-workload-${item.employeeId}`}>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <span className="font-medium text-sm">{item.employeeName}</span>
                        <span className="text-xs text-muted-foreground ml-2">{item.department}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold">{item.activeTasks} tasks</span>
                        <Badge className={`ml-2 text-xs border ${overloaded ? "bg-red-100 text-red-800 border-red-200" : underloaded ? "bg-blue-100 text-blue-800 border-blue-200" : "bg-green-100 text-green-800 border-green-200"}`}>
                          {overloaded ? "Overloaded" : underloaded ? "Available" : "Balanced"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-3 items-center mb-2">
                      <span className="text-xs text-muted-foreground w-16">Current</span>
                      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className={`h-full rounded-full ${overloaded ? "bg-red-500" : "bg-primary"}`} style={{ width: `${Math.min(item.currentLoad, 100)}%` }} />
                      </div>
                      <span className="text-xs font-medium">{item.currentLoad}%</span>
                    </div>
                    <div className="flex gap-3 items-center mb-2">
                      <span className="text-xs text-muted-foreground w-16">Target</span>
                      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-green-400" style={{ width: `${item.recommendedLoad}%` }} />
                      </div>
                      <span className="text-xs font-medium">{item.recommendedLoad}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{item.suggestion}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
