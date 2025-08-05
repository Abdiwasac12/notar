import { z } from "zod";

// Client Schema
export const clientSchema = z.object({
  name: z.string().min(1, { message: "Client name is required!" }),
  email: z
    .string()
    .email({ message: "Invalid email address!" })
    .optional()
    .or(z.literal("")),
  phone: z.string().min(1, { message: "Phone number is required!" }),
  address: z.string().min(1, { message: "Address is required!" }),
  image: z
    .string()
    .url({ message: "Invalid image URL!" })
    .optional()
    .or(z.literal("")),
});

export type ClientSchema = z.infer<typeof clientSchema>;

// Participant Schema
export const participantSchema = z.object({
  name: z.string().min(1, { message: "Participant name is required!" }),
  role: z.enum(["BUYER", "SELLER", "WITNESS", "SURETY"], {
    message: "Role is required!",
  }),
  image: z
    .string()
    .url({ message: "Invalid image URL!" })
    .optional()
    .or(z.literal("")),
  clientId: z.string().min(1, { message: "Client is required!" }),
});

export type ParticipantSchema = z.infer<typeof participantSchema>;

// Participant Update Schema (allows partial updates)
export const participantUpdateSchema = z.object({
  name: z
    .string()
    .min(1, { message: "Participant name is required!" })
    .optional(),
  role: z
    .enum(["BUYER", "SELLER", "WITNESS", "SURETY"], {
      message: "Role is required!",
    })
    .optional(),
  image: z
    .string()
    .url({ message: "Invalid image URL!" })
    .optional()
    .or(z.literal("")),
  clientId: z.string().min(1, { message: "Client is required!" }).optional(),
});

export type ParticipantUpdateSchema = z.infer<typeof participantUpdateSchema>;

// Agreement Schema
export const agreementSchema = z.object({
  title: z.string().min(1, { message: "Title is required!" }),
  subject: z.string().min(1, { message: "Subject is required!" }),
  refNumber: z.string().min(1, { message: "Reference number is required!" }),
  date: z.string().min(1, { message: "Date is required!" }),
  transactionDetails: z
    .string()
    .min(1, { message: "Transaction details are required!" }),
  vehicleType: z.string().optional().or(z.literal("")),
  modelYear: z.string().optional().or(z.literal("")),
  chassisNumber: z.string().optional().or(z.literal("")),
  plateNumber: z.string().optional().or(z.literal("")),
  status: z.enum(
    ["APPROVED", "IN_PROGRESS", "ACTIVE", "COMPLETED", "CANCELLED"],
    { message: "Status is required!" }
  ),
  notaryOfficerId: z
    .string()
    .min(1, { message: "Notary officer is required!" }),
});

export type AgreementSchema = z.infer<typeof agreementSchema>;

// Agreement Update Schema (allows partial updates)
export const agreementUpdateSchema = z.object({
  title: z.string().min(1, { message: "Title is required!" }).optional(),
  subject: z.string().min(1, { message: "Subject is required!" }).optional(),
  refNumber: z
    .string()
    .min(1, { message: "Reference number is required!" })
    .optional(),
  date: z.string().min(1, { message: "Date is required!" }).optional(),
  transactionDetails: z
    .string()
    .min(1, { message: "Transaction details are required!" })
    .optional(),
  vehicleType: z.string().optional().or(z.literal("")).optional(),
  modelYear: z.string().optional().or(z.literal("")).optional(),
  chassisNumber: z.string().optional().or(z.literal("")).optional(),
  plateNumber: z.string().optional().or(z.literal("")).optional(),
  status: z
    .enum(["APPROVED", "IN_PROGRESS", "ACTIVE", "COMPLETED", "CANCELLED"], {
      message: "Status is required!",
    })
    .optional(),
  notaryOfficerId: z
    .string()
    .min(1, { message: "Notary officer is required!" })
    .optional(),
});

export type AgreementUpdateSchema = z.infer<typeof agreementUpdateSchema>;

// AgreementParticipant Schema
export const agreementParticipantSchema = z.object({
  agreementId: z.string().min(1, { message: "Agreement is required!" }),
  participantId: z.string().min(1, { message: "Participant is required!" }),
  role: z.enum(["BUYER", "SELLER", "WITNESS", "SURETY"], {
    message: "Role is required!",
  }),
});

export type AgreementParticipantSchema = z.infer<
  typeof agreementParticipantSchema
>;

// AgreementParticipant Update Schema (allows partial updates)
export const agreementParticipantUpdateSchema = z.object({
  agreementId: z
    .string()
    .min(1, { message: "Agreement is required!" })
    .optional(),
  participantId: z
    .string()
    .min(1, { message: "Participant is required!" })
    .optional(),
  role: z
    .enum(["BUYER", "SELLER", "WITNESS", "SURETY"], {
      message: "Role is required!",
    })
    .optional(),
});

export type AgreementParticipantUpdateSchema = z.infer<
  typeof agreementParticipantUpdateSchema
>;

export const officerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  office: z.string().min(1, "Office is required"),
});

export const officerUpdateSchema = z.object({
  name: z.string().optional(),
  office: z.string().optional(),
});
