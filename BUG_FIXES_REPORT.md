# Bug Fixes Report

## Summary
This report details all bugs found and fixed in the healthcare management application codebase. A total of **10 critical, high, and medium severity bugs** were identified and resolved.

---

## Bugs Fixed

### 🔴 Bug #1: SQL Injection Vulnerability in Audit Middleware
**File:** `backend/src/middleware/audit.middleware.ts`  
**Severity:** CRITICAL - Security Vulnerability  
**Lines:** 33-46

**Description:**
The audit logging middleware was using MySQL-style `?` placeholders instead of PostgreSQL's `$1, $2, ...` parameterized query syntax. This created a potential SQL injection vulnerability.

**Original Code:**
```typescript
await pool.query(
  `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_value, new_value, ip_address, user_agent)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  [...]
);
```

**Fixed Code:**
```typescript
await pool.query(
  `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_value, new_value, ip_address, user_agent)
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
  [...]
);
```

**Impact:** Prevents potential SQL injection attacks in the audit logging system.

---

### 🟠 Bug #2: Logic Error in updatePatient Function
**File:** `backend/src/controllers/patient.controller.ts`  
**Severity:** HIGH - Logic Error  
**Lines:** 238-242

**Description:**
The function checked if `updateFields.length === 0` AFTER adding `updated_at = CURRENT_TIMESTAMP` to the array. This meant the check would never trigger because the array would always have at least one element.

**Original Code:**
```typescript
updateFields.push(`updated_at = CURRENT_TIMESTAMP`);

if (updateFields.length === 0) {
  return res.status(400).json({ message: 'No fields to update' });
}
```

**Fixed Code:**
```typescript
if (updateFields.length === 0) {
  return res.status(400).json({ message: 'No fields to update' });
}

updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
```

**Impact:** Properly validates that at least one field is being updated before proceeding.

**Note:** The same bug was also fixed in `backend/src/controllers/appointment.controller.ts` (lines 351-355).

---

### 🔴 Bug #3: CORS Security Vulnerability in Socket.IO
**File:** `backend/src/index.ts`  
**Severity:** CRITICAL - Security Vulnerability  
**Lines:** 56-63

**Description:**
The Socket.IO server was configured with `origin: '*'`, allowing connections from any origin. This is a serious security risk that could enable CSRF attacks and unauthorized access.

**Original Code:**
```typescript
const io = new SocketIOServer(server, {
  cors: {
    origin: '*', // Adjust this to your frontend URL in production
    methods: ['GET', 'POST'],
  },
});
```

**Fixed Code:**
```typescript
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});
```

**Impact:** Restricts WebSocket connections to trusted origins only, preventing unauthorized access.

---

### 🟡 Bug #4: Missing Error Handling for Email Sending
**File:** `backend/src/controllers/appointment.controller.ts`  
**Severity:** MEDIUM - Error Handling Issue  
**Lines:** 176-196

**Description:**
The email sending functionality in the appointment creation flow lacked error handling. If the email service failed, it could crash the entire appointment creation process.

**Original Code:**
```typescript
const patientEmailResult: QueryResult = await pool.query(
  'SELECT email FROM Patients WHERE id = $1',
  [patient_id]
);
if (patientEmailResult.rows.length > 0) {
  const patientEmail = patientEmailResult.rows[0].email;
  if (patientEmail) {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: patientEmail,
      subject: 'Appointment Confirmation',
      html: `Your appointment on ${date} at ${time} has been successfully booked.`,
    });
  }
}
```

**Fixed Code:**
```typescript
try {
  const patientEmailResult: QueryResult = await pool.query(
    'SELECT email FROM Patients WHERE id = $1',
    [patient_id]
  );
  if (patientEmailResult.rows.length > 0) {
    const patientEmail = patientEmailResult.rows[0].email;
    if (patientEmail) {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: patientEmail,
        subject: 'Appointment Confirmation',
        html: `Your appointment on ${date} at ${time} has been successfully booked.`,
      });
    }
  }
} catch (emailError) {
  console.error('Error sending confirmation email:', emailError);
  // Don't fail the appointment creation if email fails
}
```

**Impact:** Ensures appointment creation succeeds even if email delivery fails.

---

### 🟠 Bug #5: Race Condition in generatePatientId Function
**File:** `backend/src/controllers/patient.controller.ts`  
**Severity:** HIGH - Concurrency Bug  
**Lines:** 5-115

**Description:**
The `generatePatientId()` function started a transaction and locked rows, but then committed the transaction BEFORE the actual patient insert. This meant the lock was released too early, allowing race conditions where two concurrent requests could generate the same ID.

**Original Code:**
```typescript
async function generatePatientId(): Promise<string> {
  let client: PoolClient | null = null;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    
    const rowsResult: QueryResult = await client.query(
      'SELECT id FROM Patients ORDER BY id DESC LIMIT 1 FOR UPDATE'
    );
    let nextIdNum = 1;
    if (rowsResult.rows.length > 0) {
      const lastId = rowsResult.rows[0].id;
      const num = parseInt(lastId.replace('P', '')) + 1;
      nextIdNum = num;
    }
    const nextId = `P${String(nextIdNum).padStart(5, '0')}`;
    await client.query('COMMIT'); // ❌ Commits too early!
    return nextId;
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK');
    }
    throw error;
  } finally {
    if (client) {
      client.release();
    }
  }
}

// Then in createPatient:
const patientId = await generatePatientId();
await pool.query('INSERT INTO Patients ...', [patientId, ...]); // ❌ Outside transaction!
```

**Fixed Code:**
```typescript
async function generatePatientId(client: PoolClient): Promise<string> {
  const rowsResult: QueryResult = await client.query(
    'SELECT id FROM Patients ORDER BY id DESC LIMIT 1 FOR UPDATE'
  );
  let nextIdNum = 1;
  if (rowsResult.rows.length > 0) {
    const lastId = rowsResult.rows[0].id;
    const num = parseInt(lastId.replace('P', '')) + 1;
    nextIdNum = num;
  }
  const nextId = `P${String(nextIdNum).padStart(5, '0')}`;
  return nextId;
}

// In createPatient:
let client: PoolClient | null = null;
try {
  client = await pool.connect();
  await client.query('BEGIN');
  
  const patientId = await generatePatientId(client);
  await client.query('INSERT INTO Patients ...', [patientId, ...]);
  
  await client.query('COMMIT'); // ✅ Commits after insert
} catch (error) {
  if (client) {
    await client.query('ROLLBACK');
  }
  throw error;
} finally {
  if (client) {
    client.release();
  }
}
```

**Impact:** Prevents duplicate patient IDs in concurrent request scenarios.

---

### 🟡 Bug #6: updateTask Requires All Fields
**File:** `backend/src/controllers/task.controller.ts`  
**Severity:** MEDIUM - Usability Issue  
**Lines:** 68-101

**Description:**
The `updateTask` function required all fields (text, is_completed, role, user_id) to be provided even if only one field needed updating. This made partial updates impossible.

**Original Code:**
```typescript
export const updateTask = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { text, is_completed, role, user_id } = req.body;

  try {
    const result: QueryResult = await pool.query(
      'UPDATE Tasks SET text = $1, is_completed = $2, role = $3, user_id = $4 WHERE id = $5',
      [text, is_completed, role, user_id, id]
    );
    // ...
  }
};
```

**Fixed Code:**
```typescript
export const updateTask = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { text, is_completed, role, user_id } = req.body;

  try {
    let paramCount = 1;
    const params: (string | number | boolean | null)[] = [];
    const updateFields: string[] = [];

    if (text !== undefined) { updateFields.push(`text = $${paramCount++}`); params.push(text); }
    if (is_completed !== undefined) { updateFields.push(`is_completed = $${paramCount++}`); params.push(is_completed); }
    if (role !== undefined) { updateFields.push(`role = $${paramCount++}`); params.push(role); }
    if (user_id !== undefined) { updateFields.push(`user_id = $${paramCount++}`); params.push(user_id); }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    params.push(id);
    const updateQuery = `UPDATE Tasks SET ${updateFields.join(', ')} WHERE id = $${paramCount}`;
    const result: QueryResult = await pool.query(updateQuery, params);
    // ...
  }
};
```

**Impact:** Allows partial updates of task fields without requiring all fields to be provided.

---

### 🟢 Bug #7: Incorrect Routing for Articles Endpoint
**File:** `backend/src/index.ts`  
**Severity:** LOW - Routing Issue  
**Lines:** 34-45

**Description:**
The articles endpoint was mounted twice:
- Once correctly at `/api/settings` (which includes `/articles` routes)
- Once incorrectly at `/api/articles` (which would result in `/api/articles/articles`)

**Original Code:**
```typescript
app.use('/api/settings', settingsRoutes);
// ... other routes
app.use('/api/articles', settingsRoutes); // ❌ Duplicate/incorrect
```

**Fixed Code:**
```typescript
app.use('/api/settings', settingsRoutes); // Settings routes include /articles endpoints
// ... other routes
// ✅ Removed duplicate articles route
```

**Impact:** Eliminates redundant route and potential confusion about correct API endpoints.

---

### 🟡 Bug #8: Missing Email Configuration Validation
**File:** `backend/src/utils/email.ts`  
**Severity:** MEDIUM - Error Handling  
**Lines:** 1-16

**Description:**
The email transporter was initialized without validating that required configuration variables were set. This could cause silent failures or crashes when attempting to send emails.

**Original Code:**
```typescript
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});
```

**Fixed Code:**
```typescript
const EMAIL_HOST = process.env.EMAIL_HOST;
const EMAIL_PORT = process.env.EMAIL_PORT;
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const EMAIL_SECURE = process.env.EMAIL_SECURE === 'true';

if (!EMAIL_HOST || !EMAIL_PORT || !EMAIL_USER || typeof EMAIL_PASS === 'undefined') {
  console.warn(
    'Warning: Email configuration is incomplete. Email functionality will not work properly. ' +
    'Please set EMAIL_HOST, EMAIL_PORT, EMAIL_USER, and EMAIL_PASS in your environment variables.'
  );
}

const transporter = nodemailer.createTransport({
  host: EMAIL_HOST || 'localhost',
  port: Number(EMAIL_PORT) || 587,
  secure: EMAIL_SECURE,
  auth: {
    user: EMAIL_USER || '',
    pass: EMAIL_PASS || '',
  },
});
```

**Impact:** Provides clear warnings when email is misconfigured and prevents crashes.

---

### 🟡 Bug #9: Error Middleware Returns Plain Text
**File:** `backend/src/middleware/error.middleware.ts`  
**Severity:** MEDIUM - API Consistency  
**Lines:** 1-6

**Description:**
The global error middleware returned a plain text error message instead of JSON, which is inconsistent with the rest of the API that exclusively uses JSON responses.

**Original Code:**
```typescript
export const errorMiddleware = (err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
};
```

**Fixed Code:**
```typescript
export const errorMiddleware = (err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err.stack);
  
  // Return JSON error response consistent with the rest of the API
  res.status(500).json({ 
    message: 'Internal server error', 
    error: process.env.NODE_ENV === 'development' ? err.message : undefined 
  });
};
```

**Impact:** Maintains API consistency and provides better error information in development.

---

### 🔴 Bug #10: Weak JWT Secret Fallback
**File:** `backend/src/middleware/auth.middleware.ts`  
**Severity:** CRITICAL - Security Vulnerability  
**Lines:** 18-48

**Description:**
The JWT verification function used a hardcoded fallback secret `'supersecretjwtkey'` if the `JWT_SECRET` environment variable was not set. This is a critical security vulnerability as an attacker could use this known secret to forge authentication tokens.

**Original Code:**
```typescript
jwt.verify(
  token,
  process.env.JWT_SECRET || 'supersecretjwtkey', // ❌ Hardcoded fallback!
  (err, user) => {
    // ...
  }
);
```

**Fixed Code:**
```typescript
// Ensure JWT_SECRET is set - no fallback for security
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  console.error('CRITICAL: JWT_SECRET environment variable is not set!');
  return res.status(500).json({ message: 'Server configuration error' });
}

jwt.verify(
  token,
  jwtSecret,
  (err, user) => {
    // ...
  }
);
```

**Impact:** Prevents authentication bypass by ensuring JWT_SECRET is always properly configured.

---

## Summary Statistics

- **Total Bugs Fixed:** 10
- **Critical Severity:** 3 (SQL Injection, CORS, JWT Secret)
- **High Severity:** 2 (Logic Error, Race Condition)
- **Medium Severity:** 4 (Error Handling, Email Config, API Consistency, Usability)
- **Low Severity:** 1 (Routing)

## Security Improvements

1. **SQL Injection Prevention:** Fixed parameterized query syntax
2. **CORS Hardening:** Restricted WebSocket origins
3. **JWT Security:** Removed hardcoded secret fallback
4. **Configuration Validation:** Added checks for critical environment variables

## Performance Improvements

1. **Race Condition Resolution:** Fixed concurrent ID generation issue
2. **Transaction Management:** Properly scoped database transactions

## Code Quality Improvements

1. **Error Handling:** Added proper try-catch blocks for email operations
2. **API Consistency:** Standardized JSON error responses
3. **Partial Updates:** Enabled flexible field updates in task controller
4. **Route Cleanup:** Removed duplicate route definitions

---

**Date:** 2025-10-06  
**Environment:** Node.js/Express + TypeScript + PostgreSQL + React  
**Testing Recommended:** All fixes should be thoroughly tested before deployment to production.
