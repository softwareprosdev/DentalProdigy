import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { db } from './index';
import { users, clinics, patients, appointments, treatments } from './schema';
import { faker } from '@faker-js/faker';

// 1. Setup Supabase Admin Client
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required in .env for automated seeding.');
  console.error('Please add your Service Role Key from the Supabase Dashboard > Project Settings > API.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function getOrCreateAuthUser(email: string, password: string, fullName: string, role: 'admin' | 'dentist' | 'staff' | 'patient') {
  console.log(`Processing Auth User: ${email}...`);
  
  // 1. Try to retrieve existing user by email
  // Note: listUsers is paginated, for a seed script simple search is okay but admin.listUsers is the way.
  // A better way for a specific user is just to try creating and catch the error, or search.
  // Currently Supabase Admin API doesn't have a simple "getByEmail", we usually use listUsers.
  
  // Let's try creating first.
  const { data: createdData, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role },
  });

  if (createError) {
    // If error is "User already registered", we need to find their ID.
    if (createError.message.includes('already registered') || createError.status === 422) {
      console.log(`  -> User already exists. Fetching ID...`);
      // Fetch the user to get their ID. We have to list users and filter (inefficient for large DBs but fine for seed).
      // Or simpler: We assume the user linked in public.users might match, but we need the AUTH id.
      // We can't easily query auth.users from here without direct SQL access or listUsers.
      // Let's use listUsers.
      const { data: listData } = await supabase.auth.admin.listUsers();
      const existingUser = listData.users.find(u => u.email === email);
      
      if (existingUser) {
        return existingUser.id;
      } else {
        throw new Error(`Could not find existing user ${email} despite collision error.`);
      }
    } else {
      throw createError;
    }
  }

  console.log(`  -> Created new Auth user.`);
  return createdData.user.id;
}

async function main() {
  console.log('🌱 Starting Production-Like Seeding...');

  // --- 1. Create Clinic ---
  const [clinic] = await db.insert(clinics).values({
    name: 'Dental Prodigy Elite Care',
    address: '101 Innovation Dr, Tech City, CA 94000',
    phone: '(555) 019-2834',
  }).returning();
  console.log(`✅ Clinic Created: ${clinic.name}`);


  // --- 2. Create Real Users (Auth + Public Profile) ---
  
  // A. The Dentist (You)
  const dentistEmail = 'dr.smith@dentalprodigy.com';
  const dentistId = await getOrCreateAuthUser(dentistEmail, 'DentalProdigy123!', 'Dr. Sarah Smith', 'dentist');
  
  await db.insert(users).values({
    id: dentistId,
    fullName: 'Dr. Sarah Smith',
    email: dentistEmail,
    phone: '(555) 123-4567',
    role: 'dentist',
  }).onConflictDoUpdate({ target: users.id, set: { role: 'dentist' } }); // Ensure role is set if exists

  // B. Staff Member
  const staffEmail = 'reception@dentalprodigy.com';
  const staffId = await getOrCreateAuthUser(staffEmail, 'DentalProdigy123!', 'John Receptionist', 'staff');

  await db.insert(users).values({
    id: staffId,
    fullName: 'John Receptionist',
    email: staffEmail,
    phone: '(555) 987-6543',
    role: 'staff',
  }).onConflictDoUpdate({ target: users.id, set: { role: 'staff' } });

  // C. A Real Patient (Login enabled)
  const patientEmail = 'jane.doe@example.com';
  const patientUserId = await getOrCreateAuthUser(patientEmail, 'DentalProdigy123!', 'Jane Doe', 'patient');

  await db.insert(users).values({
    id: patientUserId,
    fullName: 'Jane Doe',
    email: patientEmail,
    phone: '(555) 555-5555',
    role: 'patient',
  }).onConflictDoUpdate({ target: users.id, set: { role: 'patient' } });

  console.log('✅ Users Synced with Supabase Auth.');


  // --- 3. Create Patients Data ---
  
  // 3a. Linked Patient (Jane Doe)
  const [linkedPatient] = await db.insert(patients).values({
    userId: patientUserId,
    clinicId: clinic.id,
    firstName: 'Jane',
    lastName: 'Doe',
    dob: new Date('1985-04-12'),
    gender: 'Female',
    address: '456 Maple Ave, Springfield',
    phone: '(555) 555-5555',
    email: patientEmail,
    medicalHistory: 'Penicillin Allergy, Mild Asthma',
  }).returning();

  // 3b. Generate 15 Fake Patients (Unlinked)
  const otherPatientIds: string[] = [];
  for (let i = 0; i < 15; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const [p] = await db.insert(patients).values({
      clinicId: clinic.id,
      firstName: firstName,
      lastName: lastName,
      dob: faker.date.birthdate({ min: 18, max: 80, mode: 'age' }),
      gender: faker.person.sex(),
      address: faker.location.streetAddress(),
      phone: faker.phone.number(),
      email: faker.internet.email({ firstName, lastName }),
      medicalHistory: faker.helpers.arrayElement(['None', 'Hypertension', 'Diabetes', 'Seasonal Allergies']),
    }).returning();
    otherPatientIds.push(p.id);
  }
  console.log(`✅ Created ${otherPatientIds.length + 1} Patient Records.`);


  // --- 4. Create Appointments & Treatments ---
  
  const allPatientIds = [linkedPatient.id, ...otherPatientIds];
  let apptCount = 0;

  for (const pId of allPatientIds) {
    // 1. Completed Appointment (Last Month)
    if (faker.datatype.boolean(0.7)) { // 70% chance
      const [appt] = await db.insert(appointments).values({
        patientId: pId,
        clinicId: clinic.id,
        dentistId: dentistId,
        appointmentDate: faker.date.recent({ days: 45 }), // Past 45 days
        reason: faker.helpers.arrayElement(['Routine Checkup', 'Cleaning', 'Tooth Pain']),
        status: 'completed',
        notes: 'Patient arrived on time. No issues reported.',
      }).returning();

      await db.insert(treatments).values({
        appointmentId: appt.id,
        name: 'Prophylaxis (Adult)',
        description: 'Regular cleaning and polishing.',
        cost: '120.00',
        status: 'completed'
      });
      apptCount++;
    }

    // 2. Scheduled Appointment (Next 2 Weeks)
    if (faker.datatype.boolean(0.4)) { // 40% chance
       await db.insert(appointments).values({
        patientId: pId,
        clinicId: clinic.id,
        dentistId: dentistId,
        appointmentDate: faker.date.soon({ days: 14 }),
        reason: faker.helpers.arrayElement(['Cavity Filling', 'Root Canal Consult', 'Whitening']),
        status: 'scheduled',
        notes: '',
      });
      apptCount++;
    }
  }

  console.log(`✅ Created ${apptCount} Appointments with Treatments.`);
  
  console.log('\n================================================================');
  console.log('🎉 SEEDING COMPLETE');
  console.log('================================================================');
  console.log('You can now log in with the following accounts:');
  console.log('');
  console.log('👨‍⚕️ DENTIST (Clinical App):');
  console.log(`   Email: ${dentistEmail}`);
  console.log(`   Pass:  DentalProdigy123!`);
  console.log('');
  console.log('👩 PATIENT (Patient Portal):');
  console.log(`   Email: ${patientEmail}`);
  console.log(`   Pass:  DentalProdigy123!`);
  console.log('================================================================');
  
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Seeding Failed:', err);
  process.exit(1);
});