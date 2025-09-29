# Quranic Shifa Center ERP

This project is a modern, clean, and user-friendly ERP software front-end UI for a Quranic Shifa Center Management System. The UI is designed to be mobile-first, ensuring an excellent experience for patients, receptionists, practitioners, and administrators.

## Project Goal

To create a comprehensive, scalable, and intuitive frontend for managing all aspects of a Ruqyah center, including appointments, patient records, finances, and role-based access control for various staff members.

## Core Technologies

*   **React:** For building the user interface.
*   **TypeScript:** For static typing and a robust codebase.
*   **Tailwind CSS:** For styling the application.
*   **Future Backend:** The application is architected to integrate with a **MySQL** relational database.

## Getting Started

To run this project locally, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd quranic-shifa-center-erp
    ```

2.  **Install dependencies:**
    This project uses ES modules and relies on a CDN for React, so no `npm install` is required for the core libraries. Ensure you have a modern web browser.

3.  **Set up environment variables:**
    When connecting to a real backend, you will need a `.env` file in the root of the project to store sensitive keys:
    ```
    API_BASE_URL=http://localhost:3001/api
    API_KEY=your_backend_api_key_here
    ```
    *Note: The current implementation uses a mock API and does not require environment variables.*

4.  **Run the application:**
    Serve the `index.html` file using a local web server. A simple way to do this is with Python:
    ```bash
    python -m http.server
    ```
    Or using a tool like the "Live Server" extension for Visual Studio Code.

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

This frontend is architected to be "backend-ready" for a MySQL database. All data interactions are centralized in the `/lib/api.ts` file, which simulates API calls. The backend team should implement endpoints that match the functions defined in this file.

### Data Models

The core data models are defined as TypeScript interfaces in `types.ts`. These interfaces should be used as a blueprint for creating the MySQL database tables. Key relationships are implied by ID fields (e.g., `Appointment.patientId` is a foreign key to the `Patients` table).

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