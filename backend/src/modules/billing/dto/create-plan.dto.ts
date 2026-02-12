import { IsString, IsNumber, IsOptional, IsBoolean, Min } from 'class-validator';

export class CreatePlanDto {
  @IsString()
  name: string;

  @IsString()
  nameEn: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  duration?: number;

  @IsNumber()
  @Min(1)
  storesLimit: number;

  @IsNumber()
  @Min(1)
  productsLimit: number;

  @IsNumber()
  @Min(1)
  pagesLimit: number;

  @IsString()
  features: string; // JSON array

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsNumber()
  order?: number;
}
