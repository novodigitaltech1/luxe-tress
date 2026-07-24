import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class PaginationPipe implements PipeTransform {
  transform(value: Record<string, unknown>) {
    if (!value || typeof value !== 'object') {
      return value;
    }

    const result = { ...value };

    if (result.page) {
      const page = parseInt(result.page as string, 10);
      if (isNaN(page) || page < 1) {
        throw new BadRequestException('Page must be a positive integer');
      }
      result.page = page;
    }

    if (result.limit) {
      const limit = parseInt(result.limit as string, 10);
      if (isNaN(limit) || limit < 1 || limit > 100) {
        throw new BadRequestException('Limit must be between 1 and 100');
      }
      result.limit = limit;
    }

    if (result.sortOrder && !['asc', 'desc'].includes(result.sortOrder as string)) {
      throw new BadRequestException('Sort order must be "asc" or "desc"');
    }

    return result;
  }
}
