import React, { useEffect, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Loader2, Plus, Trash2 } from 'lucide-react';
import { ImageUploadField } from '../../../components/admin/ImageUploadField';
import { db, handleFirestoreError, OperationType } from '../../../lib/firebase';
import { clampString, clampStringList } from '../../../lib/validation';
import { Category, HomepageContent, Testimonial } from '../../../types/royyce';

interface HomepageManagerProps {
  homepage: HomepageContent;
  categories: Category[];
  testimonials: Testimonial[];
  onRefresh: () => Promise<void>;
}

export function HomepageManager({
  homepage,
  categories,
  testimonials,
  onRefresh,
}: HomepageManagerProps) {
  const [form, setForm] = useState<HomepageContent>(homepage);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setForm(homepage);
  }, [homepage]);

  const [newTestimonial, setNewTestimonial] = useState({
    clientName: '',
    location: '',
    quote: '',
  });
  const [addingTest, setAddingTest] = useState(false);

  const toggleFeaturedCategory = (catId: string) => {
    setForm((prev) => {
      const exists = prev.featuredCategoryIds.includes(catId);
      const next = exists
        ? prev.featuredCategoryIds.filter((id) => id !== catId)
        : [...prev.featuredCategoryIds, catId].slice(0, 12);
      return { ...prev, featuredCategoryIds: next };
    });
  };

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
      setSavedMsg('Homepage content saved and synchronized with the public website.');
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

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const clientName = clampString(newTestimonial.clientName, 100);
    const quote = clampString(newTestimonial.quote, 600);
    if (clientName.length < 2) {
      setErrorMsg('Testimonial client name must be at least 2 characters.');
      return;
    }
    if (quote.length < 5) {
      setErrorMsg('Testimonial quote must be at least 5 characters.');
      return;
    }
    setAddingTest(true);
    try {
      await addDoc(collection(db, 'testimonials'), {
        clientName,
        location: clampString(newTestimonial.location, 100),
        quote,
        isVisible: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNewTestimonial({ clientName: '', location: '', quote: '' });
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'testimonials');
      } catch (formatted) {
        setErrorMsg(formatted instanceof Error ? formatted.message : 'Failed to add testimonial.');
      }
    } finally {
      setAddingTest(false);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    setErrorMsg(null);
    try {
      await deleteDoc(doc(db, 'testimonials', id));
      await onRefresh();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `testimonials/${id}`);
      } catch (formatted) {
        setErrorMsg(formatted instanceof Error ? formatted.message : 'Failed to delete testimonial.');
      }
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-1">
          Editorial Content
        </p>
        <h1 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
          Homepage Management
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
        <h2 className="font-display text-xl text-[#151719] font-semibold border-b border-[#151719]/10 pb-3">
          Hero Section &amp; Primary Actions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Hero Heading
            </label>
            <input
              type="text"
              required
              value={form.heroHeading}
              onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Primary Button
              </label>
              <input
                type="text"
                value={form.heroPrimaryCta}
                onChange={(e) => setForm({ ...form, heroPrimaryCta: e.target.value })}
                className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Secondary Button
              </label>
              <input
                type="text"
                value={form.heroSecondaryCta}
                onChange={(e) => setForm({ ...form, heroSecondaryCta: e.target.value })}
                className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
            Hero Subtitle
          </label>
          <textarea
            rows={2}
            value={form.heroSubheading}
            onChange={(e) => setForm({ ...form, heroSubheading: e.target.value })}
            className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
          />
        </div>

        <ImageUploadField
          label="Hero Background Photograph"
          value={form.heroImage}
          onChange={(url) => setForm({ ...form, heroImage: url })}
          folder="homepage"
        />

        <div className="pt-4 border-t border-[#151719]/10">
          <h2 className="font-display text-xl text-[#151719] font-semibold mb-3">
            Featured Homepage Categories
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {categories.map((cat) => {
              const checked = form.featuredCategoryIds.includes(cat.id);
              return (
                <label
                  key={cat.id}
                  className={`flex items-center gap-2 p-2.5 border text-xs font-medium cursor-pointer ${
                    checked
                      ? 'border-[#B89B54] bg-[#F2EEE5]/70 text-[#151719]'
                      : 'border-[#151719]/15 text-[#383A3D]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFeaturedCategory(cat.id)}
                    className="accent-[#B89B54]"
                  />
                  <span className="truncate">{cat.name}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[#151719]/10 space-y-4">
          <h2 className="font-display text-xl text-[#151719] font-semibold">
            Showroom Photograph &amp; Footer Copy
          </h2>
          <ImageUploadField
            label="Showroom Exterior / Interior Photograph"
            value={form.showroomImage}
            onChange={(url) => setForm({ ...form, showroomImage: url })}
            folder="homepage"
          />
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
              Footer Brand Description
            </label>
            <textarea
              rows={2}
              value={form.footerDescription}
              onChange={(e) => setForm({ ...form, footerDescription: e.target.value })}
              className="w-full px-3 py-2.5 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
            />
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Save Homepage Content</span>
          </button>
        </div>
      </form>

      {/* Testimonials Management */}
      <div className="bg-white border border-[#151719]/10 p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-display text-xl text-[#151719] font-semibold">
            Client Testimonials (Optional)
          </h2>
          <p className="text-xs text-[#383A3D]/75 mt-1">
            Add genuine client impressions to display on the homepage. Leave empty if none are added yet.
          </p>
        </div>

        <form onSubmit={(e) => void handleAddTestimonial(e)} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <input
            type="text"
            placeholder="Client Full Name"
            value={newTestimonial.clientName}
            onChange={(e) =>
              setNewTestimonial({ ...newTestimonial, clientName: e.target.value })
            }
            className="sm:col-span-3 px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
          />
          <input
            type="text"
            placeholder="Locality (e.g., Tellapur)"
            value={newTestimonial.location}
            onChange={(e) =>
              setNewTestimonial({ ...newTestimonial, location: e.target.value })
            }
            className="sm:col-span-3 px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
          />
          <input
            type="text"
            placeholder="Client testimonial quote..."
            value={newTestimonial.quote}
            onChange={(e) =>
              setNewTestimonial({ ...newTestimonial, quote: e.target.value })
            }
            className="sm:col-span-4 px-3 py-2 text-sm bg-[#F2EEE5]/50 border border-[#151719]/15"
          />
          <button
            type="submit"
            disabled={addingTest}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#151719] text-[#F2EEE5] text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>

        {testimonials.length > 0 && (
          <div className="divide-y divide-[#151719]/10">
            {testimonials.map((t) => (
              <div key={t.id} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-[#151719]">&ldquo;{t.quote}&rdquo;</p>
                  <p className="text-xs text-[#383A3D]/75 mt-1">
                    {t.clientName} {t.location ? `· ${t.location}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteTestimonial(t.id)}
                  className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                  aria-label="Delete testimonial"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
