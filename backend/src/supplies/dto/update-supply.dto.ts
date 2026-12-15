import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { SpiceCommodity, SupplyStatus } from '../entities/supply.entity';

export class UpdateSupplyDto {
  @IsOptional()
  @IsString()
  @MaxLength(40)
  batchCode?: string;

  @IsOptional()
  @IsEnum(SpiceCommodity)
  commodity?: SpiceCommodity;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  grade?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  origin?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  farmerGroup?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  quantityKg?: number;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  packaging?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  moisturePct?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  port?: string;

  @IsOptional()
  @IsEnum(SupplyStatus)
  status?: SupplyStatus;

  @IsOptional()
  @IsDateString()
  etaDate?: string | null;

  @IsOptional()
  @IsString()
  notes?: string | null;
}
