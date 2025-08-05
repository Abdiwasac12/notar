import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ModernChart from "@/components/ui/ModernChart";
import ClientStats from "@/components/ui/ClientStats";
import FormContainer from "@/components/ui/FormContainer";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  FileText,
  Users,
  TrendingUp,
  Clock,
  Award,
  Calendar,
  BarChart3,
  Activity,
  Star,
  Shield,
  Download,
  MoreHorizontal,
  Eye,
  Plus,
  Pencil,
} from "lucide-react";

interface ClientPageProps {
  params: Promise<{
    id: string;
  }>;
}

const ClientPage = async ({ params }: ClientPageProps) => {
  const { id } = await params;

  const client = await db.client.findUnique({
    where: { id },
    include: {
      participants: {
        include: {
          agreements: {
            include: {
              agreement: {
                include: {
                  notaryOfficer: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!client) {
    notFound();
  }

  // Get all agreements for this client
  const agreements = await db.agreement.findMany({
    where: {
      participants: {
        some: {
          participant: {
            clientId: client.id,
          },
        },
      },
    },
    include: {
      participants: {
        include: {
          participant: {
            include: {
              client: true,
            },
          },
        },
      },
      notaryOfficer: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Calculate statistics
  const totalAgreements = agreements.length;
  const totalParticipants = client.participants.length;
  const recentAgreements = agreements.slice(0, 5);
  const agreementTypes = agreements.reduce((acc, agreement) => {
    const type = agreement.vehicleType || "Other";
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Get monthly agreement counts for chart
  const monthlyData = agreements.reduce((acc, agreement) => {
    const month = agreement.createdAt.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Prepare chart data
  const agreementTypeChartData = Object.entries(agreementTypes).map(
    ([type, count]) => ({
      label: type,
      value: count,
      color:
        type === "Car"
          ? "bg-gradient-to-r from-blue-500 to-blue-600"
          : type === "Motorcycle"
          ? "bg-gradient-to-r from-green-500 to-green-600"
          : "bg-gradient-to-r from-purple-500 to-purple-600",
    })
  );

  const monthlyChartData = Object.entries(monthlyData)
    .slice(-6)
    .map(([month, count]) => ({
      label: month,
      value: count,
      color: "bg-gradient-to-r from-emerald-500 to-teal-500",
    }));

  // Calculate client activity score
  const activityScore = Math.min(
    100,
    Math.max(0, totalAgreements * 20 + totalParticipants * 10)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10"></div>
        <div className="relative px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link href="/clients">
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center gap-2 hover:bg-white/50 dark:hover:bg-gray-700/50 transition-all duration-200"
                >
                  <ArrowLeft size={18} />
                  Back to Clients
                </Button>
              </Link>
              <div className="h-8 w-px bg-gray-300 dark:bg-gray-600"></div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Client Dashboard
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Comprehensive overview and analytics
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3"></div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Client Profile Hero Section */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-3xl"></div>
          <Card className="relative border-0 shadow-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
                {/* Profile Image */}
                <div className="relative">
                  <div className="relative">
                    <Image
                      src={client.image || "/noAvatar.png"}
                      alt={`${client.name}'s avatar`}
                      width={140}
                      height={140}
                      className="rounded-full border-4 border-white dark:border-gray-900 shadow-lg object-cover"
                    />
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-700">
                      <Star size={14} className="text-white" />
                    </div>
                  </div>
                </div>

                {/* Client Details */}
                <div className="flex-1 text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start gap-4">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {client.name}
                    </h2>
                    <FormContainer
                      table="client"
                      type="update"
                      id={client.id}
                      defaultValues={{
                        id: client.id,
                        name: client.name,
                        email: client.email,
                        phone: client.phone,
                        address: client.address,
                        image: client.image,
                      }}
                    />
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                    {client.email}
                  </p>
                  <div className="flex items-center justify-center lg:justify-start gap-6 mt-4 text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-2">
                      <Phone size={16} className="text-blue-500" />
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {client.phone}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Activity Score */}
                <div className="lg:w-64">
                  <div className="p-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl text-white">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">Activity Score</h3>
                      <Award size={20} className="text-yellow-300" />
                    </div>
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm opacity-90">
                          Engagement Level
                        </span>
                        <span className="text-2xl font-bold">
                          {activityScore}
                        </span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-yellow-300 to-orange-300 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${activityScore}%` }}
                        />
                      </div>
                    </div>
                    <p className="text-sm opacity-90">
                      {activityScore >= 80
                        ? "🌟 Very Active"
                        : activityScore >= 60
                        ? "⭐ Active"
                        : "📈 Moderate"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statistics Dashboard */}
        <ClientStats
          totalAgreements={totalAgreements}
          totalParticipants={totalParticipants}
          recentAgreementsCount={recentAgreements.length}
        />

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg">
                  <BarChart3 size={20} className="text-white" />
                </div>
                Agreement Types Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ModernChart
                data={agreementTypeChartData}
                type="donut"
                className="h-64"
              />
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-lg">
                  <TrendingUp size={20} className="text-white" />
                </div>
                Monthly Activity Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ModernChart
                data={monthlyChartData}
                type="line"
                height={200}
                className="h-64"
              />
            </CardContent>
          </Card>
        </div>

        {/* Recent Agreements */}
        <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg">
                  <Clock size={20} className="text-white" />
                </div>
                Recent Agreements
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Plus size={16} />
                  New Agreement
                </Button>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal size={16} />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAgreements.length > 0 ? (
                recentAgreements.map((agreement, index) => (
                  <div
                    key={agreement.id}
                    className="group flex items-center justify-between p-6 border border-gray-200 dark:border-gray-700 rounded-2xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 dark:hover:from-gray-700 dark:hover:to-gray-600 transition-all duration-300 hover:shadow-lg"
                  >
                    <div className="flex items-center gap-6">
                      <div className="relative">
                        <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                          <FileText size={20} className="text-white" />
                        </div>
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                          <span className="text-xs text-white font-bold">
                            {index + 1}
                          </span>
                        </div>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {agreement.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          Ref: {agreement.refNumber} • {agreement.subject}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          <Badge
                            variant="outline"
                            className="text-xs border-blue-200 text-blue-700 dark:border-blue-700 dark:text-blue-300"
                          >
                            {agreement.vehicleType || "General"}
                          </Badge>
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar size={12} />
                            {agreement.date.toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                          {(agreement as any).notaryOfficer?.name ||
                            "Unknown Officer"}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Notary Officer
                        </p>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Eye size={16} />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText size={32} className="text-gray-400" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
                    No agreements found
                  </p>
                  <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
                    This client hasn&apos;t participated in any agreements yet.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Participants Section */}
        <Card className="border-0 shadow-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg">
                  <Users size={20} className="text-white" />
                </div>
                Team Participants ({totalParticipants})
              </div>
              <Button variant="outline" size="sm">
                <Plus size={16} />
                Add Participant
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {client.participants.map((participant) => (
                <div
                  key={participant.id}
                  className="group p-6 border border-gray-200 dark:border-gray-700 rounded-2xl hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 dark:hover:from-gray-700 dark:hover:to-gray-600 transition-all duration-300 hover:shadow-lg"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="relative">
                      <Image
                        src={participant.image || "/noAvatar.png"}
                        alt={`${participant.name}'s avatar`}
                        width={48}
                        height={48}
                        className="w-12 h-12 rounded-xl object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-700"></div>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                        {participant.name}
                      </h3>
                      <Badge
                        variant="secondary"
                        className="text-xs mt-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 dark:from-green-900/20 dark:to-emerald-900/20 dark:text-green-300"
                      >
                        {participant.role}
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        Agreements:
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">
                        {participant.agreements.length}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            100,
                            (participant.agreements.length /
                              Math.max(
                                ...client.participants.map(
                                  (p) => p.agreements.length
                                ),
                                1
                              )) *
                              100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ClientPage;
