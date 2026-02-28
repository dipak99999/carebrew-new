import { Controller, Get, Post } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { MenusService, MenuStructure } from './menus.service';

@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  // Get active menu structure for hospital admin portal
  // This endpoint can be called without auth to get the menu during login
  @Public()
  @Get('active/hospital')
  async getActiveMenu(): Promise<MenuStructure | null> {
    return this.menusService.getActiveMenu();
  }

  // Protected endpoint to clear cache (for admin use)
  @Post('clear-cache')
  clearCache(): { message: string } {
    this.menusService.clearCache();
    return { message: 'Menu cache cleared successfully' };
  }
}
