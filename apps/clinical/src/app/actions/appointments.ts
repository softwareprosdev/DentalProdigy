'use server';

import { db, appointments } from '@dental-prodigy/database';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const createAppointmentSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
  dentistId: z.string().uuid('Invalid dentist ID'),
  appointmentDate: z.string().datetime('Invalid date format'),
  reason: z.string().optional(),
  status: z.string().default('scheduled'),
  notes: z.string().optional(),
});

export async function createAppointment(formData: FormData) {
  const parsed = createAppointmentSchema.safeParse({
    patientId: formData.get('patientId'),
    dentistId: formData.get('dentistId'),
    appointmentDate: formData.get('appointmentDate'),
    reason: formData.get('reason') || undefined,
    status: formData.get('status') || undefined,
    notes: formData.get('notes') || undefined,
  });

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const { appointmentDate, ...data } = parsed.data;

  try {
    await db.insert(appointments).values({
      ...data,
      appointmentDate: new Date(appointmentDate),
      clinicId: 'a0eebc99-9c0b-4d07-a60d-7b0b6910e5e0', // Placeholder clinicId
    });

    revalidatePath('/dashboard/appointments');
    return { success: true };
  } catch (error) {
    console.error('Failed to create appointment:', error);
    return { success: false, error: 'Failed to create appointment' };
  }
}

const updateAppointmentSchema = createAppointmentSchema.extend({
  id: z.string().uuid('Invalid appointment ID'),
});

export async function createAppointment(formData: FormData) {
  // ... (existing code)
}

export async function updateAppointment(formData: FormData) {
  const parsed = updateAppointmentSchema.safeParse({
    id: formData.get('id'),
    patientId: formData.get('patientId'),
    dentistId: formData.get('dentistId'),
    appointmentDate: formData.get('appointmentDate'),
    reason: formData.get('reason') || undefined,
    status: formData.get('status') || undefined,
    notes: formData.get('notes') || undefined,
  });

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const { id, appointmentDate, ...data } = parsed.data;

  try {
    await db
      .update(appointments)
      .set({
        ...data,
        appointmentDate: new Date(appointmentDate),
        updatedAt: new Date(),
      })
      .where(eq(appointments.id, id));

    revalidatePath('/dashboard/appointments');
    // Revalidate patient detail page if it shows appointments
    revalidatePath(`/dashboard/patients/${data.patientId}`);
    return { success: true };
  } catch (error) {
    console.error('Failed to update appointment:', error);
    return { success: false, error: 'Failed to update appointment' };
  }
}

export async function updateAppointmentDate(id: string, newDate: Date) {
  try {
    await db
      .update(appointments)
      .set({
        appointmentDate: newDate,
        updatedAt: new Date(),
      })
      .where(eq(appointments.id, id));

    revalidatePath('/dashboard/appointments');
    return { success: true };
  } catch (error) {
    console.error('Failed to update appointment:', error);
    return { success: false, error: 'Failed to update appointment' };
  }
}

export async function deleteAppointment(id: string) {
  try {
    await db.delete(appointments).where(eq(appointments.id, id));
    revalidatePath('/dashboard/appointments');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete appointment:', error);
    return { success: false, error: 'Failed to delete appointment' };
  }
}

