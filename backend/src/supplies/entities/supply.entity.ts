import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

export enum SpiceCommodity {
  NUTMEG = 'NUTMEG',
  MACE = 'MACE',
  CLOVES = 'CLOVES',
  CINNAMON = 'CINNAMON',
}

export enum SupplyStatus {
  HARVESTING = 'HARVESTING',
  ON_SCHEDULE = 'ON_SCHEDULE',
  DELAYED = 'DELAYED',
  ARRIVED = 'ARRIVED',
  LOW_STOCK = 'LOW_STOCK',
}

const numericTransformer = {
  to: (value: number | null | undefined) => value,
  from: (value: string | null | undefined) =>
    value === null || value === undefined ? null : Number(value),
};

@Entity('supplies')
export class Supply {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'batch_code', type: 'varchar', length: 40, unique: true })
  batchCode: string;

  @Column({ type: 'varchar', length: 20 })
  commodity: SpiceCommodity;

  @Column({ type: 'varchar', length: 60 })
  grade: string;

  @Column({ type: 'varchar', length: 100 })
  origin: string;

  @Column({ name: 'farmer_group', type: 'varchar', length: 150 })
  farmerGroup: string;

  @Column({
    name: 'quantity_kg',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: numericTransformer,
  })
  quantityKg: number;

  @Column({ type: 'varchar', length: 80, default: '25 kg jute bags' })
  packaging: string;

  @Column({
    name: 'moisture_pct',
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  moisturePct: number | null;

  @Column({ type: 'varchar', length: 50, default: 'Surabaya' })
  port: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: SupplyStatus.ON_SCHEDULE,
  })
  status: SupplyStatus;

  @Column({ name: 'eta_date', type: 'date', nullable: true })
  etaDate: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'created_by_id', type: 'uuid', nullable: true })
  createdById: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'created_by_id' })
  createdBy?: User | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
