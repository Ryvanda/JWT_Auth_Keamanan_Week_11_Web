import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSupplyDto } from './dto/create-supply.dto';
import { UpdateSupplyDto } from './dto/update-supply.dto';
import { SpiceCommodity, Supply, SupplyStatus } from './entities/supply.entity';

@Injectable()
export class SuppliesService {
  constructor(
    @InjectRepository(Supply)
    private readonly supplyRepo: Repository<Supply>,
  ) {}

  async findAll(filters: {
    commodity?: SpiceCommodity;
    status?: SupplyStatus;
    search?: string;
  }) {
    const qb = this.supplyRepo
      .createQueryBuilder('supply')
      .leftJoin('supply.createdBy', 'creator')
      .addSelect(['creator.id', 'creator.name', 'creator.department'])
      .orderBy('supply.createdAt', 'DESC');

    if (filters.commodity) {
      qb.andWhere('supply.commodity = :commodity', {
        commodity: filters.commodity,
      });
    }

    if (filters.status) {
      qb.andWhere('supply.status = :status', { status: filters.status });
    }

    if (filters.search && filters.search.trim()) {
      const term = `%${filters.search.trim()}%`;
      qb.andWhere(
        '(supply.batchCode ILIKE :term OR supply.origin ILIKE :term OR supply.farmerGroup ILIKE :term OR supply.grade ILIKE :term)',
        { term },
      );
    }

    return qb.getMany();
  }

  async findOne(id: string) {
    const supply = await this.supplyRepo.findOne({ where: { id } });
    if (!supply) {
      throw new NotFoundException('Data batch pasokan tidak ditemukan.');
    }
    return supply;
  }

  async create(dto: CreateSupplyDto, userId: string) {
    const normalizedBatch = dto.batchCode.trim().toUpperCase();
    const existing = await this.supplyRepo.findOne({
      where: { batchCode: normalizedBatch },
    });
    if (existing) {
      throw new ConflictException(
        `Kode batch ${normalizedBatch} sudah digunakan.`,
      );
    }

    const entity = this.supplyRepo.create({
      ...dto,
      batchCode: normalizedBatch,
      packaging: dto.packaging?.trim() || '25 kg jute bags',
      port: dto.port?.trim() || 'Surabaya',
      status: dto.status ?? SupplyStatus.ON_SCHEDULE,
      moisturePct: dto.moisturePct ?? null,
      etaDate: dto.etaDate || null,
      notes: dto.notes?.trim() || null,
      createdById: userId,
    });

    return this.supplyRepo.save(entity);
  }

  async update(id: string, dto: UpdateSupplyDto) {
    const supply = await this.findOne(id);

    if (dto.batchCode && dto.batchCode.trim().toUpperCase() !== supply.batchCode) {
      const normalizedBatch = dto.batchCode.trim().toUpperCase();
      const duplicate = await this.supplyRepo.findOne({
        where: { batchCode: normalizedBatch },
      });
      if (duplicate) {
        throw new ConflictException(
          `Kode batch ${normalizedBatch} sudah digunakan.`,
        );
      }
      supply.batchCode = normalizedBatch;
    }

    Object.assign(supply, {
      ...(dto.commodity !== undefined && { commodity: dto.commodity }),
      ...(dto.grade !== undefined && { grade: dto.grade }),
      ...(dto.origin !== undefined && { origin: dto.origin }),
      ...(dto.farmerGroup !== undefined && { farmerGroup: dto.farmerGroup }),
      ...(dto.quantityKg !== undefined && { quantityKg: dto.quantityKg }),
      ...(dto.packaging !== undefined && { packaging: dto.packaging }),
      ...(dto.moisturePct !== undefined && { moisturePct: dto.moisturePct }),
      ...(dto.port !== undefined && { port: dto.port }),
      ...(dto.status !== undefined && { status: dto.status }),
      ...(dto.etaDate !== undefined && { etaDate: dto.etaDate || null }),
      ...(dto.notes !== undefined && { notes: dto.notes?.trim() || null }),
    });

    return this.supplyRepo.save(supply);
  }

  async remove(id: string) {
    const supply = await this.findOne(id);
    await this.supplyRepo.remove(supply);
    return { message: `Batch pasokan ${supply.batchCode} berhasil dihapus.` };
  }
}
