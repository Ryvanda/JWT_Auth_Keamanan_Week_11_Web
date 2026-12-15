import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  sampleRequestsApi,
  suppliesApi,
  type SampleRequestPayload,
  type SupplyPayload,
} from '../lib/api';
import {
  COMMODITY_META,
  COURIER_LABEL,
  SAMPLE_STATUS_LABEL,
  SUPPLY_STATUS_LABEL,
  type SampleRequest,
  type SampleStatus,
  type SpiceCommodity,
  type StaffUser,
  type Supply,
  type SupplyStatus,
} from '../types';
import { SampleModal } from './SampleModal';
import { SupplyModal } from './SupplyModal';

interface DashboardProps {
  user: StaffUser;
  onLogout: () => void;
}

type ActiveTab = 'supplies' | 'samples';

function supplyBadgeClasses(status: SupplyStatus): string {
  switch (status) {
    case 'ON_SCHEDULE':
    case 'ARRIVED':
      return 'bg-[#EBF3E6] text-[#2D5016]';
    case 'HARVESTING':
      return 'bg-[#FBF3E0] text-[#8F6210]';
    case 'DELAYED':
    case 'LOW_STOCK':
      return 'bg-[#FCECE9] text-[#A63A24]';
  }
}

function sampleBadgeClasses(status: SampleStatus): string {
  switch (status) {
    case 'APPROVED':
      return 'bg-[#EBF3E6] text-[#2D5016]';
    case 'PREPARING':
    case 'DISPATCHED':
    case 'DELIVERED':
      return 'bg-[#FBF3E0] text-[#8F6210]';
    case 'REJECTED':
      return 'bg-[#FCECE9] text-[#A63A24]';
    case 'NEW_INQUIRY':
      return 'bg-[#EEF2EE] text-[#395144]';
  }
}

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('supplies');
  const [supplies, setSupplies] = useState<Supply[]>([]);
  const [samples, setSamples] = useState<SampleRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [commodityFilter, setCommodityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [supplyModalOpen, setSupplyModalOpen] = useState(false);
  const [editingSupply, setEditingSupply] = useState<Supply | null>(null);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [editingSample, setEditingSample] = useState<SampleRequest | null>(
    null,
  );

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  }

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorBanner(null);
    try {
      const [supData, smpData] = await Promise.all([
        suppliesApi.list(),
        sampleRequestsApi.list(),
      ]);
      setSupplies(supData);
      setSamples(smpData);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Gagal memuat data operasional.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function handleTabChange(next: ActiveTab) {
    setActiveTab(next);
    setSearch('');
    setCommodityFilter('');
    setStatusFilter('');
  }

  // Filtered lists
  const filteredSupplies = useMemo(() => {
    return supplies.filter((item) => {
      if (commodityFilter && item.commodity !== commodityFilter) return false;
      if (statusFilter && item.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const text = [
          item.batchCode,
          COMMODITY_META[item.commodity].label,
          item.grade,
          item.origin,
          item.farmerGroup,
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [supplies, commodityFilter, statusFilter, search]);

  const filteredSamples = useMemo(() => {
    return samples.filter((item) => {
      if (commodityFilter && item.commodity !== commodityFilter) return false;
      if (statusFilter && item.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const text = [
          item.buyerName,
          item.companyName,
          item.country,
          item.buyerEmail,
          item.trackingNumber || '',
          COMMODITY_META[item.commodity].label,
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [samples, commodityFilter, statusFilter, search]);

  // KPI calculations
  const totalStockKg = supplies.reduce((acc, s) => acc + Number(s.quantityKg), 0);
  const totalJuteBags = Math.round(totalStockKg / 25);
  const alertSupplyCount = supplies.filter(
    (s) => s.status === 'DELAYED' || s.status === 'LOW_STOCK',
  ).length;
  const activeSampleCount = samples.filter((s) =>
    ['NEW_INQUIRY', 'PREPARING', 'DISPATCHED', 'DELIVERED'].includes(s.status),
  ).length;
  const approvedSampleCount = samples.filter(
    (s) => s.status === 'APPROVED',
  ).length;

  async function handleSaveSupply(payload: SupplyPayload, id?: string) {
    if (id) {
      await suppliesApi.update(id, payload);
      showToast(`Batch pasokan ${payload.batchCode} berhasil diperbarui.`);
    } else {
      await suppliesApi.create(payload);
      showToast(`Batch pasokan ${payload.batchCode} berhasil ditambahkan.`);
    }
    await loadAll();
  }

  async function handleDeleteSupply(item: Supply) {
    const ok = window.confirm(
      `Hapus batch pasokan ${item.batchCode} (${COMMODITY_META[item.commodity].label})?`,
    );
    if (!ok) return;
    await suppliesApi.remove(item.id);
    showToast(`Batch ${item.batchCode} telah dihapus.`);
    await loadAll();
  }

  async function handleSaveSample(payload: SampleRequestPayload, id?: string) {
    if (id) {
      await sampleRequestsApi.update(id, payload);
      showToast(`Request sample ${payload.companyName} berhasil diperbarui.`);
    } else {
      await sampleRequestsApi.create(payload);
      showToast(`Request sample ${payload.companyName} berhasil dicatat.`);
    }
    await loadAll();
  }

  async function handleDeleteSample(item: SampleRequest) {
    const ok = window.confirm(
      `Hapus request sample dari ${item.buyerName} (${item.companyName})?`,
    );
    if (!ok) return;
    await sampleRequestsApi.remove(item.id);
    showToast(`Request sample ${item.companyName} telah dihapus.`);
    await loadAll();
  }

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#333333]">
      {/* Top Navigation matching storefront */}
      <header className="bg-white border-b border-[#2D5016]/14 sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.webp"
              alt="Ryco Spices"
              className="h-8 sm:h-9 w-auto block"
            />
            <span className="hidden sm:inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#C9A959]/15 text-[#8B4513] border border-[#C9A959]/45">
              Internal Ops
            </span>
          </div>

          <nav className="flex items-center gap-5 sm:gap-7">
            <button
              type="button"
              onClick={() => handleTabChange('supplies')}
              className={`text-sm font-semibold py-1.5 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'supplies'
                  ? 'text-[#8B4513] border-[#C9A959]'
                  : 'text-[#2D5016] border-transparent hover:text-[#8B4513]'
              }`}
            >
              Monitoring Pasok
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('samples')}
              className={`text-sm font-semibold py-1.5 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'samples'
                  ? 'text-[#8B4513] border-[#C9A959]'
                  : 'text-[#2D5016] border-transparent hover:text-[#8B4513]'
              }`}
            >
              Request Sample
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden md:block text-right leading-tight">
              <div className="text-[13px] font-semibold text-[#333333]">
                {user.name}
              </div>
              <div className="text-[11px] text-[#5E6659]">
                {user.department}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#2D5016] text-[#2D5016] hover:bg-[#2D5016]/6 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* Heritage Forest Green KPI Band */}
      <section className="bg-[#2D5016] text-white border-b-[3px] border-[#C9A959]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-y-5">
          <div className="lg:pr-6 lg:border-r lg:border-white/15">
            <div className="font-heading text-2xl sm:text-[32px] font-bold text-[#C9A959] tabular-nums leading-tight">
              {totalStockKg.toLocaleString('id-ID')} kg
            </div>
            <div className="text-[13px] text-[#E2E9DC] font-medium mt-1">
              Total Stok Pasok Aktif
            </div>
            <div className="text-[11px] text-[#E2E9DC]/70">
              ± {totalJuteBags.toLocaleString('id-ID')} karung goni 25 kg
            </div>
          </div>

          <div className="lg:px-6 lg:border-r lg:border-white/15">
            <div className="font-heading text-2xl sm:text-[32px] font-bold text-[#C9A959] tabular-nums leading-tight">
              {alertSupplyCount} Batch
            </div>
            <div className="text-[13px] text-[#E2E9DC] font-medium mt-1">
              Perlu Perhatian (Delayed / Low)
            </div>
            <div className="text-[11px] text-[#E2E9DC]/70">
              Dari total {supplies.length} batch tercatat
            </div>
          </div>

          <div className="lg:px-6 lg:border-r lg:border-white/15">
            <div className="font-heading text-2xl sm:text-[32px] font-bold text-[#C9A959] tabular-nums leading-tight">
              {activeSampleCount} Request
            </div>
            <div className="text-[13px] text-[#E2E9DC] font-medium mt-1">
              Sample Ekspor Berjalan
            </div>
            <div className="text-[11px] text-[#E2E9DC]/70">
              Paket 500g · target 3–5 hari kerja
            </div>
          </div>

          <div className="lg:pl-6">
            <div className="font-heading text-2xl sm:text-[32px] font-bold text-[#C9A959] tabular-nums leading-tight">
              {approvedSampleCount} Buyer
            </div>
            <div className="text-[13px] text-[#E2E9DC] font-medium mt-1">
              Sample Disetujui (Approved)
            </div>
            <div className="text-[11px] text-[#E2E9DC]/70">
              Siap lanjut penawaran ekspor FOB/CIF
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8">
        {toast && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-[#EBF3E6] border border-[#2D5016]/25 text-[#2D5016] text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {errorBanner && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-[#FCECE9] border border-[#A63A24]/30 text-[#A63A24] text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorBanner}</span>
          </div>
        )}

        {/* Header Row */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading text-2xl sm:text-[30px] font-bold text-[#2D5016] leading-tight">
              {activeTab === 'supplies'
                ? 'Monitoring Pasok Komoditas'
                : 'Tracking Request Sample Buyer'}
            </h1>
            <p className="text-sm text-[#5E6659] mt-1.5">
              {activeTab === 'supplies'
                ? 'Pantau stok petani asal Maluku, Sulawesi, Papua, dan Sumatra beserta kadar air QC dan jadwal kedatangan batch.'
                : 'Tindak lanjut permintaan sampel 500g dari calon buyer wholesale di storefront web-spice.vercel.app.'}
            </p>
          </div>

          {activeTab === 'supplies' ? (
            <button
              type="button"
              onClick={() => {
                setEditingSupply(null);
                setSupplyModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2D5016] hover:bg-[#1F380F] text-white text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah Pasokan
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingSample(null);
                setSampleModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2D5016] hover:bg-[#1F380F] text-white text-xs font-semibold tracking-[0.06em] uppercase cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Catat Request Sample
            </button>
          )}
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-[12px] border border-[#2D5016]/14 shadow-[0_4px_20px_rgba(0,0,0,0.05)] overflow-hidden">
          {/* Toolbar */}
          <div className="px-5 py-4 border-b border-[#2D5016]/12 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#5E6659] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    activeTab === 'supplies'
                      ? 'Cari kode batch, komoditas, petani...'
                      : 'Cari buyer, perusahaan, negara, AWB...'
                  }
                  className="pl-9 pr-3.5 py-2 text-sm w-64 sm:w-72 rounded-lg border border-[#2D5016]/22 focus:outline-none focus:border-[#2D5016]"
                />
              </div>

              <select
                value={commodityFilter}
                onChange={(e) => setCommodityFilter(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#2D5016]/22 bg-white"
              >
                <option value="">Semua Komoditas</option>
                {(Object.keys(COMMODITY_META) as SpiceCommodity[]).map((key) => (
                  <option key={key} value={key}>
                    {COMMODITY_META[key].label}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#2D5016]/22 bg-white"
              >
                <option value="">Semua Status</option>
                {activeTab === 'supplies'
                  ? (Object.keys(SUPPLY_STATUS_LABEL) as SupplyStatus[]).map(
                      (st) => (
                        <option key={st} value={st}>
                          {SUPPLY_STATUS_LABEL[st]}
                        </option>
                      ),
                    )
                  : (Object.keys(SAMPLE_STATUS_LABEL) as SampleStatus[]).map(
                      (st) => (
                        <option key={st} value={st}>
                          {SAMPLE_STATUS_LABEL[st]}
                        </option>
                      ),
                    )}
              </select>
            </div>

            <span className="text-xs text-[#5E6659] tabular-nums">
              Menampilkan{' '}
              {activeTab === 'supplies'
                ? `${filteredSupplies.length} batch`
                : `${filteredSamples.length} request`}
            </span>
          </div>

          {/* Data Table */}
          {loading ? (
            <div className="p-12 text-center text-sm text-[#5E6659]">
              Memuat data operasional dari server...
            </div>
          ) : activeTab === 'supplies' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F8F6F0] border-b border-[#2D5016]/12 text-xs text-[#5E6659]">
                    <th className="py-3.5 px-4 font-semibold">
                      Batch &amp; Komoditas
                    </th>
                    <th className="py-3.5 px-4 font-semibold">
                      Asal &amp; Kelompok Tani
                    </th>
                    <th className="py-3.5 px-4 font-semibold">
                      Grade &amp; Kadar Air QC
                    </th>
                    <th className="py-3.5 px-4 font-semibold">
                      Volume &amp; Kemasan
                    </th>
                    <th className="py-3.5 px-4 font-semibold">
                      Status &amp; Pelabuhan
                    </th>
                    <th className="py-3.5 px-4 font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2D5016]/8">
                  {filteredSupplies.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-10 text-center text-[#5E6659]"
                      >
                        Belum ada data batch pasokan yang cocok dengan filter.
                      </td>
                    </tr>
                  ) : (
                    filteredSupplies.map((item) => {
                      const meta = COMMODITY_META[item.commodity];
                      const moistureExceeded =
                        item.moisturePct !== null &&
                        item.moisturePct > meta.maxMoisture;
                      const bagCount = Math.round(Number(item.quantityKg) / 25);

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-[#FCFBF8] align-top"
                        >
                          <td className="py-4 px-4">
                            <div className="text-xs font-bold text-[#8B4513] tracking-wide">
                              {item.batchCode}
                            </div>
                            <div className="font-semibold text-[#333333] mt-0.5">
                              {meta.label}
                            </div>
                            <div className="text-xs italic text-[#5E6659]">
                              {meta.botanical}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="font-semibold text-[#333333]">
                              {item.origin}
                            </div>
                            <div className="text-xs text-[#5E6659] mt-0.5">
                              {item.farmerGroup}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="font-semibold text-[#333333]">
                              {item.grade}
                            </div>
                            <div
                              className={`text-xs mt-0.5 tabular-nums ${
                                moistureExceeded
                                  ? 'text-[#A63A24] font-semibold'
                                  : 'text-[#5E6659]'
                              }`}
                            >
                              {item.moisturePct !== null
                                ? `Moisture ${item.moisturePct}% (maks. ${meta.maxMoisture}%)`
                                : 'Kadar air belum diuji'}
                            </div>
                          </td>

                          <td className="py-4 px-4 tabular-nums">
                            <div className="font-semibold text-[#333333]">
                              {Number(item.quantityKg).toLocaleString('id-ID')}{' '}
                              kg
                            </div>
                            <div className="text-xs text-[#5E6659] mt-0.5">
                              {bagCount} × {item.packaging}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${supplyBadgeClasses(
                                item.status,
                              )}`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {SUPPLY_STATUS_LABEL[item.status]}
                            </span>
                            <div className="text-xs text-[#5E6659] mt-1">
                              {item.etaDate
                                ? `ETA ${item.etaDate.slice(0, 10)}`
                                : 'ETA menyusul'}{' '}
                              · {item.port}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingSupply(item);
                                  setSupplyModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#2D5016]/20 text-xs font-semibold text-[#2D5016] hover:bg-[#F8F6F0] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSupply(item)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#A63A24]/25 text-xs font-semibold text-[#A63A24] hover:bg-[#FCECE9] cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F8F6F0] border-b border-[#2D5016]/12 text-xs text-[#5E6659]">
                    <th className="py-3.5 px-4 font-semibold">
                      Buyer &amp; Perusahaan
                    </th>
                    <th className="py-3.5 px-4 font-semibold">
                      Komoditas &amp; Grade
                    </th>
                    <th className="py-3.5 px-4 font-semibold">
                      Paket &amp; Potensi Bulanan
                    </th>
                    <th className="py-3.5 px-4 font-semibold">
                      Kurir &amp; Nomor Resi
                    </th>
                    <th className="py-3.5 px-4 font-semibold">Status</th>
                    <th className="py-3.5 px-4 font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2D5016]/8">
                  {filteredSamples.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-10 text-center text-[#5E6659]"
                      >
                        Belum ada request sample yang cocok dengan filter.
                      </td>
                    </tr>
                  ) : (
                    filteredSamples.map((item) => {
                      const meta = COMMODITY_META[item.commodity];
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-[#FCFBF8] align-top"
                        >
                          <td className="py-4 px-4">
                            <div className="font-semibold text-[#333333]">
                              {item.buyerName}
                            </div>
                            <div className="text-xs text-[#5E6659] mt-0.5">
                              {item.companyName} · {item.country}
                            </div>
                            <div className="text-xs text-[#5E6659]">
                              {item.buyerEmail}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="font-semibold text-[#333333]">
                              {meta.label}
                            </div>
                            <div className="text-xs text-[#5E6659] mt-0.5">
                              {item.grade}
                            </div>
                          </td>

                          <td className="py-4 px-4 tabular-nums">
                            <div className="font-semibold text-[#333333]">
                              {item.sampleWeightGrams.toLocaleString('id-ID')} g
                            </div>
                            <div className="text-xs text-[#5E6659] mt-0.5">
                              {item.estMonthlyVolumeKg
                                ? `Est. ${item.estMonthlyVolumeKg.toLocaleString('id-ID')} kg/bln`
                                : 'Volume bulanan belum ditentukan'}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="font-semibold text-[#333333]">
                              {COURIER_LABEL[item.courier]}
                            </div>
                            <div className="text-xs text-[#5E6659] mt-0.5">
                              {item.trackingNumber || 'Menunggu nomor AWB'}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${sampleBadgeClasses(
                                item.status,
                              )}`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {SAMPLE_STATUS_LABEL[item.status]}
                            </span>
                          </td>

                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingSample(item);
                                  setSampleModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#2D5016]/20 text-xs font-semibold text-[#2D5016] hover:bg-[#F8F6F0] cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSample(item)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#A63A24]/25 text-xs font-semibold text-[#A63A24] hover:bg-[#FCECE9] cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <SupplyModal
        open={supplyModalOpen}
        editing={editingSupply}
        onClose={() => setSupplyModalOpen(false)}
        onSave={handleSaveSupply}
      />

      <SampleModal
        open={sampleModalOpen}
        editing={editingSample}
        onClose={() => setSampleModalOpen(false)}
        onSave={handleSaveSample}
      />
    </div>
  );
}
