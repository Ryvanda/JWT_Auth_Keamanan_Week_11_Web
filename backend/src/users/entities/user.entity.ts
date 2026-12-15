import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum StaffDepartment {
  SOURCING = 'Sourcing',
  EXPORT_SALES = 'Export Sales',
  QC = 'QC',
  WAREHOUSE = 'Warehouse',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 150, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, select: false })
  password: string;

  @Column({
    type: 'varchar',
    length: 50,
    default: StaffDepartment.SOURCING,
  })
  department: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
