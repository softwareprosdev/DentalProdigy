'use client';

import { useState } from 'react';
import { PatientForm } from './patient-form';
import { updatePatient } from '@/app/actions/patients';
import { X } from 'lucide-react';

interface EditPatientDialogProps {
  isOpen: boolean;
  onClose: () => void;
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    dob?: string | null;
    gender?: string | null;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    medicalHistory?: string | null;
  };
}

export function EditPatientDialog({ isOpen, onClose, patient }: EditPatientDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[] | undefined> | undefined>(undefined);

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setErrors(undefined);
    formData.append('id', patient.id); // Add patient ID to form data
    const result = await updatePatient(formData);
    setIsLoading(false);

    if (result.success) {
      onClose(); // Close the dialog on successful update
    } else {
      console.error('Failed to update patient:', result.error || result.errors);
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
        <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-zinc-100">Edit Patient Profile</h2>
        {errors?.general && (
          <div className="mb-4 rounded-md bg-red-100 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">
            {errors.general[0]}
          </div>
        )}
        <PatientForm initialData={patient} onSubmit={handleSubmit} isLoading={isLoading} errors={errors} />
      </div>
    </div>
  );
}