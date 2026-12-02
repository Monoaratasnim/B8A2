# EventHive Backend API

A RESTful backend for an event management and ticket booking platform. EventHive supports attendee and organizer accounts, event management, ticket bookings, booking history and cancellation.

## Project Links

- **Live Deployment:** https://b8-a2-inky.vercel.app/
- **GitHub Repository:** https://github.com/Monoaratasnim/B8A2
- **Interview Video:** https://drive.google.com/file/d/17H_NuLffNI8lB0xqYVCTIDgYdqIHl6te/view?usp=sharing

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

### Authentication and Authorization

- Attendee and organizer registration.
- Secure password hashing with bcrypt.
- Login with JWT generation.
- Protected endpoints with role-based access control.
- Accepts JWTs in both `Authorization: Bearer <token>` and `Authorization: <token>` formats.
- Passwords are never included in API responses.

### Event Management

- Public event listing and event details.
- Case-insensitive partial search across event titles and descriptions.
- Organizers can create, update, and delete their own events.
- Organizers cannot modify or delete events owned by another organizer.
- Seat availability is maintained when tickets are booked or cancelled.
- Event capacity cannot be reduced below the number of confirmed tickets sold.
- Events with confirmed bookings cannot be deleted.
- Event details include organizer information.

### Ticket Booking

- Authenticated attendees and organizers can book tickets for future events.
- Organizers cannot book their own events.
- Booking is rejected when requested tickets exceed available seats.
- Booking totals are calculated by the server using the event price.
- Booking creation and seat updates use database transactions.
- Users can view their own booking history.
- Users can cancel their own bookings.
- Booking cancellation restores the event's available seats.
- Already-cancelled bookings cannot be cancelled again.
- Cancellation is not allowed after the event has passed.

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
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

The application follows a feature-based layered architecture:

- **Routes:** Define API endpoints and apply middleware.
- **Controllers:** Handle HTTP requests and responses.
- **Services:** Contain application business logic and database operations.
- **Middleware:** Handle authentication, authorization, request validation, and errors.
- **Utils:** Provide shared application errors and response helpers.
- **Database:** Defines PostgreSQL tables, constraints, indexes, and timestamp triggers.

## Getting Started

### Prerequisites

- Node.js 24.x
- npm
- PostgreSQL database (NeonDB is used for the deployed application)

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

See `.env.example` for the required variable names.

Do not commit your actual `.env` file or expose database credentials or JWT secrets.

### 4. Set up the database

Create a PostgreSQL database, then execute the SQL statements in:

```text
database/schema.sql
```

For NeonDB, use the connection string provided by your Neon project as `DATABASE_URL`.

### 5. Run the development server

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```

### 6. Type-check and build

```bash
npm run typecheck
npm run build
```

### 7. Run the production server locally

```bash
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

### Health Check

- **Method:** `GET`
- **Endpoint:** `/`
- **Access:** Public

Example:

```http
GET https://b8-a2-inky.vercel.app/
```

Response:

```json
{
  "success": true,
  "message": "EventHive API is running successfully",
  "version": "v1"
}
```

### Standard Response Format

Successful responses use the following structure:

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

Validation errors may include an `errors` array:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

### Authentication

Protected endpoints require a JWT in the `Authorization` header.

Both formats are supported:

```http
Authorization: Bearer <JWT_TOKEN>
```

or

```http
Authorization: <JWT_TOKEN>
```

In Postman, select **Authorization → Bearer Token** to use the first format, or select **No Auth** and add the raw token under the `Authorization` header to use the second format.

**User roles:**

- `attendee`: Browse events, book tickets, view own bookings, and cancel own bookings.
- `organizer`: Has attendee capabilities, except cannot book their own events; can also create, update, and delete their own events.

---

# 1. Authentication

## 1.1 Sign Up

Creates a new user account. If `role` is omitted, it defaults to `attendee`.

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/signup`
- **Access:** Public
- **Success Status:** `201 Created`

**Request Body**

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "password": "Password123",
  "role": "attendee"
}
```

The `role` field is optional and accepts `attendee` or `organizer`. If omitted, the account is registered as an attendee.

