import { Type } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { SpiceCommodity } from '../../supplies/entities/supply.entity';
import { SampleCourier, SampleStatus } from '../entities/sample-request.entity';

export class UpdateSampleRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  buyerName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  companyName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  country?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  buyerEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  whatsapp?: string | null;

  @IsOptional()
  @IsEnum(SpiceCommodity)
  commodity?: SpiceCommodity;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  grade?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(50)
  sampleWeightGrams?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  estMonthlyVolumeKg?: number | null;

  @IsOptional()
  @IsEnum(SampleCourier)
  courier?: SampleCourier;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  trackingNumber?: string | null;

  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  @IsOptional()
  @IsString()
  notes?: string | null;
}
