/**
 * Number Generator Utility
 * Generates formatted numbers like PAT-2026-000001, INV-2026-000001, etc.
 */

import { Repository } from 'typeorm';

/**
 * Generate a formatted number with prefix, year, and sequence
 * Format: PREFIX-YYYY-NNNNNN
 * Example: PAT-2026-000001, INV-2026-000123
 */
export async function generateFormattedNumber(
  prefix: string,
  repository: Repository<any>,
  fieldName: string = 'number',
): Promise<string> {
  const year = new Date().getFullYear();
  const yearPrefix = `${prefix}-${year}-`;

  // Get the latest number for this year
  const latestEntity = await repository
    .createQueryBuilder('entity')
    .where(`entity.${fieldName} LIKE :pattern`, {
      pattern: `${yearPrefix}%`,
    })
    .orderBy(`entity.${fieldName}`, 'DESC')
    .getOne();

  let sequence = 1;

  if (latestEntity) {
    const latestNumber = latestEntity[fieldName];
    const latestSequence = parseInt(latestNumber.split('-')[2], 10);
    sequence = latestSequence + 1;
  }

  // Pad sequence to 6 digits
  const paddedSequence = sequence.toString().padStart(6, '0');

  return `${yearPrefix}${paddedSequence}`;
}

/**
 * Extract components from a formatted number
 */
export function parseFormattedNumber(formattedNumber: string): {
  prefix: string;
  year: number;
  sequence: number;
} {
  const parts = formattedNumber.split('-');

  return {
    prefix: parts[0],
    year: parseInt(parts[1], 10),
    sequence: parseInt(parts[2], 10),
  };
}
