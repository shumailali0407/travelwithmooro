'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Plus, Minus, ArrowLeft, Save } from 'lucide-react';
import { ImageUpload, GalleryUpload } from './ImageUpload';
import Link from 'next/link';
import { createTrip, updateTrip, getDestinations } from '@/app/actions/trips';
import type { Trip } from '@/types';

const tripSchema = z.object({
  title: z.string().min(3, 'Trip title is required'),
  short_description: z.string().min(10, 'Short description required'),
  full_description: z.string().min(20, 'Full description required'),
  destination_id: z.string().uuid('Pick a destination'),
  price: z.coerce.number().min(1000, 'Minimum PKR 1000'),
  discounted_price: z.preprocess(
    (v) => (v === '' || v === undefined ? undefined : v),
    z.coerce.number().optional()
  ),
  duration_days: z.coerce.number().min(1).max(60),
  seats_total: z.coerce.number().min(1).max(500),
  departure_date: z.string().min(1, 'Required'),
  return_date: z.string().min(1, 'Required'),
  payment_deadline: z.string().optional(),
  difficulty: z.enum(['easy', 'moderate', 'challenging', 'extreme']),
  status: z.enum(['draft', 'published', 'archived']),
  is_featured: z.boolean().default(false),
  is_trending: z.boolean().default(false),
  weather_info: z.string().optional(),
  trip_type: z.string().optional(),
  cover_image: z.string().optional(),
  map_embed_url: z.string().optional(),
  map_lat: z.preprocess(
    (v) => (v === '' || v === undefined ? undefined : v),
    z.coerce.number().optional()
  ),
  map_lng: z.preprocess(
    (v) => (v === '' || v === undefined ? undefined : v),
    z.coerce.number().optional()
  ),
});

type TripFormData = z.infer<typeof tripSchema>;

type ItineraryItem = {
  day: number;
  title: string;
  description: string;
  accommodation: string;
};

type FaqItem = { question: string; answer: string };

