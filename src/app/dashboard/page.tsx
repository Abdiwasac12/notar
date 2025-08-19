import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export const revalidate = 0;
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  FileText,
  UserCheck,
  Activity,
  Plus,
  TrendingUp,
  Calendar,
  Shield,
  Building2,
  UserPlus,
  FileCheck,
  Award,
} from "lucide-react";
import { DashboardCharts } from "./DashboardCharts";
import { RecentActivity } from "./RecentActivity";
import { QuickActions } from "./QuickActions";

// Server component to fetch data
async function getDashboardData() {
  const [
    totalClients,
    totalParticipants,
    totalAgreements,
    totalOfficers,
    recentAgreements,
    agreementsByMonth,
    participantRoles,
  ] = await db.$transaction([
    // Total counts
    db.client.count(),
    db.participant.count(),
    db.agreement.count(),
    db.notaryOfficer.count(),

    // Recent agreements with participants count
    db.agreement.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        participants: {
          include: {
            participant: true,
          },
        },
        notaryOfficer: true,
      },
    }),

    // Agreements by month (last 6 months)
    db.agreement.groupBy({
      by: ["createdAt"],
      _count: true,
      where: {
        createdAt: {
          gte: new Date(new Date().setMonth(new Date().getMonth() - 6)),
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    }),

    // Participant roles distribution
    db.participant.groupBy({
      by: ["role"],
      _count: true,
    }),
  ]);

  return {
    totalClients,
    totalParticipants,
    totalAgreements,
    totalOfficers,
    recentAgreements,
    agreementsByMonth,
    participantRoles,
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="p-4 space-y-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here&apos;s an overview of your notary business.
          </p>
        </div>
      </div>

      {/* Enhanced Stats Cards - Optimized for laptop */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-200 dark:bg-blue-800 rounded-full -translate-y-12 translate-x-12 opacity-20"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-blue-900 dark:text-blue-100">
              Total Clients
            </CardTitle>
            <div className="p-2 bg-blue-500 rounded-lg">
              <Users className="h-5 w-5 text-white" fill="currentColor" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10 pb-3">
            <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              {data.totalClients.toLocaleString()}
            </div>
            <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
              <TrendingUp className="inline h-3 w-3 text-green-500 mr-1" />
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
          <div className="absolute top-0 right-0 w-24 h-24 bg-green-200 dark:bg-green-800 rounded-full -translate-y-12 translate-x-12 opacity-20"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-green-900 dark:text-green-100">
              Total Participants
            </CardTitle>
            <div className="p-2 bg-green-500 rounded-lg">
              <UserPlus className="h-5 w-5 text-white" fill="currentColor" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10 pb-3">
            <div className="text-2xl font-bold text-green-900 dark:text-green-100">
              {data.totalParticipants.toLocaleString()}
            </div>
            <p className="text-xs text-green-700 dark:text-green-300 mt-1">
              <TrendingUp className="inline h-3 w-3 text-green-500 mr-1" />
              +8% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-200 dark:bg-purple-800 rounded-full -translate-y-12 translate-x-12 opacity-20"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-purple-900 dark:text-purple-100">
              Total Agreements
            </CardTitle>
            <div className="p-2 bg-purple-500 rounded-lg">
              <FileCheck className="h-5 w-5 text-white" fill="currentColor" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10 pb-3">
            <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">
              {data.totalAgreements.toLocaleString()}
            </div>
            <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
              <TrendingUp className="inline h-3 w-3 text-green-500 mr-1" />
              +15% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-200 dark:bg-orange-800 rounded-full -translate-y-12 translate-x-12 opacity-20"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium text-orange-900 dark:text-orange-100">
              Notary Officers
            </CardTitle>
            <div className="p-2 bg-orange-500 rounded-lg">
              <Award className="h-5 w-5 text-white" fill="currentColor" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10 pb-3">
            <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">
              {data.totalOfficers.toLocaleString()}
            </div>
            <p className="text-xs text-orange-700 dark:text-orange-300 mt-1">
              <TrendingUp className="inline h-3 w-3 text-green-500 mr-1" />
              +5% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <DashboardCharts
        agreementsByMonth={data.agreementsByMonth}
        participantRoles={data.participantRoles}
      />

      {/* Recent Activity and Quick Actions - Optimized layout */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentActivity agreements={data.recentAgreements} />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>
    </div>
  );
}
