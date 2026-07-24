import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { VALIDATION_CONSTANTS } from '@luxe-tress/shared';

@Injectable()
export class SlugValidationPipe implements PipeTransform {
  transform(value: string) {
    if (!value) return value;

    if (!VALIDATION_CONSTANTS.SLUG_REGEX.test(value)) {
      throw new BadRequestException(
        'Slug must contain only lowercase letters, numbers, and hyphens',
      );
    }

    return value.toLowerCase();
  }
}
