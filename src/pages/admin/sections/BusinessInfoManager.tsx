import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../../lib/firebase';
import { clampString } from '../../../lib/validation';
import { BusinessSettings } from '../../../types/royyce';

interface BusinessInfoManagerProps {
  business: BusinessSettings;
  onRefresh: () => Promise<void>;
}

export function BusinessInfoManager({ business, onRefresh }: BusinessInfoManagerProps) {
  const [form, setForm] = useState<BusinessSettings>(business);
  const [latText, setLatText] = useState(
    typeof business.latitude === 'number' ? String(business.latitude) : ''
  );
  const [lngText, setLngText] = useState(
    typeof business.longitude === 'number' ? String(business.longitude) : ''
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setForm(business);
    setLatText(typeof business.latitude === 'number' ? String(business.latitude) : '');
    setLngText(typeof business.longitude === 'number' ? String(business.longitude) : '');
  }, [business]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);

    const payload: Record<string, unknown> = {
      businessName: clampString(form.businessName, 100),
      address: clampString(form.address, 300),
      phoneDisplay: clampString(form.phoneDisplay, 40),
      phoneTel: clampString(form.phoneTel, 40),
      whatsappNumber: clampString(form.whatsappNumber, 30),
      email: clampString(form.email, 150),
      instagramUrl: clampString(form.instagramUrl, 250),
      openingHours: clampString(form.openingHours, 160),
      googleMapsQuery: clampString(form.googleMapsQuery, 300),
      updatedAt: serverTimestamp(),
    };

    const rawLat = latText.trim();
    const rawLng = lngText.trim();
    if (rawLat || rawLng) {
      const parsedLat = Number(rawLat);
      const parsedLng = Number(rawLng);
      if (
        !rawLat ||
        !rawLng ||
        Number.isNaN(parsedLat) ||
        Number.isNaN(parsedLng) ||
        parsedLat < -90 ||
        parsedLat > 90 ||
        parsedLng < -180 ||
        parsedLng > 180
      ) {
        setErrorMsg(
          'Enter both valid Latitude (-90 to 90) and Longitude (-180 to 180), or leave both blank to auto-resolve.'
        );
        setSaving(false);
        return;
      }
      payload.latitude = parsedLat;
      payload.longitude = parsedLng;
    }
    if (form.placeId?.trim()) {
      payload.placeId = clampString(form.placeId, 200);
    }

    try {
      await setDoc(doc(db, 'businessSettings', 'main'), payload);
      await onRefresh();
      setSavedMsg('Business information updated across header, footer, WhatsApp links, and contact page.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'businessSettings/main');
      } catch (formatted) {
        setErrorMsg(formatted instanceof Error ? formatted.message : 'Save failed.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-1">
          Showroom Profile
        </p>
        <h1 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
          Business Information
        </h1>
      </div>

      {savedMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-900 text-xs">{errorMsg}</div>
      )}

      <form onSubmit={(e) => void handleSave(e)} className="bg-white border border-[#151719]/10 p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Business Name *
            </label>
            <input
              type="text"
              required
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Opening Hours
            </label>
            <input
              type="text"
              value={form.openingHours}
              onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
            Showroom Address *
          </label>
          <textarea
            rows={2}
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Phone Display
            </label>
            <input
              type="text"
              value={form.phoneDisplay}
              onChange={(e) => setForm({ ...form, phoneDisplay: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Tel Link (+91...)
            </label>
            <input
              type="text"
              value={form.phoneTel}
              onChange={(e) => setForm({ ...form, phoneTel: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              WhatsApp Intl Format
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="919959933339"
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Business Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Instagram Profile URL
            </label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#151719]/10 space-y-4">
          <h2 className="font-display text-lg text-[#151719] font-semibold">
            Google Maps Location Settings
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Google Maps Search Query
            </label>
            <input
              type="text"
              value={form.googleMapsQuery}
              onChange={(e) => setForm({ ...form, googleMapsQuery: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Exact Latitude (optional)
              </label>
              <input
                type="text"
                value={latText}
                onChange={(e) => setLatText(e.target.value)}
                placeholder="Auto-resolved via Places"
                className="w-full px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Exact Longitude (optional)
              </label>
              <input
                type="text"
                value={lngText}
                onChange={(e) => setLngText(e.target.value)}
                placeholder="Auto-resolved via Places"
                className="w-full px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Google Place ID (optional)
              </label>
              <input
                type="text"
                value={form.placeId || ''}
                onChange={(e) => setForm({ ...form, placeId: e.target.value })}
                placeholder="ChIJ..."
                className="w-full px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
              />
            </div>
          </div>
        </div>

        <div className="pt-3 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#151719] text-[#F2EEE5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Save Business Information</span>
          </button>
        </div>
      </form>
    </div>
  );
}
