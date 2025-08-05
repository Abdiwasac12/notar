"use client";

import { useState, useEffect, Dispatch, SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import dynamic from "next/dynamic";
import { X, AlertTriangle, User, Trash2, Edit, Plus } from "lucide-react";
import { formContainerProps } from "./FormContainer";
import {
  deleteAgreement,
  deleteAgreementParticipant,
  deleteClient,
  deleteParticipant,
  deleteOfficer,
} from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { Button } from "./button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card";

const ClientForm = dynamic(() => import("../forms/ClientForm"), {
  loading: () => (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  ),
});
const ParticipantForm = dynamic(() => import("../forms/ParticipantForm"), {
  loading: () => (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  ),
});
const AgreementForm = dynamic(() => import("../forms/AgreementForm"), {
  loading: () => (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  ),
});
const AgreementParticipantForm = dynamic(
  () => import("../forms/AgreementParticipantForm"),
  {
    loading: () => (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    ),
  }
);
const OfficerForm = dynamic(() => import("../forms/OfficerForm"), {
  loading: () => (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  ),
});

const deleteActionMap = {
  client: deleteClient,
  participant: deleteParticipant,
  agreement: deleteAgreement,
  agreementParticipant: deleteAgreementParticipant,
  officer: require("@/lib/actions").deleteOfficer,
};

const forms: {
  [key: string]: (
    setOpen: Dispatch<SetStateAction<boolean>>,
    type: "create" | "update",
    defaultValues?: any,
    relatedData?: any,
    data?: any
  ) => React.ReactElement;
} = {
  client: (setOpen, type, defaultValues, relatedData, data) => (
    <ClientForm
      setOpen={setOpen}
      type={type}
      defaultValues={defaultValues}
      relatedData={relatedData}
    />
  ),
  participant: (setOpen, type, defaultValues, relatedData, data) => (
    <ParticipantForm
      setOpen={setOpen}
      type={type}
      defaultValues={defaultValues}
      relatedData={relatedData}
    />
  ),
  agreement: (setOpen, type, defaultValues, relatedData, data) => (
    <AgreementForm
      setOpen={setOpen}
      type={type}
      defaultValues={defaultValues}
      relatedData={relatedData}
    />
  ),
  agreementParticipant: (setOpen, type, defaultValues, relatedData, data) => (
    <AgreementParticipantForm
      setOpen={setOpen}
      type={type}
      defaultValues={defaultValues}
      relatedData={relatedData}
    />
  ),
  officer: (setOpen, type, defaultValues, relatedData, data) => (
    <OfficerForm setOpen={setOpen} type={type} defaultValues={defaultValues} />
  ),
};

const getTableIcon = (table: string) => {
  switch (table) {
    case "client":
      return <User className="w-4 h-4" />;
    case "participant":
      return <User className="w-4 h-4" />;
    case "agreementParticipant":
      return <User className="w-4 h-4" />;
    default:
      return <User className="w-4 h-4" />;
  }
};

const getTableTitle = (table: string, type: string) => {
  let tableName = table.charAt(0).toUpperCase() + table.slice(1);
  if (table === "agreementParticipant") tableName = "Agreement Participant";
  switch (type) {
    case "create":
      return `Create New ${tableName}`;
    case "update":
      return `Update ${tableName}`;
    case "delete":
      return `Delete ${tableName}`;
    default:
      return tableName;
  }
};

const FormModal = ({
  table,
  type,
  data,
  id,
  defaultValues,
  relatedData,
  children,
}: formContainerProps & { children?: React.ReactNode } & {
  relatedData?: any;
}) => {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const Form = () => {
    // Create a wrapper function for delete actions
    const deleteAction = async (
      prevState: { success: boolean; error: boolean; message: string },
      formData: FormData
    ) => {
      const id = formData.get("id") as string;
      const action = deleteActionMap[table as keyof typeof deleteActionMap];
      if (action) {
        return await action(id);
      }
      return { success: false, error: true, message: "Action not found" };
    };

    const [state, formAction] = useActionState(deleteAction, {
      success: false,
      error: false,
      message: "",
    });

    useEffect(() => {
      if (state.success) {
        toast({
          title: "Success!",
          description: `${
            table.charAt(0).toUpperCase() + table.slice(1)
          } has been ${
            type === "create"
              ? "created"
              : type === "update"
              ? "updated"
              : "deleted"
          } successfully!`,
          variant: "success",
        });
        setOpen(false);
        router.refresh();
      } else if (state.error) {
        toast({
          title: "Error!",
          description: state.message || `Failed to ${type} ${table}.`,
          variant: "destructive",
        });
      }
    }, [state, router, setOpen, type, table, toast]);

    if (type === "delete" && id) {
      return (
        <form action={formAction} className="space-y-6">
          <input type="hidden" name="id" value={id} />

          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 dark:bg-red-900/20 rounded-full">
            <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>

          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Are you absolutely sure?
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              This action cannot be undone. This will permanently delete the{" "}
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {table}
              </span>{" "}
              and remove all associated data from our servers.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive" className="flex-1">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </form>
      );
    }

    if (type === "create" || type === "update") {
      const FormComponent = forms[table];
      if (FormComponent) {
        return FormComponent(setOpen, type, defaultValues, relatedData, data);
      }
    }

    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">Form not found!</p>
      </div>
    );
  };

  return (
    <>
      <div onClick={() => setOpen(true)} className="cursor-pointer">
        {children || (
          <Button
            variant={type === "delete" ? "destructive" : "default"}
            size="sm"
            className="flex items-center gap-2"
          >
            {type === "create" && <Plus className="mr-2 h-4 w-4" />}
            {type === "update" && <Edit className="mr-2 w-4 h-4" />}
            {type === "delete" && <Trash2 className="mr-2 w-4 h-4" />}
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </Button>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto">
            <Card className="w-full shadow-2xl border-0 bg-white dark:bg-gray-900">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full">
                    {getTableIcon(table)}
                  </div>
                  <div>
                    <CardTitle className="text-lg font-semibold">
                      {getTableTitle(table, type)}
                    </CardTitle>
                    <CardDescription className="text-sm">
                      {type === "create" && "Add a new record to the system"}
                      {type === "update" && "Modify the existing record"}
                      {type === "delete" && "Remove this record permanently"}
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setOpen(false)}
                  className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="pt-0">
                <Form />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  );
};

export default FormModal;