**Success Response**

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

Possible errors:

- `400 Bad Request`: Invalid input.
- `409 Conflict`: Email is already registered.

Passwords are hashed before storage and are not returned in the response.

## 1.2 Login

Authenticates a user and returns a JWT.

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/login`
- **Access:** Public
- **Success Status:** `200 OK`

**Request Body**

```json
{
  "email": "alex@example.com",
  "password": "Password123"
}
```

**Success Response**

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

Possible errors:

- `400 Bad Request`: Invalid input.
- `401 Unauthorized`: Invalid email or password.

---

# 2. Events

## 2.1 Create an Event

Creates an event owned by the authenticated organizer.

The organizer ID is taken from the JWT, and `available_seats` is initialized to `total_seats`.

- **Method:** `POST`
- **Endpoint:** `/api/v1/events`
- **Access:** Organizer
- **Success Status:** `201 Created`

**Request Headers**

```http
Authorization: Bearer <ORGANIZER_JWT>
Content-Type: application/json
```

**Request Body**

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

**Success Response**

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

Possible errors:

- `400 Bad Request`: Invalid event data.
- `401 Unauthorized`: Missing or invalid authentication.
- `403 Forbidden`: Authenticated user is not an organizer.

## 2.2 Get All Events

Returns all events ordered by creation date, newest first.

The optional `search` query parameter performs a case-insensitive partial search across event titles and descriptions.

- **Method:** `GET`
- **Endpoint:** `/api/v1/events`
- **Access:** Public
- **Success Status:** `200 OK`

**Example Requests**

```http
GET /api/v1/events
GET /api/v1/events?search=technology
```

**Success Response**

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

If no events match the search, the endpoint returns an empty `data` array.

## 2.3 Get an Event by ID

Returns the details of a specific event, including its organizer information.

- **Method:** `GET`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Public
- **Success Status:** `200 OK`

**Example**

```http
GET /api/v1/events/1
```

**Success Response**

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

Possible errors:

- `400 Bad Request`: Invalid event ID.
- `404 Not Found`: Event does not exist.

## 2.4 Update an Event

Updates one or more fields of an event. Only the organizer who owns the event may update it.

At least one updatable field must be provided.

- **Method:** `PATCH`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Event-owning organizer
- **Success Status:** `200 OK`

**Request Headers**

```http
Authorization: Bearer <ORGANIZER_JWT>
Content-Type: application/json
```

**Request Body Example**

```json
{
  "title": "Updated Technology Conference 2027",
  "total_seats": 120,
  "price": 600
}
```

Updatable fields:

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

**Seat Management Rule**

When `total_seats` is updated, the API recalculates `available_seats` as:

```text
available_seats = new total_seats - confirmed tickets sold
```

The new total capacity cannot be lower than the number of confirmed tickets already sold.

A price update applies to future bookings. Existing booking totals are not recalculated.

Possible errors:

- `400 Bad Request`: Invalid data, no updatable fields provided, or capacity lower than confirmed tickets sold.
- `401 Unauthorized`: Missing or invalid authentication.
- `403 Forbidden`: Organizer does not own the event.
- `404 Not Found`: Event does not exist.

## 2.5 Delete an Event

Deletes an event owned by the authenticated organizer.

An event cannot be deleted while it has confirmed bookings. Cancelled bookings may be removed through the database cascade rule when the event is deleted.

- **Method:** `DELETE`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Event-owning organizer
- **Success Status:** `200 OK`

**Request Headers**

```http
Authorization: Bearer <ORGANIZER_JWT>
```

No request body is required.

**Success Response**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Possible errors:

- `400 Bad Request`: Event has confirmed bookings.
- `401 Unauthorized`: Missing or invalid authentication.
- `403 Forbidden`: Organizer does not own the event.
- `404 Not Found`: Event does not exist.

---

# 3. Bookings

## 3.1 Book Tickets

Creates a ticket booking for an event. The booking is associated with the authenticated user, and the total price is calculated by the server.

- **Method:** `POST`
- **Endpoint:** `/api/v1/bookings`
- **Access:** Authenticated attendee or organizer
- **Success Status:** `201 Created`

**Request Headers**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Success Response**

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

**Business Rules**

- The event must exist.
- The event date must be in the future.
- An organizer cannot book their own event.
- The requested number of tickets must be available.
- The server calculates `total_price` using the event price and ticket quantity.
- Seat deduction and booking creation are performed transactionally.

Possible errors:

- `400 Bad Request`: Invalid booking data, past event, or insufficient available seats.
- `401 Unauthorized`: Missing or invalid authentication.
- `403 Forbidden`: Organizer attempts to book their own event.
- `404 Not Found`: Event does not exist.

## 3.2 Get Booking History

Returns the authenticated user's bookings, newest first, with relevant event information.

Users can retrieve only their own booking history through this endpoint.

- **Method:** `GET`
- **Endpoint:** `/api/v1/bookings`
- **Access:** Authenticated user
- **Success Status:** `200 OK`

**Request Headers**

```http
Authorization: Bearer <JWT_TOKEN>
```

No request body is required.

**Success Response**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "Technology Conference 2027",
        "date": "2027-12-20T10:00:00+00:00",
        "location": "Chattogram, Bangladesh"
      },
      "tickets_booked": 2,
      "total_price": "1000.00",
      "status": "confirmed",
      "created_at": "2026-12-01T08:00:00.000Z"
    }
  ]
}
```

