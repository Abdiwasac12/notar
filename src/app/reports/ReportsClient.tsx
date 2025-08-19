"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  PieChart,
  TrendingUp,
  Users,
  FileText,
  Calendar,
  Download,
  Filter,
  RefreshCw,
  Eye,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Clock,
  Building,
  UserCheck,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  Legend,
} from "recharts";
import { format } from "date-fns";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884D8",
  "#82CA9D",
];

interface ReportsClientProps {
  data: any;
}

export default function ReportsClient({ data }: ReportsClientProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                Analytics & Reports
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">
                Comprehensive insights into your notary operations
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Filter
              </Button>
              <Button className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                <Download className="w-4 h-4" />
                Export Report
              </Button>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">
                    Total Agreements
                  </p>
                  <p className="text-3xl font-bold">
                    {data.agreementStats.total}
                  </p>
                  <p className="text-blue-100 text-sm">+12% from last month</p>
                </div>
                <FileText className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">
                    Active Participants
                  </p>
                  <p className="text-3xl font-bold">
                    {data.participantStats.total}
                  </p>
                  <p className="text-green-100 text-sm">+8% from last month</p>
                </div>
                <Users className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">
                    Total Clients
                  </p>
                  <p className="text-3xl font-bold">{data.clientStats.total}</p>
                  <p className="text-purple-100 text-sm">
                    +15% from last month
                  </p>
                </div>
                <Building className="w-8 h-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Agreement Status Distribution */}
          <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5 text-blue-600" />
                Agreement Status Distribution
              </CardTitle>
              <CardDescription>
                Breakdown of agreements by current status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={data.agreementStats.byStatus}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {data.agreementStats.byStatus.map(
                        (entry: any, index: number) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        )
                      )}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Agreement Trends */}
          <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                Monthly Agreement Trends
              </CardTitle>
              <CardDescription>
                Agreement creation over the last 6 months
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.agreementStats.byMonth}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#8884d8"
                      fill="#8884d8"
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Participant Role Distribution */}
          <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-purple-600" />
                Participant Role Distribution
              </CardTitle>
              <CardDescription>
                Breakdown of participants by their roles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.participantStats.byRole}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="role" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Top Notary Officers */}
          <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-orange-600" />
                Top Notary Officers
              </CardTitle>
              <CardDescription>
                Most active notary officers by agreement count
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.agreementStats.byNotary}
                    layout="horizontal"
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="notary" type="category" width={100} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Agreement Status Details */}
          <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="text-lg">Agreement Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Completed</span>
                </div>
                <Badge variant="secondary">
                  {data.financialStats.completedAgreements}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm">In Progress</span>
                </div>
                <Badge variant="secondary">
                  {data.financialStats.pendingAgreements}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span className="text-sm">Cancelled</span>
                </div>
                <Badge variant="secondary">
                  {data.agreementStats.total -
                    data.financialStats.completedAgreements -
                    data.financialStats.pendingAgreements}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Client Statistics */}
          <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="text-lg">Client Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Total Clients</span>
                <Badge variant="outline">{data.clientStats.total}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">With Participants</span>
                <Badge variant="outline">
                  {data.clientStats.withParticipants}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Without Participants</span>
                <Badge variant="outline">
                  {data.clientStats.withoutParticipants}
                </Badge>
              </div>
              <Separator />
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {(
                    (data.clientStats.withParticipants /
                      data.clientStats.total) *
                    100
                  ).toFixed(1)}
                  %
                </p>
                <p className="text-sm text-gray-500">Engagement Rate</p>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="text-lg">Recent Agreements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.recentAgreements.map((agreement: any) => (
                <div
                  key={agreement.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-700"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium truncate">
                      {agreement.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {format(agreement.createdAt, "MMM dd, yyyy")}
                    </p>
                  </div>
                  <Badge
                    variant={
                      agreement.status === "COMPLETED"
                        ? "default"
                        : agreement.status === "IN_PROGRESS"
                        ? "secondary"
                        : "outline"
                    }
                  >
                    {agreement.status.replace("_", " ")}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <Card className="shadow-lg border-0 bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Performance Metrics
            </CardTitle>
            <CardDescription>
              Key performance indicators and trends
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {(
                    (data.financialStats.completedAgreements /
                      data.financialStats.totalAgreements) *
                    100
                  ).toFixed(1)}
                  %
                </div>
                <div className="text-sm text-gray-500">Completion Rate</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {(
                    data.participantStats.total / data.clientStats.total
                  ).toFixed(1)}
                </div>
                <div className="text-sm text-gray-500">
                  Avg Participants per Client
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {(
                    data.agreementStats.total /
                    data.agreementStats.byNotary.length
                  ).toFixed(1)}
                </div>
                <div className="text-sm text-gray-500">
                  Avg Agreements per Notary
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600 mb-2">
                  $
                  {(
                    data.financialStats.revenue /
                    data.financialStats.completedAgreements
                  ).toFixed(0)}
                </div>
                <div className="text-sm text-gray-500">
                  Avg Revenue per Agreement
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
