# Patients Module - Integration Checklist

Use this checklist to ensure the Patients module is properly integrated into your Hospital Admin Portal.

## Pre-Integration Checklist

- [ ] TypeORM is configured in your application
- [ ] PostgreSQL database is set up and accessible
- [ ] Users module exists with User entity
- [ ] Roles module exists with permissions support
- [ ] Authentication/Authorization guards are implemented
- [ ] Swagger/OpenAPI is configured (optional but recommended)

## Integration Steps

### 1. Module Import
- [ ] Import PatientsModule in AppModule
- [ ] Verify module is in the imports array
- [ ] Ensure TypeORM is properly configured

```typescript
// src/app.module.ts
import { PatientsModule } from './modules/patients';

@Module({
  imports: [
    // ...
    PatientsModule,
  ],
})
```

### 2. Database Setup

- [ ] Review entity definitions in `entities/`
- [ ] Generate TypeORM migration
  ```bash
  npm run typeorm migration:generate -- -n AddPatientsModule
  ```
- [ ] Review generated migration file
- [ ] Run migration
  ```bash
  npm run typeorm migration:run
  ```
- [ ] Verify tables created:
  - [ ] `patients` table exists
  - [ ] `patient_journey_stages` table exists
- [ ] Verify indexes created:
  - [ ] `idx_patients_patient_number` (unique)
  - [ ] `idx_patients_email` (unique)
  - [ ] `idx_patients_phone`
  - [ ] `idx_patients_current_stage`
  - [ ] `idx_patients_status`
  - [ ] `idx_patients_assigned_doctor_id`
  - [ ] `idx_journey_patient_id`
  - [ ] `idx_journey_stage`
  - [ ] `idx_journey_entered_at`
- [ ] Add generated columns (see `migrations/MIGRATION_EXAMPLE.sql`):
  - [ ] `age` column in patients table
  - [ ] `bmi` column in patients table
  - [ ] `duration_minutes` column in patient_journey_stages table

### 3. Permissions Setup

- [ ] Add patient permissions to your permissions system:
  ```typescript
  const permissions = [
    { name: 'patients.create', description: 'Create patients' },
    { name: 'patients.read', description: 'Read patients' },
    { name: 'patients.update', description: 'Update patients' },
    { name: 'patients.delete', description: 'Delete patients' },
  ];
  ```
- [ ] Assign permissions to appropriate roles
- [ ] Test permissions guard is working

### 4. Environment Configuration

- [ ] No specific environment variables needed
- [ ] Verify database connection string is correct
- [ ] Verify JWT/Auth configuration is working

### 5. API Testing

#### Create Patient Test
- [ ] POST `/api/patients` works
- [ ] Patient number is auto-generated (PAT-YYYY-NNNNNN format)
- [ ] Initial journey stage is created
- [ ] Email uniqueness is enforced
- [ ] Validation works for required fields
- [ ] Response includes all patient data

#### Read Patient Test
- [ ] GET `/api/patients` returns paginated list
- [ ] GET `/api/patients/:id` returns patient details
- [ ] Assigned doctor relation is loaded
- [ ] Assigned nurse relation is loaded

#### Update Patient Test
- [ ] PUT `/api/patients/:id` updates patient
- [ ] Last contact date is updated
- [ ] Email uniqueness is checked on update

#### Delete Patient Test
- [ ] DELETE `/api/patients/:id` soft deletes patient
- [ ] Patient is not returned in list after deletion
- [ ] Patient can still be found in database (soft delete)

#### Journey Management Test
- [ ] PATCH `/api/patients/:id/stage` updates journey stage
- [ ] Previous stage is closed automatically
- [ ] New journey record is created
- [ ] Patient's currentStage is updated
- [ ] GET `/api/patients/:id/journey` returns timeline

#### Assignment Test
- [ ] PATCH `/api/patients/:id/assign-doctor` assigns doctor
- [ ] Journey record is created for assignment
- [ ] PATCH `/api/patients/:id/assign-nurse` assigns nurse
- [ ] Doctor/nurse not found error works

#### Search & Filter Test
- [ ] GET `/api/patients/search?q=term` returns results
- [ ] Search works for name, email, phone, patient number
- [ ] Filter by stage works
- [ ] Filter by status works
- [ ] Filter by priority works
- [ ] Filter by assigned doctor works
- [ ] Date range filter works
- [ ] Age range filter works
- [ ] Pagination works (page, limit)
- [ ] Sorting works (sortBy, sortOrder)

#### Statistics Test
- [ ] GET `/api/patients/stats` returns dashboard data
- [ ] Distribution by stage is correct
- [ ] Distribution by status is correct
- [ ] Distribution by source is correct
- [ ] VIP count is correct
- [ ] Average age is calculated
- [ ] Gender distribution is correct

### 6. Swagger Documentation

- [ ] Open `/api/docs` in browser
- [ ] Navigate to Patients section
- [ ] All endpoints are documented
- [ ] DTOs are properly described
- [ ] Enums show all values
- [ ] Try out functionality works
- [ ] Examples are helpful

### 7. Error Handling

- [ ] 404 error for patient not found
- [ ] 409 error for duplicate email
- [ ] 400 error for validation failures
- [ ] 401 error for unauthorized access
- [ ] 403 error for insufficient permissions
- [ ] Error messages are clear and helpful

### 8. Performance

- [ ] Query with 1000+ patients performs well
- [ ] Search is fast (< 500ms)
- [ ] Filtering is efficient
- [ ] Pagination prevents memory issues
- [ ] Indexes are being used (check EXPLAIN ANALYZE)

