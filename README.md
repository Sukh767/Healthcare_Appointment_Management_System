# Healthcare Appointment Management System

A comprehensive Spring Boot-based healthcare appointment management system that enables patients to book appointments with doctors and manage their healthcare profiles efficiently.

## 🏥 System Overview

The Healthcare Appointment Management System is a full-stack application that streamlines the appointment booking process between patients and healthcare providers. The system provides separate interfaces and functionalities for patients and doctors while maintaining secure authentication and authorization.

## ✨ Key Features

### 🔐 Authentication & Security
- **JWT-based authentication** with access and refresh tokens
- **Role-based authorization** (ROLE_PATIENT, ROLE_DOCTOR)
- **Secure HttpOnly cookies** for token storage
- **Password encryption** using BCrypt
- **CORS configuration** for frontend integration

### 👥 User Management
- **Patient Registration & Profile Management**
- **Doctor Registration & Profile Management**
- **Role-based dashboards** and functionalities
- **User session management** with secure logout

### 📅 Appointment Management
- **Appointment Booking** - Patients can book appointments with available doctors
- **Appointment Scheduling** - Real-time availability checking
- **Appointment Status Tracking** - Pending, confirmed, cancelled, completed
- **Appointment History** - View past and upcoming appointments
- **Appointment Reminders** (configurable)

### 🏥 Doctor Features
- **Profile Management** - Manage professional information and specialization
- **Availability Management** - Set working hours and available slots
- **Appointment Management** - View, confirm, or cancel appointments
- **Patient History** - Access patient appointment history
- **Specialization-based filtering**

### 💊 Patient Features
- **Profile Management** - Personal and medical information
- **Doctor Search** - Find doctors by specialization, availability, or name
- **Appointment Booking** - Book appointments with preferred doctors
- **Appointment History** - Track all past and upcoming appointments
- **Appointment Cancellation** - Cancel upcoming appointments

## 🛠 Technology Stack

### Backend
- **Java 17+** - Programming language
- **Spring Boot 3.2.0** - Application framework
- **Spring Security** - Authentication and authorization
- **Spring Data JPA** - Database operations
- **MySQL 8.0** - Database management
- **Liquibase** - Database migration tool
- **JWT** - JSON Web Tokens for authentication
- **Maven** - Dependency management
- **Lombok** - Code reduction boilerplate

### Security
- **JWT Tokens** - Stateless authentication
- **BCrypt Password Encoding** - Secure password storage
- **HttpOnly Cookies** - XSS protection
- **CORS Configuration** - Cross-origin resource sharing
- **Role-based Access Control** - Authorization mechanism

## 📋 Prerequisites

Before running this application, ensure you have the following installed:

- **Java 17** or higher
- **MySQL 8.0** or higher
- **Maven 3.6** or higher
- **Git** for version control

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/healthcare-appointment-system.git
cd healthcare-appointment-system
```

### 2. Database Setup

```sql
-- Create database
CREATE DATABASE healthcare_appointment_db;

-- Create user and grant privileges
CREATE USER 'healthcare_user'@'localhost' IDENTIFIED BY 'healthcare_pass';
GRANT ALL PRIVILEGES ON healthcare_appointment_db.* TO 'healthcare_user'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Environment Configuration

Create `application.yml` in `src/main/resources/`:

```yaml
server:
  port: 8080
  servlet:
    context-path: /api

spring:
  application:
    name: healthcare-appointment-system
  datasource:
    url: jdbc:mysql://localhost:3306/healthcare_appointment_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
    username: healthcare_user
    password: healthcare_pass
    driver-class-name: com.mysql.cj.jdbc.Driver
  jpa:
    hibernate:
      ddl-auto: validate
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQLDialect
        format_sql: true
    show-sql: true
  liquibase:
    change-log: classpath:db/changelog/db.changelog-master.yaml
    enabled: true

# Security configuration
security:
  require-ssl: false
  jwt:
    secret-key: ${JWT_SECRET:your-super-secret-jwt-key-minimum-256-bits-long}
    access-expiration-ms: 900000    # 15 minutes
    refresh-expiration-ms: 604800000 # 7 days

# CORS configuration for frontend
cors:
  allowed-origins: http://localhost:3000,http://localhost:5173
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS
  allow-credentials: true
```

### 4. Set Environment Variables

```bash
# JWT Secret Key (minimum 256 bits)
export JWT_SECRET=your-super-secret-key-with-at-least-256-bits-length

# Database configuration (if different from application.yml)
export SPRING_DATASOURCE_URL=jdbc:mysql://localhost:3306/healthcare_appointment_db
export SPRING_DATASOURCE_USERNAME=healthcare_user
export SPRING_DATASOURCE_PASSWORD=healthcare_pass
```

### 5. Build and Run the Application

```bash
# Build the project
mvn clean install

# Run the application
mvn spring-boot:run

# Or run the jar directly
java -jar target/healthcare-appointment-system-1.0.0.jar
```

The application will start on `http://localhost:8080/api`

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/auth/register-patient` | Register new patient | Public |
| POST | `/auth/register-doctor` | Register new doctor | Public |
| POST | `/auth/login` | User login | Public |
| POST | `/auth/refresh` | Refresh access token | Public |
| POST | `/auth/logout` | User logout | Authenticated |

### Patient Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/patient/me` | Get patient profile | ROLE_PATIENT |
| PUT | `/patient/me` | Update patient profile | ROLE_PATIENT |
| GET | `/patient/appointments` | Get patient appointments | ROLE_PATIENT |
| POST | `/patient/appointments` | Book new appointment | ROLE_PATIENT |
| PUT | `/patient/appointments/{id}` | Update appointment | ROLE_PATIENT |
| DELETE | `/patient/appointments/{id}` | Cancel appointment | ROLE_PATIENT |

