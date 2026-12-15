import { FormEvent, useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import {
  COMMODITY_META,
  SUPPLY_STATUS_LABEL,
  type SpiceCommodity,
  type Supply,
  type SupplyStatus,
} from '../types';
import { ApiError, type SupplyPayload } from '../lib/api';
import { AlertBanner } from './AlertBanner';

interface SupplyModalProps {
  open: boolean;
  editing: Supply | null;
  onClose: () => void;
  onSave: (payload: SupplyPayload, id?: string) => Promise<void>;
}

const COMMODITIES: SpiceCommodity[] = ['NUTMEG', 'MACE', 'CLOVES', 'CINNAMON'];
const STATUSES: SupplyStatus[] = [
  'HARVESTING',
  'ON_SCHEDULE',
  'DELAYED',
  'ARRIVED',
  'LOW_STOCK',
];
const PORTS = ['Surabaya', 'Makassar', 'Jakarta'];

export function SupplyModal({
  open,
  editing,
  onClose,
  onSave,
}: SupplyModalProps) {
  const [commodity, setCommodity] = useState<SpiceCommodity>('NUTMEG');
  const [batchCode, setBatchCode] = useState('');
  const [grade, setGrade] = useState(COMMODITY_META.NUTMEG.grades[0]);
  const [origin, setOrigin] = useState(COMMODITY_META.NUTMEG.defaultOrigin);
  const [farmerGroup, setFarmerGroup] = useState('');
  const [quantityKg, setQuantityKg] = useState('500');
  const [packaging, setPackaging] = useState('25 kg jute bags');
  const [moisturePct, setMoisturePct] = useState('9.5');
  const [port, setPort] = useState('Surabaya');
  const [status, setStatus] = useState<SupplyStatus>('ON_SCHEDULE');
  const [etaDate, setEtaDate] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(
    null,
  );

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !saving) onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, saving, onClose]);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editing) {
      setCommodity(editing.commodity);
      setBatchCode(editing.batchCode);
      setGrade(editing.grade);
      setOrigin(editing.origin);
      setFarmerGroup(editing.farmerGroup);
      setQuantityKg(String(editing.quantityKg));
      setPackaging(editing.packaging);
      setMoisturePct(
        editing.moisturePct !== null ? String(editing.moisturePct) : '',
      );
      setPort(editing.port);
      setStatus(editing.status);
      setEtaDate(editing.etaDate ? editing.etaDate.slice(0, 10) : '');
      setNotes(editing.notes || '');
    } else {
      const meta = COMMODITY_META.NUTMEG;
      setCommodity('NUTMEG');
      setBatchCode(`${meta.prefix}-${Math.floor(2620 + Math.random() * 70)}`);
      setGrade(meta.grades[0]);
      setOrigin(meta.defaultOrigin);
      setFarmerGroup('');
      setQuantityKg('500');
      setPackaging('25 kg jute bags');
      setMoisturePct('9.5');
      setPort('Surabaya');
      setStatus('ON_SCHEDULE');
      setEtaDate('');
      setNotes('');
    }
  }, [open, editing]);

  if (!open) return null;

  const meta = COMMODITY_META[commodity];

  function handleCommodityChange(next: SpiceCommodity) {
    setCommodity(next);
    if (!editing) {
      const nextMeta = COMMODITY_META[next];
      setGrade(nextMeta.grades[0]);
      setOrigin(nextMeta.defaultOrigin);
      setBatchCode(
        `${nextMeta.prefix}-${Math.floor(2620 + Math.random() * 70)}`,
      );
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSave(
        {
          batchCode: batchCode.trim(),
          commodity,
          grade: grade.trim(),
          origin: origin.trim(),
          farmerGroup: farmerGroup.trim(),
          quantityKg: Number(quantityKg),
          packaging: packaging.trim() || '25 kg jute bags',
          moisturePct: moisturePct === '' ? null : Number(moisturePct),
          port,
          status,
          etaDate: etaDate || null,
          notes: notes.trim() || null,
        },
        editing?.id,
      );
      onClose();
    } catch (err) {
      setError({
        message:
          err instanceof Error ? err.message : 'Gagal menyimpan data pasokan.',
        code: err instanceof ApiError ? `HTTP ${err.status}` : undefined,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#14200B]/45 backdrop-blur-[2px] flex items-center justify-center p-4 animate-backdrop"
      onClick={() => !saving && onClose()}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-2xl border border-[#2D5016]/18 modal-elevated max-h-[92vh] overflow-y-auto animate-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2D5016]/12 bg-[#F8F6F0]">
          <div>
            <h2 className="font-heading text-xl font-bold text-[#2D5016]">
              {editing ? 'Perbarui Batch Pasokan' : 'Tambah Batch Pasokan Baru'}
            </h2>
            <p className="text-xs text-[#5E6659] mt-0.5">
              Batas kadar air standar {meta.label}: maksimal {meta.maxMoisture}%
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5E6659] hover:text-[#2D5016] hover:bg-[#2D5016]/10 transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <AlertBanner
              tone="error"
              title="Gagal Menyimpan Pasokan"
              message={error.message}
              codeBadge={error.code}
              onDismiss={() => setError(null)}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Komoditas *
              </label>
              <select
                value={commodity}
                onChange={(e) =>
                  handleCommodityChange(e.target.value as SpiceCommodity)
                }
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              >
                {COMMODITIES.map((c) => (
                  <option key={c} value={c}>
                    {COMMODITY_META[c].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Kode Batch *
              </label>
              <input
                type="text"
                required
                value={batchCode}
                onChange={(e) => setBatchCode(e.target.value)}
                placeholder="RY-NTM-2625"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Grade *
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              >
                {meta.grades.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Status Batch
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SupplyStatus)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {SUPPLY_STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Asal Pulau / Daerah *
              </label>
              <input
                type="text"
                required
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Maluku (Banda Neira)"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Kelompok Tani / Pemasok *
              </label>
              <input
                type="text"
                required
                value={farmerGroup}
                onChange={(e) => setFarmerGroup(e.target.value)}
                placeholder="Koperasi Tani Pala Banda"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Volume Stok (kg) *
              </label>
              <input
                type="number"
                required
                min={0}
                step="0.01"
                value={quantityKg}
                onChange={(e) => setQuantityKg(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Kadar Air QC (%) — maks. {meta.maxMoisture}%
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.1"
                value={moisturePct}
                onChange={(e) => setMoisturePct(e.target.value)}
                placeholder="9.2"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Kemasan
              </label>
              <input
                type="text"
                value={packaging}
                onChange={(e) => setPackaging(e.target.value)}
                placeholder="25 kg jute bags"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                  Pelabuhan Muat
                </label>
                <select
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016]"
                >
                  {PORTS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                  ETA Gudang
                </label>
                <input
                  type="date"
                  value={etaDate}
                  onChange={(e) => setEtaDate(e.target.value)}
                  className="w-full px-2.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
              Catatan QC / Dokumen Ekspor (COO, Phyto, Fumigasi)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Sun-dried, essential oil 10%, siap pengurusan Phytosanitary..."
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#2D5016]/12">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-[#2D5016]/25 text-xs font-semibold text-[#2D5016] hover:bg-[#F8F6F0] transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#2D5016] hover:bg-[#1F380F] active:scale-[0.985] disabled:opacity-60 text-white text-xs font-semibold tracking-[0.06em] uppercase shadow-sm transition-all cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {saving ? 'Menyimpan...' : 'Simpan Pasokan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
