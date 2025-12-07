'use server';

import { db, patients } from '@dental-prodigy/database';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

// Define schemas for validation
const patientSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  dob: z.string().optional(), // Can be null or empty string
  gender: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  medicalHistory: z.string().optional(),
});

const updatePatientSchema = patientSchema.partial().extend({
  id: z.string().uuid('Invalid patient ID'),
});

export async function createPatient(formData: FormData) {
  const parsed = patientSchema.safeParse({
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    dob: formData.get('dob') || undefined,
    gender: formData.get('gender') || undefined,
    address: formData.get('address') || undefined,
    phone: formData.get('phone') || undefined,
    email: formData.get('email') || undefined,
    medicalHistory: formData.get('medicalHistory') || undefined,
  });

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const { dob, ...data } = parsed.data;

  try {
    await db.insert(patients).values({
      ...data,
      dob: dob ? new Date(dob) : null,
      // For now, clinicId is hardcoded or determined by user context later
      // Assuming clinicId will be handled by auth or context in a real app
      clinicId: 'a0eebc99-9c0b-4d07-a60d-7b0b6910e5e0', // Placeholder clinicId
    });

    revalidatePath('/dashboard/patients');
    return { success: true };
  } catch (error) {
    console.error('Failed to create patient:', error);
    return { success: false, error: 'Failed to create patient' };
  }
}

export async function updatePatient(formData: FormData) {
  const parsed = updatePatientSchema.safeParse({
    id: formData.get('id'),
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    dob: formData.get('dob') || undefined,
    gender: formData.get('gender') || undefined,
    address: formData.get('address') || undefined,
    phone: formData.get('phone') || undefined,
    email: formData.get('email') || undefined,
    medicalHistory: formData.get('medicalHistory') || undefined,
  });

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const { id, dob, ...data } = parsed.data;

  try {
    await db
      .update(patients)
      .set({
        ...data,
        dob: dob ? new Date(dob) : null,
        updatedAt: new Date(),
      })
      .where(eq(patients.id, id));

    revalidatePath('/dashboard/patients');
    revalidatePath(`/dashboard/patients/${id}`);
    return { success: true };
  } catch (error) {
    console.error('Failed to update patient:', error);
    return { success: false, error: 'Failed to update patient' };
  }
}

export async function deletePatient(id: string) {
  try {
    await db.delete(patients).where(eq(patients.id, id));
    revalidatePath('/dashboard/patients');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete patient:', error);
    return { success: false, error: 'Failed to delete patient' };
  }
}
