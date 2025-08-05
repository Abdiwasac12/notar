"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import {
  agreementSchema,
  agreementUpdateSchema,
  AgreementSchema,
  AgreementUpdateSchema,
} from "@/lib/formValidation";
import { createAgreement, updateAgreement } from "@/lib/actions";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { useToast } from "@/hooks/use-toast";
import InputField from "../InputField";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

const statusOptions = [
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Active", value: "ACTIVE" },
  { label: "Approved", value: "APPROVED" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
];

type NotaryOfficer = {
  id: string;
  name: string;
  office?: string;
};

const AgreementForm = ({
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
    formState: { errors, isSubmitting },
    reset,
  } = useForm<AgreementSchema | AgreementUpdateSchema>({
    resolver: zodResolver(
      type === "create" ? agreementSchema : agreementUpdateSchema
    ),
    defaultValues: {
      title: defaultValues?.title ?? "",
      subject: defaultValues?.subject ?? "",
      refNumber: defaultValues?.refNumber ?? "",
      date: defaultValues?.date
        ? new Date(defaultValues.date).toISOString().split("T")[0]
        : "",
      transactionDetails: defaultValues?.transactionDetails ?? "",
      vehicleType: defaultValues?.vehicleType ?? "",
      modelYear: defaultValues?.modelYear ?? "",
      chassisNumber: defaultValues?.chassisNumber ?? "",
      plateNumber: defaultValues?.plateNumber ?? "",
      status: defaultValues?.status ?? "IN_PROGRESS",
      notaryOfficerId: defaultValues?.notaryOfficerId ?? "",
    },
  });

  const [notaryOfficers, setNotaryOfficers] = useState<NotaryOfficer[]>([]);
  const { toast } = useToast();
  const [state, formAction] = useActionState(
    type === "create"
      ? createAgreement
      : (prevState: any, formData: FormData) => {
          // Only include fields that have values for partial updates
          const formDataObj = Object.fromEntries(formData.entries());
          const filteredFormData = new FormData();

          Object.entries(formDataObj).forEach(([key, value]) => {
            if (value && value.toString().trim() !== "") {
              filteredFormData.append(key, value.toString());
            }
          });

          return updateAgreement(
            defaultValues?.id,
            prevState,
            filteredFormData
          );
        },
    {
      success: false,
      error: false,
      message: "",
      errors: {},
    }
  );
  const router = useRouter();

  // Fetch notary officers
  useEffect(() => {
    const fetchNotaryOfficers = async () => {
      try {
        const res = await fetch("/api/notary-officers");
        if (res.ok) {
          const data = await res.json();
          setNotaryOfficers(data);
        }
      } catch {}
    };
    fetchNotaryOfficers();
  }, []);

  useEffect(() => {
    if (state.success) {
      toast({
        title: "Success!",
        description: `Agreement has been ${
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
          state.message ||
          `Failed to ${type === "create" ? "create" : "update"} agreement.`,
        variant: "destructive",
      });
    }
  }, [state, setOpen, router, reset, toast, type]);

  const handleSubmit = (formData: FormData) => {
    formAction(formData);
  };

  return (
    <form action={handleSubmit} className="space-y-4">
      <InputField
        label={type === "update" ? "Title (Optional)" : "Title"}
        name="title"
        register={register}
        error={errors.title}
      />
      <InputField
        label={type === "update" ? "Subject (Optional)" : "Subject"}
        name="subject"
        register={register}
        error={errors.subject}
      />
      <InputField
        label={
          type === "update" ? "Reference Number (Optional)" : "Reference Number"
        }
        name="refNumber"
        register={register}
        error={errors.refNumber}
      />
      <InputField
        label={type === "update" ? "Date (Optional)" : "Date"}
        type="date"
        name="date"
        register={register}
        error={errors.date}
      />
      <InputField
        label={
          type === "update"
            ? "Transaction Details (Optional)"
            : "Transaction Details"
        }
        name="transactionDetails"
        register={register}
        error={errors.transactionDetails}
      />
      <InputField
        label="Vehicle Type"
        name="vehicleType"
        register={register}
        error={errors.vehicleType}
      />
      <InputField
        label="Model Year"
        type="number"
        name="modelYear"
        register={register}
        error={errors.modelYear}
      />
      <InputField
        label="Chassis Number"
        name="chassisNumber"
        register={register}
        error={errors.chassisNumber}
      />
      <InputField
        label="Plate Number"
        name="plateNumber"
        register={register}
        error={errors.plateNumber}
      />
      <div>
        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
          Status{" "}
          {type === "update" && (
            <span className="text-gray-500">(Optional)</span>
          )}
        </label>
        <select
          {...register("status")}
          className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {errors.status && (
          <span className="text-xs text-red-500">{errors.status.message}</span>
        )}
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
          Notary Officer{" "}
          {type === "update" && (
            <span className="text-gray-500">(Optional)</span>
          )}
        </label>
        <select
          {...register("notaryOfficerId")}
          className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">
            {type === "update"
              ? "Keep current notary officer"
              : "Select Notary Officer"}
          </option>
          {notaryOfficers.map((officer) => (
            <option key={officer.id} value={officer.id}>
              {officer.name}
              {officer.office ? ` (${officer.office})` : ""}
            </option>
          ))}
        </select>
        {errors.notaryOfficerId && (
          <span className="text-xs text-red-500">
            {errors.notaryOfficerId.message}
          </span>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {type === "create" ? "Create Agreement" : "Update Agreement"}
      </Button>
    </form>
  );
};

export default AgreementForm;
