"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Dispatch, SetStateAction, useEffect } from "react";
import { officerSchema, officerUpdateSchema } from "@/lib/formValidation";
import { createOfficer, updateOfficer } from "@/lib/actions";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

const OfficerForm = ({
  setOpen,
  type = "create",
  defaultValues,
}: {
  setOpen: Dispatch<SetStateAction<boolean>>;
  type?: "create" | "update";
  defaultValues?: any;
}) => {
  const schema = type === "create" ? officerSchema : officerUpdateSchema;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      office: defaultValues?.office ?? "",
    },
  });
  const { toast } = useToast();
  const router = useRouter();

  const onSubmit = async (data: any) => {
    try {
      if (type === "create") {
        await createOfficer(data);
        toast({ title: "Officer created!", variant: "success" });
      } else {
        await updateOfficer({ id: defaultValues.id, ...data });
        toast({ title: "Officer updated!", variant: "success" });
      }
      setOpen(false);
      router.refresh();
      reset();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-medium mb-1">Name</label>
        <input
          {...register("name")}
          className="w-full border rounded px-3 py-2"
          placeholder="Officer name"
        />
        {errors.name && (
          <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>
        )}
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">Office</label>
        <input
          {...register("office")}
          className="w-full border rounded px-3 py-2"
          placeholder="Office name"
        />
        {errors.office && (
          <p className="text-xs text-red-500 mt-1">{errors.office.message}</p>
        )}
      </div>
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        disabled={isSubmitting}
      >
        {type === "create" ? "Create Officer" : "Update Officer"}
      </button>
    </form>
  );
};

export default OfficerForm;
