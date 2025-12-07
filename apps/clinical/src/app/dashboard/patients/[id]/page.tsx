'use client';

import { getPatientById } from "@dental-prodigy/database";
import { Odontogram } from "@dental-prodigy/ui/odontogram";
import { Card } from "@dental-prodigy/ui/card";
import { Button } from "@dental-prodigy/ui/button";
import { Calendar, FileText, User, AlertCircle, Trash2 } from "lucide-react";
import { notFound, useRouter } from "next/navigation";
import { useState } from "react";
import { EditPatientDialog } from "@/components/patients/edit-patient-dialog";
import { deletePatient } from "@/app/actions/patients";

interface PatientDetailPageClientProps {
  initialPatient: {
    id: string;
    firstName: string;
    lastName: string;
    dob?: string | null;
    gender?: string | null;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    medicalHistory?: string | null;
  } | null;
}

function PatientDetailPageClient({ initialPatient }: PatientDetailPageClientProps) {
  const router = useRouter();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!initialPatient) {
    notFound();
  }

  const handleDelete = async () => {
    if (initialPatient?.id) {
      setIsDeleting(true);
      const result = await deletePatient(initialPatient.id);
      if (result.success) {
        router.push('/dashboard/patients'); // Redirect to patients list after deletion
      } else {
        console.error('Failed to delete patient:', result.error);
        alert('Failed to delete patient.');
        setIsDeleting(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Patient Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
            {initialPatient.firstName[0]}
            {initialPatient.lastName[0]}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {initialPatient.firstName} {initialPatient.lastName}
            </h1>
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <span>ID: {initialPatient.id.slice(0, 8)}</span>
              <span>•</span>
              <span>{initialPatient.gender || "Gender not specified"}</span>
              <span>•</span>
              <span>{initialPatient.dob ? new Date(initialPatient.dob).toLocaleDateString() : "DOB not set"}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            appName="clinical"
            className="flex items-center gap-2 border border-zinc-200 bg-white px-4 py-2 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
          >
            <Calendar className="h-4 w-4" />
            Schedule
          </Button>
          <Button
            appName="clinical"
            className="flex items-center gap-2 bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 rounded-md"
            onClick={() => setIsEditDialogOpen(true)}
          >
            Edit Profile
          </Button>
          <Button
            appName="clinical"
            className="flex items-center gap-2 bg-red-500 px-4 py-2 text-white hover:bg-red-600 rounded-md"
            onClick={() => setIsDeleteDialogOpen(true)}
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4" />
            {isDeleting ? 'Deleting...' : 'Delete Patient'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Info & History */}
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
              <User className="h-4 w-4" />
              Contact Information
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <span className="block text-zinc-500">Email</span>
                <span className="text-zinc-900 dark:text-zinc-100">{initialPatient.email || "N/A"}</span>
              </div>
              <div>
                <span className="block text-zinc-500">Phone</span>
                <span className="text-zinc-900 dark:text-zinc-100">{initialPatient.phone || "N/A"}</span>
              </div>
              <div>
                <span className="block text-zinc-500">Address</span>
                <span className="text-zinc-900 dark:text-zinc-100">{initialPatient.address || "N/A"}</span>
              </div>
            </div>
          </Card>

           <Card className="p-6">
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
              <AlertCircle className="h-4 w-4" />
              Medical Alerts
            </h3>
            <div className="space-y-2">
                {initialPatient.medicalHistory ? (
                    <p className="text-sm text-zinc-700 dark:text-zinc-300">{initialPatient.medicalHistory}</p>
                ) : (
                     <p className="text-sm text-zinc-500">No medical alerts recorded.</p>
                )}
            </div>
          </Card>
        </div>

        {/* Right Column: Odontogram & Treatments */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
                <FileText className="h-4 w-4" />
                Dental Chart
              </h3>
              <div className="text-xs text-zinc-500">
                Last updated: Today
              </div>
            </div>
            
            {/* Odontogram Integration */}
            <Odontogram 
              teethStatus={{
                 1: 'missing',
                 3: 'crown',
                 14: 'decay',
                 19: 'root_canal',
                 30: 'filled'
              }}
            />
          </Card>

          <Card className="p-6">
            <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">Treatment Plan</h3>
            <div className="rounded-md border border-zinc-200 dark:border-zinc-800">
               <div className="p-4 text-center text-sm text-zinc-500">
                  No active treatment plans.
               </div>
            </div>
          </Card>
        </div>
      </div>

      {initialPatient && (
        <EditPatientDialog
          isOpen={isEditDialogOpen}
          onClose={() => setIsEditDialogOpen(false)}
          patient={initialPatient}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {isDeleteDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="relative w-full max-w-sm rounded-lg bg-white p-6 shadow-xl dark:bg-zinc-800">
            <h3 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">Confirm Deletion</h3>
            <p className="mb-6 text-sm text-zinc-700 dark:text-zinc-300">
              Are you sure you want to delete {initialPatient.firstName} {initialPatient.lastName}? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                appName="clinical"
                onClick={() => setIsDeleteDialogOpen(false)}
                className="border border-zinc-300 bg-white px-4 py-2 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              >
                Cancel
              </Button>
              <Button
                appName="clinical"
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default async function PatientDetailPage({ params }: { params: { id: string } }) {
  const patient = await getPatientById(params.id);
  // Ensure patient.dob is converted to ISO string if it's a Date object for client component
  const serializablePatient = patient ? {
    ...patient,
    dob: patient.dob ? new Date(patient.dob).toISOString() : null,
  } : null;

  return <PatientDetailPageClient initialPatient={serializablePatient} />;
}
