'use server';

import { db, treatments } from '@dental-prodigy/database';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const treatmentSchema = z.object({
  appointmentId: z.string().uuid('Invalid appointment ID'),
  name: z.string().min(1, 'Treatment name is required'),
  description: z.string().optional(),
  cost: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid cost format, e.g., 123.45').transform(Number),
  status: z.enum(['planned', 'in_progress', 'completed']).default('planned'),
});

const updateTreatmentSchema = treatmentSchema.partial().extend({
  id: z.string().uuid('Invalid treatment ID'),
});

export async function createTreatment(formData: FormData) {
  const parsed = treatmentSchema.safeParse({
    appointmentId: formData.get('appointmentId'),
    name: formData.get('name'),
    description: formData.get('description') || undefined,
    cost: formData.get('cost'),
    status: formData.get('status') || undefined,
  });

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await db.insert(treatments).values({
      ...parsed.data,
      cost: String(parsed.data.cost), // Drizzle expects string for decimal type
    });

    revalidatePath('/dashboard/records');
    return { success: true };
  } catch (error) {
    console.error('Failed to create treatment:', error);
    return { success: false, error: 'Failed to create treatment' };
  }
}

export async function updateTreatment(formData: FormData) {
  const parsed = updateTreatmentSchema.safeParse({
    id: formData.get('id'),
    appointmentId: formData.get('appointmentId'),
    name: formData.get('name'),
    description: formData.get('description') || undefined,
    cost: formData.get('cost'),
    status: formData.get('status') || undefined,
  });

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const { id, ...data } = parsed.data;

  try {
    await db
      .update(treatments)
      .set({
        ...data,
        cost: data.cost ? String(data.cost) : undefined, // Drizzle expects string for decimal type
        updatedAt: new Date(),
      })
      .where(eq(treatments.id, id));

    revalidatePath('/dashboard/records');
    return { success: true };
  } catch (error) {
    console.error('Failed to update treatment:', error);
    return { success: false, error: 'Failed to update treatment' };
  }
}

export async function deleteTreatment(id: string) {
  try {
    await db.delete(treatments).where(eq(treatments.id, id));
    revalidatePath('/dashboard/records');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete treatment:', error);
    return { success: false, error: 'Failed to delete treatment' };
  }
}