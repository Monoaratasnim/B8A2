# EventHive Backend API

A RESTful backend for an event management and ticket booking platform. EventHive supports attendee and organizer accounts, event management, ticket bookings, booking history and cancellation.

## Project Links

- **Live API:** https://b8-a2-inky.vercel.app/
- **GitHub Repository:** https://github.com/Monoaratasnim/B8A2
- **Interview / Project Walkthrough Video:** https://drive.google.com/file/d/17H_NuLffNI8lB0xqYVCTIDgYdqIHl6te/view?usp=sharing

## Technology Stack

- Node.js 24
- TypeScript
- Express 5
- PostgreSQL
- NeonDB
- `pg` (native PostgreSQL connection pool)
- JWT authentication (`jsonwebtoken`)
- Password hashing (`bcrypt`)
- Zod validation
- Vercel deployment

## Features

### Authentication and authorization
- Attendee and organizer registration.
- Secure password hashing with bcrypt.
- Login with JWT generation.
- Protected endpoints with role-based access control.
- Accepts JWTs in both `Authorization: Bearer <token>` and `Authorization: <token>` formats.

### Event management
- Public event listing and event details.
- Case-insensitive partial search across event titles and descriptions.
- Organizers can create, update, and delete their own events.
- Organizers cannot modify or delete events owned by another organizer.
- Seat availability is maintained when ticket bookings are created or cancelled.
- Capacity cannot be reduced below the number of confirmed tickets sold.
- Events with confirmed bookings cannot be deleted.

### Ticket booking
- Authenticated users can book tickets for future events.
- Organizers cannot book their own events.
- Booking is rejected when requested tickets exceed available seats.
- Booking totals are calculated by the server.
- Booking creation and seat updates use database transactions.
- Users can view only their own booking history.
- Booking cancellation restores the event's available seats.

## Project Structure

```text
eventhive-backend/
├── database/
│   └── schema.sql
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── validation.middleware.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.interface.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.validation.ts
│   │   ├── event/
│   │   │   ├── event.controller.ts
│   │   │   ├── event.interface.ts
│   │   │   ├── event.routes.ts
│   │   │   ├── event.service.ts
│   │   │   └── event.validation.ts
│   │   └── booking/
│   │       ├── booking.controller.ts
│   │       ├── booking.interface.ts
│   │       ├── booking.routes.ts
│   │       ├── booking.service.ts
│   │       └── booking.validation.ts
│   ├── types/
│   │   ├── express.d.ts
│   │   └── index.ts
│   ├── utils/
│   │   ├── AppError.ts
│   │   ├── catchAsync.ts
│   │   └── response.ts
│   ├── app.ts
│   └── server.ts
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

The application follows a feature-based layered structure. Routes handle endpoint definitions, controllers handle HTTP request/response concerns, services contain business logic, and shared middleware/utilities handle validation, authentication and errors.

## Getting Started

### Prerequisites

- Node.js 24.x
- npm
- A PostgreSQL database (NeonDB is used for the deployed application)

### 1. Clone the repository

```bash
git clone https://github.com/Monoaratasnim/B8A2.git
cd B8A2
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
```

See `.env.example` for the required variable names. Do not commit your actual `.env` file or expose database credentials or JWT secrets.

### 4. Set up the database

Create a PostgreSQL database, then execute the SQL statements in `database/schema.sql` against that database.

For NeonDB, use the connection string provided by your Neon project as `DATABASE_URL`. Ensure the database connection settings are appropriate for your environment.

### 5. Run the development server

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```

### 6. Build and run for production

```bash
npm run typecheck
npm run build
npm start
```

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Local server port | `5000` |
| `DATABASE_URL` | PostgreSQL connection string | NeonDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs | Long random secret |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |

Never publish real environment variable values.

## API Documentation

**Base URL**

```text
https://b8-a2-inky.vercel.app
```

All API endpoints are prefixed with `/api/v1`.

### Standard response format

Successful responses use this structure:

```json
{
  "success": true,
  "message": "A descriptive success message",
  "data": {}
}
```

Error responses use this structure:

```json
{
  "success": false,
  "message": "A descriptive error message"
}
```

Validation errors may include an `errors` field with additional details.

### Authentication

Protected endpoints require a JWT in the `Authorization` header. Both formats are supported:

```http
Authorization: Bearer <JWT_TOKEN>
```

or

```http
Authorization: <JWT_TOKEN>
```

In Postman, choose **Authorization → Bearer Token** to use the first format, or choose **No Auth** and add the raw token under the `Authorization` header to use the second format.

Roles:
- `attendee`: browse events, book tickets, view own bookings, and cancel own bookings.
- `organizer`: attendee capabilities except booking their own events; create, update, and delete their own events.

---

## 1. Authentication

### 1.1 Sign up

Creates a new user account. If `role` is omitted, it defaults to `attendee`.

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/signup`
- **Access:** Public
- **Success status:** `201 Created`

**Request body**

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "password": "Password123",
  "role": "attendee"
}
```

