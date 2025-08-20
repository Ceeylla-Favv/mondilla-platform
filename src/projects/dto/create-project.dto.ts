// import { IsInt, IsNotEmpty, Min } from 'class-validator';

// export class CreateProjectDto {
//   @IsNotEmpty() title: string;
//   @IsNotEmpty() description: string;
//   @IsInt() @Min(0) budgetMin: number;
//   @IsInt() @Min(1) budgetMax: number;
// }


import { IsInt, IsNotEmpty, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiProperty({ description: 'Title of the project', example: 'Landing page redesign' })
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Description of the project', example: 'Make a responsive landing page with modern UI' })
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: 'Minimum budget', example: 300 })
  @IsInt()
  @Min(0)
  budgetMin: number;

  @ApiProperty({ description: 'Maximum budget', example: 800 })
  @IsInt()
  @Min(1)
  budgetMax: number;
}
