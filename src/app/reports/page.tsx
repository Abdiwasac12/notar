import { db } from "@/lib/db";
import { format, subDays } from "date-fns";
import ReportsClient from "./ReportsClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Types for our data
interface AgreementStats {
  total: number;
  byStatus: { status: string; count: number }[];
  byMonth: { month: string; count: number }[];
  byNotary: { notary: string; count: number }[];
}

interface ParticipantStats {
  total: number;
  byRole: { role: string; count: number }[];
  byClient: { client: string; count: number }[];
}

interface ClientStats {
  total: number;
  withParticipants: number;
  withoutParticipants: number;
}

interface FinancialStats {
  totalAgreements: number;
  completedAgreements: number;
  pendingAgreements: number;
  revenue: number;
}

async function getReportData() {
  // Get all agreements with related data
  const agreements = await db.agreement.findMany({
    include: {
      participants: {
        include: {
          participant: {
            include: { client: true },
          },
        },
      },
      notaryOfficer: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Get all participants
  const participants = await db.participant.findMany({
    include: { client: true },
  });

  // Get all clients
  const clients = await db.client.findMany({
    include: { participants: true },
  });

  // Process agreement statistics
  const agreementStats: AgreementStats = {
    total: agreements.length,
    byStatus: [],
    byMonth: [],
    byNotary: [],
  };

  // Status breakdown
  const statusCount = agreements.reduce((acc, agreement) => {
    acc[agreement.status] = (acc[agreement.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  agreementStats.byStatus = Object.entries(statusCount).map(
    ([status, count]) => ({
      status: status.replace("_", " "),
      count,
    })
  );

  // Monthly breakdown (last 6 months)
  const monthlyData = agreements.reduce((acc, agreement) => {
    const month = format(agreement.createdAt, "MMM yyyy");
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Get last 6 months
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const date = subDays(new Date(), i * 30);
    return format(date, "MMM yyyy");
  }).reverse();

  agreementStats.byMonth = last6Months.map((month) => ({
    month,
    count: monthlyData[month] || 0,
  }));

  // Notary breakdown
  const notaryCount = (agreements as any[]).reduce((acc, agreement) => {
    const notaryName = agreement.notaryOfficer?.name || "Unknown";
    acc[notaryName] = (acc[notaryName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  agreementStats.byNotary = Object.entries(notaryCount)
    .map(([notary, count]) => ({ notary, count: count as number }))
    .sort((a, b) => (b.count as number) - (a.count as number))
    .slice(0, 5);

  // Process participant statistics
  const participantStats: ParticipantStats = {
    total: participants.length,
    byRole: [],
    byClient: [],
  };

  // Role breakdown
  const roleCount = participants.reduce((acc, participant) => {
    acc[participant.role] = (acc[participant.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  participantStats.byRole = Object.entries(roleCount).map(([role, count]) => ({
    role: role.charAt(0) + role.slice(1).toLowerCase(),
    count,
  }));

  // Client breakdown
  const clientCount = participants.reduce((acc, participant) => {
    const clientName = participant.client.name;
    acc[clientName] = (acc[clientName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  participantStats.byClient = Object.entries(clientCount)
    .map(([client, count]) => ({ client, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Process client statistics
  const clientStats: ClientStats = {
    total: clients.length,
    withParticipants: clients.filter((client) => client.participants.length > 0)
      .length,
    withoutParticipants: clients.filter(
      (client) => client.participants.length === 0
    ).length,
  };

  // Process financial statistics
  const financialStats: FinancialStats = {
    totalAgreements: agreements.length,
    completedAgreements: agreements.filter((a) => a.status === "COMPLETED")
      .length,
    pendingAgreements: agreements.filter((a) => a.status === "IN_PROGRESS")
      .length,
    revenue: agreements.filter((a) => a.status === "COMPLETED").length * 500, // Mock revenue calculation
  };

  return {
    agreementStats,
    participantStats,
    clientStats,
    financialStats,
    recentAgreements: agreements.slice(0, 5),
  };
}

export default async function ReportsPage() {
  const data = await getReportData();

  return <ReportsClient data={data} />;
}
