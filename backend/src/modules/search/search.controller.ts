import {
  Controller,
  Get,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { SearchService } from './search.service';
import { Auth } from '../../common/decorators/auth.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({ summary: 'Search across products, blogs, categories' })
  @ApiQuery({ name: 'query', required: true, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'type', required: false, type: String })
  async search(
    @Query('query') query: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('type') type?: string,
  ) {
    return this.searchService.search({ query, page, limit, type });
  }

  @Get('autocomplete')
  @ApiOperation({ summary: 'Get search autocomplete suggestions' })
  @ApiQuery({ name: 'query', required: true, type: String })
  async autocomplete(@Query('query') query: string) {
    return this.searchService.autocomplete(query);
  }

  @Get('popular')
  @ApiOperation({ summary: 'Get popular searches' })
  async getPopularSearches() {
    return this.searchService.getPopularSearches();
  }

  @Get('recent')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get recent searches for current user' })
  async getRecentSearches(@CurrentUser('id') userId: string) {
    return this.searchService.getRecentSearches(userId);
  }

  @Post('track')
  @Auth()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Track a user search' })
  async trackSearch(
    @CurrentUser('id') userId: string,
    @Query('query') query: string,
  ) {
    return this.searchService.trackUserSearch(userId, query);
  }
}
