import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsString({ message: 'نام باید متن باشد' })
  @MinLength(2, { message: 'نام باید حداقل ۲ کاراکتر باشد' })
  @MaxLength(50, { message: 'نام نمی‌تواند بیشتر از ۵۰ کاراکتر باشد' })
  name: string;

  @IsEmail({}, { message: 'ایمیل معتبر وارد کنید' })
  email: string;

  @IsString({ message: 'رمز عبور باید متن باشد' })
  @MinLength(6, { message: 'رمز عبور باید حداقل ۶ کاراکتر باشد' })
  password: string;
}
