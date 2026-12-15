import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { SpiceCommodity } from '../../supplies/entities/supply.entity';
import { User } from '../../users/entities/user.entity';

export enum SampleCourier {
  PENDING = 'PENDING',
  DHL = 'DHL',
  FEDEX = 'FEDEX',
}

export enum SampleStatus {
  NEW_INQUIRY = 'NEW_INQUIRY',
  PREPARING = 'PREPARING',
  DISPATCHED = 'DISPATCHED',
  DELIVERED = 'DELIVERED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Entity('sample_requests')
export class SampleRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'buyer_name', type: 'varchar', length: 120 })
  buyerName: string;

  @Column({ name: 'company_name', type: 'varchar', length: 150 })
  companyName: string;

  @Column({ type: 'varchar', length: 80 })
  country: string;

  @Column({ name: 'buyer_email', type: 'varchar', length: 150 })
  buyerEmail: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  whatsapp: string | null;

  @Column({ type: 'varchar', length: 20 })
  commodity: SpiceCommodity;

  @Column({ type: 'varchar', length: 60 })
  grade: string;

  @Column({ name: 'sample_weight_g', type: 'int', default: 500 })
  sampleWeightGrams: number;

  @Column({ name: 'est_monthly_volume_kg', type: 'int', nullable: true })
  estMonthlyVolumeKg: number | null;

  @Column({
    type: 'varchar',
    length: 30,
    default: SampleCourier.PENDING,
  })
  courier: SampleCourier;

  @Column({ name: 'tracking_number', type: 'varchar', length: 80, nullable: true })
  trackingNumber: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: SampleStatus.NEW_INQUIRY,
  })
  status: SampleStatus;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'handled_by_id', type: 'uuid', nullable: true })
  handledById: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'handled_by_id' })
  handledBy?: User | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
