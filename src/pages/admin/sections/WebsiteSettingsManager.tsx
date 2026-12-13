import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Info, Loader2 } from 'lucide-react';
import { ImageUploadField } from '../../../components/admin/ImageUploadField';
import { db, handleFirestoreError, OperationType } from '../../../lib/firebase';
import { clampString } from '../../../lib/validation';
import { WebsiteSettings } from '../../../types/royyce';

interface WebsiteSettingsManagerProps {
  website: WebsiteSettings;
  onRefresh: () => Promise<void>;
}

export function WebsiteSettingsManager({ website, onRefresh }: WebsiteSettingsManagerProps) {
  const [form, setForm] = useState<WebsiteSettings>(website);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setForm(website);
  }, [website]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);
    try {
      await setDoc(doc(db, 'websiteSettings', 'main'), {
        seoTitle: clampString(form.seoTitle, 120),
        seoDescription: clampString(form.seoDescription, 300),
        socialShareImage: clampString(form.socialShareImage, 500),
        logoLightUrl: clampString(form.logoLightUrl, 500),
        logoDarkUrl: clampString(form.logoDarkUrl, 500),
        faviconUrl: clampString(form.faviconUrl, 500),
        showAvailabilityLabels: form.showAvailabilityLabels,
        cataloguePageSize: Math.max(4, Math.min(60, Number(form.cataloguePageSize) || 12)),
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      setSavedMsg('Website SEO and display settings saved.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'websiteSettings/main');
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
          Configuration
        </p>
        <h1 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
          Website Settings &amp; SEO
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

      <form onSubmit={(e) => void handleSave(e)} className="bg-white border border-[#151719]/10 p-6 sm:p-8 space-y-6">
        <div className="space-y-4">
          <h2 className="font-display text-xl text-[#151719] font-semibold border-b border-[#151719]/10 pb-2">
            Search Engine Optimization (SEO)
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              SEO Page Title
            </label>
            <input
              type="text"
              maxLength={120}
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              SEO Meta Description
            </label>
            <textarea
              rows={2}
              maxLength={300}
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>

          <ImageUploadField
            label="Social Sharing Image (OpenGraph)"
            value={form.socialShareImage}
            onChange={(url) => setForm({ ...form, socialShareImage: url })}
            folder="settings"
          />
        </div>

        <div className="space-y-4 pt-4 border-t border-[#151719]/10">
          <h2 className="font-display text-xl text-[#151719] font-semibold border-b border-[#151719]/10 pb-2">
            Logo &amp; Favicon Overrides (Optional)
          </h2>
          <p className="text-xs text-[#383A3D]/75">
            Leave empty to use the built-in Royyce Furniture royal shield vector emblem and serif wordmark.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ImageUploadField
              label="Dark Header Logo Override"
              value={form.logoDarkUrl}
              onChange={(url) => setForm({ ...form, logoDarkUrl: url })}
              folder="branding"
            />
            <ImageUploadField
              label="Light Background Logo Override"
              value={form.logoLightUrl}
              onChange={(url) => setForm({ ...form, logoLightUrl: url })}
              folder="branding"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Favicon URL
            </label>
            <input
              type="text"
              value={form.faviconUrl}
              onChange={(e) => setForm({ ...form, faviconUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-[#151719]/10">
          <h2 className="font-display text-xl text-[#151719] font-semibold border-b border-[#151719]/10 pb-2">
            Public Catalogue Display Settings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Items Per Catalogue Load
              </label>
              <input
                type="number"
                min={4}
                max={60}
                value={form.cataloguePageSize}
                onChange={(e) =>
                  setForm({ ...form, cataloguePageSize: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
              />
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm text-[#151719] cursor-pointer pt-4">
              <input
                type="checkbox"
                checked={form.showAvailabilityLabels}
                onChange={(e) =>
                  setForm({ ...form, showAvailabilityLabels: e.target.checked })
                }
                className="w-4 h-4 accent-[#B89B54]"
              />
              <span>Display Availability Status Labels on Public Cards</span>
            </label>
          </div>
        </div>

        <div className="pt-3 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#151719] text-[#F2EEE5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Save Website Settings</span>
          </button>
        </div>
      </form>

      {/* Firebase Auth & Cloud Storage Notes for Owner */}
      <div className="bg-[#151719] text-[#F2EEE5] border border-[#B89B54]/30 p-6 space-y-2 text-xs leading-relaxed">
        <div className="flex items-center gap-2 text-[#D6BD7C] font-semibold uppercase tracking-wider">
          <Info className="w-4 h-4" />
          <span>Firebase Console Optional Enhancements</span>
        </div>
        <p className="text-[#F2EEE5]/80">
          Google Sign-In and Firestore database synchronization are active. If you also wish to use Email/Password sign-in or Firebase Cloud Storage buckets directly, enable <strong>Email/Password</strong> under Firebase Console → Authentication → Sign-in method, and enable <strong>Storage</strong> in Firebase Console (until Storage is enabled, uploaded photographs are automatically compressed and saved securely in Firestore).
        </p>
      </div>
    </div>
  );
}
