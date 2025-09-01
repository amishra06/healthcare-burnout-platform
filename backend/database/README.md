# Database Setup and Sample Data

This directory contains the database schema, seeding scripts, and sample data for the Healthcare Burnout Prevention Platform.

## Files

- `schema.sql` - Database schema with all required tables
- `seed.js` - Sample data generation and seeding functions
- `README.md` - This documentation file

## Database Schema

The database includes the following tables:

### managers
- Stores healthcare managers who can log into the system
- Contains authentication credentials (hashed passwords)

### staff
- 15 sample healthcare workers across ICU, Emergency, and General departments
- Includes realistic names, emails, roles, and hire dates

### work_hours
- 2 weeks of work hour data for each staff member
- Includes regular hours and overtime hours
- Designed to create various risk scenarios

### risk_scores
- Calculated burnout risk scores for each staff member
- Uses algorithm: Base(20) + Consecutive Days + Overtime + Weekly Hours + Weekend Work
- Risk levels: Low (0-40), Medium (41-70), High (71-100)

### alerts
- Automated alerts for high-risk staff (score >= 71)
- Includes alert messages and resolution status

## Sample Data Overview

### Staff Distribution
- **ICU Department (5 staff):**
  - Dr. Emily Rodriguez (ICU Physician)
  - Nurse Jennifer Walsh (ICU Nurse)
  - Dr. Marcus Thompson (ICU Physician)
  - Nurse Lisa Park (ICU Nurse)
  - David Kim (Respiratory Therapist)

- **Emergency Department (5 staff):**
  - Dr. Amanda Foster (Emergency Physician)
  - Nurse Robert Martinez (Emergency Nurse)
  - Dr. Kevin Liu (Emergency Physician)
  - Nurse Patricia Brown (Emergency Nurse)
  - James Wilson (Paramedic)

- **General Department (5 staff):**
  - Dr. Rachel Green (General Physician)
  - Nurse Thomas Anderson (General Nurse)
  - Dr. Maria Gonzalez (General Physician)
  - Nurse Christopher Lee (General Nurse)
  - Sarah Davis (Physical Therapist)

### Risk Scenarios

The sample data creates different risk scenarios:

1. **High Risk (Staff Index 0, 3):** Consecutive days with overtime, weekend work
2. **Medium Risk (Staff Index 1, 4):** Some overtime, weekend patterns
3. **Low Risk (Staff Index 2):** Normal 8-hour weekday schedule

### Managers
- Dr. Sarah Johnson (sarah.johnson@hospital.com)
- Michael Chen (michael.chen@hospital.com)
- Default password: `manager123`

## Setup Scripts

### Database Initialization
```bash
npm run setup-db
```
This script will:
1. Create the database schema
2. Check if seeding is needed
3. Populate with sample data if database is empty

### Data Verification
```bash
npm run verify-data
```
This script displays:
- Manager accounts
- Staff by department
- Risk level distribution
- High-risk staff details
- Recent work hours
- Active alerts

## Risk Calculation Algorithm

The burnout risk score is calculated using:

```
Base Score: 20 points
+ Consecutive Work Days: 10 points per day (max 30)
+ Overtime Hours: 15 points per hour this week (max 25)
+ Weekly Hours: 20 points if >60 hours this week
+ Weekend Work: 5 points per weekend day this month (max 15)
```

Risk Levels:
- **Low:** 0-40 points
- **Medium:** 41-70 points
- **High:** 71-100 points

## Database Location

The SQLite database file is created at:
- Development: `./database/healthcare_burnout.db`
- Can be configured via `DB_PATH` environment variable

## Requirements Satisfied

This implementation satisfies the following requirements:

- **7.1, 7.2:** Staff management with proper validation
- **10.1:** 15 sample healthcare staff members
- **10.2:** Staff distributed across ICU, Emergency, General departments
- **10.3:** 2 weeks of realistic work data
- **10.4:** Various risk scenarios (Low, Medium, High examples)