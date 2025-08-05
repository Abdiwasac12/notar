"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Image from "next/image";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import {
  participantSchema,
  type ParticipantSchema,
} from "@/lib/formValidation";
import { createParticipant, updateParticipant } from "@/lib/actions";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  CldUploadWidget,
  CloudinaryUploadWidgetResults,
  CloudinaryUploadWidgetError,
} from "next-cloudinary";
import {
  User,
  Camera,
  CheckCircle,
  AlertCircle,
  Users,
  UserCheck,
  Shield,
  Handshake,
} from "lucide-react";
import InputField from "../InputField";

// Client type for the select dropdown
type Client = {
  id: string;
  name: string;
};

const ParticipantForm = ({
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
    watch,
    setValue,
  } = useForm<ParticipantSchema>({
    resolver: zodResolver(participantSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      role: defaultValues?.role ?? "BUYER",
      image: defaultValues?.image ?? "",
      clientId: defaultValues?.clientId ?? "",
    },
  });

  type CloudinaryImage = {
    secure_url: string;
    public_id?: string;
  };

  const [img, setImg] = useState<CloudinaryImage | null>(
    defaultValues?.image ? { secure_url: defaultValues.image } : null
  );

  // Set form values when defaultValues change (for update mode)
  useEffect(() => {
    if (defaultValues && type === "update") {
      setValue("name", defaultValues.name || "");
      setValue("role", defaultValues.role || "BUYER");
      setValue("image", defaultValues.image || "");
      setValue("clientId", defaultValues.clientId || "");

      // Set image state if there's a current image
      if (defaultValues.image) {
        setImg({ secure_url: defaultValues.image });
      }
    }
  }, [defaultValues, setValue, type]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [showPhotoError, setShowPhotoError] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoadingClients, setIsLoadingClients] = useState(true);
  const { toast } = useToast();

  const createAction = useActionState(createParticipant, {
    success: false,
    error: false,
    message: "",
    errors: {},
  });

  const updateAction = useActionState(
    (prevState: any, formData: FormData) =>
      updateParticipant(defaultValues?.id || "", prevState, formData),
    {
      success: false,
      error: false,
      message: "",
      errors: {},
    }
  );

  const [state, formAction] = type === "create" ? createAction : updateAction;
  const router = useRouter();

  // Initialize clients from relatedData or fetch if not available
  useEffect(() => {
    if (relatedData?.clients) {
      setClients(relatedData.clients);
      setIsLoadingClients(false);
    } else {
      // Fallback: fetch clients if not provided in relatedData
      const fetchClients = async () => {
        try {
          const response = await fetch("/api/clients");
          if (response.ok) {
            const data = await response.json();
            setClients(data);
          }
        } catch (error) {
          console.error("Failed to fetch clients:", error);
          toast({
            title: "Error!",
            description: "Failed to load clients. Please refresh the page.",
            variant: "destructive",
          });
        } finally {
          setIsLoadingClients(false);
        }
      };

      fetchClients();
    }
  }, [relatedData, toast]);

  useEffect(() => {
    if (state.success) {
      toast({
        title: "Success!",
        description: `Participant has been ${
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
        description: state.message || `Failed to ${type} participant.`,
        variant: "destructive",
      });
    }
  }, [state, setOpen, router, reset, type, toast]);

  const handleImageUpload = (
    result: CloudinaryUploadWidgetResults,
    widget: { close: () => void }
  ) => {
    setIsUploading(true);
    setUploadSuccess(false);
    setShowPhotoError(false);

    if (
      result?.info &&
      typeof result.info === "object" &&
      "secure_url" in result.info
    ) {
      setImg(result.info as CloudinaryImage);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 2000);
    }

    setIsUploading(false);
    widget.close();
  };

  const handleImageError = (error: CloudinaryUploadWidgetError) => {
    console.error("Upload error:", error);
    setIsUploading(false);
  };

  const handleSubmit = (formData: FormData) => {
    // For create mode, image is required
    // For update mode, image is optional (can keep existing image)
    if (type === "create" && !img?.secure_url) {
      setShowPhotoError(true);
      return;
    }
    setShowPhotoError(false);
    formAction(formData);
  };

  const isUpdate = type === "update";
  const selectedRole = watch("role");

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "BUYER":
        return <User className="w-4 h-4" />;
      case "SELLER":
        return <UserCheck className="w-4 h-4" />;
      case "WITNESS":
        return <Shield className="w-4 h-4" />;
      case "SURETY":
        return <Handshake className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "BUYER":
        return "text-blue-600 dark:text-blue-400";
      case "SELLER":
        return "text-green-600 dark:text-green-400";
      case "WITNESS":
        return "text-purple-600 dark:text-purple-400";
      case "SURETY":
        return "text-orange-600 dark:text-orange-400";
      default:
        return "text-gray-600 dark:text-gray-400";
    }
  };

  return (
    <form action={handleSubmit} className="space-y-4">
      <input type="hidden" name="image" value={img?.secure_url ?? ""} />

      {/* Form Header */}
      <div className="text-center space-y-1">
        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto">
          <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        </div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          {isUpdate ? "Update Participant" : "Create New Participant"}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {isUpdate ? "Update the details below" : "Fill in the details below"}
        </p>
      </div>

      {/* Image Upload Section */}
      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
          Profile Photo
        </label>
        <div className="flex items-center justify-center w-full">
          <CldUploadWidget
            uploadPreset="school"
            onSuccess={handleImageUpload}
            onError={handleImageError}
          >
            {({ open }) => (
              <div className="w-full">
                {img?.secure_url ? (
                  <div className="relative group">
                    <Image
                      src={img.secure_url}
                      alt="Profile preview"
                      width={80}
                      height={80}
                      className="w-16 h-16 rounded-full object-cover mx-auto border-2 border-gray-200 dark:border-gray-600"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-4 h-4 text-white" />
                    </div>
                    <button
                      type="button"
                      onClick={() => open()}
                      aria-label="Change profile photo"
                      className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors"
                    >
                      <Camera className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => open()}
                    disabled={isUploading}
                    aria-label="Upload profile photo"
                    className="w-full h-16 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col items-center justify-center hover:border-blue-400 dark:hover:border-blue-400 transition-colors disabled:opacity-50"
                  >
                    {isUploading ? (
                      <div className="flex items-center gap-1 text-gray-500">
                        <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-xs">Uploading...</span>
                      </div>
                    ) : (
                      <>
                        <Camera className="w-4 h-4 text-gray-400 mb-1" />
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          Click to upload
                        </span>
                      </>
                    )}
                  </button>
                )}
                {uploadSuccess && (
                  <div className="flex items-center gap-1 text-green-600 text-xs mt-1 justify-center">
                    <CheckCircle className="w-3 h-3" />
                    <span>Uploaded!</span>
                  </div>
                )}
              </div>
            )}
          </CldUploadWidget>
        </div>
        {showPhotoError && (
          <p className="text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            Photo required for new participants
          </p>
        )}
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-3">
        <InputField
          label="Full Name"
          name="name"
          register={register}
          error={errors.name}
          icon={<User className="w-3 h-3" />}
          placeholder="Enter participant name"
        />

        {/* Role Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
            Role
          </label>
          <div className="grid grid-cols-2 gap-2">
            {["BUYER", "SELLER", "WITNESS", "SURETY"].map((role) => (
              <label
                key={role}
                className={`relative flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedRole === role
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                    : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                }`}
              >
                <input
                  type="radio"
                  value={role}
                  {...register("role")}
                  className="sr-only"
                />
                <div className={`mr-2 ${getRoleColor(role)}`}>
                  {getRoleIcon(role)}
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {role.charAt(0) + role.slice(1).toLowerCase()}
                </span>
                {selectedRole === role && (
                  <CheckCircle className="w-4 h-4 text-blue-500 absolute right-2" />
                )}
              </label>
            ))}
          </div>
          {errors.role && (
            <p className="text-xs text-red-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              {errors.role.message}
            </p>
          )}
        </div>

        {/* Client Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
            Associated Client{" "}
            {isUpdate && defaultValues?.clientId && (
              <span className="text-gray-500">(Current)</span>
            )}
          </label>
          <div className="relative">
            <select
              {...register("clientId")}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
              disabled={isLoadingClients}
            >
              <option value="">Select a client...</option>
              {clients.map((client) => (
                <option
                  key={client.id}
                  value={client.id}
                  className={
                    defaultValues?.clientId === client.id
                      ? "bg-blue-50 dark:bg-blue-900/20"
                      : ""
                  }
                >
                  {client.name}{" "}
                  {defaultValues?.clientId === client.id && isUpdate
                    ? "(Current)"
                    : ""}
                </option>
              ))}
            </select>
            {isLoadingClients && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
          {errors.clientId && (
            <p className="text-xs text-red-500 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              {errors.clientId.message}
            </p>
          )}
        </div>
      </div>

      {/* Error Messages */}
      {state.errors && Object.keys(state.errors).length > 0 && (
        <div className="p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
          <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
            <AlertCircle className="w-3 h-3" />
            <span className="text-xs font-medium">
              Please fix the following errors:
            </span>
          </div>
          <ul className="mt-1 text-xs text-red-600 dark:text-red-400 space-y-1">
            {Object.entries(state.errors).map(([field, messages]) => (
              <li key={field}>
                {field}: {Array.isArray(messages) ? messages[0] : messages}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Submit Button */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              {isUpdate ? "Updating..." : "Creating..."}
            </div>
          ) : isUpdate ? (
            "Update Participant"
          ) : (
            "Create Participant"
          )}
        </button>
      </div>
    </form>
  );
};

export default ParticipantForm;
