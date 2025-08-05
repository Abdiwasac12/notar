import Image from "next/image";
import FormContainer from "./ui/FormContainer";
import { NotaryOfficer } from "@prisma/client";
import { Edit } from "lucide-react";

const OfficerCard = ({ officer }: { officer: NotaryOfficer }) => {
  return (
    <div className="p-4 rounded-lg shadow-md bg-gray-50 dark:bg-gray-800">
      <div className="flex items-center space-x-4">
        <Image
          src={"/noAvatar.png"}
          alt={`${officer.name}'s avatar`}
          width={48}
          height={48}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div className="flex-1">
          <h3 className="text-lg font-semibold">{officer.name}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {officer.office}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FormContainer
            table="officer"
            type="update"
            id={officer.id}
            defaultValues={officer}
          >
            <Edit size={16} className="text-blue-500 cursor-pointer" />
          </FormContainer>
          <FormContainer table="officer" type="delete" id={officer.id} />
        </div>
      </div>
    </div>
  );
};

export default OfficerCard;
