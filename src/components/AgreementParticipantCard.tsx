import FormContainer from "./ui/FormContainer";

type AgreementParticipantCardProps = {
  item: {
    id: string;
    agreement: { id: string; subject: string };
    participant: { id: string; name: string };
    role: string;
  };
};

const AgreementParticipantCard = ({ item }: AgreementParticipantCardProps) => {
  return (
    <div className="p-4 rounded-lg shadow-md bg-gray-50 dark:bg-gray-800 mb-4">
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold">
            {item.participant?.name || "-"}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Agreement: {item.agreement?.subject || "-"}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Role: {item.role.charAt(0) + item.role.slice(1).toLowerCase()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FormContainer
            table="agreementParticipant"
            type="update"
            id={item.id}
            defaultValues={{
              id: item.id,
              agreementId: item.agreement?.id,
              participantId: item.participant?.id,
              role: item.role,
            }}
          />
          <FormContainer
            table="agreementParticipant"
            type="delete"
            id={item.id}
          />
        </div>
      </div>
    </div>
  );
};

export default AgreementParticipantCard;
