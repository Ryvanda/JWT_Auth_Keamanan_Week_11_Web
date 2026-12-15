import { Type } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { SpiceCommodity } from '../../supplies/entities/supply.entity';
import { SampleCourier, SampleStatus } from '../entities/sample-request.entity';

export class CreateSampleRequestDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama buyer wajib diisi' })
  @MaxLength(120)
  buyerName: string;

  @IsString()
  @IsNotEmpty({ message: 'Nama perusahaan wajib diisi' })
  @MaxLength(150)
  companyName: string;

  @IsString()
  @IsNotEmpty({ message: 'Negara tujuan wajib diisi' })
  @MaxLength(80)
  country: string;

  @IsEmail({}, { message: 'Format email buyer tidak valid' })
  @MaxLength(150)
  buyerEmail: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  whatsapp?: string | null;

  @IsEnum(SpiceCommodity, {
    message: 'Komoditas harus salah satu dari: NUTMEG, MACE, CLOVES, CINNAMON',
  })
  commodity: SpiceCommodity;

  @IsString()
  @IsNotEmpty({ message: 'Grade sample wajib diisi' })
  @MaxLength(60)
  grade: string;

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
