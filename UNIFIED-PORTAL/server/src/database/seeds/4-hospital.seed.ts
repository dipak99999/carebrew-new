import { DataSource } from 'typeorm';
import { Hospital, HospitalType } from '../../modules/settings/entities/hospital.entity';

export const hospitalSeed = async (dataSource: DataSource): Promise<Hospital> => {
  const hospitalRepository = dataSource.getRepository(Hospital);

  // Check if hospital already exists
  let hospital = await hospitalRepository.findOne({
    where: { email: 'admin@carebrew.com' },
  });

  if (hospital) {
    console.log('  → Hospital already exists: CareBrew Medical Center');
    return hospital;
  }

  // Create default hospital
  hospital = hospitalRepository.create({
    name: 'CareBrew Medical Center',
    registrationNumber: 'HOS-2026-001',
    type: HospitalType.MULTI_SPECIALTY,
    email: 'admin@carebrew.com',
    phone: '+1-234-567-8900',
    emergencyPhone: '+1-234-567-8911',
    website: 'https://carebrew.com',
    address: {
      street: '123 Medical Plaza Drive',
      city: 'Healthcare City',
      state: 'Medical State',
      country: 'United States',
      postalCode: '12345',
      coordinates: {
        latitude: 40.7128,
        longitude: -74.0060,
      },
    },
    totalBeds: 500,
    icuBeds: 50,
    operationTheaters: 10,
    departments: [
      'Emergency',
      'Cardiology',
      'Neurology',
      'Orthopedics',
      'Pediatrics',
      'Obstetrics & Gynecology',
      'General Surgery',
      'Internal Medicine',
      'Radiology',
      'Pathology',
      'Anesthesiology',
      'Psychiatry',
      'Dermatology',
      'Ophthalmology',
      'ENT',
      'Urology',
      'Nephrology',
      'Oncology',
      'Gastroenterology',
      'Pulmonology',
    ],
    specializations: [
      'Cardiac Surgery',
      'Neurosurgery',
      'Joint Replacement',
      'Minimally Invasive Surgery',
      'Critical Care',
      'Emergency Medicine',
      'Interventional Cardiology',
      'Interventional Radiology',
      'Neonatal Care',
      'Cancer Treatment',
      'Dialysis',
      'Pain Management',
      'Rehabilitation',
      'Diagnostic Imaging',
    ],
    facilities: [
      '24/7 Emergency Services',
      'Advanced ICU',
      'Modern Operation Theaters',
      'In-house Pharmacy',
      'Clinical Laboratory',
      'Radiology & Imaging (CT, MRI, X-Ray)',
      'Blood Bank',
      'Ambulance Services',
      'Cafeteria',
      'Patient Rooms (Private & Semi-Private)',
      'Waiting Lounges',
      'Medical Store',
      'Physiotherapy Center',
      'Dialysis Unit',
    ],
    accreditations: [
      {
        name: 'Joint Commission International (JCI) Accreditation',
        issuingBody: 'Joint Commission International',
        issueDate: '2024-01-01',
        expiryDate: '2027-01-01',
        certificateNumber: 'JCI-2024-001',
      },
      {
        name: 'National Accreditation Board for Hospitals',
        issuingBody: 'NABH',
        issueDate: '2024-06-01',
        expiryDate: '2027-06-01',
        certificateNumber: 'NABH-2024-456',
      },
    ],
    certifications: [
      {
        name: 'ISO 9001:2015 Quality Management',
        issuingBody: 'International Organization for Standardization',
        issueDate: '2024-03-01',
        expiryDate: '2027-03-01',
        certificateNumber: 'ISO-9001-2024-789',
      },
    ],
    workingHours: {
      monday: { open: '00:00', close: '23:59', is24Hours: true },
      tuesday: { open: '00:00', close: '23:59', is24Hours: true },
      wednesday: { open: '00:00', close: '23:59', is24Hours: true },
      thursday: { open: '00:00', close: '23:59', is24Hours: true },
      friday: { open: '00:00', close: '23:59', is24Hours: true },
      saturday: { open: '00:00', close: '23:59', is24Hours: true },
      sunday: { open: '00:00', close: '23:59', is24Hours: true },
    },
    emergencyServices: true,
    ambulanceService: true,
    taxId: 'TAX-US-2026-001',
    bankAccount: {
      bankName: 'Healthcare National Bank',
      accountNumber: '1234567890',
      accountName: 'CareBrew Medical Center',
      routingNumber: '021000021',
      swiftCode: 'HCNBUS33',
    },
    complianceScore: 98.5,
    lastComplianceCheck: new Date(),
    timezone: 'America/New_York',
    currency: 'USD',
    defaultLanguage: 'en',
    settings: {
      allowOnlineBooking: true,
      requireInsurance: false,
      autoAssignDoctor: true,
      enableTelemedicine: true,
    },
  });

  hospital = await hospitalRepository.save(hospital);
  console.log('  ✓ Created hospital: CareBrew Medical Center');

  return hospital;
};
