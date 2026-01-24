import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CreateFraudAlertsTable1706000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'fraud_alerts',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'claimId',
            type: 'varchar',
            length: '36',
            isUnique: true,
          },
          {
            name: 'riskScore',
            type: 'decimal',
            precision: 5,
            scale: 2,
          },
          {
            name: 'riskLevel',
            type: 'enum',
            enum: ['low', 'medium', 'high', 'critical'],
          },
          {
            name: 'detectionType',
            type: 'json',
          },
          {
            name: 'detectedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'details',
            type: 'json',
          },
          {
            name: 'duplicateScore',
            type: 'decimal',
            precision: 5,
            scale: 2,
            default: 0,
          },
          {
            name: 'billingScore',
            type: 'decimal',
            precision: 5,
            scale: 2,
            default: 0,
          },
          {
            name: 'collusionScore',
            type: 'decimal',
            precision: 5,
            scale: 2,
            default: 0,
          },
          {
            name: 'timelineScore',
            type: 'decimal',
            precision: 5,
            scale: 2,
            default: 0,
          },
          {
            name: 'thresholdScore',
            type: 'decimal',
            precision: 5,
            scale: 2,
            default: 0,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'investigating', 'resolved', 'false_positive'],
            default: "'pending'",
          },
          {
            name: 'investigatedById',
            type: 'varchar',
            length: '36',
            isNullable: true,
          },
          {
            name: 'investigatedAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'resolvedAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'resolution',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'isFlagged',
            type: 'boolean',
            default: false,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'deletedAt',
            type: 'timestamp',
            isNullable: true,
          },
        ],
      }),
      true,
    );

    // Create indexes
    await queryRunner.createIndex(
      'fraud_alerts',
      new TableIndex({
        name: 'IDX_fraud_alerts_claimId',
        columnNames: ['claimId'],
      }),
    );

    await queryRunner.createIndex(
      'fraud_alerts',
      new TableIndex({
        name: 'IDX_fraud_alerts_riskLevel',
        columnNames: ['riskLevel'],
      }),
    );

    await queryRunner.createIndex(
      'fraud_alerts',
      new TableIndex({
        name: 'IDX_fraud_alerts_status',
        columnNames: ['status'],
      }),
    );

    await queryRunner.createIndex(
      'fraud_alerts',
      new TableIndex({
        name: 'IDX_fraud_alerts_detectedAt',
        columnNames: ['detectedAt'],
      }),
    );

    // Create foreign keys
    await queryRunner.createForeignKey(
      'fraud_alerts',
      new TableForeignKey({
        columnNames: ['claimId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'claims',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'fraud_alerts',
      new TableForeignKey({
        columnNames: ['investigatedById'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('fraud_alerts');

    if (table) {
      // Drop foreign keys
      const claimForeignKey = table.foreignKeys.find(
        (fk) => fk.columnNames.indexOf('claimId') !== -1,
      );
      if (claimForeignKey) {
        await queryRunner.dropForeignKey('fraud_alerts', claimForeignKey);
      }

      const investigatorForeignKey = table.foreignKeys.find(
        (fk) => fk.columnNames.indexOf('investigatedById') !== -1,
      );
      if (investigatorForeignKey) {
        await queryRunner.dropForeignKey('fraud_alerts', investigatorForeignKey);
      }
    }

    // Drop table (indexes will be dropped automatically)
    await queryRunner.dropTable('fraud_alerts');
  }
}
