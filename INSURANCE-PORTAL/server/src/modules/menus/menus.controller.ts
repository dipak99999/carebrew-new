import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { MenusService, MenuStructure } from './menus.service';

@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  // Get active menu structure for insurance portal
  // This endpoint can be called without auth to get the menu during login
  @Get('active/insurance')
  async getActiveMenu(): Promise<MenuStructure | null> {
    return this.menusService.getActiveMenu();
  }

  // Protected endpoint to clear cache (for admin use)
  @UseGuards(AuthGuard('jwt'))
  @Post('clear-cache')
  clearCache(): { message: string } {
    this.menusService.clearCache();
    return { message: 'Menu cache cleared successfully' };
  }
}
