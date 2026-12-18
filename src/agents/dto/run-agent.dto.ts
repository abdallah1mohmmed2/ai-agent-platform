import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class RunAgentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(12000)
  prompt!: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  systemInstructions?: string;
}