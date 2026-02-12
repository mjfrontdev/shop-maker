import { IsIn, IsString } from 'class-validator';

export class UpdateOrderStatusDto {
  @IsString({ message: 'وضعیت باید متن باشد' })
  @IsIn(['pending', 'paid', 'processing', 'shipped', 'delivered', 'completed', 'cancelled'], {
    message: 'وضعیت نامعتبر است',
  })
  status: string;
}
