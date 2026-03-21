// Single Credential entity — re-export from credentials module
// Avoids duplicate @Entity('credentials') which causes TypeORM to drop columns
export * from '../../credentials/entities/credential.entity';
