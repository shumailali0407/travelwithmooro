'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { User, Camera, Save, Trash2, AlertTriangle } from 'lucide-react';
import { deleteOwnAccount } from '@/app/actions/users';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name required'),
  phone: z.string().optional(),
  city: z.string().optional(),
  bio: z.string().max(200, 'Max 200 characters').optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, formState: { errors } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema) as any,
    defaultValues: { full_name: '', phone: '', city: '', bio: '' },
  });

  const onSubmit = async (_data: ProfileFormData) => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    toast.success('Profile updated!');
    setSaving(false);
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    const result = await deleteOwnAccount();
    if (result?.error) {
      toast.error(result.error);
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
    // On success, deleteOwnAccount redirects to '/'
  };

  const fieldClass = 'w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all';
  const labelClass = 'block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5';

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">My Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Update your personal information.</p>
      </div>

      {/* Avatar */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <button className="absolute -bottom-1 -right-1 p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Camera className="w-3 h-3" />
            </button>
          </div>
          <div>
            <div className="font-bold text-gray-900 dark:text-white">Profile Photo</div>
            <div className="text-xs text-gray-400 mt-0.5">JPG or PNG, max 2MB</div>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4">
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">Personal Information</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelClass}>Full Name *</label>
            <input {...register('full_name')} className={fieldClass} placeholder="Your full name" />
            {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Phone Number</label>
            <input {...register('phone')} className={fieldClass} placeholder="+92 300 0000000" />
          </div>
          <div>
            <label className={labelClass}>City</label>
            <input {...register('city')} className={fieldClass} placeholder="Lahore, Karachi..." />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Bio</label>
            <textarea {...register('bio')} rows={3} className={fieldClass + ' resize-none'} placeholder="A short bio about yourself..." />
            {errors.bio && <p className="text-red-500 text-xs mt-1">{errors.bio.message}</p>}
          </div>
        </div>
        <div className="pt-2">
          <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl text-white text-sm font-bold hover:opacity-90 transition-opacity disabled:opacity-50">
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-red-200 dark:border-red-900/50 p-6">
        <h2 className="font-bold text-red-600 dark:text-red-400 mb-1 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Danger Zone
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Permanently delete your account and all associated data. This action cannot be undone.
        </p>

        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-2 px-4 py-2.5 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 rounded-xl text-sm font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Delete My Account
          </button>
        ) : (
          <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-red-700 dark:text-red-300">
              Are you absolutely sure? Your bookings, data and profile will be permanently deleted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                {deleting ? 'Deleting...' : 'Yes, delete my account'}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
