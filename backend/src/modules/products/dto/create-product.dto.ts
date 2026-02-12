import { IsString, IsInt, Min, MaxLength, IsOptional, IsUUID, IsBoolean } from 'class-validator';

export class CreateProductDto {
  @IsString({ message: 'عنوان محصول باید متن باشد' })
  @MaxLength(200, { message: 'عنوان محصول نمی‌تواند بیشتر از ۲۰۰ کاراکتر باشد' })
  title: string;

  @IsOptional()
  @IsString({ message: 'توضیحات باید متن باشد' })
  @MaxLength(2000, { message: 'توضیحات نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد' })
  description?: string;

  @IsInt({ message: 'قیمت باید عدد صحیح باشد' })
  @Min(0, { message: 'قیمت نمی‌تواند منفی باشد' })
  price: number;

  @IsOptional()
  @IsInt({ message: 'موجودی باید عدد صحیح باشد' })
  @Min(0, { message: 'موجودی نمی‌تواند منفی باشد' })
  stock?: number;

  @IsOptional()
  @IsString({ message: 'تصویر باید متن باشد' })
  image?: string;

  @IsOptional()
  @IsBoolean({ message: 'وضعیت فعال باید boolean باشد' })
  isActive?: boolean;

  @IsUUID('4', { message: 'شناسه فروشگاه معتبر نیست' })
  storeId: string;
}
