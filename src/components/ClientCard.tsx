import Image from "next/image";
import Link from "next/link";
import FormContainer from "./ui/FormContainer";
import { Client } from "@prisma/client";
import { Eye } from "lucide-react";

const ClientCard = ({ client }: { client: Client }) => {
  return (
    <div className="p-4 rounded-lg shadow-md bg-gray-50 dark:bg-gray-800">
      <div className="flex items-center space-x-4">
        <Image
          src={client.image || "/noAvatar.png"}
          alt={`${client.name}'s avatar`}
          width={48}
          height={48}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div className="flex-1">
          <h3 className="text-lg font-semibold">{client.name}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {client.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/clients/${client.id}`}
            className="w-7 h-7 flex items-center justify-center rounded-md bg-blue-500 text-white hover:bg-blue-600 transition-colors duration-200"
            title="View client details"
          >
            <Eye size={14} />
          </Link>
          <FormContainer table="client" type="delete" id={client.id} />
        </div>
      </div>
      <div className="mt-4 space-y-2 text-sm">
        {client.phone && (
          <p>
            <span className="font-semibold">Phone:</span> {client.phone}
          </p>
        )}
        {client.address && (
          <p>
            <span className="font-semibold">Address:</span> {client.address}
          </p>
        )}
      </div>
    </div>
  );
};

export default ClientCard;
