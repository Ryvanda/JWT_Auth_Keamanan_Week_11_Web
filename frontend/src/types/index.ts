export type StaffDepartment = 'Sourcing' | 'Export Sales' | 'QC' | 'Warehouse';

export type SpiceCommodity = 'NUTMEG' | 'MACE' | 'CLOVES' | 'CINNAMON';

export type SupplyStatus =
  | 'HARVESTING'
  | 'ON_SCHEDULE'
  | 'DELAYED'
  | 'ARRIVED'
  | 'LOW_STOCK';

export type SampleCourier = 'PENDING' | 'DHL' | 'FEDEX';

export type SampleStatus =
  | 'NEW_INQUIRY'
  | 'PREPARING'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'APPROVED'
  | 'REJECTED';

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  department: StaffDepartment | string;
  createdAt?: string;
}

export interface Supply {
  id: string;
  batchCode: string;
  commodity: SpiceCommodity;
  grade: string;
  origin: string;
  farmerGroup: string;
  quantityKg: number;
  packaging: string;
  moisturePct: number | null;
  port: string;
  status: SupplyStatus;
  etaDate: string | null;
  notes: string | null;
  createdById: string | null;
  createdBy?: { id: string; name: string; department: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface SampleRequest {
  id: string;
  buyerName: string;
  companyName: string;
  country: string;
  buyerEmail: string;
  whatsapp: string | null;
  commodity: SpiceCommodity;
  grade: string;
  sampleWeightGrams: number;
  estMonthlyVolumeKg: number | null;
  courier: SampleCourier;
  trackingNumber: string | null;
  status: SampleStatus;
  notes: string | null;
  handledById: string | null;
  handledBy?: { id: string; name: string; department: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommodityInfo {
  label: string;
  botanical: string;
  maxMoisture: number;
  grades: string[];
  defaultOrigin: string;
  prefix: string;
}

export const COMMODITY_META: Record<SpiceCommodity, CommodityInfo> = {
  NUTMEG: {
    label: 'Indonesian Nutmeg (Pala)',
    botanical: 'Myristica fragrans',
    maxMoisture: 10,
    grades: [
      'Grade A — Premium Select',
      'Grade B — Standard Export',
      'FAQ — Fair Average Quality',
    ],
    defaultOrigin: 'Maluku (Banda Neira)',
    prefix: 'RY-NTM',
  },
  MACE: {
    label: 'Mace (Bunga Pala)',
    botanical: 'Myristica fragrans aril',
    maxMoisture: 12,
    grades: ['Whole Mace (Grade A)', 'Broken Mace (Grade B)'],
    defaultOrigin: 'Sulawesi Utara (Siau)',
    prefix: 'RY-MCE',
  },
  CLOVES: {
    label: 'Cloves (Cengkeh)',
    botanical: 'Syzygium aromaticum',
    maxMoisture: 12,
    grades: ['CG1 (Grade 1)', 'Lal Pari (FAQ)'],
    defaultOrigin: 'Sulawesi Selatan (Luwu)',
    prefix: 'RY-CLV',
  },
  CINNAMON: {
    label: 'Cinnamon (Kayu Manis)',
    botanical: 'Cinnamomum burmannii',
    maxMoisture: 13,
    grades: [
      'Cassia Vera A (KB)',
      'Cassia Vera B (Standard)',
      'Broken Cassia (FAQ)',
    ],
    defaultOrigin: 'Sumatra (Kerinci)',
    prefix: 'RY-CNM',
  },
};

export const SUPPLY_STATUS_LABEL: Record<SupplyStatus, string> = {
  HARVESTING: 'Harvesting',
  ON_SCHEDULE: 'On Schedule',
  DELAYED: 'Delayed',
  ARRIVED: 'Arrived',
  LOW_STOCK: 'Low Stock',
};

export const SAMPLE_STATUS_LABEL: Record<SampleStatus, string> = {
  NEW_INQUIRY: 'New Inquiry',
  PREPARING: 'Preparing',
  DISPATCHED: 'Dispatched',
  DELIVERED: 'Delivered',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

export const COURIER_LABEL: Record<SampleCourier, string> = {
  PENDING: 'Menunggu Kurir',
  DHL: 'DHL Express',
  FEDEX: 'FedEx Priority',
};