`role` may be `attendee` or `organizer`; it is optional and defaults to `attendee`.

**Success response**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Alex Morgan",
    "email": "alex@example.com",
    "role": "attendee",
    "created_at": "2026-12-01T08:00:00.000Z",
    "updated_at": "2026-12-01T08:00:00.000Z"
  }
}
```

Possible errors: `400 Bad Request` for invalid input; `409 Conflict` when the email is already registered.

### 1.2 Login

Authenticates a user and returns a JWT.

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/login`
- **Access:** Public
- **Success status:** `200 OK`

**Request body**

```json
{
  "email": "alex@example.com",
  "password": "Password123"
}
```

**Success response**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT_TOKEN>",
    "user": {
      "id": 1,
      "name": "Alex Morgan",
      "email": "alex@example.com",
      "role": "attendee"
    }
  }
}
```

Possible errors: `400 Bad Request` for invalid input; `401 Unauthorized` for invalid credentials.

---

## 2. Events

### 2.1 Create an event

Creates an event owned by the authenticated organizer. The organizer ID is taken from the JWT, and `available_seats` is initialized to `total_seats`.

- **Method:** `POST`
- **Endpoint:** `/api/v1/events`
- **Access:** Organizer
- **Success status:** `201 Created`

**Request headers**

```http
Authorization: Bearer <ORGANIZER_JWT>
Content-Type: application/json
```

**Request body**

```json
{
  "title": "Technology Conference 2027",
  "description": "A conference about modern technology and software development.",
  "category": "Technology",
  "date": "2027-12-20T10:00:00.000Z",
  "location": "Chattogram, Bangladesh",
  "total_seats": 100,
  "price": 500
}
```

**Success response**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "Technology Conference 2027",
    "description": "A conference about modern technology and software development.",
    "category": "Technology",
    "date": "2027-12-20T10:00:00.000Z",
    "location": "Chattogram, Bangladesh",
    "total_seats": 100,
    "available_seats": 100,
    "price": "500.00",
    "organizer_id": 1,
    "created_at": "2026-12-01T08:00:00.000Z",
    "updated_at": "2026-12-01T08:00:00.000Z"
  }
}
```

Possible errors: `400 Bad Request` for invalid event data; `401 Unauthorized` for missing or invalid authentication; `403 Forbidden` when the authenticated user is not an organizer.

### 2.2 Get all events

Returns events ordered newest first. The optional `search` query parameter performs a case-insensitive partial search across event titles and descriptions.

- **Method:** `GET`
- **Endpoint:** `/api/v1/events`
- **Access:** Public
- **Success status:** `200 OK`

**Example requests**

```http
GET /api/v1/events
GET /api/v1/events?search=technology
```

**Success response**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Technology Conference 2027",
      "description": "A conference about modern technology and software development.",
      "category": "Technology",
      "date": "2027-12-20T10:00:00.000Z",
      "location": "Chattogram, Bangladesh",
      "total_seats": 100,
      "available_seats": 100,
      "price": "500.00",
      "organizer_id": 1,
      "created_at": "2026-12-01T08:00:00.000Z",
      "updated_at": "2026-12-01T08:00:00.000Z"
    }
  ]
}
```

### 2.3 Get an event by ID

Returns the event details, including organizer information.

- **Method:** `GET`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Public
- **Success status:** `200 OK`

**Example**

```http
GET /api/v1/events/1
```

**Success response**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "Technology Conference 2027",
    "description": "A conference about modern technology and software development.",
    "category": "Technology",
    "date": "2027-12-20T10:00:00.000Z",
    "location": "Chattogram, Bangladesh",
    "total_seats": 100,
    "available_seats": 100,
    "price": "500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Alex Morgan",
      "email": "alex@example.com"
    },
    "created_at": "2026-12-01T08:00:00.000Z",
    "updated_at": "2026-12-01T08:00:00.000Z"
  }
}
```

Possible errors: `400 Bad Request` for an invalid ID; `404 Not Found` when the event does not exist.

### 2.4 Update an event

Updates one or more fields of an event. Only the organizer who owns the event may update it. At least one updatable field must be provided.

- **Method:** `PATCH`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Event-owning organizer
- **Success status:** `200 OK`

**Request headers**

```http
Authorization: Bearer <ORGANIZER_JWT>
Content-Type: application/json
```

**Request body example**

```json
{
  "title": "Updated Technology Conference 2027",
  "total_seats": 120,
  "price": 600
}
```

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, and `price`.

**Seat management rule:** When `total_seats` is updated, the API recalculates `available_seats` as the new total capacity minus the number of tickets in confirmed bookings. The new total cannot be lower than the number of confirmed tickets already sold. A price update applies to future bookings; existing booking totals are not recalculated.

