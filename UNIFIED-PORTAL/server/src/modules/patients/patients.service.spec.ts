import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientsService } from './patients.service';
import { JourneyService } from './journey.service';
import { Patient, Gender, BloodGroup, PatientStatus } from './entities/patient.entity';
import { User } from '../users/entities/user.entity';
import { ConflictException, NotFoundException } from '@nestjs/common';

describe('PatientsService', () => {
  let service: PatientsService;
  let patientRepository: Repository<Patient>;
  let userRepository: Repository<User>;
  let journeyService: JourneyService;

  const mockPatientRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(),
    update: jest.fn(),
    softRemove: jest.fn(),
  };

  const mockUserRepository = {
    findOne: jest.fn(),
  };

  const mockJourneyService = {
    createStage: jest.fn(),
    getPatientJourney: jest.fn(),
    getPatientJourneyStats: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientsService,
        {
          provide: getRepositoryToken(Patient),
          useValue: mockPatientRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: JourneyService,
          useValue: mockJourneyService,
        },
      ],
    }).compile();

    service = module.get<PatientsService>(PatientsService);
    patientRepository = module.get<Repository<Patient>>(
      getRepositoryToken(Patient),
    );
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    journeyService = module.get<JourneyService>(JourneyService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    const createPatientDto = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+1234567890',
      dateOfBirth: new Date('1990-01-15'),
      gender: Gender.MALE,
      bloodGroup: BloodGroup.O_POSITIVE,
    };

    it('should create a patient successfully', async () => {
      const mockPatient = {
        id: 'patient-123',
        patientNumber: 'PAT-2024-000001',
        ...createPatientDto,
      };

      mockPatientRepository.findOne.mockResolvedValue(null);
      mockPatientRepository.create.mockReturnValue(mockPatient);
      mockPatientRepository.save.mockResolvedValue(mockPatient);
      mockJourneyService.createStage.mockResolvedValue({});

      const result = await service.create(createPatientDto, 'user-123');

      expect(result).toEqual(mockPatient);
      expect(mockPatientRepository.findOne).toHaveBeenCalledWith({
        where: { email: createPatientDto.email },
      });
      expect(mockJourneyService.createStage).toHaveBeenCalled();
    });

    it('should throw ConflictException if email already exists', async () => {
      mockPatientRepository.findOne.mockResolvedValue({ id: 'existing-patient' });

      await expect(service.create(createPatientDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('findOne', () => {
    it('should return a patient if found', async () => {
      const mockPatient = {
        id: 'patient-123',
        firstName: 'John',
        lastName: 'Doe',
      };

      mockPatientRepository.findOne.mockResolvedValue(mockPatient);

      const result = await service.findOne('patient-123');

      expect(result).toEqual(mockPatient);
      expect(mockPatientRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'patient-123' },
        relations: ['assignedDoctor', 'assignedNurse'],
      });
    });

    it('should throw NotFoundException if patient not found', async () => {
      mockPatientRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const updateDto = {
      firstName: 'Jane',
    };

    it('should update a patient successfully', async () => {
      const mockPatient = {
        id: 'patient-123',
        firstName: 'John',
        email: 'john@example.com',
      };

      const updatedPatient = {
        ...mockPatient,
        ...updateDto,
      };

      mockPatientRepository.findOne.mockResolvedValue(mockPatient);
      mockPatientRepository.save.mockResolvedValue(updatedPatient);

      const result = await service.update('patient-123', updateDto);

      expect(result.firstName).toBe('Jane');
      expect(mockPatientRepository.save).toHaveBeenCalled();
    });

    it('should throw ConflictException if updating to existing email', async () => {
      const mockPatient = {
        id: 'patient-123',
        email: 'john@example.com',
      };

      mockPatientRepository.findOne
        .mockResolvedValueOnce(mockPatient)
        .mockResolvedValueOnce({ id: 'other-patient' });

      await expect(
        service.update('patient-123', { email: 'existing@example.com' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('assignDoctor', () => {
    it('should assign doctor successfully', async () => {
      const mockPatient = {
        id: 'patient-123',
        currentStage: 'inquiry',
      };

      const mockDoctor = {
        id: 'doctor-123',
        firstName: 'Dr. Smith',
        lastName: 'Johnson',
      };

      const assignDto = {
        doctorId: 'doctor-123',
        notes: 'Assigned for specialized care',
      };

      mockPatientRepository.findOne.mockResolvedValue(mockPatient);
      mockUserRepository.findOne.mockResolvedValue(mockDoctor);
      mockPatientRepository.save.mockResolvedValue({
        ...mockPatient,
        assignedDoctorId: 'doctor-123',
      });
      mockJourneyService.createStage.mockResolvedValue({});

      const result = await service.assignDoctor(
        'patient-123',
        assignDto,
        'user-123',
      );

      expect(result.assignedDoctorId).toBe('doctor-123');
      expect(mockJourneyService.createStage).toHaveBeenCalled();
    });

    it('should throw NotFoundException if doctor not found', async () => {
      const mockPatient = { id: 'patient-123' };
      const assignDto = { doctorId: 'nonexistent' };

      mockPatientRepository.findOne.mockResolvedValue(mockPatient);
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(
        service.assignDoctor('patient-123', assignDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('search', () => {
    it('should search patients by query', async () => {
      const mockPatients = [
        { id: '1', firstName: 'John', lastName: 'Doe' },
        { id: '2', firstName: 'Jane', lastName: 'Doe' },
      ];

      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        orWhere: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockPatients),
      };

      mockPatientRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder,
      );

      const result = await service.search('Doe', 10);

      expect(result).toEqual(mockPatients);
      expect(mockQueryBuilder.getMany).toHaveBeenCalled();
    });
  });
});
