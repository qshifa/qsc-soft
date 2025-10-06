import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import patientRoutes from './routes/patient.routes';
import appointmentRoutes from './routes/appointment.routes';
import callingRoutes from './routes/calling.routes';
import practitionerRoutes from './routes/practitioner.routes';
import financeRoutes from './routes/finance.routes';
import settingsRoutes from './routes/settings.routes';
import taskRoutes from './routes/task.routes';
import userRoutes from './routes/user.routes';
import inventoryRoutes from './routes/inventory.routes';
import auditRoutes from './routes/audit.routes';
import dataRoutes from './routes/data.routes';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000; // Use environment variable for port, fallback to 5000

import { auditLog } from './middleware/audit.middleware';

// ... existing imports ...

app.use(cors());
app.use(express.json());
app.use(auditLog); // Apply audit logging middleware globally

app.get('/', (req, res) => {
  res.send('Backend is running!');
});

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/calls', callingRoutes);
app.use('/api/practitioners', practitionerRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/api/articles', settingsRoutes);
app.use('/api/data', dataRoutes);

import { errorMiddleware } from './middleware/error.middleware';
app.use(errorMiddleware);

import http from 'http';
import { Server as SocketIOServer } from 'socket.io';

// ... existing code ...

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: '*', // Adjust this to your frontend URL in production
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

// Graceful shutdown handling
import { cleanupTimers } from './controllers/calling.controller';

process.on('SIGTERM', () => {
  console.log('SIGTERM received, cleaning up...');
  cleanupTimers();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, cleaning up...');
  cleanupTimers();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export { io }; // Export io for use in controllers
