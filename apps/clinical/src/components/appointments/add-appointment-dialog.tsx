'use client';

import { useState } from 'react';
import { AppointmentForm } from './appointment-form';
import { createAppointment } from '@/app/actions/appointments';
import { X } from 'lucide-react';
import moment from 'moment';

interface AddAppointmentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSlot?: { start: Date; end: Date };
  patients: Array<{ id: string; firstName: string; lastName: string }>;
  dentists: Array<{ id: string; fullName: string }>;
}

export function AddAppointmentDialog({
  isOpen,
  onClose,
  selectedSlot,
  patients,
  dentists,
}: AddAppointmentDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[] | undefined> | undefined>(undefined);

  const initialAppointmentDate = selectedSlot
    ? moment(selectedSlot.start).format('YYYY-MM-DDTHH:mm')
    : '';

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setErrors(undefined);

    // Set appointmentDate from selectedSlot if available, or from form
    if (selectedSlot) {
      formData.set('appointmentDate', moment(selectedSlot.start).toISOString());
    } else if (!formData.get('appointmentDate')) {
        // Fallback or error if no date is provided
        setErrors({ appointmentDate: ['Appointment date is required.'] });
        setIsLoading(false);
        return;
    }

    const result = await createAppointment(formData);
    setIsLoading(false);

    if (result.success) {
      onClose();
    } else {
      console.error('Failed to create appointment:', result.error || result.errors);
      if (result.errors) {
        setErrors(result.errors);
      } else {
        setErrors({ general: [result.error || 'An unexpected error occurred.'] });
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="relative w-full max-w-lg rounded-lg bg-white p-6 shadow-xl dark:bg-zinc-800">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          <X className="h-5 w-5" />
        </button>
        <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-zinc-100">Add New Appointment</h2>
        {errors?.general && (
          <div className="mb-4 rounded-md bg-red-100 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">
            {errors.general[0]}
          </div>
        )}
        <AppointmentForm
          patients={patients}
          dentists={dentists}
          initialData={selectedSlot ? {
            patientId: '', // To be selected by user
            dentistId: '', // To be selected by user
            appointmentDate: initialAppointmentDate,
          } : undefined}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          errors={errors}
        />
      </div>
    </div>
  );
}