### 9. Security

- [ ] All endpoints require authentication
- [ ] All endpoints require appropriate permissions
- [ ] User context (userId) is extracted correctly
- [ ] Sensitive fields are not exposed
- [ ] SQL injection is prevented (TypeORM handles this)

### 10. Integration with Other Modules

#### Users Module Integration
- [ ] Can assign existing doctors to patients
- [ ] Can assign existing nurses to patients
- [ ] Doctor/nurse relations load correctly
- [ ] User not found error is handled

#### Treatments Module Integration (if exists)
- [ ] Can link treatments to patients
- [ ] Journey stage updates on treatment events
- [ ] GET `/api/patients/:id/treatments` endpoint ready

#### Billing Module Integration (if exists)
- [ ] Can link invoices to patients
- [ ] GET `/api/patients/:id/invoices` endpoint ready

#### Appointments Module Integration (if exists)
- [ ] Journey stage updates on appointment events
- [ ] Associated entity tracking works

### 11. Data Validation

- [ ] Email format validation works
- [ ] Phone number validation works
- [ ] Date format validation works
- [ ] Enum validation works
- [ ] Required field validation works
- [ ] Optional field validation works
- [ ] Nested object validation works (address, allergies, etc.)
- [ ] Array validation works (medications, surgeries, etc.)
- [ ] Range validation works (height, weight, age)

### 12. Business Logic

- [ ] Patient number generation is unique
- [ ] Patient number increments correctly per year
- [ ] Age is calculated from date of birth
- [ ] BMI is calculated from height/weight
- [ ] Journey duration is calculated correctly
- [ ] First contact date is set on creation
- [ ] Last contact date updates on interactions
- [ ] Only one active journey stage per patient
- [ ] Journey stages have proper timestamps

### 13. Testing

- [ ] Run unit tests: `npm test patients.service`
- [ ] All tests pass
- [ ] Add integration tests for your use cases
- [ ] Add E2E tests for critical flows
- [ ] Test error scenarios
- [ ] Test edge cases

### 14. Documentation Review

- [ ] Read README.md for full documentation
- [ ] Review IMPLEMENTATION_SUMMARY.md
- [ ] Follow QUICK_START.md for basic usage
- [ ] Check migration example in migrations/
- [ ] Review test file for usage examples

### 15. Deployment Preparation

- [ ] Migration files are committed to version control
- [ ] Environment variables are documented (if any)
- [ ] Database indexes are created
- [ ] Performance has been tested
- [ ] Security has been reviewed
- [ ] Error handling is comprehensive

## Post-Integration Checklist

### Monitoring
- [ ] Set up logging for patient creation
- [ ] Set up logging for journey stage changes
- [ ] Set up alerts for critical errors
- [ ] Monitor API response times

### Data Management
- [ ] Plan for patient data backup
- [ ] Plan for data retention policy
- [ ] Plan for GDPR/HIPAA compliance (if applicable)
- [ ] Document data archival strategy

### User Training
- [ ] Document API usage for frontend team
- [ ] Create user guide for patient management
- [ ] Document journey stage workflow
- [ ] Provide examples for common scenarios

### Maintenance
- [ ] Schedule regular data quality checks
- [ ] Plan for performance optimization
- [ ] Document troubleshooting procedures
- [ ] Set up monitoring dashboards

## Common Issues & Solutions

### Issue: Migration Fails
**Solution:**
- Check database connection
- Verify User entity exists
- Check for naming conflicts
- Review migration SQL manually

### Issue: Generated Columns Not Working
**Solution:**
- PostgreSQL version must support generated columns (v12+)
- Run the SQL from MIGRATION_EXAMPLE.sql manually
- Check column definitions in entity match database

### Issue: Permissions Not Working
**Solution:**
- Verify permissions guard is properly configured
- Check permissions exist in database
- Verify user has required role/permissions
- Check @RequirePermissions decorator is applied

### Issue: Search Performance is Slow
**Solution:**
- Add full-text search index (see MIGRATION_EXAMPLE.sql)
- Use pagination (limit results)
- Consider ElasticSearch for advanced search
- Check database indexes are being used

### Issue: Patient Number Conflicts
**Solution:**
- Check database sequence is correct
- Verify transaction isolation level
- Consider using database sequences directly
- Add retry logic for conflicts

## Verification Commands

```bash
# Check tables exist
psql -d your_database -c "\dt patients*"

# Check indexes
psql -d your_database -c "\di patients*"

# Count patients
psql -d your_database -c "SELECT COUNT(*) FROM patients WHERE deleted_at IS NULL"

# Check recent patients
psql -d your_database -c "SELECT patient_number, first_name, last_name, current_stage FROM patients ORDER BY created_at DESC LIMIT 10"

# Run tests
npm test patients.service

# Start development server
npm run start:dev

# Check Swagger docs
curl http://localhost:3000/api/docs
```

## Integration Complete!

Once all items are checked, your Patients module is fully integrated and ready for production use.

### Next Steps
1. Integrate with frontend application
2. Set up monitoring and alerts
3. Train users on the system
4. Plan for future enhancements
5. Gather user feedback
6. Iterate and improve

## Need Help?

- Review the README.md for detailed documentation
- Check QUICK_START.md for common use cases
- Look at test files for usage examples
- Review entity definitions for data structure
- Check migration files for database schema

---

**Module Version:** 1.0.0
**Last Updated:** 2024-01-24
**Status:** Production Ready ✅
