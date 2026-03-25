import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { MenusService } from './menus.service';
import { CreateMenuDto, UpdateMenuDto } from './dto';
import { MenuItemNode } from './entities/menu.entity';
import { Public } from '../../common/decorators/public.decorator';

@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  // Create a new portal with menu structure
  @Post()
  create(@Body() createMenuDto: CreateMenuDto) {
    return this.menusService.create(createMenuDto);
  }

  // Get all portals with their menu structures
  @Get()
  findAll() {
    return this.menusService.findAll();
  }

  // Get all unique portal names
  @Get('portals')
  findAllPortals() {
    return this.menusService.findAllPortals();
  }

  // Get menu by portal name
  @Get('portal/:portal')
  findByPortal(@Param('portal') portal: string) {
    return this.menusService.findByPortal(portal);
  }

  // Get active menu structure for a portal (for frontend sidebar)
  // Public endpoint - no auth required so other portals can fetch their menus
  @Public()
  @Get('active/:portal')
  getActiveMenuStructure(@Param('portal') portal: string) {
    return this.menusService.getActiveMenuStructure(portal);
  }

  // Get single menu by ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.menusService.findOne(id);
  }

  // Update portal menu structure by ID
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMenuDto: UpdateMenuDto) {
    return this.menusService.update(id, updateMenuDto);
  }

  // Update portal menu structure by portal name
  @Patch('portal/:portal')
  updateByPortal(
    @Param('portal') portal: string,
    @Body() updateMenuDto: UpdateMenuDto,
  ) {
    return this.menusService.updateByPortal(portal, updateMenuDto);
  }

  // Add or update a menu item in the structure
  @Post('portal/:portal/item')
  addMenuItem(
    @Param('portal') portal: string,
    @Body() body: { itemKey: string; itemData: MenuItemNode; parentKey?: string },
  ) {
    return this.menusService.addMenuItem(
      portal,
      body.itemKey,
      body.itemData,
      body.parentKey,
    );
  }

  // Remove a menu item from the structure
  @Delete('portal/:portal/item/:itemKey')
  removeMenuItem(
    @Param('portal') portal: string,
    @Param('itemKey') itemKey: string,
    @Body() body: { parentKey?: string },
  ) {
    return this.menusService.removeMenuItem(portal, itemKey, body?.parentKey);
  }

  // Delete portal by ID
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.menusService.remove(id);
  }

  // Delete portal by name
  @Delete('portal/:portal')
  removeByPortal(@Param('portal') portal: string) {
    return this.menusService.removeByPortal(portal);
  }

  // Toggle portal active status
  @Patch(':id/toggle')
  toggleStatus(@Param('id') id: string) {
    return this.menusService.toggleStatus(id);
  }

  // Reorder menu items (drag and drop)
  @Post('portal/:portal/reorder')
  reorderMenuItems(
    @Param('portal') portal: string,
    @Body() body: { orderedKeys: string[]; parentKey?: string },
  ) {
    return this.menusService.reorderMenuItems(
      portal,
      body.orderedKeys,
      body.parentKey,
    );
  }
}
