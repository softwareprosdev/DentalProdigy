'use client'; // This component will contain client-side logic for dialogs

import { getAllPatients, getAppointmentsRange, getAllDentists } from "@dental-prodigy/database";
import { CalendarView } from "@/components/appointments/calendar-view";
import { Suspense, useState } from "react";
import { Button } from "@dental-prodigy/ui/button";
import { Plus } from "lucide-react";
import { AddAppointmentDialog } from "@/components/appointments/add-appointment-dialog";

interface Appointment {
  id: string;
  patientName: string;
  appointmentDate: Date;
  status: string;
  reason: string | null;
}

interface AppointmentsPageClientProps {
  initialAppointments: Appointment[];
  allPatients: Array<{ id: string; firstName: string; lastName: string }>;
  allDentists: Array<{ id: string; fullName: string }>;
}

function AppointmentsPageClient({
  initialAppointments,
  allPatients,
  allDentists,
}: AppointmentsPageClientProps) {
  const [isAddAppointmentDialogOpen, setIsAddAppointmentDialogOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ start: Date; end: Date } | undefined>(undefined);

  const handleOpenAddAppointment = (slotInfo?: { start: Date; end: Date }) => {
    setSelectedSlot(slotInfo);
    setIsAddAppointmentDialogOpen(true);
  };

  const handleCloseAddAppointment = () => {
    setSelectedSlot(undefined);
    setIsAddAppointmentDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Appointments
        </h1>
        <Button
          appName="clinical"
          className="flex items-center gap-2 rounded-full bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
          onClick={() => handleOpenAddAppointment()}
        >
          <Plus className="h-4 w-4" />
          Add Appointment
        </Button>
      </div>

      <Suspense fallback={<div>Loading calendar...</div>}>
        <CalendarView
          initialAppointments={initialAppointments}
          onSelectSlot={handleOpenAddAppointment}
          onSelectEvent={handleOpenEditAppointment}
          allPatients={allPatients}
          allDentists={allDentists}
        />
      </Suspense>

      <AddAppointmentDialog
        isOpen={isAddAppointmentDialogOpen}
        onClose={handleCloseAddAppointment}
        selectedSlot={selectedSlot}
        patients={allPatients}
        dentists={allDentists}
      />
    </div>
  );
}

export default async function AppointmentsPage() {
  const start = new Date();
  start.setMonth(start.getMonth() - 1); // Get appointments from last month
  const end = new Date();
  end.setMonth(end.getMonth() + 2); // To two months in the future

  const initialAppointments = await getAppointmentsRange(start, end);
  const allPatients = await getAllPatients();
  const allDentists = await getAllDentists();

  const formattedPatients = allPatients.map(p => ({
    id: p.id,
    firstName: p.firstName,
    lastName: p.lastName,
  }));

  const formattedDentists = allDentists.map(d => ({
    id: d.id,
    fullName: d.fullName,
  }));

  return (
    <AppointmentsPageClient
      initialAppointments={initialAppointments}
      allPatients={formattedPatients}
      allDentists={formattedDentists}
    />
  );
}
