import {
  IsString,
  IsOptional,
  IsBoolean,
  IsObject,
} from 'class-validator';

// DTO for menu item node (recursive structure - path stored separately)
export class MenuItemNodeDto {
  @IsString()
  label: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString({ each: true })
  features?: string[];

  @IsOptional()
  @IsObject()
  children?: { [key: string]: MenuItemNodeDto };
}

// DTO for creating a portal menu
export class CreateMenuDto {
  @IsString()
  portal: string;

  @IsOptional()
  @IsObject()
  menu_structure?: { [key: string]: MenuItemNodeDto };

  @IsOptional()
  @IsObject()
  paths?: { [key: string]: string }; // Paths stored separately

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
