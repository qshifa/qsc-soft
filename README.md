# Quranic Shifa Center ERP

This project is a modern, clean, and user-friendly ERP software front-end UI for a Quranic Shifa Center Management System. The UI is designed to be mobile-first, ensuring an excellent experience for patients, receptionists, practitioners, and administrators.

## Project Goal

To create a comprehensive, scalable, and intuitive frontend for managing all aspects of a Ruqyah center, including appointments, patient records, finances, and role-based access control for various staff members.

## Core Technologies

*   **React:** For building the user interface.
*   **TypeScript:** For static typing and a robust codebase.
*   **Tailwind CSS:** For styling the application.
*   **Future Backend:** The application is architected to integrate with a **PostgreSQL** relational database.

## Getting Started

To run this project locally with Docker and PostgreSQL, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd quranic-shifa-center-erp
    ```

2.  **Set up environment variables:**
    Create a `.env` file in the root of the project and in the `backend/` directory with your PostgreSQL database credentials and other necessary variables. Refer to `backend/.env` and `.env` for examples.
    Example for root `.env`:
    ```
    VITE_API_BASE_URL=http://localhost:5000/api
    DB_HOST=localhost
    DB_PORT=5433
    DB_USER=postgres
    DB_PASSWORD=postgres
    DB_NAME=qsc_ehr
    DB_SSL=false
    ```
    Example for `backend/.env`:
    ```
    PORT=5000
    DB_CONNECTION=postgresql
    DB_HOST=localhost
    DB_PORT=5433
    DB_USER=qsc_user
    DB_PASSWORD=qscpassword
    DB_NAME=qsc_ehr
    JWT_SECRET=your_jwt_secret_here
    ```

3.  **Install Backend Dependencies:**
    Navigate to the `backend/` directory and install Node.js dependencies:
    ```bash
    cd backend
    npm install
    cd ..
    ```

4.  **Start Docker Containers (PostgreSQL):**
    Ensure Docker is running. From the project root, start the PostgreSQL database:
    ```bash
    docker compose up --build -d db
    ```
    This will pull the PostgreSQL image and start the database service.

5.  **Run Database Migrations:**
    After the database is up, run the migrations from the `backend` directory:
    ```bash
    cd backend
    npm run migrate # Or npm run reset-db if you want to reset and migrate
    cd ..
    ```

6.  **Run the Frontend Application:**
    From the project root, start the frontend development server:
    ```bash
    npm run dev
    ```
    The application should be accessible at `http://localhost:5173` (or similar port).

## Folder Structure

The project is organized to separate concerns and ensure scalability:

```
/
|-- /components/      # Reusable UI components (Modals, Icons, Forms, etc.)
|-- /context/         # React Context for global state management
|-- /lib/             # API layer for backend communication
|-- /pages/           # Top-level page components for each view
|-- App.tsx           # Main application component, handles routing
|-- index.html        # The entry point of the application
|-- index.tsx         # Renders the React application
|-- types.ts          # Centralized TypeScript types and interfaces
|-- README.md         # This file
```

## Security Considerations

This frontend application includes client-side validation and anti-phishing helpers as a first line of defense and for a better user experience. However, it is **critically important** to understand that client-side security is not sufficient.

*   **Server-Side Validation is Mandatory:** All data submitted from the client (e.g., patient registrations, appointment bookings, user updates) **must be rigorously validated on the server**. Never trust data from the client, as it can be easily manipulated.
*   **Authentication & Authorization:** Secure authentication mechanisms (e.g., JWT, sessions) and role-based authorization checks must be implemented on the backend for every API request that modifies or retrieves sensitive data.
*   **Output Encoding (XSS Prevention):** While React helps prevent many XSS vulnerabilities by default, any user-generated content that could be rendered as HTML (e.g., from a rich text editor) must be sanitized on the server before being stored in the database.
*   **CSRF Protection:** The backend should implement anti-CSRF tokens to protect against Cross-Site Request Forgery attacks.
*   **API Rate Limiting & Security Headers:** Production APIs should be protected with rate limiting, and the web server should be configured to send security headers like Content Security Policy (CSP), HSTS, and X-Frame-Options.

## Backend Integration Plan

This frontend is architected to be "backend-ready" for a PostgreSQL database. All data interactions are centralized in the `/lib/api.ts` file, which simulates API calls. The backend team should implement endpoints that match the functions defined in this file.

### Data Models

The core data models are defined as TypeScript interfaces in `types.ts`. These interfaces should be used as a blueprint for creating the PostgreSQL database tables. Key relationships are implied by ID fields (e.g., `Appointment.patientId` is a foreign key to the `Patients` table).

**Key Models:**
*   `Patient`
*   `Practitioner`
*   `Appointment`
*   `User`
*   `InventoryItem`
*   `Task`
*   `EducationalArticle`
*   ...and more in `types.ts`.

### API Endpoints to Implement

The backend should expose a RESTful API with the following endpoints. The functions in `/lib/api.ts` provide a clear contract for the expected request/response structure.

| Method | Endpoint                        | Function in `api.ts`          | Description                                     |
|--------|---------------------------------|-------------------------------|-------------------------------------------------|
| `GET`  | `/api/patients`                 | `fetchPatients()`             | Get a list of all patients.                     |
| `GET`  | `/api/patients/:id`             | `fetchPatientById(id)`        | Get details for a single patient.               |
| `POST` | `/api/patients`                 | `createPatient(data)`         | Register a new patient.                         |
| `PUT`  | `/api/patients/:id`             | `updatePatient(data)`         | Update an existing patient's details.           |
| `GET`  | `/api/appointments`             | `fetchAppointments()`         | Get a list of all appointments.                 |
| `POST` | `/api/appointments`             | `createAppointment(data)`     | Book a new appointment.                         |
| `PUT`  | `/api/appointments/:id/status`  | `updateAppointmentStatus(id, status)` | Change an appointment's status.                 |
| `PUT`  | `/api/appointments/:id`         | `updateAppointment(data)`     | Update appointment details (notes, diagnosis). |
| `GET`  | `/api/users`                    | `fetchUsers()`                | Get all system users.                           |
| `POST` | `/api/users`                    | `createUser(data)`            | Create a new user.                              |
| `PUT`  | `/api/users/:id`                | `updateUser(data)`            | Update a user.                                  |
| `DELETE`|`/api/users/:id`                | `deleteUser(id)`              | Delete a user.                                  |
| `GET`  | `/api/tasks`                    | `fetchTasks()`                | Get all tasks for relevant roles.               |
| `POST` | `/api/tasks`                    | `createTask(data)`            | Add a new task.                                 |
| `PUT`  | `/api/tasks/:id/toggle`         | `toggleTask(id)`              | Mark a task as complete/incomplete.             |
| ...    | ...                             | ...                           | (See `lib/api.ts` for a full list)              |
