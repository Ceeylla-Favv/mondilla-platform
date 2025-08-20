// import { IsNotEmpty, IsOptional, IsInt, Min } from 'class-validator';

// export class CreateApplicationDto {
//   @IsNotEmpty() coverLetter: string;
//   @IsOptional() @IsInt() @Min(0) bidAmount?: number;
// }

import { IsNotEmpty, IsOptional, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateApplicationDto {
  @ApiProperty({
    description: 'Your cover letter for the project',
    example: 'I am very interested in this project and can deliver on time.',
  })
  @IsNotEmpty()
  coverLetter: string;

  @ApiPropertyOptional({
    description: 'Optional bid amount for the project',
    example: 500,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  bidAmount?: number;
}