If the user has no bookings, the endpoint returns an empty `data` array.

## 3.3 Cancel a Booking

Cancels a booking owned by the authenticated user and restores the booked seats to the event.

- **Method:** `PATCH`
- **Endpoint:** `/api/v1/bookings/:id/cancel`
- **Access:** Booking owner
- **Success Status:** `200 OK`

**Request Headers**

```http
Authorization: Bearer <JWT_TOKEN>
```

No request body is required.

**Success Response**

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

**Business Rules**

- Only the booking owner may cancel the booking.
- A booking that is already cancelled cannot be cancelled again.
- Cancellation is not allowed after the event date has passed.
- The booking status update and seat restoration are performed transactionally.

Possible errors:

- `400 Bad Request`: Event has already passed.
- `401 Unauthorized`: Missing or invalid authentication.
- `403 Forbidden`: User does not own the booking.
- `404 Not Found`: Booking does not exist.
- `409 Conflict`: Booking is already cancelled.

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

## Database Design

The application uses PostgreSQL with three main tables:

- **users:** Stores attendee and organizer accounts, hashed passwords, roles, and timestamps.
- **events:** Stores event information, ticket capacity, available seats, price, and organizer ownership.
- **bookings:** Stores booking details, ticket quantities, calculated totals, and booking status.

Database integrity is maintained through:

- Primary keys and foreign keys.
- Unique email constraints.
- Role and booking-status check constraints.
- Positive ticket quantity and event capacity constraints.
- Non-negative event prices and booking totals.
- Timestamp triggers that automatically update `updated_at` when records change.
- Foreign-key cascade deletion for bookings when an event is deleted.

## Validation and Error Handling

- Request payloads, route parameters, and query parameters are validated with Zod.
- SQL queries use parameterized values through the native `pg` library.
- Passwords are hashed before being stored.
- Authentication and authorization are handled by middleware.
- Errors are passed to centralized error-handling middleware.
- Malformed JSON request bodies return a `400 Bad Request`.
- Multi-step booking and cancellation operations use database transactions to keep booking records and seat counts consistent.

## Deployment

The API is deployed on Vercel and uses a PostgreSQL database hosted by NeonDB.

**Live API:** https://b8-a2-inky.vercel.app/

The following environment variables must be configured in the deployment environment:

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `NODE_ENV`

`PORT` is used for local development and defaults to `5000`.

Do not commit production secrets to the repository. After changing a deployment environment variable, redeploy the application for the change to take effect.

## Author

**Monoara Tasnim**

- **GitHub:** https://github.com/Monoaratasnim
- **LinkedIn:** https://www.linkedin.com/in/monoara-webdev
- **Portfolio:** https://monoara-tasnim.vercel.app