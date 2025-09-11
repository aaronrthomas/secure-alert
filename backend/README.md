# SecureAlert Java Backend

This is the Java Spring Boot backend for the SecureAlert emergency contact application.

## Features

- RESTful API for contact management
- Emergency alert sending via SMS and Email
- Message template management
- Alert history tracking
- Twilio SMS integration
- Email notifications

## Setup Instructions

### Prerequisites
- Java 11 or higher
- Maven 3.6+
- Twilio account (for SMS)
- Email account (for notifications)

### Installation

1. **Clone and Navigate**
   \`\`\`bash
   cd backend
   \`\`\`

2. **Configure Application Properties**
   Edit `src/main/resources/application.properties`:
   - Add your Twilio credentials
   - Configure email settings
   - Set database connection (H2 for development, MySQL for production)

3. **Build and Run**
   \`\`\`bash
   mvn clean install
   mvn spring-boot:run
   \`\`\`

4. **Access API**
   - API Base URL: `http://localhost:8080/api`
   - H2 Console: `http://localhost:8080/h2-console`

## API Endpoints

### Contacts
- `GET /api/contacts` - Get all contacts
- `POST /api/contacts` - Create new contact
- `PUT /api/contacts/{id}` - Update contact
- `DELETE /api/contacts/{id}` - Delete contact

### Alerts
- `POST /api/alerts/send` - Send emergency alert
- `GET /api/alerts/history` - Get alert history
- `POST /api/alerts/{id}/retry` - Retry failed alert

### Templates
- `GET /api/templates` - Get all message templates
- `POST /api/templates` - Create new template
- `PUT /api/templates/{id}` - Update template
- `DELETE /api/templates/{id}` - Delete template

## Frontend Integration

Update your React app's API calls to point to `http://localhost:8080/api` instead of the Next.js API routes.

## Production Deployment

1. Change database to MySQL/PostgreSQL
2. Set production environment variables
3. Build JAR: `mvn clean package`
4. Deploy JAR to your server
5. Configure reverse proxy (Nginx) if needed
