import { db } from "@/lib/db";
import { PrintButton } from "@/components/PrintButton";
import React from "react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Types reused from page.tsx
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

interface ReportLetterClientProps {
  agreementStats: AgreementStats;
  participantStats: ParticipantStats;
  clientStats: ClientStats;
  financialStats: FinancialStats;
}

function ReportLetterClient({
  agreementStats,
  participantStats,
  clientStats,
  financialStats,
}: ReportLetterClientProps) {
  const contentRef = React.useRef<HTMLDivElement>(null);

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="no-print mb-4 flex justify-end">
        <PrintButton
          contentRef={contentRef}
          documentTitle="System Report Letter"
        />
      </div>
      <div
        ref={contentRef}
        className="print-content bg-white p-8 rounded shadow"
      >
        <h1 className="text-2xl font-bold mb-2 text-center">
          System Report Letter
        </h1>
        <p className="mb-6 text-center text-gray-600">
          This letter summarizes the current state of the notary system.
        </p>
        <section className="mb-4">
          <h2 className="font-semibold mb-1">Agreements</h2>
          <ul>
            <li>Total agreements: {agreementStats.total}</li>
            {agreementStats.byStatus.map((s) => (
              <li key={s.status}>
                {s.status}: {s.count}
              </li>
            ))}
          </ul>
        </section>
        <section className="mb-4">
          <h2 className="font-semibold mb-1">Participants</h2>
          <ul>
            <li>Total participants: {participantStats.total}</li>
            {participantStats.byRole.map((r) => (
              <li key={r.role}>
                {r.role}: {r.count}
              </li>
            ))}
          </ul>
        </section>
        <section className="mb-4">
          <h2 className="font-semibold mb-1">Clients</h2>
          <ul>
            <li>Total clients: {clientStats.total}</li>
            <li>With participants: {clientStats.withParticipants}</li>
            <li>Without participants: {clientStats.withoutParticipants}</li>
          </ul>
        </section>
        <section className="mb-4">
          <h2 className="font-semibold mb-1">Financial</h2>
          <ul>
            <li>Total agreements: {financialStats.totalAgreements}</li>
            <li>Completed agreements: {financialStats.completedAgreements}</li>
            <li>Pending agreements: {financialStats.pendingAgreements}</li>
            <li>Estimated revenue: ${financialStats.revenue}</li>
          </ul>
        </section>
        <footer className="mt-8 text-right text-gray-500">
          <p>Generated on {new Date().toLocaleDateString()}</p>
        </footer>
      </div>
    </div>
  );
}

async function getReportData() {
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

  const participants = await db.participant.findMany({
    include: { client: true },
  });

  const clients = await db.client.findMany({
    include: { participants: true },
  });

  const agreementStats: AgreementStats = {
    total: agreements.length,
    byStatus: [],
    byMonth: [],
    byNotary: [],
  };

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

  const participantStats: ParticipantStats = {
    total: participants.length,
    byRole: [],
    byClient: [],
  };

  const roleCount = participants.reduce((acc, participant) => {
    acc[participant.role] = (acc[participant.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  participantStats.byRole = Object.entries(roleCount).map(([role, count]) => ({
    role: role.charAt(0) + role.slice(1).toLowerCase(),
    count,
  }));

  const clientStats: ClientStats = {
    total: clients.length,
    withParticipants: clients.filter((client) => client.participants.length > 0)
      .length,
    withoutParticipants: clients.filter(
      (client) => client.participants.length === 0
    ).length,
  };

  const financialStats: FinancialStats = {
    totalAgreements: agreements.length,
    completedAgreements: agreements.filter((a) => a.status === "COMPLETED")
      .length,
    pendingAgreements: agreements.filter((a) => a.status === "IN_PROGRESS")
      .length,
    revenue: agreements.filter((a) => a.status === "COMPLETED").length * 500,
  };

  return {
    agreementStats,
    participantStats,
    clientStats,
    financialStats,
  };
}

export default async function ReportLetterPage() {
  const data = await getReportData();
  return <ReportLetterClient {...data} />;
}
