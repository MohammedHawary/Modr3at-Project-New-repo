export interface PaginateParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export async function paginate<T>(
  prismaQuery: Promise<T[]>,
  countQuery: Promise<number>,
  params: PaginateParams,
): Promise<PaginatedResult<T>> {
  const [data, total] = await Promise.all([prismaQuery, countQuery]);

  const totalPages = Math.ceil(total / params.limit);
  const hasPreviousPage = params.page > 1;
  const hasNextPage = params.page < totalPages;

  return {
    data,
    meta: {
      total,
      page: params.page,
      limit: params.limit,
      totalPages,
      hasPreviousPage,
      hasNextPage,
    },
  };
}
