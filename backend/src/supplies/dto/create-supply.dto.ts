import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { SpiceCommodity, SupplyStatus } from '../entities/supply.entity';

export class CreateSupplyDto {
  @IsString()
  @IsNotEmpty({ message: 'Kode batch wajib diisi' })
  @MaxLength(40)
  batchCode: string;

  @IsEnum(SpiceCommodity, {
    message: 'Komoditas harus salah satu dari: NUTMEG, MACE, CLOVES, CINNAMON',
  })
  commodity: SpiceCommodity;

  @IsString()
  @IsNotEmpty({ message: 'Grade komoditas wajib diisi' })
  @MaxLength(60)
  grade: string;

  @IsString()
  @IsNotEmpty({ message: 'Daerah asal wajib diisi' })
  @MaxLength(100)
  origin: string;

  @IsString()
  @IsNotEmpty({ message: 'Kelompok tani / pemasok wajib diisi' })
  @MaxLength(150)
  farmerGroup: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'Volume stok harus berupa angka' })
  @Min(0)
  quantityKg: number;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  packaging?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Kadar air harus berupa angka' })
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
  @IsDateString({}, { message: 'Format tanggal ETA tidak valid (YYYY-MM-DD)' })
  etaDate?: string | null;

  @IsOptional()
  @IsString()
  notes?: string | null;
}
