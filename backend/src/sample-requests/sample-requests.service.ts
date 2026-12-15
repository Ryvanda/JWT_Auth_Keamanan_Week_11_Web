import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SpiceCommodity } from '../supplies/entities/supply.entity';
import { CreateSampleRequestDto } from './dto/create-sample-request.dto';
import { UpdateSampleRequestDto } from './dto/update-sample-request.dto';
import {
  SampleCourier,
  SampleRequest,
  SampleStatus,
} from './entities/sample-request.entity';

@Injectable()
export class SampleRequestsService {
  constructor(
    @InjectRepository(SampleRequest)
    private readonly sampleRepo: Repository<SampleRequest>,
  ) {}

  async findAll(filters: {
    commodity?: SpiceCommodity;
    status?: SampleStatus;
    search?: string;
  }) {
    const qb = this.sampleRepo
      .createQueryBuilder('sr')
      .leftJoin('sr.handledBy', 'handler')
      .addSelect(['handler.id', 'handler.name', 'handler.department'])
      .orderBy('sr.createdAt', 'DESC');

    if (filters.commodity) {
      qb.andWhere('sr.commodity = :commodity', {
        commodity: filters.commodity,
      });
    }

    if (filters.status) {
      qb.andWhere('sr.status = :status', { status: filters.status });
    }

    if (filters.search && filters.search.trim()) {
      const term = `%${filters.search.trim()}%`;
      qb.andWhere(
        '(sr.buyerName ILIKE :term OR sr.companyName ILIKE :term OR sr.country ILIKE :term OR sr.trackingNumber ILIKE :term)',
        { term },
      );
    }

    return qb.getMany();
  }

  async findOne(id: string) {
    const item = await this.sampleRepo.findOne({ where: { id } });
    if (!item) {
      throw new NotFoundException('Data request sample tidak ditemukan.');
    }
    return item;
  }

  async create(dto: CreateSampleRequestDto, userId: string) {
    const entity = this.sampleRepo.create({
      ...dto,
      buyerName: dto.buyerName.trim(),
      companyName: dto.companyName.trim(),
      country: dto.country.trim(),
      buyerEmail: dto.buyerEmail.trim().toLowerCase(),
      whatsapp: dto.whatsapp?.trim() || null,
      sampleWeightGrams: dto.sampleWeightGrams ?? 500,
      estMonthlyVolumeKg: dto.estMonthlyVolumeKg ?? null,
      courier: dto.courier ?? SampleCourier.PENDING,
      trackingNumber: dto.trackingNumber?.trim() || null,
      status: dto.status ?? SampleStatus.NEW_INQUIRY,
      notes: dto.notes?.trim() || null,
      handledById: userId,
    });

    return this.sampleRepo.save(entity);
  }

  async update(id: string, dto: UpdateSampleRequestDto) {
    const item = await this.findOne(id);

    Object.assign(item, {
      ...(dto.buyerName !== undefined && { buyerName: dto.buyerName.trim() }),
      ...(dto.companyName !== undefined && {
        companyName: dto.companyName.trim(),
      }),
      ...(dto.country !== undefined && { country: dto.country.trim() }),
      ...(dto.buyerEmail !== undefined && {
        buyerEmail: dto.buyerEmail.trim().toLowerCase(),
      }),
      ...(dto.whatsapp !== undefined && {
        whatsapp: dto.whatsapp?.trim() || null,
      }),
      ...(dto.commodity !== undefined && { commodity: dto.commodity }),
      ...(dto.grade !== undefined && { grade: dto.grade }),
      ...(dto.sampleWeightGrams !== undefined && {
        sampleWeightGrams: dto.sampleWeightGrams,
      }),
      ...(dto.estMonthlyVolumeKg !== undefined && {
        estMonthlyVolumeKg: dto.estMonthlyVolumeKg,
      }),
      ...(dto.courier !== undefined && { courier: dto.courier }),
      ...(dto.trackingNumber !== undefined && {
        trackingNumber: dto.trackingNumber?.trim() || null,
      }),
      ...(dto.status !== undefined && { status: dto.status }),
      ...(dto.notes !== undefined && { notes: dto.notes?.trim() || null }),
    });

    return this.sampleRepo.save(item);
  }

  async remove(id: string) {
    const item = await this.findOne(id);
    await this.sampleRepo.remove(item);
    return {
      message: `Request sample dari ${item.companyName} berhasil dihapus.`,
    };
  }
}
