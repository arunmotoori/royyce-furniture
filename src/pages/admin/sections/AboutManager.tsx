import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { ImageUploadField } from '../../../components/admin/ImageUploadField';
import { db, handleFirestoreError, OperationType } from '../../../lib/firebase';
import { clampString, clampStringList } from '../../../lib/validation';
import { HomepageContent } from '../../../types/royyce';

interface AboutManagerProps {
  homepage: HomepageContent;
  onRefresh: () => Promise<void>;
}

export function AboutManager({ homepage, onRefresh }: AboutManagerProps) {
  const [form, setForm] = useState<HomepageContent>(homepage);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setForm(homepage);
  }, [homepage]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);
    try {
      await setDoc(doc(db, 'homepage', 'main'), {
        heroHeading: clampString(form.heroHeading, 160),
        heroSubheading: clampString(form.heroSubheading, 400),
        heroImage: clampString(form.heroImage, 500),
        heroPrimaryCta: clampString(form.heroPrimaryCta, 60),
        heroSecondaryCta: clampString(form.heroSecondaryCta, 60),
        aboutHeading: clampString(form.aboutHeading, 160),
        aboutLead: clampString(form.aboutLead, 1200),
        aboutPhilosophy: clampString(form.aboutPhilosophy, 2000),
        aboutExperience: clampString(form.aboutExperience, 2000),
        showroomImage: clampString(form.showroomImage, 500),
        footerDescription: clampString(form.footerDescription, 400),
        featuredCategoryIds: clampStringList(form.featuredCategoryIds, 20, 128),
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      setSavedMsg('About Us content updated on both Homepage and About Us page.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'homepage/main');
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
          Brand Story
        </p>
        <h1 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
          About Us Management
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
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
            About Section Heading
          </label>
          <input
            type="text"
            required
            value={form.aboutHeading}
            onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
            className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
            Brand Introduction Lead
          </label>
          <textarea
            rows={3}
            value={form.aboutLead}
            onChange={(e) => setForm({ ...form, aboutLead: e.target.value })}
            className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
            Business &amp; Design Philosophy
          </label>
          <textarea
            rows={4}
            value={form.aboutPhilosophy}
            onChange={(e) => setForm({ ...form, aboutPhilosophy: e.target.value })}
            className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
            Customer Showroom Experience
          </label>
          <textarea
            rows={4}
            value={form.aboutExperience}
            onChange={(e) => setForm({ ...form, aboutExperience: e.target.value })}
            className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
          />
        </div>

        <ImageUploadField
          label="Showroom Photograph"
          value={form.showroomImage}
          onChange={(url) => setForm({ ...form, showroomImage: url })}
          folder="about"
        />

        <div className="pt-3 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#151719] text-[#F2EEE5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Save About Us Content</span>
          </button>
        </div>
      </form>
    </div>
  );
}
