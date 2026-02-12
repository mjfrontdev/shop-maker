import { IsString, IsArray, ValidateNested, IsInt, Min, IsOptional, MaxLength, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';

class OrderItemDto {
  @IsString({ message: 'شناسه محصول باید متن باشد' })
  productId: string;

  @IsInt({ message: 'تعداد باید عدد صحیح باشد' })
  @Min(1, { message: 'تعداد باید حداقل ۱ باشد' })
  quantity: number;
}

export class CreateOrderDto {
  @IsString({ message: 'آدرس فروشگاه باید متن باشد' })
  storeSlug: string;

  @IsString({ message: 'نام مشتری باید متن باشد' })
  @MaxLength(100, { message: 'نام مشتری نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد' })
  customerName: string;

  @IsString({ message: 'شماره تماس باید متن باشد' })
  @MaxLength(15, { message: 'شماره تماس نمی‌تواند بیشتر از ۱۵ کاراکتر باشد' })
  customerPhone: string;

  @IsOptional()
  @IsString({ message: 'آدرس باید متن باشد' })
  @MaxLength(500, { message: 'آدرس نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد' })
  customerAddress?: string;

  @IsArray({ message: 'آیتم‌ها باید آرایه باشد' })
  @ArrayMinSize(1, { message: 'سفارش باید حداقل یک محصول داشته باشد' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
