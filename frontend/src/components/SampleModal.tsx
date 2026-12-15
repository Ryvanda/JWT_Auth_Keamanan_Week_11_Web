import { FormEvent, useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import {
  COMMODITY_META,
  COURIER_LABEL,
  SAMPLE_STATUS_LABEL,
  type SampleCourier,
  type SampleRequest,
  type SampleStatus,
  type SpiceCommodity,
} from '../types';
import { ApiError, type SampleRequestPayload } from '../lib/api';
import { AlertBanner } from './AlertBanner';

interface SampleModalProps {
  open: boolean;
  editing: SampleRequest | null;
  onClose: () => void;
  onSave: (payload: SampleRequestPayload, id?: string) => Promise<void>;
}

const COMMODITIES: SpiceCommodity[] = ['NUTMEG', 'MACE', 'CLOVES', 'CINNAMON'];
const COURIERS: SampleCourier[] = ['PENDING', 'DHL', 'FEDEX'];
const STATUSES: SampleStatus[] = [
  'NEW_INQUIRY',
  'PREPARING',
  'DISPATCHED',
  'DELIVERED',
  'APPROVED',
  'REJECTED',
];

export function SampleModal({
  open,
  editing,
  onClose,
  onSave,
}: SampleModalProps) {
  const [buyerName, setBuyerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [commodity, setCommodity] = useState<SpiceCommodity>('NUTMEG');
  const [grade, setGrade] = useState(COMMODITY_META.NUTMEG.grades[0]);
  const [sampleWeightGrams, setSampleWeightGrams] = useState('500');
  const [estMonthlyVolumeKg, setEstMonthlyVolumeKg] = useState('');
  const [courier, setCourier] = useState<SampleCourier>('PENDING');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [status, setStatus] = useState<SampleStatus>('NEW_INQUIRY');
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
      setBuyerName(editing.buyerName);
      setCompanyName(editing.companyName);
      setCountry(editing.country);
      setBuyerEmail(editing.buyerEmail);
      setWhatsapp(editing.whatsapp || '');
      setCommodity(editing.commodity);
      setGrade(editing.grade);
      setSampleWeightGrams(String(editing.sampleWeightGrams));
      setEstMonthlyVolumeKg(
        editing.estMonthlyVolumeKg !== null
          ? String(editing.estMonthlyVolumeKg)
          : '',
      );
      setCourier(editing.courier);
      setTrackingNumber(editing.trackingNumber || '');
      setStatus(editing.status);
      setNotes(editing.notes || '');
    } else {
      setBuyerName('');
      setCompanyName('');
      setCountry('');
      setBuyerEmail('');
      setWhatsapp('');
      setCommodity('NUTMEG');
      setGrade(COMMODITY_META.NUTMEG.grades[0]);
      setSampleWeightGrams('500');
      setEstMonthlyVolumeKg('500');
      setCourier('PENDING');
      setTrackingNumber('');
      setStatus('NEW_INQUIRY');
      setNotes('');
    }
  }, [open, editing]);

  if (!open) return null;

  const meta = COMMODITY_META[commodity];

  function handleCommodityChange(next: SpiceCommodity) {
    setCommodity(next);
    if (!editing) {
      setGrade(COMMODITY_META[next].grades[0]);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSave(
        {
          buyerName: buyerName.trim(),
          companyName: companyName.trim(),
          country: country.trim(),
          buyerEmail: buyerEmail.trim(),
          whatsapp: whatsapp.trim() || null,
          commodity,
          grade: grade.trim(),
          sampleWeightGrams: Number(sampleWeightGrams) || 500,
          estMonthlyVolumeKg:
            estMonthlyVolumeKg === '' ? null : Number(estMonthlyVolumeKg),
          courier,
          trackingNumber: trackingNumber.trim() || null,
          status,
          notes: notes.trim() || null,
        },
        editing?.id,
      );
      onClose();
    } catch (err) {
      setError({
        message:
          err instanceof Error
            ? err.message
            : 'Gagal menyimpan data request sample.',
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
              {editing
                ? 'Perbarui Request Sample Buyer'
                : 'Catat Request Sample Baru'}
            </h2>
            <p className="text-xs text-[#5E6659] mt-0.5">
              Standar paket sampel Ryco Spices: 500g + Spec Sheet, kirim 3–5 hari
              kerja via DHL/FedEx.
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
              title="Gagal Menyimpan Request Sample"
              message={error.message}
              codeBadge={error.code}
              onDismiss={() => setError(null)}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Nama Buyer *
              </label>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="John Smith"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Perusahaan *
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="European Spice Import GmbH"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Negara Tujuan *
              </label>
              <input
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Germany"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Email Buyer *
              </label>
              <input
                type="email"
                required
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="buyer@company.com"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                WhatsApp (opsional)
              </label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+49 170 1234567"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white focus:outline-none focus:border-[#2D5016] focus:ring-3 focus:ring-[#2D5016]/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Komoditas Diminta *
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
                Grade Sample *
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                  Berat Sample (g)
                </label>
                <input
                  type="number"
                  min={50}
                  value={sampleWeightGrams}
                  onChange={(e) => setSampleWeightGrams(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                  Est. Vol (kg/bln)
                </label>
                <input
                  type="number"
                  min={1}
                  value={estMonthlyVolumeKg}
                  onChange={(e) => setEstMonthlyVolumeKg(e.target.value)}
                  placeholder="500"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Kurir Pengiriman
              </label>
              <select
                value={courier}
                onChange={(e) => setCourier(e.target.value as SampleCourier)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white"
              >
                {COURIERS.map((c) => (
                  <option key={c} value={c}>
                    {COURIER_LABEL[c]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Nomor Resi / AWB
              </label>
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="AWB-8842190341"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
                Status Tracking Sample
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SampleStatus)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#2D5016]/22 bg-[#FCFBF8] focus:bg-white"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {SAMPLE_STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5E6659] mb-1.5">
              Catatan Spesifikasi / Feedback Buyer
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Target CIF Rotterdam, butuh COA & Phytosanitary..."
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
              {saving ? 'Menyimpan...' : 'Simpan Request Sample'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
