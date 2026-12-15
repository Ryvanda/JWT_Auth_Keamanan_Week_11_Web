import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import {
  SampleCourier,
  SampleRequest,
  SampleStatus,
} from '../sample-requests/entities/sample-request.entity';
import {
  SpiceCommodity,
  Supply,
  SupplyStatus,
} from '../supplies/entities/supply.entity';
import { StaffDepartment, User } from '../users/entities/user.entity';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || undefined,
    database: process.env.DB_NAME || 'ryco_ops_db',
    entities: [User, Supply, SampleRequest],
    synchronize: true,
  });

  await dataSource.initialize();

  const userRepo = dataSource.getRepository(User);
  const supplyRepo = dataSource.getRepository(Supply);
  const sampleRepo = dataSource.getRepository(SampleRequest);

  let staff = await userRepo.findOne({
    where: { email: 'rina@rycospices.com' },
  });

  if (!staff) {
    const hashedPassword = await bcrypt.hash('ryco2026', 10);
    staff = userRepo.create({
      name: 'Rina Kartika',
      email: 'rina@rycospices.com',
      password: hashedPassword,
      department: StaffDepartment.QC,
    });
    staff = await userRepo.save(staff);
    console.log('Seeded staff user: rina@rycospices.com (password: ryco2026)');
  }

  const initialSupplies: Partial<Supply>[] = [
    {
      batchCode: 'RY-NTM-2601',
      commodity: SpiceCommodity.NUTMEG,
      grade: 'Grade A — Premium Select',
      origin: 'Maluku (Banda Neira)',
      farmerGroup: 'Koperasi Tani Pala Banda',
      quantityKg: 1750,
      packaging: '25 kg jute bags',
      moisturePct: 9.2,
      port: 'Makassar',
      status: SupplyStatus.ON_SCHEDULE,
      etaDate: '2026-12-22',
      notes: 'Sun-dried, essential oil 11%, siap COO & Phytosanitary.',
      createdById: staff.id,
    },
    {
      batchCode: 'RY-MCE-2604',
      commodity: SpiceCommodity.MACE,
      grade: 'Whole Mace (Grade A)',
      origin: 'Sulawesi Utara (Siau)',
      farmerGroup: 'CV Rempah Siau Mandiri',
      quantityKg: 650,
      packaging: '25 kg jute bags',
      moisturePct: 10.8,
      port: 'Surabaya',
      status: SupplyStatus.ARRIVED,
      etaDate: '2026-12-12',
      notes: 'Tiba di gudang Surabaya, warna merah-oranye seragam, broken <4%.',
      createdById: staff.id,
    },
    {
      batchCode: 'RY-CLV-2609',
      commodity: SpiceCommodity.CLOVES,
      grade: 'CG1 (Grade 1)',
      origin: 'Sulawesi Selatan (Luwu)',
      farmerGroup: 'Kelompok Tani Cengkeh Luwu Utara',
      quantityKg: 2100,
      packaging: '25 kg jute bags',
      moisturePct: 11.6,
      port: 'Makassar',
      status: SupplyStatus.DELAYED,
      etaDate: '2026-12-28',
      notes: 'Penjemuran tertunda 3 hari karena curah hujan tinggi.',
      createdById: staff.id,
    },
    {
      batchCode: 'RY-CNM-2612',
      commodity: SpiceCommodity.CINNAMON,
      grade: 'Cassia Vera A (KB)',
      origin: 'Sumatra (Kerinci)',
      farmerGroup: 'Asosiasi Petani Cassia Kerinci',
      quantityKg: 350,
      packaging: '25 kg jute bags',
      moisturePct: 12.1,
      port: 'Jakarta',
      status: SupplyStatus.LOW_STOCK,
      etaDate: '2026-12-18',
      notes: 'Stok menipis menjelang pengiriman Q1, perlu restock dari petani.',
      createdById: staff.id,
    },
  ];

  for (const s of initialSupplies) {
    const exists = await supplyRepo.findOne({
      where: { batchCode: s.batchCode },
    });
    if (!exists) {
      await supplyRepo.save(supplyRepo.create(s));
    }
  }

  const existingSamples = await sampleRepo.count();
  if (existingSamples === 0) {
    const initialSamples: Partial<SampleRequest>[] = [
      {
        buyerName: 'Marcus Lindholm',
        companyName: 'Nordic Spice Trading AB',
        country: 'Sweden',
        buyerEmail: 'm.lindholm@nordicspice.se',
        whatsapp: '+46 70 123 4567',
        commodity: SpiceCommodity.NUTMEG,
        grade: 'Grade A — Premium Select',
        sampleWeightGrams: 500,
        estMonthlyVolumeKg: 1000,
        courier: SampleCourier.DHL,
        trackingNumber: 'AWB-8842190341',
        status: SampleStatus.DISPATCHED,
        notes: 'Disertai Quality Spec Sheet & dokumen asal Maluku.',
        handledById: staff.id,
      },
      {
        buyerName: 'Elena Morales',
        companyName: 'Sabores del Sur Ltd',
        country: 'Spain',
        buyerEmail: 'elena@saboresdelsur.es',
        whatsapp: '+34 612 345 678',
        commodity: SpiceCommodity.MACE,
        grade: 'Whole Mace (Grade A)',
        sampleWeightGrams: 500,
        estMonthlyVolumeKg: 400,
        courier: SampleCourier.PENDING,
        trackingNumber: null,
        status: SampleStatus.NEW_INQUIRY,
        notes: 'Masuk dari form web-spice.vercel.app/contact, target CIF Valencia.',
        handledById: staff.id,
      },
      {
        buyerName: 'Kenji Takahashi',
        companyName: 'Kansai Botanical Foods',
        country: 'Japan',
        buyerEmail: 'k.takahashi@kansaibotanical.jp',
        whatsapp: '+81 90 8821 3300',
        commodity: SpiceCommodity.CINNAMON,
        grade: 'Cassia Vera A (KB)',
        sampleWeightGrams: 1000,
        estMonthlyVolumeKg: 1500,
        courier: SampleCourier.FEDEX,
        trackingNumber: 'FDX-7719204412',
        status: SampleStatus.APPROVED,
        notes: 'Buyer menyetujui kualitas aroma & kadar air; lanjut penawaran FOB Jakarta.',
        handledById: staff.id,
      },
    ];
    await sampleRepo.save(initialSamples.map((sr) => sampleRepo.create(sr)));
  }

  console.log('Seed completed cleanly.');
  await dataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
