import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateAnalyticsSnapshotsTable1737744000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'analytics_snapshots',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '36',
            isPrimary: true,
            isGenerated: false,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            precision: 6,
            default: 'CURRENT_TIMESTAMP(6)',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            precision: 6,
            default: 'CURRENT_TIMESTAMP(6)',
            onUpdate: 'CURRENT_TIMESTAMP(6)',
          },
          {
            name: 'deletedAt',
            type: 'timestamp',
            precision: 6,
            isNullable: true,
          },
          {
            name: 'date',
            type: 'date',
            isUnique: true,
          },
          {
            name: 'totalClaims',
            type: 'int',
            default: 0,
          },
          {
            name: 'approvedClaims',
            type: 'int',
            default: 0,
          },
          {
            name: 'rejectedClaims',
            type: 'int',
            default: 0,
          },
          {
            name: 'pendingClaims',
            type: 'int',
            default: 0,
          },
          {
            name: 'totalClaimValue',
            type: 'decimal',
            precision: 15,
            scale: 2,
            default: 0,
          },
          {
            name: 'approvedClaimValue',
            type: 'decimal',
            precision: 15,
            scale: 2,
            default: 0,
          },
          {
            name: 'rejectedClaimValue',
            type: 'decimal',
            precision: 15,
            scale: 2,
            default: 0,
          },
          {
            name: 'averageProcessingTime',
            type: 'decimal',
            precision: 10,
            scale: 2,
            default: 0,
          },
          {
            name: 'averageClaimValue',
            type: 'decimal',
            precision: 15,
            scale: 2,
            default: 0,
          },
          {
            name: 'approvalRate',
            type: 'decimal',
            precision: 5,
            scale: 2,
            default: 0,
          },
          {
            name: 'rejectionRate',
            type: 'decimal',
            precision: 5,
            scale: 2,
            default: 0,
          },
          {
            name: 'fraudAlertCount',
            type: 'int',
            default: 0,
          },
          {
            name: 'highRiskCount',
            type: 'int',
            default: 0,
          },
          {
            name: 'criticalRiskCount',
            type: 'int',
            default: 0,
          },
          {
            name: 'totalProviders',
            type: 'int',
            default: 0,
          },
          {
            name: 'activeProviders',
            type: 'int',
            default: 0,
          },
          {
            name: 'totalPayments',
            type: 'int',
            default: 0,
          },
          {
            name: 'completedPayments',
            type: 'int',
            default: 0,
          },
          {
            name: 'totalPaymentValue',
            type: 'decimal',
            precision: 15,
            scale: 2,
            default: 0,
          },
          {
            name: 'snapshot',
            type: 'json',
            isNullable: true,
          },
        ],
      }),
      true,
    );

    // Create unique index on date
    await queryRunner.createIndex(
      'analytics_snapshots',
      new TableIndex({
        name: 'IDX_ANALYTICS_SNAPSHOT_DATE',
        columnNames: ['date'],
        isUnique: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('analytics_snapshots');
  }
}
