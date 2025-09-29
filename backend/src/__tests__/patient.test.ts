import request from 'supertest';
import express from 'express';
import patientRoutes from '../routes/patient.routes';
import {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  getPatientProfileByUserId,
} from '../controllers/patient.controller';
import { UserRole, User } from '../types/types';
import { Request, Response, NextFunction } from 'express';

// Mock the controller functions
jest.mock('../controllers/patient.controller');

// Mock the authentication and authorization middleware
jest.mock('../middleware/auth.middleware', () => ({
  authenticateToken: (req: Request, res: Response, next: NextFunction) => {
    req.user = { id: 'user123', role: UserRole.PATIENT, email: 'test@example.com', name: 'Test User', status: 'Active' } as User; // Mock authenticated user
    next();
  },
  authorizeRoles: (roles: UserRole[]) => (req: Request, res: Response, next: NextFunction) => next(),
}));

const app = express();
app.use(express.json());
app.use('/api/patients', patientRoutes);

describe('Patient API Routes', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockPatient = {
    id: 'P00001',
    name: 'Test Patient',
    age: 30,
    gender: 'Male',
    mobile: '01712345678',
    email: 'patient@example.com',
    address: '123 Test St',
    emergencyContact: '01987654321',
    country: 'Bangladesh',
    hasPreviousRuqyah: true,
    previousExperience: 'Some experience',
    profilePictureUrl: 'http://example.com/pic.jpg',
    passportNumber: 'AB1234567',
    userId: 'user123',
    dateOfBirth: '1990-01-01',
    nid: '1234567890',
    registrationDate: '2023-01-01T00:00:00.000Z',
    status: 'Active',
    bloodGroup: 'A+',
  };

  describe('POST /api/patients', () => {
    it('should call createPatient controller and return 201', async () => {
      (createPatient as jest.Mock).mockImplementation((req, res) => {
        res.status(201).json({ message: 'Patient registered successfully', patient: mockPatient });
      });

      const response = await request(app).post('/api/patients').send(mockPatient);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ message: 'Patient registered successfully', patient: mockPatient });
      expect(createPatient).toHaveBeenCalledTimes(1);
      expect(createPatient).toHaveBeenCalledWith(
        expect.any(Object), // req
        expect.any(Object), // res
        expect.any(Function) // next
      );
    });
  });

  describe('GET /api/patients/me', () => {
    it('should call getPatientProfileByUserId controller and return 200', async () => {
      (getPatientProfileByUserId as jest.Mock).mockImplementation((req, res) => {
        res.status(200).json(mockPatient);
      });

      const response = await request(app).get('/api/patients/me');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockPatient);
      expect(getPatientProfileByUserId).toHaveBeenCalledTimes(1);
    });
  });

  describe('GET /api/patients/:id', () => {
    it('should call getPatientById controller and return 200', async () => {
      (getPatientById as jest.Mock).mockImplementation((req, res) => {
        res.status(200).json(mockPatient);
      });

      const response = await request(app).get(`/api/patients/${mockPatient.id}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockPatient);
      expect(getPatientById).toHaveBeenCalledTimes(1);
    });
  });

  describe('PUT /api/patients/:id', () => {
    it('should call updatePatient controller and return 200', async () => {
      (updatePatient as jest.Mock).mockImplementation((req, res) => {
        res.status(200).json({ message: 'Patient updated successfully' });
      });

      const updatedPatient = { ...mockPatient, name: 'Updated Patient Name' };
      const response = await request(app).put(`/api/patients/${mockPatient.id}`).send(updatedPatient);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'Patient updated successfully' });
      expect(updatePatient).toHaveBeenCalledTimes(1);
      expect(updatePatient).toHaveBeenCalledWith(
        expect.any(Object), // req
        expect.any(Object), // res
        expect.any(Function) // next
      );
    });
  });

  describe('GET /api/patients', () => {
    it('should call getAllPatients controller and return 200', async () => {
      (getAllPatients as jest.Mock).mockImplementation((req, res) => {
        res.status(200).json([mockPatient]);
      });

      const response = await request(app).get('/api/patients');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([mockPatient]);
      expect(getAllPatients).toHaveBeenCalledTimes(1);
    });
  });
});
