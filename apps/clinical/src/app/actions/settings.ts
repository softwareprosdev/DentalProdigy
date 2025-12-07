'use server';

import { db, userSettings } from '@dental-prodigy/database';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { createSupabaseServerComponentClient } from '@dental-prodigy/auth';
import { cookies } from 'next/headers';

export async function saveSettings(formData: FormData) {
  const cookieStore = cookies; // Pass the function reference
  const supabase = createSupabaseServerComponentClient(cookieStore);
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Unauthorized' };
  }

  const theme = formData.get('theme') as string;
  const notifications = formData.get('notifications') === 'on';
  const language = formData.get('language') as string;

  try {
    await db
      .insert(userSettings)
      .values({
        userId: user.id,
        theme,
        notifications,
        language,
      })
      .onConflictDoUpdate({
        target: userSettings.userId,
        set: {
          theme,
          notifications,
          language,
          updatedAt: new Date(),
        },
      });

    revalidatePath('/dashboard/settings');
    return { success: true };
  } catch (error) {
    console.error('Failed to save settings:', error);
    return { success: false, error: 'Failed to save settings' };
  }
}
