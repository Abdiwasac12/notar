import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { EnhancedPrintAgreement } from "@/components/EnhancedPrintAgreement";
import { AgreementContent } from "@/components/AgreementContent";
import FormContainer from "@/components/ui/FormContainer";

export default async function AgreementViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const agreement = await db.agreement.findUnique({
    where: { id },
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
  });

  if (!agreement) return notFound();

  const buyers = agreement.participants.filter((p: any) => p.role === "BUYER");
  const sellers = agreement.participants.filter(
    (p: any) => p.role === "SELLER"
  );
  const witnesses = agreement.participants.filter(
    (p: any) => p.role === "WITNESS"
  );
  const sureties = agreement.participants.filter(
    (p: any) => p.role === "SURETY"
  );

  return (
    <div className="container mx-auto py-8">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Agreement Details</h1>
        <FormContainer
          table="agreement"
          type="update"
          id={agreement.id}
          defaultValues={agreement}
        >
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Edit Agreement
          </button>
        </FormContainer>
      </div>

      <EnhancedPrintAgreement
        agreementRef={agreement.refNumber}
        title="Vehicle Sale Agreement"
      >
        <AgreementContent
          agreement={agreement}
          buyers={buyers}
          sellers={sellers}
          witnesses={witnesses}
          sureties={sureties}
        />
      </EnhancedPrintAgreement>
    </div>
  );
}
