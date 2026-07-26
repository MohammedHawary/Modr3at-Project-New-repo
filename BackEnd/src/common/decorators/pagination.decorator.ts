import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export interface PaginationParams {
  page: number;
  limit: number;
}

export const Pagination = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): PaginationParams => {
    const request = ctx.switchToHttp().getRequest();
    const query = request.query;
    return {
      page: Math.max(1, parseInt(query.page) || 1),
      limit: Math.min(500, Math.max(1, parseInt(query.limit) || 25)),
    };
  },
);
