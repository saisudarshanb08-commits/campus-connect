import React, { useState } from 'react';
import { Upload, Image as ImageIcon, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { CATEGORIES, COLOURS, LOCATIONS } from '../constants/campusData';
import { createReport } from '../services/firebase';
import { computeAllMatches } from '../services/matchingEngine';
import { useToast } from './Toast';

function compressImageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function ReportFormModule({ user, reports, onReportCreated }) {
  const { addToast } = useToast();
  const [reportType, setReportType] = useState('Lost');
  const [submitting, setSubmitting] = useState(false);
  const [instantMatches, setInstantMatches] = useState([]);
  const [lastCreated, setLastCreated] = useState(null);

  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    itemName: '',
    category: CATEGORIES[0],
    colour: COLOURS[0].name,
    location: LOCATIONS[0],
    date: today,
    description: '',
    imageUrl: '',
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToBase64(file);
      setForm((prev) => ({ ...prev, imageUrl: compressed }));
      addToast('Image attached and compressed.', 'info');
    } catch {
      addToast('Could not process image file.', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.itemName.trim() || !form.description.trim()) {
      addToast('Please provide both an item name and a public description.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createReport({
        type: reportType,
        itemName: form.itemName.trim(),
        category: form.category,
        colour: form.colour,
        location: form.location,
        date: form.date,
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        reportedBy: user.fullName,
        reporterId: user.collegeId,
        reporterEmail: user.email,
      });

      // Run Smart Matching Engine immediately against existing reports
      const combined = [created, ...reports];
      const foundMatches = computeAllMatches(combined, { targetReportId: created.id });

      setLastCreated(created);
      setInstantMatches(foundMatches);

      if (foundMatches.length > 0) {
        addToast(
          `Report ${created.id} created! Smart Engine found ${foundMatches.length} potential match(es).`
        );
      } else {
        addToast(`Report ${created.id} submitted successfully!`);
      }

      setForm({
        itemName: '',
        category: CATEGORIES[0],
        colour: COLOURS[0].name,
        location: LOCATIONS[0],
        date: today,
        description: '',
        imageUrl: '',
      });
    } catch (err) {
      addToast(err.message || 'Failed to submit report.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Dual Form Type Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 grid grid-cols-2 gap-2 shadow-sm">
        <button
          type="button"
          onClick={() => setReportType('Lost')}
          className={`py-3 px-4 rounded-xl text-sm font-bold transition ${
            reportType === 'Lost'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Report a Lost Item (L-xxx)
        </button>
        <button
          type="button"
          onClick={() => setReportType('Found')}
          className={`py-3 px-4 rounded-xl text-sm font-bold transition ${
            reportType === 'Found'
              ? 'bg-teal-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Report a Found Item (F-xxx)
        </button>
      </div>

      {/* Instant Smart Match Result Banner after submission */}
      {lastCreated && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-emerald-900">
                Report {lastCreated.id} ({lastCreated.itemName}) is now live!
              </p>
              <p className="text-xs text-emerald-700 mt-0.5">
                {instantMatches.length > 0
                  ? `Smart Matching Engine found ${instantMatches.length} matching report(s) — top score ${instantMatches[0].score}%.`
                  : 'No 60%+ matches yet. You will see matches automatically if a matching item is reported.'}
              </p>
            </div>
          </div>
          {instantMatches.length > 0 && (
            <button
              type="button"
              onClick={() => onReportCreated(lastCreated.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              View Matches
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5"
      >
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            {reportType === 'Lost' ? 'Lost Item Details' : 'Found Item Details'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {reportType === 'Lost'
              ? 'Avoid sharing private proof here — keep unique identifiers for ownership verification.'
              : 'Describe the item clearly so the rightful owner can locate and claim it.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Item Name *
            </label>
            <input
              name="itemName"
              value={form.itemName}
              onChange={handleChange}
              required
              placeholder={
                reportType === 'Lost'
                  ? 'e.g. Milton Blue Bottle, Sony Wireless Headphones'
                  : 'e.g. Water Bottle, Black Headphones'
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Category *
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Primary Colour *
            </label>
            <select
              name="colour"
              value={form.colour}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {COLOURS.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Campus Location *
            </label>
            <select
              name="location"
              value={form.location}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Date {reportType} *
            </label>
            <input
              type="date"
              name="date"
              max={today}
              value={form.date}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Public Description *
            </label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              required
              placeholder="Where exactly was it last seen or found? Any general appearance notes..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Optional Image URL or Upload */}
          <div className="sm:col-span-2 space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Item Photo (Optional — Upload or Paste URL)
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://... or upload an image"
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
                <Upload className="w-4 h-4" />
                Upload Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            {form.imageUrl && (
              <div className="mt-2 flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <img
                  src={form.imageUrl}
                  alt="Preview"
                  className="w-14 h-14 rounded-lg object-cover border border-slate-200"
                />
                <div className="flex-1 text-xs text-slate-600 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-slate-400" />
                  Image preview ready
                </div>
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className={`px-6 py-2.5 rounded-xl text-white text-sm font-bold shadow-sm transition disabled:opacity-60 ${
              reportType === 'Lost'
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-teal-600 hover:bg-teal-700'
            }`}
          >
            {submitting
              ? 'Submitting & Running Smart Match...'
              : `Submit ${reportType} Report`}
          </button>
        </div>
      </form>
    </div>
  );
}
