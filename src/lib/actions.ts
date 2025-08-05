"use server";

import { db } from "@/lib/db";
import {
  clientSchema,
  participantSchema,
  participantUpdateSchema,
  agreementSchema,
  agreementUpdateSchema,
  agreementParticipantSchema,
  agreementParticipantUpdateSchema,
  officerSchema,
  officerUpdateSchema,
} from "@/lib/formValidation";

// ===== CLIENT ACTIONS =====

export type ClientActionState = {
  success?: boolean;
  error?: boolean;
  errors?: {
    name?: string[];
    email?: string[];
    phone?: string[];
    address?: string[];
    image?: string[];
  };
  message?: string;
};

export const createClient = async (
  prevState: ClientActionState,
  formData: FormData
): Promise<ClientActionState> => {
  const validatedFields = clientSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      success: false,
      error: true,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Create Client.",
    };
  }

  const { name, email, phone, address, image } = validatedFields.data;

  try {
    await db.client.create({
      data: {
        name,
        email,
        phone,
        address,
        image,
      },
    });

    return {
      success: true,
      error: false,
      message: "Client Created Successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Create Client.",
    };
  }
};

export const updateClient = async (
  id: string,
  prevState: ClientActionState,
  formData: FormData
): Promise<ClientActionState> => {
  const validatedFields = clientSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      success: false,
      error: true,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Update Client.",
    };
  }

  const { name, email, phone, address, image } = validatedFields.data;

  try {
    await db.client.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        address,
        image,
      },
    });

    return {
      success: true,
      error: false,
      message: "Client Updated Successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Update Client.",
    };
  }
};

export const deleteClient = async (id: string) => {
  if (!id) {
    return {
      success: false,
      error: true,
      message: "Error: Client ID is missing.",
    };
  }
  try {
    await db.client.delete({
      where: { id },
    });
    return {
      success: true,
      error: false,
      message: "Client deleted successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Delete Client.",
    };
  }
};

// ===== PARTICIPANT ACTIONS =====

export type ParticipantActionState = {
  success?: boolean;
  error?: boolean;
  errors?: {
    name?: string[];
    role?: string[];
    image?: string[];
    clientId?: string[];
  };
  message?: string;
};

export const createParticipant = async (
  prevState: ParticipantActionState,
  formData: FormData
): Promise<ParticipantActionState> => {
  const validatedFields = participantSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      success: false,
      error: true,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Create Participant.",
    };
  }

  const { name, role, image, clientId } = validatedFields.data;

  try {
    await db.participant.create({
      data: {
        name,
        role,
        image,
        clientId,
      },
    });

    return {
      success: true,
      error: false,
      message: "Participant Created Successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Create Participant.",
    };
  }
};

export const updateParticipant = async (
  id: string,
  prevState: ParticipantActionState,
  formData: FormData
): Promise<ParticipantActionState> => {
  // Get current record to use as fallback for missing fields
  const currentRecord = await db.participant.findUnique({
    where: { id },
    select: { name: true, role: true, image: true, clientId: true },
  });

  if (!currentRecord) {
    return {
      success: false,
      error: true,
      message: "Participant not found.",
    };
  }

  // Parse form data and merge with current values for partial updates
  const formDataObj = Object.fromEntries(formData.entries());
  const updateData = {
    name: formDataObj.name || currentRecord.name,
    role: formDataObj.role || currentRecord.role,
    image: formDataObj.image || currentRecord.image,
    clientId: formDataObj.clientId || currentRecord.clientId,
  };

  const validatedFields = participantSchema.safeParse(updateData);
  if (!validatedFields.success) {
    return {
      success: false,
      error: true,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Invalid Fields. Failed to Update Participant.",
    };
  }

  const { name, role, image, clientId } = validatedFields.data;

  try {
    await db.participant.update({
      where: { id },
      data: {
        name,
        role,
        image,
        clientId,
      },
    });

    return {
      success: true,
      error: false,
      message: "Participant Updated Successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Update Participant.",
    };
  }
};

export const deleteParticipant = async (id: string) => {
  if (!id) {
    return {
      success: false,
      error: true,
      message: "Error: Participant ID is missing.",
    };
  }
  try {
    await db.participant.delete({
      where: { id },
    });
    return {
      success: true,
      error: false,
      message: "Participant deleted successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Delete Participant.",
    };
  }
};

export type AgreementActionState = {
  success?: boolean;
  error?: boolean;
  errors?: {
    title?: string[];
    subject?: string[];
    refNumber?: string[];
    date?: string[];
    transactionDetails?: string[];
    vehicleType?: string[];
    modelYear?: string[];
    chassisNumber?: string[];
    plateNumber?: string[];
    status?: string[];
    notaryOfficerId?: string[];
  };
  message?: string;
};

export const createAgreement = async (
  prevState: AgreementActionState,
  formData: FormData
): Promise<AgreementActionState> => {
  const validatedFields = agreementSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      success: false,
      error: true,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Create Agreement.",
    };
  }

  const {
    title,
    subject,
    refNumber,
    date,
    transactionDetails,
    vehicleType,
    modelYear,
    chassisNumber,
    plateNumber,
    status,
    notaryOfficerId,
  } = validatedFields.data;

  try {
    const agreement = await db.agreement.create({
      data: {
        title,
        subject,
        refNumber,
        date: new Date(date),
        transactionDetails,
        vehicleType: vehicleType || null,
        modelYear: modelYear ? parseInt(modelYear) : null,
        chassisNumber: chassisNumber || null,
        plateNumber: plateNumber || null,
        status,
        notaryOfficerId,
      },
    });

    return {
      success: true,
      error: false,
      message: "Agreement Created Successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Create Agreement.",
    };
  }
};

