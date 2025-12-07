'use client';

import { getAllTreatments, getAllAppointments } from '@dental-prodigy/database/dashboard-queries';
import { Card, CardContent, CardHeader, CardTitle } from '@dental-prodigy/ui/card';
import { Button } from '@dental-prodigy/ui/button';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AddTreatmentDialog } from '@/components/treatments/add-treatment-dialog';
import { EditTreatmentDialog } from '@/components/treatments/edit-treatment-dialog';
import { deleteTreatment } from '@/app/actions/treatments';
import { useRouter } from 'next/navigation';

export const metadata = {
  title: 'Medical Records | Dental Prodigy',
};

interface Treatment {
    id: string;
    treatmentName: string;
    cost: string; // From Drizzle, decimal returns string
    status: 'planned' | 'in_progress' | 'completed';
    updatedAt: Date;
    patientName: string;
    appointmentId: string; // Needed for editing
    description: string | null; // Needed for editing
}

interface RecordsPageClientProps {
  initialTreatments: Treatment[];
  allAppointments: Array<{ id: string; title: string }>;
}

function RecordsPageClient({ initialTreatments, allAppointments }: RecordsPageClientProps) {
  const router = useRouter();
  const [isAddTreatmentDialogOpen, setIsAddTreatmentDialogOpen] = useState(false);
  const [isEditTreatmentDialogOpen, setIsEditTreatmentDialogOpen] = useState(false);
  const [selectedTreatment, setSelectedTreatment] = useState<Treatment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleOpenAddTreatment = () => setIsAddTreatmentDialogOpen(true);
  const handleCloseAddTreatment = () => {
    setIsAddTreatmentDialogOpen(false);
    router.refresh(); // Refresh data after adding
  };

  const handleOpenEditTreatment = (treatment: Treatment) => {
    setSelectedTreatment(treatment);
    setIsEditTreatmentDialogOpen(true);
  };
  const handleCloseEditTreatment = () => {
    setIsEditTreatmentDialogOpen(false);
    setSelectedTreatment(null);
    router.refresh(); // Refresh data after editing
  };

  const handleDeleteTreatment = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this treatment record?')) {
      setIsDeleting(true);
      const result = await deleteTreatment(id);
      if (result.success) {
        router.refresh(); // Refresh data after deleting
      } else {
        console.error('Failed to delete treatment:', result.error);
        alert('Failed to delete treatment.');
      }
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Medical Records</h2>
        <Button
          appName="clinical"
          className="flex items-center gap-2 rounded-full bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
          onClick={handleOpenAddTreatment}
        >
          <Plus className="h-4 w-4" />
          Add Treatment
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Treatments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {initialTreatments.map((treatment) => (
              <div
                key={treatment.id}
                className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
              >
                <div className="space-y-1">
                  <p className="font-medium leading-none">{treatment.treatmentName}</p>
                  <p className="text-sm text-muted-foreground">
                    Patient: {treatment.patientName}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-muted-foreground">
                    {new Date(treatment.updatedAt).toLocaleDateString()}
                  </div>
                  <div className={`text-sm font-medium ${
                    treatment.status === 'completed' ? 'text-green-600' :
                    treatment.status === 'in_progress' ? 'text-blue-600' : 'text-gray-600'
                  }`}>
                    {treatment.status.replace('_', ' ').toUpperCase()}
                  </div>
                   <div className="font-bold">
                    ${treatment.cost}
                  </div>
                  <Button
                    appName="clinical"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenEditTreatment(treatment)}
                    className="h-8 w-8 p-0"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    appName="clinical"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteTreatment(treatment.id)}
                    disabled={isDeleting}
                    className="h-8 w-8 p-0 text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {initialTreatments.length === 0 && (
              <p className="text-muted-foreground">No records found.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <AddTreatmentDialog
        isOpen={isAddTreatmentDialogOpen}
        onClose={handleCloseAddTreatment}
        appointments={allAppointments}
      />

      {selectedTreatment && (
        <EditTreatmentDialog
          isOpen={isEditTreatmentDialogOpen}
          onClose={handleCloseEditTreatment}
          treatment={selectedTreatment}
          appointments={allAppointments}
        />
      )}
    </div>
  );
}

export default async function RecordsPage() {
  const initialTreatments = await getAllTreatments();
  const allAppointments = await getAllAppointments();

  // Convert cost from string to number for the client component if needed
  const serializableTreatments = initialTreatments.map(t => ({
    ...t,
    cost: parseFloat(t.cost),
  })) as Treatment[];


  return (
    <RecordsPageClient
      initialTreatments={serializableTreatments}
      allAppointments={allAppointments}
    />
  );
}
