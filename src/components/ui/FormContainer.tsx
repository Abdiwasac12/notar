import FormModal from "./FormModal";
import { db } from "../../lib/db";

export type formContainerProps = {
  table:
    | "client"
    | "participant"
    | "agreement"
    | "agreementParticipant"
    | "officer";
  type: "create" | "update" | "delete";
  data?: any;
  id?: string | number;
  defaultValues?: any;
  children?: React.ReactNode;
};

const FormContainer = async ({
  table,
  type,
  data,
  id,
  defaultValues,
  children,
}: formContainerProps) => {
  let relatedData = {};

  if (type !== "delete") {
    switch (table) {
      case "participant":
        const participantClients = await db.client.findMany({
          select: { id: true, name: true },
        });
        relatedData = { clients: participantClients };
        break;
      case "agreementParticipant":
        const agreementParticipantAgreement = await db.agreement.findMany({
          select: { id: true, subject: true },
        });
        const agreementParticipantPart = await db.participant.findMany({
          select: { id: true, name: true },
        });
        relatedData = {
          agreements: agreementParticipantAgreement,
          participant: agreementParticipantPart,
        };
      default:
        break;
    }
  }

  return (
    <FormModal
      table={table}
      type={type}
      id={id}
      relatedData={relatedData}
      defaultValues={defaultValues}
      data={data}
    >
      {children}
    </FormModal>
  );
};

export default FormContainer;
