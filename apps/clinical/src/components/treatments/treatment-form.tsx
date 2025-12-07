'use client';

import { useState } from 'react';

interface TreatmentFormProps {
  appointments: Array<{ id: string; title: string }>;
  initialData?: {
    id?: string;
    appointmentId: string;
    name: string;
    description?: string | null;
    cost: number;
    status: 'planned' | 'in_progress' | 'completed';
  };
  onSubmit: (formData: FormData) => void;
  isLoading: boolean;
  errors?: Record<string, string[] | undefined>;
}

export function TreatmentForm({
  appointments,
  initialData,
  onSubmit,
  isLoading,
  errors,
}: TreatmentFormProps) {
  const [formData, setFormData] = useState({
    appointmentId: initialData?.appointmentId || '',
    name: initialData?.name || '',
    description: initialData?.description || '',
    cost: initialData?.cost !== undefined ? String(initialData.cost) : '',
    status: initialData?.status || 'planned',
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
        <label htmlFor="appointmentId" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Appointment
        </label>
        <select
          id="appointmentId"
          name="appointmentId"
          value={formData.appointmentId}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-zinc-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          required
        >
          <option value="">Select Appointment</option>
          {appointments.map((apt) => (
            <option key={apt.id} value={apt.id}>
              {apt.title}
            </option>
          ))}
        </select>
        {errors?.appointmentId && (
          <p className="mt-1 text-sm text-red-600">{errors.appointmentId[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Treatment Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-zinc-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          required
        />
        {errors?.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="mt-1 block w-full rounded-md border-zinc-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
        ></textarea>
        {errors?.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="cost" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Cost
        </label>
        <input
          type="number"
          id="cost"
          name="cost"
          value={formData.cost}
          onChange={handleChange}
          step="0.01"
          className="mt-1 block w-full rounded-md border-zinc-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          required
        />
        {errors?.cost && (
          <p className="mt-1 text-sm text-red-600">{errors.cost[0]}</p>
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
          <option value="planned">Planned</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        {errors?.status && (
          <p className="mt-1 text-sm text-red-600">{errors.status[0]}</p>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
          disabled={isLoading}
        >
          {isLoading ? 'Saving...' : 'Save Treatment'}
        </button>
      </div>
    </form>
  );
}