### Doctor Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/doctor/me` | Get doctor profile | ROLE_DOCTOR |
| PUT | `/doctor/me` | Update doctor profile | ROLE_DOCTOR |
| GET | `/doctor/appointments` | Get doctor appointments | ROLE_DOCTOR |
| PUT | `/doctor/appointments/{id}` | Update appointment status | ROLE_DOCTOR |
| GET | `/doctor/availability` | Get doctor availability | ROLE_DOCTOR |
| PUT | `/doctor/availability` | Update availability | ROLE_DOCTOR |

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/public/doctors` | Get all doctors |
| GET | `/public/doctors/{id}` | Get doctor details |
| GET | `/public/specializations` | Get all specializations |

## 🔐 Authentication Flow

### 1. Registration
```json
POST /auth/register-patient
{
  "email": "patient@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "1990-01-01",
  "phoneNumber": "123-456-7890"
}
```

### 2. Login
```json
POST /auth/login
{
  "email": "patient@example.com",
  "password": "password123"
}
```

Response includes:
- Access token in response body (for localStorage)
- Access token in HttpOnly cookie
- Refresh token in HttpOnly cookie
- User information

### 3. Access Protected Routes
Include access token in Authorization header:
```
Authorization: Bearer <access_token>
```

### 4. Token Refresh
Automatically handled via refresh token cookie when access token expires.

## 🗃 Database Schema

### Core Tables
- **users** - User authentication information
- **patients** - Patient profile data
- **doctors** - Doctor profile and professional information
- **appointments** - Appointment scheduling and management
- **refresh_tokens** - JWT refresh token management
- **doctor_availability** - Doctor working hours and availability
- **specializations** - Medical specializations

### Relationships
- One-to-one: User ↔ Patient, User ↔ Doctor
- One-to-many: Doctor ↔ Appointments, Patient ↔ Appointments
- Many-to-one: Appointments → Doctor, Appointments → Patient

## 🧪 Testing

### Running Tests

```bash
# Run all tests
mvn test

# Run specific test class
mvn test -Dtest=AuthControllerIntegrationTest

# Run with coverage report
mvn jacoco:report
```

### Test Coverage
- Unit tests for services and utilities
- Integration tests for controllers
- Security configuration tests
- Database repository tests

## 🔧 Configuration

### Application Properties

Key configuration options in `application.yml`:

```yaml
# JWT Configuration
security:
  jwt:
    secret-key: # Your JWT secret key
    access-expiration-ms: 900000    # 15 minutes
    refresh-expiration-ms: 604800000 # 7 days

# CORS Configuration
cors:
  allowed-origins: # Frontend URLs
  allowed-methods: # HTTP methods
  allow-credentials: true

# Database Configuration
spring:
  datasource:
    url: # Database connection URL
    username: # Database username
    password: # Database password
```

### Security Configuration

- **Password Policy**: Minimum 6 characters
- **Token Expiration**: Configurable via properties
- **CORS**: Pre-configured for common frontend ports
- **Cookie Security**: HttpOnly, Secure, SameSite Strict

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**
   ```bash
   export JWT_SECRET=your-production-secret-key
   export SPRING_PROFILES_ACTIVE=prod
   ```

2. **Database Configuration**
   - Use production MySQL instance
   - Configure connection pooling
   - Set up database backups

3. **SSL Configuration**
   ```yaml
   server:
     ssl:
       key-store: classpath:keystore.p12
       key-store-password: your-password
       key-store-type: PKCS12
       key-alias: your-alias
   security:
     require-ssl: true
   ```

4. **Docker Deployment** (Optional)
   ```dockerfile
   FROM openjdk:17-jdk-slim
   COPY target/healthcare-appointment-system-1.0.0.jar app.jar
   ENTRYPOINT ["java","-jar","/app.jar"]
   ```

## 📱 Frontend Integration

### Example API Calls

```javascript
// Login
const login = async (email, password) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return response.json();
};

// Access protected route
const getProfile = async (accessToken) => {
  const response = await fetch('/api/patient/me', {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });
  return response.json();
};
```

### Handling Token Refresh

The frontend should:
1. Store access token in localStorage/memory
2. Automatically refresh token when receiving 401 responses
3. Include access token in Authorization header for protected requests

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Verify MySQL is running
   - Check database credentials
   - Ensure database exists

2. **JWT Token Issues**
   - Verify JWT secret key is set
   - Check token expiration settings
   - Ensure clock synchronization

3. **CORS Issues**
   - Verify frontend URL is in allowed origins
   - Check credentials setting in frontend requests

4. **Cookie Issues**
   - Ensure HTTPS in production for Secure cookies
   - Verify same-site policy compatibility

### Logs

Enable debug logging for troubleshooting:

```yaml
logging:
  level:
    org.healthcare: DEBUG
    org.springframework.security: DEBUG
    org.hibernate.SQL: DEBUG
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation and troubleshooting guide
- Review API documentation for endpoint details

## 🔄 Version History

- **v1.0.0** (Current)
  - Initial release with core appointment management
  - JWT authentication and authorization
  - Patient and doctor role management
  - Basic appointment booking system

---

**Note**: This is a production-ready starter project. For production deployment, ensure proper security measures, environment-specific configurations, and comprehensive testing are implemented.
