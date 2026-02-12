import { IsString, IsOptional } from 'class-validator';

export class TrackPageViewDto {
  @IsString()
  storeSlug: string;

  @IsString()
  path: string;

  @IsOptional()
  @IsString()
  referrer?: string;
}
