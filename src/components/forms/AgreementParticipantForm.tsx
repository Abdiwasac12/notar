"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import {
  agreementParticipantSchema,
  agreementParticipantUpdateSchema,
  type AgreementParticipantSchema,
  type AgreementParticipantUpdateSchema,
} from "@/lib/formValidation";
import {
  createAgreementParticipant,
  updateAgreementParticipant,
} from "@/lib/actions";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { useToast } from "@/hooks/use-toast";
import InputField from "../InputField";
import { User, FileText, Users, AlertCircle } from "lucide-react";

// Agreement and Participant types for the select dropdowns
interface Agreement {
  id: string;
  subject: string;
}
interface Participant {
  id: string;
  name: string;
}

const AgreementParticipantForm = ({
  setOpen,
  type = "create",
  defaultValues,
  relatedData,
}: {
  setOpen: Dispatch<SetStateAction<boolean>>;
  type?: "create" | "update";
  defaultValues?: any;
  relatedData?: any;
}) => {
  const {
    register,
    formState: { errors },
    reset,
    setValue,
  } = useForm<AgreementParticipantSchema>({
    resolver: zodResolver(agreementParticipantSchema),
    defaultValues: {
      agreementId: defaultValues?.agreementId ?? "",
      participantId: defaultValues?.participantId ?? "",
      role: defaultValues?.role ?? "BUYER",
    },
  });

  // Set form values when defaultValues change (for update mode)
  useEffect(() => {
    if (defaultValues && type === "update") {
      setValue("agreementId", defaultValues.agreementId || "");
      setValue("participantId", defaultValues.participantId || "");
      setValue("role", defaultValues.role || "BUYER");
    }
  }, [defaultValues, setValue, type]);

  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isLoadingAgreements, setIsLoadingAgreements] = useState(true);
  const [isLoadingParticipants, setIsLoadingParticipants] = useState(true);

  const createAction = useActionState(createAgreementParticipant, {
    success: false,
    error: false,
    message: "",
    errors: {},
  });

  const updateAction = useActionState(
    (prevState: any, formData: FormData) =>
      updateAgreementParticipant(defaultValues?.id || "", prevState, formData),
    {
      success: false,
      error: false,
      message: "",
      errors: {},
    }
  );

  const [state, formAction] = type === "create" ? createAction : updateAction;
  const router = useRouter();
  const { toast } = useToast();

  // Fetch agreements and participants
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/agreement-participants");
        if (response.ok) {
          const data = await response.json();
          setAgreements(data.agreements);
          setParticipants(data.participants);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
        toast({
          title: "Error!",
          description: "Failed to load agreements and participants.",
          variant: "destructive",
        });
      } finally {
        setIsLoadingAgreements(false);
        setIsLoadingParticipants(false);
      }
    };

    if (!relatedData?.agreements || !relatedData?.participants) {
      fetchData();
    } else {
      setAgreements(relatedData.agreements);
      setParticipants(relatedData.participants);
      setIsLoadingAgreements(false);
      setIsLoadingParticipants(false);
    }
  }, [relatedData, toast]);

  useEffect(() => {
    if (state.success) {
      toast({
        title: "Success!",
        description: `Agreement Participant has been ${
          type === "create" ? "created" : "updated"
        } successfully!`,
        variant: "success",
      });
      setOpen(false);
      router.refresh();
      reset();
    } else if (state.error) {
      toast({
        title: "Error!",
        description:
          state.message || `Failed to ${type} agreement participant.`,
        variant: "destructive",
      });
    }
  }, [state, setOpen, router, reset, type, toast]);

  return (
    <form action={formAction} className="space-y-4">
      {/* Form Header */}
      <div className="text-center space-y-1">
        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto">
          <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        </div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          {type === "update"
            ? "Update Agreement Participant"
            : "Create New Agreement Participant"}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {type === "update"
            ? "Update the details below"
            : "Fill in the details below"}
        </p>
      </div>

      {/* Agreement Select */}
      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
          Agreement
        </label>
        <div className="relative">
          <select
            {...register("agreementId")}
            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            disabled={isLoadingAgreements}
          >
            <option value="">Select an agreement...</option>
            {agreements.map((agreement) => (
              <option key={agreement.id} value={agreement.id}>
                {agreement.subject}
              </option>
            ))}
          </select>
          {isLoadingAgreements && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
        {errors.agreementId && (
          <p className="text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            {errors.agreementId.message}
          </p>
        )}
      </div>

      {/* Participant Select */}
      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
          Participant
        </label>
        <div className="relative">
          <select
            {...register("participantId")}
            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            disabled={isLoadingParticipants}
          >
            <option value="">Select a participant...</option>
            {participants.map((participant) => (
              <option key={participant.id} value={participant.id}>
                {participant.name}
              </option>
            ))}
          </select>
          {isLoadingParticipants && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
        {errors.participantId && (
          <p className="text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            {errors.participantId.message}
          </p>
        )}
      </div>

      {/* Role Select */}
      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
          Role
        </label>
        <select
          {...register("role")}
          className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Select a role...</option>
          <option value="BUYER">Buyer</option>
          <option value="SELLER">Seller</option>
          <option value="WITNESS">Witness</option>
          <option value="SURETY">Surety</option>
        </select>
        {errors.role && (
          <p className="text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            {errors.role.message}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={
            state.success ||
            state.error ||
            isLoadingAgreements ||
            isLoadingParticipants
          }
        >
          {isLoadingAgreements || isLoadingParticipants
            ? "Loading..."
            : type === "update"
            ? "Update"
            : "Create"}
        </button>
      </div>
    </form>
  );
};

export default AgreementParticipantForm;