function StringListEditor({
  label,
  items,
  onChange,
}: {
  label: string;
  items: string[];
  onChange: (v: string[]) => void;
}) {
  const add = () => onChange([...items, '']);
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));
  const update = (i: number, v: string) => {
    const n = [...items];
    n[i] = v;
    onChange(n);
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</label>
        <button
          type="button"
          onClick={add}
          className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-semibold"
        >
          <Plus className="w-3 h-3" /> Add
        </button>
      </div>
      <div className="space-y-2">
        {items.length === 0 && (
          <p className="text-xs text-gray-400 italic">No items yet.</p>
        )}
        {items.map((item, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={item}
              onChange={(e) => update(i, e.target.value)}
              placeholder={`${label} item ${i + 1}`}
              className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
            <button
              type="button"
              onClick={() => remove(i)}
              className="p-2 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface TripFormProps {
  mode: 'create' | 'edit';
  tripId?: string;
  trip?: Trip | null;
}

export function TripForm({ mode, tripId, trip }: TripFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [destinations, setDestinations] = useState<{ id: string; name: string }[]>([]);

  const [inclusions, setInclusions] = useState<string[]>(() =>
    trip?.inclusions?.length ? trip.inclusions : ['']
  );
  const [exclusions, setExclusions] = useState<string[]>(() =>
    trip?.exclusions?.length ? trip.exclusions : ['']
  );
  const [packing, setPacking] = useState<string[]>(() =>
    trip?.packing_checklist?.length ? trip.packing_checklist : ['']
  );
  const [images, setImages] = useState<string[]>(() =>
    trip?.images?.length ? trip.images : []
  );
  const [itinerary, setItinerary] = useState<ItineraryItem[]>(() =>
    trip?.itinerary?.length
      ? trip.itinerary.map((d) => ({
          day: d.day,
          title: d.title,
          description: d.description,
          accommodation: d.accommodation ?? '',
        }))
      : []
  );
  const [faqs, setFaqs] = useState<FaqItem[]>(() =>
    trip?.faqs?.length ? trip.faqs : []
  );

  useEffect(() => {
    getDestinations().then(({ data }) => setDestinations(data));
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<TripFormData>({
    resolver: zodResolver(tripSchema) as any,
    defaultValues: trip
      ? {
          title: trip.title,
          short_description: trip.short_description,
          full_description: trip.full_description ?? '',
          destination_id: trip.destination_id ?? '',
          price: trip.price,
          discounted_price: trip.discounted_price ?? undefined,
          duration_days: trip.duration_days,
          seats_total: trip.seats_total,
          departure_date: trip.departure_date ?? '',
          return_date: trip.return_date ?? '',
          payment_deadline: trip.payment_deadline ?? '',
          difficulty: trip.difficulty,
          status: trip.status,
          is_featured: trip.is_featured,
          is_trending: trip.is_trending,
          weather_info: trip.weather_info ?? '',
          trip_type: trip.trip_type ?? '',
          cover_image: trip.cover_image ?? '',
          map_embed_url: trip.map_embed_url ?? '',
          map_lat: trip.map_lat ?? undefined,
          map_lng: trip.map_lng ?? undefined,
        }
      : {
          status: 'published' as const,
          is_featured: false,
          is_trending: false,
          difficulty: 'moderate' as const,
        },
  });

  const onSubmit = async (data: TripFormData) => {
    setSaving(true);
    const payload = {
      ...data,
      inclusions: inclusions.filter(Boolean),
      exclusions: exclusions.filter(Boolean),
      packing_checklist: packing.filter(Boolean),
      images: images.filter(Boolean),
      itinerary: itinerary.filter((d) => d.title || d.description),
      faqs: faqs.filter((f) => f.question || f.answer),
    };

    try {
      if (mode === 'create') {
        const result = await createTrip(payload);
        if (result.error) {
          toast.error(result.error);
        } else {
          toast.success('Trip created successfully!');
          router.push('/admin/trips');
        }
      } else {
        const result = await updateTrip(tripId!, payload);
        if (result.error) {
          toast.error(result.error);
        } else {
          toast.success('Trip updated successfully!');
          router.push('/admin/trips');
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const addItineraryDay = () =>
    setItinerary((prev) => [
      ...prev,
      { day: prev.length + 1, title: '', description: '', accommodation: '' },
    ]);
  const removeItineraryDay = (i: number) =>
    setItinerary((prev) =>
      prev.filter((_, idx) => idx !== i).map((d, idx) => ({ ...d, day: idx + 1 }))
    );
  const updateItineraryDay = (i: number, field: keyof ItineraryItem, value: string | number) =>
    setItinerary((prev) =>
      prev.map((d, idx) => (idx === i ? { ...d, [field]: value } : d))
    );

  const addFaq = () => setFaqs((prev) => [...prev, { question: '', answer: '' }]);
  const removeFaq = (i: number) => setFaqs((prev) => prev.filter((_, idx) => idx !== i));
  const updateFaq = (i: number, field: keyof FaqItem, value: string) =>
    setFaqs((prev) => prev.map((f, idx) => (idx === i ? { ...f, [field]: value } : f)));

  const fieldClass =
    'w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all';
  const labelClass =
    'block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5';
  const errorClass = 'text-red-500 text-xs mt-1';
  const cardClass =
    'bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4';

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/trips"
          className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">
            {mode === 'create' ? 'Create New Trip' : 'Edit Trip'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {mode === 'create'
              ? 'Fill in all details to publish a trip.'
              : 'Update trip details below.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <div className={cardClass}>
          <h2 className="font-bold text-gray-900 dark:text-white">Basic Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>Trip Title *</label>
              <input
                {...register('title')}
                placeholder="e.g. Hunza Valley Jewels"
                className={fieldClass}
              />
              {errors.title && <p className={errorClass}>{errors.title.message}</p>}
            </div>
            <div>
              <label className={labelClass}>Destination *</label>
              <select {...register('destination_id')} className={fieldClass}>
                <option value="">Select destination...</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              {errors.destination_id && (
                <p className={errorClass}>{errors.destination_id.message}</p>
              )}
            </div>
            <div>
              <label className={labelClass}>Difficulty *</label>
              <select {...register('difficulty')} className={fieldClass}>
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="challenging">Challenging</option>
                <option value="extreme">Extreme</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Trip Type</label>
              <input
                {...register('trip_type')}
                placeholder="e.g. Cultural & Adventure"
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass}>Status *</label>
              <select {...register('status')} className={fieldClass}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Short Description *</label>
              <input
                {...register('short_description')}
                placeholder="1–2 sentence summary shown on cards"
                className={fieldClass}
              />
              {errors.short_description && (
                <p className={errorClass}>{errors.short_description.message}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Full Description *</label>
              <textarea
                {...register('full_description')}
                rows={6}
                placeholder="Detailed trip description..."
                className={fieldClass + ' resize-none'}
              />
              {errors.full_description && (
                <p className={errorClass}>{errors.full_description.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Pricing & Dates */}
        <div className={cardClass}>
          <h2 className="font-bold text-gray-900 dark:text-white">Pricing & Dates</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelClass}>Price (PKR) *</label>
              <input
                {...register('price')}
                type="number"
                placeholder="45000"
                className={fieldClass}
              />
              {errors.price && <p className={errorClass}>{errors.price.message}</p>}
            </div>
            <div>
              <label className={labelClass}>Discounted Price</label>
              <input
                {...register('discounted_price')}
                type="number"
                placeholder="Optional"
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass}>Duration (days) *</label>
              <input
                {...register('duration_days')}
                type="number"
                min={1}
                placeholder="7"
                className={fieldClass}
              />
              {errors.duration_days && (
                <p className={errorClass}>{errors.duration_days.message}</p>
              )}
            </div>
            <div>
              <label className={labelClass}>Total Seats *</label>
              <input
                {...register('seats_total')}
                type="number"
                min={1}
                placeholder="20"
                className={fieldClass}
              />
              {errors.seats_total && (
                <p className={errorClass}>{errors.seats_total.message}</p>
              )}
            </div>
            <div>
              <label className={labelClass}>Departure Date *</label>
              <input {...register('departure_date')} type="date" className={fieldClass} />
              {errors.departure_date && (
                <p className={errorClass}>{errors.departure_date.message}</p>
              )}
            </div>
            <div>
              <label className={labelClass}>Return Date *</label>
              <input {...register('return_date')} type="date" className={fieldClass} />
              {errors.return_date && (
                <p className={errorClass}>{errors.return_date.message}</p>
              )}
            </div>
            <div>
              <label className={labelClass}>Payment Deadline</label>
              <input {...register('payment_deadline')} type="date" className={fieldClass} />
            </div>
          </div>
          <div className="flex gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                {...register('is_featured')}
                type="checkbox"
                className="w-4 h-4 accent-blue-600 rounded"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Featured Trip
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                {...register('is_trending')}
                type="checkbox"
                className="w-4 h-4 accent-orange-500 rounded"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Trending 🔥
              </span>
            </label>
          </div>
        </div>

        {/* Media */}
        <div className={cardClass}>
          <h2 className="font-bold text-gray-900 dark:text-white">Media</h2>
          <div>
            <label className={labelClass}>Cover Image</label>
            <ImageUpload
              value={watch('cover_image') ?? ''}
              onChange={(url) => setValue('cover_image', url, { shouldValidate: true })}
              folder="covers"
            />
          </div>
          <div>
            <label className={labelClass}>Gallery Photos</label>
            <GalleryUpload values={images} onChange={setImages} />
          </div>
        </div>

        {/* Itinerary */}
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 dark:text-white">Day-by-Day Itinerary</h2>
            <button
              type="button"
              onClick={addItineraryDay}
              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-semibold"
            >
              <Plus className="w-4 h-4" /> Add Day
            </button>
          </div>
          {itinerary.length === 0 && (
            <p className="text-sm text-gray-400 italic">No itinerary days added yet.</p>
          )}
          <div className="space-y-4">
            {itinerary.map((day, i) => (
              <div
                key={i}
                className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                    Day {day.day}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItineraryDay(i)}
                    className="p-1 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  value={day.title}
                  onChange={(e) => updateItineraryDay(i, 'title', e.target.value)}
                  placeholder="Day title"
                  className={fieldClass}
                />
                <textarea
                  value={day.description}
                  onChange={(e) => updateItineraryDay(i, 'description', e.target.value)}
                  rows={2}
                  placeholder="What happens this day..."
                  className={fieldClass + ' resize-none'}
                />
                <input
                  value={day.accommodation}
                  onChange={(e) => updateItineraryDay(i, 'accommodation', e.target.value)}
                  placeholder="Accommodation (optional)"
                  className={fieldClass}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Inclusions / Exclusions / Packing */}
        <div className={cardClass}>
          <h2 className="font-bold text-gray-900 dark:text-white mb-2">
            Inclusions, Exclusions & Packing
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            <StringListEditor
              label="Inclusions"
              items={inclusions}
              onChange={setInclusions}
            />
            <StringListEditor
              label="Exclusions"
              items={exclusions}
              onChange={setExclusions}
            />
            <StringListEditor
              label="Packing Checklist"
              items={packing}
              onChange={setPacking}
            />
          </div>
        </div>

        {/* FAQs */}
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 dark:text-white">FAQs</h2>
            <button
              type="button"
              onClick={addFaq}
              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-semibold"
            >
              <Plus className="w-4 h-4" /> Add FAQ
            </button>
          </div>
          {faqs.length === 0 && (
            <p className="text-sm text-gray-400 italic">No FAQs added yet.</p>
          )}
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                    FAQ {i + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFaq(i)}
                    className="p-1 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  value={faq.question}
                  onChange={(e) => updateFaq(i, 'question', e.target.value)}
                  placeholder="Question"
                  className={fieldClass}
                />
                <textarea
                  value={faq.answer}
                  onChange={(e) => updateFaq(i, 'answer', e.target.value)}
                  rows={2}
                  placeholder="Answer"
                  className={fieldClass + ' resize-none'}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Additional Info & Map */}
        <div className={cardClass}>
          <h2 className="font-bold text-gray-900 dark:text-white">Additional Info & Map</h2>
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Weather Info</label>
              <textarea
                {...register('weather_info')}
                rows={3}
                placeholder="e.g. June: 15–25°C daytime, 5–10°C night..."
                className={fieldClass + ' resize-none'}
              />
            </div>
            <div>
              <label className={labelClass}>Map Embed URL</label>
              <input
                {...register('map_embed_url')}
                placeholder="Google Maps embed URL"
                className={fieldClass}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Latitude</label>
                <input
                  {...register('map_lat')}
                  type="number"
                  step="any"
                  placeholder="36.3167"
                  className={fieldClass}
                />
              </div>
              <div>
                <label className={labelClass}>Longitude</label>
                <input
                  {...register('map_lng')}
                  type="number"
                  step="any"
                  placeholder="74.6500"
                  className={fieldClass}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center gap-3 justify-end pb-8">
          <Link
            href="/admin/trips"
            className="px-5 py-3 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-2xl text-white font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-70 shadow-lg shadow-blue-500/25"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : mode === 'create' ? 'Create Trip' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
