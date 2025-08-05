"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ModernChart from "@/components/ui/ModernChart";
import { TrendingUp, Users } from "lucide-react";

interface DashboardChartsProps {
  agreementsByMonth: any[];
  participantRoles: any[];
}

// Enhanced color palette with better contrast and visual appeal
const CHART_COLORS = [
  "hsl(220, 85%, 65%)", // Blue
  "hsl(142, 76%, 36%)", // Green
  "hsl(262, 83%, 58%)", // Purple
  "hsl(25, 95%, 53%)", // Orange
  "hsl(0, 84%, 60%)", // Red
  "hsl(48, 96%, 53%)", // Yellow
  "hsl(173, 58%, 39%)", // Teal
  "hsl(340, 82%, 52%)", // Pink
  "hsl(120, 73%, 75%)", // Light Green
  "hsl(280, 65%, 81%)", // Light Purple
];

export function DashboardCharts({
  agreementsByMonth,
  participantRoles,
}: DashboardChartsProps) {
  // Process agreements by month data
  const monthlyData = agreementsByMonth.map((item, index) => ({
    label: new Date(item.createdAt).toLocaleDateString("en-US", {
      month: "short",
      timeZone: "UTC", // Ensure consistent timezone
    }),
    value: item._count,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));

  // Process participant roles data
  const rolesData = participantRoles.map((item, index) => ({
    label: item.role.charAt(0) + item.role.slice(1).toLowerCase(),
    value: item._count,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Agreements Trend - Optimized for laptop */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle className="text-lg font-semibold text-blue-900 dark:text-blue-100">
              Agreements Trend
            </CardTitle>
            <p className="text-sm text-blue-600 dark:text-blue-300 mt-1">
              Monthly performance overview
            </p>
          </div>
          <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-md">
            <TrendingUp className="h-6 w-6 text-white" fill="currentColor" />
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <ModernChart
            data={monthlyData}
            type="line"
            height={220}
            title=""
            subtitle=""
            className="mt-2"
          />
        </CardContent>
      </Card>

      {/* Participant Roles Distribution - Optimized for laptop */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle className="text-lg font-semibold text-green-900 dark:text-green-100">
              Participant Roles
            </CardTitle>
            <p className="text-sm text-green-600 dark:text-green-300 mt-1">
              Distribution by type
            </p>
          </div>
          <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-md">
            <Users className="h-6 w-6 text-white" fill="currentColor" />
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <ModernChart
            data={rolesData}
            type="donut"
            height={220}
            title=""
            subtitle=""
            className="mt-2"
          />
        </CardContent>
      </Card>
    </div>
  );
}
