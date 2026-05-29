"use client";

import { useTheme } from "next-themes";
import { KPICard } from "@/components/ui/kpi-card";
import { LoadingSkeleton, KPICardSkeleton } from "@/components/ui/loading-skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { PageHeader } from "@/components/ui/page-header";
import { useLeadStats, useLeadsChartData, useRecentLeads } from "@/hooks/use-data";
import { motion } from "framer-motion";
import { Users, UserPlus, Layers, ShieldCheck } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format, formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-sm text-primary">{payload[0].value} Lead</p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const { data: stats, isLoading: statsLoading } = useLeadStats();
  const { data: chartData, isLoading: chartLoading } = useLeadsChartData();
  const { data: recentLeads, isLoading: leadsLoading } = useRecentLeads(5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tổng quan"
        description="Theo dõi hoạt động hệ thống"
        icon={Users}
      />

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsLoading ? (
          <>
            <KPICardSkeleton />
            <KPICardSkeleton />
            <KPICardSkeleton />
            <KPICardSkeleton />
          </>
        ) : (
          <>
            <KPICard
              title="Tổng Lead"
              value={stats?.totalLeads || 0}
              description="Tất cả lead trong hệ thống"
              icon={Users}
              iconColor="text-blue-500"
            />
            <KPICard
              title="Lead mới hôm nay"
              value={stats?.newLeadsToday || 0}
              description="Lead mới được thu thập"
              icon={UserPlus}
              iconColor="text-green-500"
            />
            <KPICard
              title="Nhóm đang quét"
              value={`${stats?.activeGroups || 0}/${stats?.totalGroups || 0}`}
              description="Facebook Groups đang hoạt động"
              icon={Layers}
              iconColor="text-purple-500"
            />
            <KPICard
              title="Trạng thái Cookie"
              value={`${stats?.liveCookies || 0}/${(stats?.liveCookies || 0) + (stats?.deadCookies || 0)}`}
              description={`${stats?.deadCookies || 0} cookie đã die`}
              icon={ShieldCheck}
              iconColor="text-emerald-500"
            />
          </>
        )}
      </div>

      {/* Charts and Recent Leads */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Lead Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Lead theo ngày
              </CardTitle>
            </CardHeader>
            <CardContent>
              {chartLoading ? (
                <LoadingSkeleton variant="chart" />
              ) : (
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(221.2 83.2% 53.3%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(221.2 83.2% 53.3%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={isDark ? "#374151" : "#e5e7eb"}
                        vertical={false}
                      />
                      <XAxis
                        dataKey="date"
                        tick={{ fill: isDark ? "#9ca3af" : "#6b7280", fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fill: isDark ? "#9ca3af" : "#6b7280", fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="leads"
                        stroke="hsl(221.2 83.2% 53.3%)"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorLeads)"
                        animationDuration={1000}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Leads */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-primary" />
                Lead mới nhất
              </CardTitle>
            </CardHeader>
            <CardContent>
              {leadsLoading ? (
                <LoadingSkeleton variant="list" />
              ) : recentLeads && recentLeads.length > 0 ? (
                <div className="space-y-4">
                  {recentLeads.map((lead, index) => (
                    <motion.div
                      key={lead.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <Avatar className="h-10 w-10 border-2 border-primary/20">
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {lead.customer_name?.charAt(0)?.toUpperCase() || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium truncate">{lead.customer_name}</p>
                          <StatusBadge status={lead.status} />
                        </div>
                        <p className="text-sm text-muted-foreground truncate mt-0.5">
                          {lead.content}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDistanceToNow(new Date(lead.created_at), {
                            addSuffix: true,
                            locale: vi,
                          })}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Users className="h-12 w-12 text-muted-foreground/50 mb-3" />
                  <p className="text-muted-foreground">Chưa có lead nào</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
