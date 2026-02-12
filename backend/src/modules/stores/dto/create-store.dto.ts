import { IsString, MinLength, MaxLength, Matches, IsOptional, IsIn } from 'class-validator';

export class CreateStoreDto {
  @IsString({ message: 'نام فروشگاه باید متن باشد' })
  @MinLength(2, { message: 'نام فروشگاه باید حداقل ۲ کاراکتر باشد' })
  @MaxLength(100, { message: 'نام فروشگاه نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد' })
  name: string;

  @IsString({ message: 'آدرس فروشگاه باید متن باشد' })
  @MinLength(3, { message: 'آدرس فروشگاه باید حداقل ۳ کاراکتر باشد' })
  @MaxLength(50, { message: 'آدرس فروشگاه نمی‌تواند بیشتر از ۵۰ کاراکتر باشد' })
  @Matches(/^[a-z0-9-]+$/, { message: 'آدرس فروشگاه فقط می‌تواند شامل حروف انگلیسی کوچک، اعداد و خط تیره باشد' })
  slug: string;

  @IsOptional()
  @IsString({ message: 'لوگو باید متن باشد' })
  logo?: string;

  @IsOptional()
  @IsString({ message: 'توضیحات باید متن باشد' })
  @MaxLength(500, { message: 'توضیحات نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد' })
  description?: string;

  @IsOptional()
  @IsString({ message: 'رنگ اصلی باید متن باشد' })
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: 'رنگ اصلی باید به فرمت هگز باشد (مثال: #3b82f6)' })
  primaryColor?: string;

  @IsOptional()
  @IsIn(['light', 'dark'], { message: 'تم باید light یا dark باشد' })
  theme?: string;
}
