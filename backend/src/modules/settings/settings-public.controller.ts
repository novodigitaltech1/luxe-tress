import {
  Controller,
  Get,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { Public } from '../../common/decorators/auth.decorator';

@ApiTags('Settings (Public)')
@Controller('settings/public')
export class SettingsPublicController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('site')
  @Public()
  @ApiOperation({ summary: 'Get site settings (public)' })
  async getSiteSettings() {
    const [logo, footerText, announcement, footerDescription] = await Promise.all([
      this.settingsService.get('site_logo'),
      this.settingsService.get('site_footer_text'),
      this.settingsService.get('site_announcement'),
      this.settingsService.get('site_footer_description'),
    ]);

    return {
      logo: logo?.value ?? null,
      footerText: footerText?.value ?? null,
      announcement: announcement?.value ?? null,
      footerDescription: footerDescription?.value ?? null,
    };
  }

  @Get('menus')
  @Public()
  @ApiOperation({ summary: 'Get all navigation menus (public)' })
  async getMenus() {
    const [header, footerLinks, social, payments] = await Promise.all([
      this.settingsService.get('menu_header'),
      this.settingsService.get('menu_footer_links'),
      this.settingsService.get('menu_footer_social'),
      this.settingsService.get('menu_footer_payments'),
    ]);

    return {
      header: header?.value ?? null,
      footerLinks: footerLinks?.value ?? null,
      socialLinks: social?.value ?? null,
      paymentMethods: payments?.value ?? null,
    };
  }

  @Get('sliders')
  @Public()
  @ApiOperation({ summary: 'Get home page sliders (public)' })
  async getSliders() {
    const sliders = await this.settingsService.get('home_sliders');
    const data = sliders?.value;
    if (Array.isArray(data)) {
      return data.filter((s: any) => s.isActive !== false).sort((a: any, b: any) => (a.sortOrder || 0) - (b.sortOrder || 0));
    }
    return [];
  }
}
