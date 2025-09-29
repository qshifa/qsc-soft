import request from 'supertest';
import express from 'express';
import userRoutes from '../routes/user.routes';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
} from '../controllers/user.controller';

// Mock the controller functions
jest.mock('../controllers/user.controller');

// Mock the authentication middleware
import { Request, Response, NextFunction } from 'express'; // Import types

jest.mock('../middleware/auth.middleware', () => ({
  authenticateToken: jest.fn((req: Request, res: Response, next: NextFunction) => next()),
  authorizeRoles: jest.fn((roles: string[]) => (req: Request, res: Response, next: NextFunction) => next()),
}));

const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);

describe('User API Routes', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/users', () => {
    it('should call getAllUsers controller and return 200', async () => {
      (getAllUsers as jest.Mock).mockImplementation((req, res) => {
        res.status(200).json([{ id: 1, name: 'Test User' }]);
      });

      const response = await request(app).get('/api/users');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([{ id: 1, name: 'Test User' }]);
      expect(getAllUsers).toHaveBeenCalledTimes(1);
    });
  });

  describe('GET /api/users/:id', () => {
    it('should call getUserById controller and return 200', async () => {
      (getUserById as jest.Mock).mockImplementation((req, res) => {
        res.status(200).json({ id: 1, name: 'Test User' });
      });

      const response = await request(app).get('/api/users/1');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ id: 1, name: 'Test User' });
      expect(getUserById).toHaveBeenCalledTimes(1);
    });
  });

  describe('POST /api/users', () => {
    it('should call createUser controller and return 201', async () => {
      (createUser as jest.Mock).mockImplementation((req, res) => {
        res.status(201).json({ message: 'User created' });
      });

      const newUser = {
        name: 'New User',
        email: 'new@test.com',
        password: 'password123',
        role: 'PATIENT',
        status: 'Active',
      };
      const response = await request(app).post('/api/users').send(newUser);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ message: 'User created' });
      expect(createUser).toHaveBeenCalledTimes(1);
    });
  });

  describe('PUT /api/users/:id', () => {
    it('should call updateUser controller and return 200', async () => {
      (updateUser as jest.Mock).mockImplementation((req, res) => {
        res.status(200).json({ message: 'User updated' });
      });

      const updatedUser = {
        name: 'Updated User',
        email: 'updated@test.com',
        role: 'PATIENT',
        status: 'Active',
      };
      const response = await request(app).put('/api/users/1').send(updatedUser);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'User updated' });
      expect(updateUser).toHaveBeenCalledTimes(1);
    });
  });
});