export const updateAgreement = async (
  id: string,
  prevState: AgreementActionState,
  formData: FormData
): Promise<AgreementActionState> => {
  const validatedFields = agreementSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      success: false,
      error: true,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Update Agreement.",
    };
  }

  const {
    title,
    subject,
    refNumber,
    date,
    transactionDetails,
    vehicleType,
    modelYear,
    chassisNumber,
    plateNumber,
    status,
    notaryOfficerId,
  } = validatedFields.data;

  try {
    await db.agreement.update({
      where: { id },
      data: {
        title,
        subject,
        refNumber,
        date: new Date(date),
        transactionDetails,
        vehicleType: vehicleType || null,
        modelYear: modelYear ? parseInt(modelYear) : null,
        chassisNumber: chassisNumber || null,
        plateNumber: plateNumber || null,
        status,
        notaryOfficerId,
      },
    });

    return {
      success: true,
      error: false,
      message: "Agreement Updated Successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Update Agreement.",
    };
  }
};

export const deleteAgreement = async (id: string) => {
  if (!id) {
    return {
      success: false,
      error: true,
      message: "Error: Agreement ID is missing.",
    };
  }
  try {
    // Use a transaction to delete related records first, then delete the agreement
    await db.$transaction(async (tx) => {
      // First delete all AgreementParticipant records related to this agreement
      await tx.agreementParticipant.deleteMany({
        where: { agreementId: id },
      });

      // Then delete the agreement
      await tx.agreement.delete({
        where: { id },
      });
    });

    return {
      success: true,
      error: false,
      message: "Agreement deleted successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Delete Agreement.",
    };
  }
};

// ===== AGREEMENT PARTICIPANT ACTIONS =====

export type AgreementParticipantActionState = {
  success?: boolean;
  error?: boolean;
  errors?: {
    agreementId?: string[];
    participantId?: string[];
    role?: string[];
  };
  message?: string;
};

export const createAgreementParticipant = async (
  prevState: AgreementParticipantActionState,
  formData: FormData
): Promise<AgreementParticipantActionState> => {
  const validatedFields = agreementParticipantSchema.safeParse(
    Object.fromEntries(formData.entries())
  );
  if (!validatedFields.success) {
    return {
      success: false,
      error: true,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing Fields. Failed to Create Agreement Participant.",
    };
  }
  const { agreementId, participantId, role } = validatedFields.data;
  try {
    await db.agreementParticipant.create({
      data: { agreementId, participantId, role },
    });
    return {
      success: true,
      error: false,
      message: "Agreement Participant Created Successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Create Agreement Participant.",
    };
  }
};

export const updateAgreementParticipant = async (
  id: string,
  prevState: AgreementParticipantActionState,
  formData: FormData
): Promise<AgreementParticipantActionState> => {
  // Get current record to use as fallback for missing fields
  const currentRecord = await db.agreementParticipant.findUnique({
    where: { id },
    select: { agreementId: true, participantId: true, role: true },
  });

  if (!currentRecord) {
    return {
      success: false,
      error: true,
      message: "Agreement Participant not found.",
    };
  }

  // Parse form data and merge with current values for partial updates
  const formDataObj = Object.fromEntries(formData.entries());
  const updateData = {
    agreementId: formDataObj.agreementId || currentRecord.agreementId,
    participantId: formDataObj.participantId || currentRecord.participantId,
    role: formDataObj.role || currentRecord.role,
  };

  const validatedFields = agreementParticipantSchema.safeParse(updateData);
  if (!validatedFields.success) {
    return {
      success: false,
      error: true,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Invalid Fields. Failed to Update Agreement Participant.",
    };
  }

  const { agreementId, participantId, role } = validatedFields.data;
  try {
    await db.agreementParticipant.update({
      where: { id },
      data: { agreementId, participantId, role },
    });
    return {
      success: true,
      error: false,
      message: "Agreement Participant Updated Successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Update Agreement Participant.",
    };
  }
};

export const deleteAgreementParticipant = async (id: string) => {
  if (!id) {
    return {
      success: false,
      error: true,
      message: "Error: Agreement Participant ID is missing.",
    };
  }
  try {
    await db.agreementParticipant.delete({ where: { id } });
    return {
      success: true,
      error: false,
      message: "Agreement Participant deleted successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Delete Agreement Participant.",
    };
  }
};

export async function getOfficers() {
  return db.notaryOfficer.findMany({ orderBy: { name: "asc" } });
}

export async function createOfficer(data: any) {
  const parsed = officerSchema.safeParse(data);
  if (!parsed.success) throw new Error(parsed.error.errors[0].message);
  return db.notaryOfficer.create({ data: parsed.data });
}

export async function updateOfficer(data: any) {
  const { id, ...rest } = data;
  const parsed = officerUpdateSchema.safeParse(rest);
  if (!parsed.success) throw new Error(parsed.error.errors[0].message);
  return db.notaryOfficer.update({ where: { id }, data: parsed.data });
}

export const deleteOfficer = async (id: string) => {
  if (!id) {
    return {
      success: false,
      error: true,
      message: "Error: Officer ID is missing.",
    };
  }
  try {
    await db.notaryOfficer.delete({ where: { id } });
    return {
      success: true,
      error: false,
      message: "Officer deleted successfully.",
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      success: false,
      error: true,
      message: "Database Error: Failed to Delete Officer.",
    };
  }
};
