import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  LogOut,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import {
  ApiError,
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
import { AlertBanner } from './AlertBanner';
import { ConfirmDialog } from './ConfirmDialog';
import { SampleModal } from './SampleModal';
import { SupplyModal } from './SupplyModal';
import { ToastStack, type ToastItem } from './ToastStack';

interface DashboardProps {
  user: StaffUser;
  onLogout: () => void;
}

type ActiveTab = 'supplies' | 'samples';

type PendingDelete =
  | { type: 'supply'; item: Supply }
  | { type: 'sample'; item: SampleRequest };

function supplyBadgeClasses(status: SupplyStatus): string {
  switch (status) {
    case 'ON_SCHEDULE':
    case 'ARRIVED':
      return 'bg-[#EBF3E6] text-[#234110] ring-1 ring-inset ring-[#2D5016]/18';
    case 'HARVESTING':
      return 'bg-[#FBF3E0] text-[#7D550B] ring-1 ring-inset ring-[#C9A959]/40';
    case 'DELAYED':
    case 'LOW_STOCK':
      return 'bg-[#FCECE9] text-[#94311D] ring-1 ring-inset ring-[#B43C24]/22';
  }
}

function sampleBadgeClasses(status: SampleStatus): string {
  switch (status) {
    case 'APPROVED':
      return 'bg-[#EBF3E6] text-[#234110] ring-1 ring-inset ring-[#2D5016]/18';
    case 'PREPARING':
    case 'DISPATCHED':
    case 'DELIVERED':
      return 'bg-[#FBF3E0] text-[#7D550B] ring-1 ring-inset ring-[#C9A959]/40';
    case 'REJECTED':
      return 'bg-[#FCECE9] text-[#94311D] ring-1 ring-inset ring-[#B43C24]/22';
    case 'NEW_INQUIRY':
      return 'bg-[#EEF2EE] text-[#2E4439] ring-1 ring-inset ring-[#395144]/20';
  }
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('supplies');
  const [supplies, setSupplies] = useState<Supply[]>([]);
  const [samples, setSamples] = useState<SampleRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [loadError, setLoadError] = useState<{
    message: string;
    code?: string;
  } | null>(null);
  const toastIdRef = useRef(1);

  // Filters
  const [search, setSearch] = useState('');
  const [commodityFilter, setCommodityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals & Delete confirmation
  const [supplyModalOpen, setSupplyModalOpen] = useState(false);
  const [editingSupply, setEditingSupply] = useState<Supply | null>(null);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [editingSample, setEditingSample] = useState<SampleRequest | null>(
    null,
  );
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (tone: 'success' | 'error', title: string, message: string) => {
      const id = toastIdRef.current++;
      setToasts((prev) => [...prev.slice(-2), { id, tone, title, message }]);
      window.setTimeout(() => dismissToast(id), 4100);
    },
    [dismissToast],
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [supData, smpData] = await Promise.all([
        suppliesApi.list(),
        sampleRequestsApi.list(),
      ]);
      setSupplies(supData);
      setSamples(smpData);
    } catch (err) {
      setLoadError({
        message:
          err instanceof Error
            ? err.message
            : 'Tidak dapat memuat data operasional dari server.',
        code: err instanceof ApiError ? `HTTP ${err.status}` : 'OFFLINE',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function resetFilters() {
    setSearch('');
    setCommodityFilter('');
    setStatusFilter('');
  }

  function handleTabChange(next: ActiveTab) {
    setActiveTab(next);
    resetFilters();
  }

  const hasActiveFilter = Boolean(
    search.trim() || commodityFilter || statusFilter,
  );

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
      pushToast(
        'success',
        'Batch Diperbarui',
        `Data pasokan ${payload.batchCode} telah disimpan ke database.`,
      );
    } else {
      await suppliesApi.create(payload);
      pushToast(
        'success',
        'Pasokan Ditambahkan',
        `Batch baru ${payload.batchCode} berhasil dicatat.`,
      );
    }
    await loadAll();
  }

  async function handleSaveSample(payload: SampleRequestPayload, id?: string) {
    if (id) {
      await sampleRequestsApi.update(id, payload);
      pushToast(
        'success',
        'Request Sample Diperbarui',
        `Status permintaan sampel ${payload.companyName} telah disimpan.`,
      );
    } else {
      await sampleRequestsApi.create(payload);
      pushToast(
        'success',
        'Request Sample Dicatat',
        `Permintaan sampel dari ${payload.companyName} berhasil ditambahkan.`,
      );
    }
    await loadAll();
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      if (pendingDelete.type === 'supply') {
        await suppliesApi.remove(pendingDelete.item.id);
        pushToast(
          'success',
          'Batch Dihapus',
          `Batch pasokan ${pendingDelete.item.batchCode} telah dihapus.`,
        );
      } else {
        await sampleRequestsApi.remove(pendingDelete.item.id);
        pushToast(
          'success',
          'Request Sample Dihapus',
          `Permintaan sampel ${pendingDelete.item.companyName} telah dihapus.`,
        );
      }
      setPendingDelete(null);
      await loadAll();
    } catch (err) {
      pushToast(
        'error',
        'Gagal Menghapus Data',
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menghapus data.',
      );
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#1F241E]">
      <ToastStack items={toasts} onDismiss={dismissToast} />

      {/* Frosted Sticky Header */}
      <header className="bg-white/92 backdrop-blur-md border-b border-[#2D5016]/12 sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.webp"
              alt="Ryco Spices"
              className="h-8 sm:h-9 w-auto block"
            />
            <span className="hidden sm:inline-block text-[11px] font-semibold tracking-[0.03em] px-2.5 py-0.5 rounded-full bg-[#C9A959]/15 text-[#8B4513] border border-[#C9A959]/40">
              Internal Ops
            </span>
          </div>

          <nav className="flex items-center gap-6 sm:gap-8">
            <button
              type="button"
              onClick={() => handleTabChange('supplies')}
              className={`relative text-[14.5px] font-semibold py-2 transition-colors cursor-pointer ${
                activeTab === 'supplies'
                  ? 'text-[#8B4513]'
                  : 'text-[#2D5016]/80 hover:text-[#2D5016]'
              }`}
            >
              Monitoring Pasok
              {activeTab === 'supplies' && (
                <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#C9A959]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('samples')}
              className={`relative text-[14.5px] font-semibold py-2 transition-colors cursor-pointer flex items-center gap-2 ${
                activeTab === 'samples'
                  ? 'text-[#8B4513]'
                  : 'text-[#2D5016]/80 hover:text-[#2D5016]'
              }`}
            >
              <span>Request Sample</span>
              {activeSampleCount > 0 && (
                <span className="font-code text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-[#F5F1E8] text-[#8B4513] border border-[#C9A959]/45">
                  {activeSampleCount}
                </span>
              )}
              {activeTab === 'samples' && (
                <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#C9A959]" />
              )}
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#2D5016] text-[#E5C97B] text-[12px] font-bold flex items-center justify-center tracking-wide">
                {getInitials(user.name)}
              </div>
              <div className="leading-snug">
                <div className="text-[13.5px] font-semibold text-[#1F241E]">
                  {user.name}
                </div>
                <div className="text-[11.5px] font-medium text-[#525B4E]">
                  {user.department}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#2D5016]/30 text-[#2D5016] hover:border-[#2D5016] hover:bg-[#2D5016]/5 active:scale-[0.98] text-[12.5px] font-semibold transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* Heritage Forest Green KPI Band */}
      <section
        className="text-white border-b-[3px] border-[#C9A959]"
        style={{
          background:
            'radial-gradient(circle at 85% 50%, rgba(201,169,89,0.14) 0%, transparent 45%), linear-gradient(120deg, #2D5016 0%, #223E10 100%)',
        }}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-7 grid grid-cols-2 lg:grid-cols-4 gap-y-6">
          <div className="lg:pr-6 lg:border-r lg:border-white/14">
            <div className="flex items-center gap-2 text-[#E5C97B]/90 text-[12.5px] font-medium tracking-[0.01em] mb-1.5">
              <Package className="w-3.5 h-3.5 text-[#C9A959]" />
              <span>Total Stok Pasok Aktif</span>
            </div>
            <div className="type-kpi text-[#E5C97B]">
              {totalStockKg.toLocaleString('id-ID')} kg
            </div>
            <div className="text-[12.5px] text-[#DCE5D5]/80 mt-1.5 leading-snug">
              ± {totalJuteBags.toLocaleString('id-ID')} karung goni 25 kg
            </div>
          </div>

          <div className="lg:px-6 lg:border-r lg:border-white/14">
            <div className="flex items-center gap-2 text-[#E5C97B]/90 text-[12.5px] font-medium tracking-[0.01em] mb-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#C9A959]" />
              <span>Perlu Perhatian</span>
            </div>
            <div className="type-kpi text-[#E5C97B]">
              {alertSupplyCount} Batch
            </div>
            <div className="text-[12.5px] text-[#DCE5D5]/80 mt-1.5 leading-snug">
              Delayed / Low Stock dari {supplies.length} batch
            </div>
          </div>

          <div className="lg:px-6 lg:border-r lg:border-white/14">
            <div className="flex items-center gap-2 text-[#E5C97B]/90 text-[12.5px] font-medium tracking-[0.01em] mb-1.5">
              <Send className="w-3.5 h-3.5 text-[#C9A959]" />
              <span>Sample Ekspor Berjalan</span>
            </div>
            <div className="type-kpi text-[#E5C97B]">
              {activeSampleCount} Request
            </div>
            <div className="text-[12.5px] text-[#DCE5D5]/80 mt-1.5 leading-snug">
              Paket 500g · target 3–5 hari kerja
            </div>
          </div>

          <div className="lg:pl-6">
            <div className="flex items-center gap-2 text-[#E5C97B]/90 text-[12.5px] font-medium tracking-[0.01em] mb-1.5">
              <Award className="w-3.5 h-3.5 text-[#C9A959]" />
              <span>Sample Disetujui</span>
            </div>
            <div className="type-kpi text-[#E5C97B]">
              {approvedSampleCount} Buyer
            </div>
            <div className="text-[12.5px] text-[#DCE5D5]/80 mt-1.5 leading-snug">
              Siap lanjut penawaran ekspor FOB/CIF
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main
        key={activeTab}
        className="max-w-[1280px] mx-auto px-4 sm:px-8 py-9 animate-panel"
      >
        {loadError && (
          <div className="mb-6">
            <AlertBanner
              tone="error"
              title="Gagal Memuat Data Operasional"
              message={loadError.message}
              codeBadge={loadError.code}
              onDismiss={() => setLoadError(null)}
            />
          </div>
        )}

        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="type-page-title text-[#2D5016]">
              {activeTab === 'supplies'
                ? 'Monitoring Pasok Komoditas'
                : 'Tracking Request Sample Buyer'}
            </h1>
            <p className="type-lead text-[#525B4E] mt-2">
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2D5016] hover:bg-[#1F380F] active:scale-[0.985] text-white text-[12.5px] font-semibold tracking-[0.07em] uppercase shadow-sm hover:shadow transition-all cursor-pointer"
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2D5016] hover:bg-[#1F380F] active:scale-[0.985] text-white text-[12.5px] font-semibold tracking-[0.07em] uppercase shadow-sm hover:shadow transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Catat Request Sample
            </button>
          )}
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-2xl border border-[#2D5016]/12 card-elevated overflow-hidden">
          {/* Toolbar */}
          <div className="px-5 py-4 border-b border-[#2D5016]/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#525B4E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    activeTab === 'supplies'
                      ? 'Cari kode batch, komoditas, petani...'
                      : 'Cari buyer, perusahaan, negara, AWB...'
                  }
                  className="pl-10 pr-3.5 py-2 text-[14px] w-64 sm:w-72 rounded-xl border border-[#2D5016]/20 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
                />
              </div>

              <select
                value={commodityFilter}
                onChange={(e) => setCommodityFilter(e.target.value)}
                className="px-3.5 py-2 text-[14px] rounded-xl border border-[#2D5016]/20 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] transition-all"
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
                className="px-3.5 py-2 text-[14px] rounded-xl border border-[#2D5016]/20 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] transition-all"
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

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-[13px] font-semibold text-[#8B4513] hover:bg-[#F8F6F0] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>

            <span className="text-[13px] font-medium text-[#525B4E] tabular-nums">
              Menampilkan{' '}
              {activeTab === 'supplies'
                ? `${filteredSupplies.length} batch`
                : `${filteredSamples.length} request`}
            </span>
          </div>

          {/* Data Table / Skeleton */}
          {loading ? (
            <div className="p-6 space-y-4">
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="grid grid-cols-6 gap-4 py-3 border-b border-[#2D5016]/6 last:border-none"
                >
                  <div className="h-4 rounded skeleton-bar col-span-2" />
                  <div className="h-4 rounded skeleton-bar" />
                  <div className="h-4 rounded skeleton-bar" />
                  <div className="h-4 rounded skeleton-bar" />
                  <div className="h-4 rounded skeleton-bar" />
                </div>
              ))}
            </div>
          ) : activeTab === 'supplies' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F6F0] border-b border-[#2D5016]/10 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#525B4E]">
                    <th className="py-3.5 px-5">Batch &amp; Komoditas</th>
                    <th className="py-3.5 px-4">Asal &amp; Kelompok Tani</th>
                    <th className="py-3.5 px-4">Grade &amp; Kadar Air QC</th>
                    <th className="py-3.5 px-4">Volume &amp; Kemasan</th>
                    <th className="py-3.5 px-4">Status &amp; Pelabuhan</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2D5016]/8">
                  {filteredSupplies.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center">
                        <p className="text-[15px] font-semibold text-[#1F241E]">
                          Tidak ada batch pasokan yang cocok.
                        </p>
                        <p className="text-[13.5px] text-[#525B4E] mt-1">
                          Coba ubah kata kunci pencarian atau tambah batch baru.
                        </p>
                        {hasActiveFilter && (
                          <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-3.5 px-4 py-1.5 rounded-full border border-[#2D5016]/25 text-[12.5px] font-semibold text-[#2D5016] hover:bg-[#F8F6F0] cursor-pointer"
                          >
                            Reset Filter
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredSupplies.map((item) => {
                      const meta = COMMODITY_META[item.commodity];
                      const moistureExceeded =
                        item.moisturePct !== null &&
                        item.moisturePct > meta.maxMoisture;
                      const moisturePctWidth =
                        item.moisturePct !== null
                          ? Math.min(
                              100,
                              Math.round(
                                (item.moisturePct / meta.maxMoisture) * 100,
                              ),
                            )
                          : 0;
                      const bagCount = Math.round(Number(item.quantityKg) / 25);

                      return (
                        <tr
                          key={item.id}
                          className="group hover:bg-[#FAF8F3] transition-colors align-top"
                        >
                          <td className="py-4 px-5">
                            <span className="font-code inline-block text-[11.5px] font-semibold text-[#8B4513] bg-[#F5F1E8] px-2 py-0.5 rounded-md">
                              {item.batchCode}
                            </span>
                            <div className="text-[14.5px] font-semibold leading-snug text-[#1F241E] mt-1.5">
                              {meta.label}
                            </div>
                            <div className="text-[12.5px] italic leading-snug text-[#5F685B] mt-0.5">
                              {meta.botanical}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="text-[14.5px] font-semibold leading-snug text-[#1F241E]">
                              {item.origin}
                            </div>
                            <div className="text-[13px] leading-[1.45] text-[#525B4E] mt-1">
                              {item.farmerGroup}
                            </div>
                          </td>

                          <td className="py-4 px-4 min-w-[200px]">
                            <div className="text-[14.5px] font-semibold leading-snug text-[#1F241E]">
                              {item.grade}
                            </div>
                            {item.moisturePct !== null ? (
                              <div className="mt-2">
                                <div className="flex items-center justify-between text-[12px] tabular-nums">
                                  <span
                                    className={
                                      moistureExceeded
                                        ? 'text-[#A63A24] font-semibold'
                                        : 'text-[#4B5447] font-medium'
                                    }
                                  >
                                    Moisture {item.moisturePct}%
                                  </span>
                                  <span className="text-[#5F685B]">
                                    maks. {meta.maxMoisture}%
                                  </span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-[#EFECE4] mt-1.5 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all ${
                                      moistureExceeded
                                        ? 'bg-[#B43C24]'
                                        : moisturePctWidth > 90
                                          ? 'bg-[#C9A959]'
                                          : 'bg-[#2D5016]'
                                    }`}
                                    style={{ width: `${moisturePctWidth}%` }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <div className="text-[13px] text-[#5F685B] mt-1">
                                Kadar air belum diuji
                              </div>
                            )}
                          </td>

                          <td className="py-4 px-4 tabular-nums">
                            <div className="text-[14.5px] font-semibold leading-snug text-[#1F241E]">
                              {Number(item.quantityKg).toLocaleString('id-ID')}{' '}
                              kg
                            </div>
                            <div className="text-[13px] leading-[1.45] text-[#525B4E] mt-1">
                              {bagCount} × {item.packaging}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold ${supplyBadgeClasses(
                                item.status,
                              )}`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {SUPPLY_STATUS_LABEL[item.status]}
                            </span>
                            <div className="text-[12.5px] text-[#525B4E] mt-2 tabular-nums">
                              {item.etaDate
                                ? `ETA ${item.etaDate.slice(0, 10)}`
                                : 'ETA menyusul'}{' '}
                              · {item.port}
                            </div>
                          </td>

                          <td className="py-4 px-5 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingSupply(item);
                                  setSupplyModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-[#2D5016] hover:bg-[#EBF3E6] transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingDelete({ type: 'supply', item })
                                }
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-[#525B4E] hover:text-[#A63A24] hover:bg-[#FCECE9] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F6F0] border-b border-[#2D5016]/10 text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#525B4E]">
                    <th className="py-3.5 px-5">Buyer &amp; Perusahaan</th>
                    <th className="py-3.5 px-4">Komoditas &amp; Grade</th>
                    <th className="py-3.5 px-4">Paket &amp; Potensi Bulanan</th>
                    <th className="py-3.5 px-4">Kurir &amp; Nomor Resi</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2D5016]/8">
                  {filteredSamples.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-14 text-center">
                        <p className="text-[15px] font-semibold text-[#1F241E]">
                          Tidak ada request sample yang cocok.
                        </p>
                        <p className="text-[13.5px] text-[#525B4E] mt-1">
                          Coba ubah filter atau catat permintaan sampel baru.
                        </p>
                        {hasActiveFilter && (
                          <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-3.5 px-4 py-1.5 rounded-full border border-[#2D5016]/25 text-[12.5px] font-semibold text-[#2D5016] hover:bg-[#F8F6F0] cursor-pointer"
                          >
                            Reset Filter
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredSamples.map((item) => {
                      const meta = COMMODITY_META[item.commodity];
                      return (
                        <tr
                          key={item.id}
                          className="group hover:bg-[#FAF8F3] transition-colors align-top"
                        >
                          <td className="py-4 px-5">
                            <div className="text-[14.5px] font-semibold leading-snug text-[#1F241E]">
                              {item.buyerName}
                            </div>
                            <div className="text-[13px] leading-[1.45] text-[#525B4E] mt-1">
                              {item.companyName} ·{' '}
                              <span className="font-semibold text-[#8B4513]">
                                {item.country}
                              </span>
                            </div>
                            <div className="text-[12.5px] text-[#5F685B] mt-0.5">
                              {item.buyerEmail}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="text-[14.5px] font-semibold leading-snug text-[#1F241E]">
                              {meta.label}
                            </div>
                            <div className="text-[13px] leading-[1.45] text-[#525B4E] mt-1">
                              {item.grade}
                            </div>
                          </td>

                          <td className="py-4 px-4 tabular-nums">
                            <div className="text-[14.5px] font-semibold leading-snug text-[#1F241E]">
                              {item.sampleWeightGrams.toLocaleString('id-ID')} g
                            </div>
                            <div className="text-[13px] leading-[1.45] text-[#525B4E] mt-1">
                              {item.estMonthlyVolumeKg
                                ? `Est. ${item.estMonthlyVolumeKg.toLocaleString('id-ID')} kg/bln`
                                : 'Volume belum ditentukan'}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <div className="text-[14.5px] font-semibold leading-snug text-[#1F241E]">
                              {COURIER_LABEL[item.courier]}
                            </div>
                            <div className="font-code text-[12px] text-[#525B4E] mt-1">
                              {item.trackingNumber || 'Menunggu AWB'}
                            </div>
                          </td>

                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold ${sampleBadgeClasses(
                                item.status,
                              )}`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {SAMPLE_STATUS_LABEL[item.status]}
                            </span>
                          </td>

                          <td className="py-4 px-5 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingSample(item);
                                  setSampleModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-[#2D5016] hover:bg-[#EBF3E6] transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingDelete({ type: 'sample', item })
                                }
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-[#525B4E] hover:text-[#A63A24] hover:bg-[#FCECE9] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        loading={deleting}
        title={
          pendingDelete?.type === 'supply'
            ? `Hapus Batch ${pendingDelete.item.batchCode}?`
            : `Hapus Request Sample?`
        }
        description={
          pendingDelete?.type === 'supply'
            ? `Data batch ${COMMODITY_META[pendingDelete.item.commodity].label} dari ${pendingDelete.item.farmerGroup} akan dihapus permanen dari database.`
            : pendingDelete
              ? `Data request sample atas nama ${pendingDelete.item.buyerName} (${pendingDelete.item.companyName}) akan dihapus permanen.`
              : ''
        }
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
