import { PaginatedResponse } from '../interfaces/paginated-response.interface';

/**
 * Pagination Utility
 * Helper function to create paginated responses
 */
export function createPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedResponse<T> {
  const totalPages = Math.ceil(total / limit);

  return {
    data,
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

/**
 * Get pagination skip and take values from page and limit
 */
export function getPaginationParams(page: number = 1, limit: number = 20) {
  const skip = (page - 1) * limit;
  const take = limit;

  return { skip, take };
}
