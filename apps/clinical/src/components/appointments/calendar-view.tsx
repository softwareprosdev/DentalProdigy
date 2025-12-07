'use client';

import { useState, useCallback } from 'react';
import { Calendar, momentLocalizer, Views, Event, DateLocalizer } from 'react-big-calendar';
import withDragAndDrop, { withDragAndDropProps } from 'react-big-calendar/lib/addons/dragAndDrop';
import moment from 'moment';
import { updateAppointmentDate } from '@/app/actions/appointments';

// Styles
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css';
import '@/app/dashboard/appointments/calendar-styles.css'; // Custom styles

const localizer = momentLocalizer(moment);
const DnDCalendar = withDragAndDrop(Calendar);

interface Appointment {
  id: string;
  patientName: string;
  appointmentDate: Date;
  status: string;
  reason: string | null;
}

interface CalendarEvent extends Event {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource?: any;
}

import { useState, useCallback } from 'react';

import { Calendar, momentLocalizer, Views, Event, DateLocalizer } from 'react-big-calendar';

import withDragAndDrop, { withDragAndDropProps } from 'react-big-calendar/lib/addons/dragAndDrop';

import moment from 'moment';

import { updateAppointmentDate } from '@/app/actions/appointments';

import { EditAppointmentDialog } from './edit-appointment-dialog';

import { useRouter } from 'next/navigation';



// Styles

import 'react-big-calendar/lib/css/react-big-calendar.css';

import 'react-big-calendar/lib/addons/dragAndDrop/styles.css';

import '@/app/dashboard/appointments/calendar-styles.css'; // Custom styles



const localizer = momentLocalizer(moment);

const DnDCalendar = withDragAndDrop(Calendar);



interface Appointment {

  id: string;

  patientId: string; // Add patientId here

  dentistId: string; // Add dentistId here

  patientName: string;

  appointmentDate: Date;

  status: string;

  reason: string | null;

  notes: string | null; // Add notes

}



interface CalendarEvent extends Event {

  id: string;

  title: string;

  start: Date;

  end: Date;

  resource: Appointment; // Make resource type-safe

}



interface CalendarViewProps {

  initialAppointments: Appointment[];

  defaultDate?: Date;

  onSelectSlot: (slotInfo: { start: Date; end: Date }) => void;

  allPatients: Array<{ id: string; firstName: string; lastName: string }>;

  allDentists: Array<{ id: string; fullName: string }>;

}



export function CalendarView({

  initialAppointments,

  defaultDate = new Date(),

  onSelectSlot,

  allPatients,

  allDentists,

}: CalendarViewProps) {

  const router = useRouter();

  const [events, setEvents] = useState<CalendarEvent[]>(

    initialAppointments.map((apt) => ({

      id: apt.id,

      title: `${apt.patientName} - ${apt.reason || 'No Reason'} `,

      start: new Date(apt.appointmentDate),

      end: moment(apt.appointmentDate).add(1, 'hour').toDate(), // Default 1 hour

      resource: apt,

    }))

  );

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);



  const onEventDrop: withDragAndDropProps['onEventDrop'] = useCallback(

    async ({ event, start, end }) => {

      const movedEvent = event as CalendarEvent;

      const originalStart = movedEvent.start;



      // Optimistic Update

      setEvents((prev) => {

        const existing = prev.find((ev) => ev.id === movedEvent.id);

        const filtered = prev.filter((ev) => ev.id !== movedEvent.id);

        if (!existing) return prev;

        return [...filtered, { ...existing, start: new Date(start), end: new Date(end) }];

      });



      // Server Update

      const result = await updateAppointmentDate(movedEvent.id, new Date(start));



      if (!result.success) {

        // Revert on failure

        console.error('Update failed, reverting...');

        setEvents((prev) => {

           const existing = prev.find((ev) => ev.id === movedEvent.id);

           const filtered = prev.filter((ev) => ev.id !== movedEvent.id);

           if (!existing) return prev;

           return [...filtered, { ...existing, start: originalStart, end: moment(originalStart).add(1, 'hour').toDate() }];

        });

        alert('Failed to move appointment.');

      } else {

        router.refresh(); // Refresh page to re-fetch data and ensure consistency

      }

    },

    [router]

  );



  const onSelectEvent = useCallback((event: CalendarEvent) => {

    setSelectedAppointment(event.resource);

    setIsEditDialogOpen(true);

  }, []);



  const handleEditDialogClose = () => {

    setIsEditDialogOpen(false);

    setSelectedAppointment(null);

    router.refresh(); // Refresh page to re-fetch data and ensure consistency after edit/delete

  }



  return (

    <div className="h-[600px] w-full bg-white p-4 shadow rounded-md">

      <DnDCalendar

        localizer={localizer}

        events={events}

        defaultDate={defaultDate}

        defaultView={Views.WEEK}

        views={[Views.MONTH, Views.WEEK, Views.DAY]}

        step={60}

        showMultiDayTimes

        onEventDrop={onEventDrop}

        onSelectEvent={onSelectEvent}

        onSelectSlot={onSelectSlot}

        resizable={false} // Keeping it simple for now, just moving

        selectable

      />



      {selectedAppointment && (

        <EditAppointmentDialog

          isOpen={isEditDialogOpen}

          onClose={handleEditDialogClose}

          appointment={selectedAppointment}

          patients={allPatients}

          dentists={allDentists}

        />

      )}

    </div>

  );

}


