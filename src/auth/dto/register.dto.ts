import { IsEmail, IsNotEmpty, IsString, IsEnum, MinLength } from 'class-validator';
import { Role } from '../../common/enums';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ description: 'Full name of the user', example: 'John Doe' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Email address', example: 'john@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Password (minimum 6 characters)', example: 'password123' })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ description: 'Role of the user', example: Role.FREELANCER, enum: Role })
  @IsEnum(Role)
  role: Role;
}
