import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, catchError } from 'rxjs';
import { AxiosError, AxiosResponse } from 'axios';

// Menu structure interfaces
export interface MenuItemNode {
  label: string;
  icon?: string;
  path?: string;
  features?: string[];
  badge?: number;
  children?: { [key: string]: MenuItemNode };
}

export interface MenuStructure {
  [key: string]: MenuItemNode;
}

// Super Admin API response wrapper
interface SuperAdminResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

@Injectable()
export class MenusService {
  private readonly logger = new Logger(MenusService.name);
  private readonly superAdminUrl: string;
  private menuCache: MenuStructure | null = null;
  private cacheTimestamp: number = 0;
  private readonly cacheTTL = 10 * 1000; // 10 seconds cache for instant updates

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    // Super Admin API URL
    this.superAdminUrl = this.configService.get<string>(
      'SUPER_ADMIN_API_URL',
      'http://localhost:3005/api/v1/admin',
    );
  }

  // Get active menu structure for hospital admin portal
  async getActiveMenu(): Promise<MenuStructure | null> {
    // Check cache
    const now = Date.now();
    if (this.menuCache && now - this.cacheTimestamp < this.cacheTTL) {
      return this.menuCache;
    }

    try {
      const url = `${this.superAdminUrl}/menus/active/hospital`;
      this.logger.log(`Fetching menu from: ${url}`);

      const response: AxiosResponse<SuperAdminResponse<MenuStructure | null>> =
        await firstValueFrom(
          this.httpService
            .get<SuperAdminResponse<MenuStructure | null>>(url)
            .pipe(
              catchError((error: AxiosError) => {
                this.logger.error(
                  `Failed to fetch menu from Super Admin: ${error.message}`,
                );
                throw error;
              }),
            ),
        );

      // Extract data from Super Admin response wrapper
      const menuData = response.data?.data || null;

      // Update cache
      this.menuCache = menuData;
      this.cacheTimestamp = now;

      return menuData;
    } catch (error) {
      this.logger.error('Error fetching menu:', error);
      // Return cached data if available, even if stale
      if (this.menuCache) {
        this.logger.warn('Returning stale cached menu');
        return this.menuCache;
      }
      // Return null - client will use its default fallback
      return null;
    }
  }

  // Clear the menu cache
  clearCache(): void {
    this.menuCache = null;
    this.cacheTimestamp = 0;
  }
}
