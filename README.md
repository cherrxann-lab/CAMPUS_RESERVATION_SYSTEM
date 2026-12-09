# Campus Reservation System

A Spring Boot web application for reserving campus facilities (labs, gyms,
conference rooms). Students sign in to submit reservation requests;
administrators approve or reject them and manage the facility catalogue.

Authentication is **session-based** (an `HttpOnly` cookie, no JWT). Every write
is protected by **CSRF** tokens.

## Requirements

- JDK 24 (the Maven build targets Java 24)
- MySQL 8 or newer on `localhost:3306` (tests do not need MySQL)

## Configuration

Credentials are never committed. `src/main/resources/application.properties`
reads everything from the environment:

| Variable            | Default                                          | Purpose                                        |
| ------------------- | ------------------------------------------------ | ---------------------------------------------- |
| `DB_URL`            | `jdbc:mysql://localhost:3306/campus_reservation` | JDBC URL                                       |
| `DB_USER`           | `root`                                           | Database user                                  |
| `DB_PASSWORD`       | *(empty)*                                        | Database password                              |
| `DDL_AUTO`          | `update`                                         | Hibernate schema mode                          |
| `SHOW_SQL`          | `false`                                          | Log SQL statements                             |
| `APP_SEED_PASSWORDS`| *(empty)*                                        | One-time password seeding, see below           |

Do not put real values in this file. For local development create
`src/main/resources/application-local.properties` (git-ignored) with:

```properties
spring.datasource.password=your-password
```

## Database setup

Hibernate creates and updates the tables on startup (`ddl-auto=update`). To
seed the demo facilities and the two demo accounts instead, run:

```
mysql -u root -p < sql/campus_reservation.sql
```

**Warning:** that script drops and recreates `reservation`, `facility` and
`user`. It is a reset script; it destroys existing data.

## First admin account

The SQL script inserts two accounts with the placeholder password `change-me`,
which is not a BCrypt hash, so it cannot be used to log in. Give them real
passwords once:

1. Add to the git-ignored `application-local.properties` (or export it):

   ```properties
   app.seed-passwords=admin@campus.edu=choose-a-password,maria.santos@campus.edu=choose-another
   ```

2. Start the application once. `PasswordSeedRunner` stores a BCrypt hash for
   each listed account and logs only the email addresses.
3. Remove the value and restart. It is a one-time seeding helper, not a
   feature.

`admin@campus.edu` is the `ADMIN` account; `maria.santos@campus.edu` is a
`STUDENT`. Everyone who registers through the UI becomes a `STUDENT`; promoting
someone to `ADMIN` is a manual database change:

```sql
UPDATE `user` SET role = 'ADMIN' WHERE email = 'person@campus.edu';
```

## Running

Windows:

```
start.bat
```

Any platform:

```
./mvnw spring-boot:run
```

The application is served at <http://localhost:8080>.

## Roles

| Role      | Can do                                                                                     |
| --------- | ------------------------------------------------------------------------------------------ |
| Anonymous | Load the page, register, sign in, list and read facilities                                  |
| `STUDENT` | Everything above, plus create bookings, list and cancel **their own** reservations          |
| `ADMIN`   | Everything a student can do, plus all reservations, approve/reject, facility CRUD, user list |

A student asking for another user's data gets `403`, not an empty list.

## API

All request bodies and responses are JSON. The acting user is always taken from
the session; there are no `userId`/`reviewerId` parameters.

| Method | Path                                | Access        | Purpose                                   |
| ------ | ----------------------------------- | ------------- | ----------------------------------------- |
| GET    | `/api/auth/csrf`                    | Public        | CSRF token for the next write             |
| POST   | `/api/auth/register`                | Public        | Create a STUDENT account (`201`)          |
| POST   | `/api/auth/login`                   | Public        | Start a session (`200`)                   |
| POST   | `/api/auth/logout`                  | Signed in     | End the session (`204`)                   |
| GET    | `/api/auth/me`                      | Signed in     | `id`, `fullName`, `email`, `role`         |
| GET    | `/api/facilities`                   | Public        | List facilities                           |
| GET    | `/api/facilities/{id}`              | Public        | One facility                              |
| POST   | `/api/facilities`                   | `ADMIN`       | Create a facility (`201`)                 |
| PUT    | `/api/facilities/{id}`              | `ADMIN`       | Update a facility                         |
| DELETE | `/api/facilities/{id}`              | `ADMIN`       | Delete a facility (`204`)                 |
| GET    | `/api/users`                        | `ADMIN`       | List accounts                             |
| GET    | `/api/users/{id}`                   | `ADMIN`       | One account                               |
| GET    | `/api/reservations`                 | `ADMIN`       | All reservations                          |
| GET    | `/api/reservations/pending`         | `ADMIN`       | Review queue                              |
| GET    | `/api/reservations/mine`            | Signed in     | The caller's reservations                 |
| GET    | `/api/reservations/user/{userId}`   | Self or `ADMIN` | One user's reservations                 |
| GET    | `/api/reservations/facility/{id}`   | `ADMIN`       | Reservations for one facility             |
| POST   | `/api/reservations`                 | Signed in     | Create a booking for yourself (`201`)     |
| POST   | `/api/reservations/{id}/approve`    | `ADMIN`       | Approve a pending booking                 |
| POST   | `/api/reservations/{id}/reject`     | `ADMIN`       | Reject a pending booking (`reason` body)  |
| POST   | `/api/reservations/{id}/cancel`     | Owner         | Cancel your own booking                   |

Status codes: `400` invalid input, `401` not signed in, `403` signed in but not
allowed, `404` not found, `409` slot already booked or duplicate email.

### CSRF for API clients

Writes need the token from `GET /api/auth/csrf`. It is returned in the
`XSRF-TOKEN` cookie and in the JSON body; send it back as the `X-XSRF-TOKEN`
header along with the session cookie:

```
curl -c jar.txt http://localhost:8080/api/auth/csrf
curl -b jar.txt -c jar.txt -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -H "X-XSRF-TOKEN: <token>" \
  -d '{"email":"you@campus.edu","password":"your-password"}'
```

The browser client (`src/main/resources/static/js/script.js`) does this
automatically.

## Tests

```
./mvnw test
```

The suite covers the service rules with Mockito, the overlap query with
`@DataJpaTest`, and the HTTP security rules (401/403, CSRF, actor identity)
with MockMvc. Tests run on in-memory H2 in MySQL compatibility mode
(`src/test/resources/application-test.properties`); they never touch MySQL.

## Known limitations

- **Sessions are in-memory.** Restarting the application signs everyone out,
  and the app is meant to run as a single instance. A shared session store is
  needed before running several nodes.
- **No account recovery, email verification or password change UI.** Passwords
  can only be rotated with the seeding helper or directly in the database.
- **No rate limiting** on `POST /api/auth/login`, so a slow brute-force attempt
  is possible.
- **No pagination.** Reservation and user lists return every row.
- **`ddl-auto=update`** manages the schema. Before production, replace it with
  versioned migrations (Flyway or Liquibase).
- **No admin UI for creating admins.** Promotion is a SQL statement, as shown
  above.
- The `XSRF-TOKEN` cookie is readable by JavaScript by design (the client must
  echo it back); the session cookie is `HttpOnly`.
