'use client';

import { useState } from 'react';
import { createAppointment } from '@/app/actions/appointments';

interface AppointmentFormProps {
  patients: Array<{ id: string; firstName: string; lastName: string }>;
  dentists: Array<{ id: string; fullName: string }>;
  initialData?: {
    id?: string;
    patientId: string;
    dentistId: string;
    appointmentDate: string; // ISO string
    reason?: string | null;
    status?: string;
    notes?: string | null;
  };
  onSubmit: (formData: FormData) => void;
  isLoading: boolean;
  errors?: Record<string, string[] | undefined>;
}

export function AppointmentForm({
  patients,
  dentists,
  initialData,
  onSubmit,
  isLoading,
  errors,
}: AppointmentFormProps) {
  const [formData, setFormData] = useState({
    patientId: initialData?.patientId || '',
    dentistId: initialData?.dentistId || '',
    appointmentDate: initialData?.appointmentDate ? new Date(initialData.appointmentDate).toISOString().slice(0, 16) : '', // YYYY-MM-DDTHH:mm format
    reason: initialData?.reason || '',
    status: initialData?.status || 'scheduled',
    notes: initialData?.notes || '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {initialData?.id && <input type="hidden" name="id" value={initialData.id} />}

      <div>
        <label htmlFor="patientId" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Patient
        </label>
        <select
          id="patientId"
          name="patientId"
          value={formData.patientId}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-zinc-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          required
        >
          <option value="">Select Patient</option>
          {patients.map((patient) => (
            <option key={patient.id} value={patient.id}>
              {patient.firstName} {patient.lastName}
            </option>
          ))}
        </select>
        {errors?.patientId && (
          <p className="mt-1 text-sm text-red-600">{errors.patientId[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="dentistId" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Dentist
        </label>
        <select
          id="dentistId"
          name="dentistId"
          value={formData.dentistId}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-zinc-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          required
        >
          <option value="">Select Dentist</option>
          {dentists.map((dentist) => (
            <option key={dentist.id} value={dentist.id}>
              {dentist.fullName}
            </option>
          ))}
        </select>
        {errors?.dentistId && (
          <p className="mt-1 text-sm text-red-600">{errors.dentistId[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="appointmentDate" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Appointment Date & Time
        </label>
        <input
          type="datetime-local"
          id="appointmentDate"
          name="appointmentDate"
          value={formData.appointmentDate}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-zinc-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          required
        />
        {errors?.appointmentDate && (
          <p className="mt-1 text-sm text-red-600">{errors.appointmentDate[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="reason" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Reason
        </label>
        <input
          type="text"
          id="reason"
          name="reason"
          value={formData.reason}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-zinc-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
        />
        {errors?.reason && (
          <p className="mt-1 text-sm text-red-600">{errors.reason[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="status" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Status
        </label>
        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-zinc-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          required
        >
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="canceled">Canceled</option>
          <option value="no_show">No Show</option>
        </select>
        {errors?.status && (
          <p className="mt-1 text-sm text-red-600">{errors.status[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={3}
          className="mt-1 block w-full rounded-md border-zinc-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
        ></textarea>
        {errors?.notes && (
          <p className="mt-1 text-sm text-red-600">{errors.notes[0]}</p>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
          disabled={isLoading}
        >
          {isLoading ? 'Saving...' : 'Save Appointment'}
        </button>
      </div>
    </form>
  );
}