Possible errors: `400 Bad Request` for invalid data or a capacity lower than confirmed tickets sold; `401 Unauthorized`; `403 Forbidden` if the organizer does not own the event; `404 Not Found` if the event does not exist.

### 2.5 Delete an event

Deletes an event owned by the authenticated organizer. An event cannot be deleted while it has confirmed bookings. Cancelled bookings may be removed through the database cascade rule when the event is deleted.

- **Method:** `DELETE`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Event-owning organizer
- **Success status:** `200 OK`

**Request headers**

```http
Authorization: Bearer <ORGANIZER_JWT>
```

**Success response**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Possible errors: `400 Bad Request` if confirmed bookings exist; `401 Unauthorized`; `403 Forbidden` if the organizer does not own the event; `404 Not Found` if the event does not exist.

---

## 3. Bookings

### 3.1 Book tickets

Creates a ticket booking for an event. The booking is associated with the authenticated user, and the total price is calculated by the server.

- **Method:** `POST`
- **Endpoint:** `/api/v1/bookings`
- **Access:** Authenticated attendee or organizer
- **Success status:** `201 Created`

**Request headers**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request body**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Success response**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "confirmed",
    "created_at": "2026-12-01T08:00:00.000Z",
    "updated_at": "2026-12-01T08:00:00.000Z"
  }
}
```

Business rules:
- The event must exist and its date must be in the future.
- The user cannot book their own event as its organizer.
- The requested number of tickets must be available.
- The server calculates `total_price` using the event price and ticket quantity.
- Seat deduction and booking creation are performed transactionally.

Possible errors: `400 Bad Request` for invalid booking data, a past event, or insufficient seats; `401 Unauthorized`; `403 Forbidden` when an organizer attempts to book their own event; `404 Not Found` when the event does not exist.

### 3.2 Get booking history

Returns the authenticated user's bookings, newest first, with relevant event information. Users cannot retrieve another user's booking history through this endpoint.

- **Method:** `GET`
- **Endpoint:** `/api/v1/bookings`
- **Access:** Authenticated user
- **Success status:** `200 OK`

**Request headers**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Success response**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "tickets_booked": 2,
      "total_price": "1000.00",
      "status": "confirmed",
      "created_at": "2026-12-01T08:00:00.000Z",
      "event": {
        "id": 1,
        "title": "Technology Conference 2027",
        "date": "2027-12-20T10:00:00.000Z",
        "location": "Chattogram, Bangladesh"
      }
    }
  ]
}
```

### 3.3 Cancel a booking

Cancels a booking owned by the authenticated user and restores the booked seats to the event.

- **Method:** `PATCH`
- **Endpoint:** `/api/v1/bookings/:id/cancel`
- **Access:** Booking owner
- **Success status:** `200 OK`

**Request headers**

```http
Authorization: Bearer <JWT_TOKEN>
```

No request body is required.

**Success response**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "cancelled",
    "created_at": "2026-12-01T08:00:00.000Z",
    "updated_at": "2026-12-01T08:30:00.000Z"
  }
}
```

Business rules:
- Only the booking owner may cancel the booking.
- A booking that is already cancelled cannot be cancelled again.
- Cancellation is not allowed after the event date has passed.
- The booking status update and seat restoration are performed transactionally.

Possible errors: `400 Bad Request` if the event has already passed; `401 Unauthorized`; `403 Forbidden` if the user does not own the booking; `404 Not Found` if the booking does not exist; `409 Conflict` if the booking is already cancelled.

---

## HTTP Status Codes

| Status | Meaning |
|---|---|
| `200 OK` | Request completed successfully |
| `201 Created` | Resource created successfully |
| `400 Bad Request` | Invalid input or business rule violation |
| `401 Unauthorized` | Missing, malformed, invalid, or expired authentication token |
| `403 Forbidden` | Authenticated user lacks the required role or ownership |
| `404 Not Found` | Requested resource does not exist |
| `409 Conflict` | Request conflicts with existing resource state |
| `500 Internal Server Error` | Unexpected server error |

## Deployment

The API is deployed on Vercel and uses a PostgreSQL database hosted by NeonDB.

**Live API:** https://b8-a2-inky.vercel.app/

The following environment variables must be configured in the deployment environment:

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `NODE_ENV`

Do not commit production secrets to the repository. After changing a deployment environment variable, redeploy the application for the change to take effect.

## Validation and Error Handling

- Request payloads are validated before business logic runs.
- SQL queries use parameterized values through the native `pg` library.
- Passwords are hashed before being stored.
- Authentication and authorization are handled by middleware.
- Errors are passed to centralized error-handling middleware.
- Multi-step booking and cancellation operations use database transactions to keep booking records and seat counts consistent.

## Author

**Monoara Tasnim**

- **GitHub:** https://github.com/Monoaratasnim
- **LinkedIn:** https://www.linkedin.com/in/monoara-webdev
- **Portfolio:** https://monoara-tasnim.vercel.app
