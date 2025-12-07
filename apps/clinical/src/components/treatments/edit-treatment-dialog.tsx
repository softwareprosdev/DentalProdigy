'use client';

import { useState } from 'react';
import { TreatmentForm } from './treatment-form';
import { updateTreatment, deleteTreatment } from '@/app/actions/treatments';
import { X, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface EditTreatmentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  treatment: {
    id: string;
    appointmentId: string;
    name: string;
    description: string | null;
    cost: number;
    status: 'planned' | 'in_progress' | 'completed';
  };
  appointments: Array<{ id: string; title: string }>;
}

export function EditTreatmentDialog({
  isOpen,
  onClose,
  treatment,
  appointments,
}: EditTreatmentDialogProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[] | undefined> | undefined>(undefined);

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setErrors(undefined);
    formData.append('id', treatment.id); // Ensure treatment ID is included

    const result = await updateTreatment(formData);
    setIsLoading(false);

    if (result.success) {
      onClose(); // Close the dialog on successful update
    } else {
      console.error('Failed to update treatment:', result.error || result.errors);
      if (result.errors) {
        setErrors(result.errors);
      } else {
        setErrors({ general: [result.error || 'An unexpected error occurred.'] });
      }
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this treatment record?')) {
      setIsDeleting(true);
      const result = await deleteTreatment(treatment.id);
      setIsDeleting(false);

      if (result.success) {
        onClose(); // Close dialog
        router.refresh(); // Refresh the page to reflect changes
      } else {
        console.error('Failed to delete treatment:', result.error);
        alert('Failed to delete treatment.');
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
        <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-zinc-100">Edit Treatment</h2>
        {errors?.general && (
          <div className="mb-4 rounded-md bg-red-100 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">
            {errors.general[0]}
          </div>
        )}
        <TreatmentForm
          appointments={appointments}
          initialData={treatment}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          errors={errors}
        />
        <div className="mt-4 flex justify-end">
          <button
            onClick={handleDelete}
            disabled={isDeleting || isLoading}
            className="flex items-center gap-2 rounded-md bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            {isDeleting ? 'Deleting...' : 'Delete Treatment'}
          </button>
        </div>
      </div>
    </div>
  );
}