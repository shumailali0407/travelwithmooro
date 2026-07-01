'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Plus, Minus, ArrowLeft, Save, Trash2, Upload } from 'lucide-react';
import Link from 'next/link';
import { CldUploadWidget } from 'next-cloudinary';
import { updateBlog, deleteBlog, getBlogCategories, getBlogById } from '@/app/actions/blogs';

const blogSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  slug: z.string().min(3, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug: only lowercase letters, numbers, hyphens'),
  excerpt: z.string().min(10, 'Excerpt is required'),
  content: z.string().min(50, 'Content is required'),
  category_id: z.string().optional().default(''),
  status: z.enum(['draft', 'published', 'archived']),
  is_featured: z.boolean().default(false),
  seo_title: z.string().optional().default(''),
  seo_description: z.string().optional().default(''),
});

type BlogFormData = z.infer<typeof blogSchema>;
interface Category { id: string; name: string; }

function TagEditor({ tags, onChange }: { tags: string[]; onChange: (v: string[]) => void }) {
  const add = () => onChange([...tags, '']);
  const remove = (i: number) => onChange(tags.filter((_, idx) => idx !== i));
  const update = (i: number, v: string) => { const n = [...tags]; n[i] = v; onChange(n); };
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Tags</label>
        <button type="button" onClick={add} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-semibold"><Plus className="w-3 h-3" /> Add Tag</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, i) => (
          <div key={i} className="flex items-center gap-1 bg-blue-50 dark:bg-blue-950/30 rounded-xl px-2 py-1">
            <input value={tag} onChange={(e) => update(i, e.target.value)} placeholder="Tag name"
              className="bg-transparent text-sm text-blue-700 dark:text-blue-300 w-24 focus:outline-none" />
            <button type="button" onClick={() => remove(i)} className="text-blue-400 hover:text-red-500 transition-colors"><Minus className="w-3 h-3" /></button>
          </div>
        ))}
        {tags.length === 0 && <p className="text-xs text-gray-400">No tags yet — click Add Tag</p>}
      </div>
    </div>
  );
}

export default function EditBlogPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [tags, setTags] = useState<string[]>([]);
  const [coverImage, setCoverImage] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<BlogFormData>({
    resolver: zodResolver(blogSchema) as any, // eslint-disable-line @typescript-eslint/no-explicit-any
    defaultValues: { status: 'draft', is_featured: false },
  });

  const titleValue = watch('title');

  useEffect(() => {
    Promise.all([getBlogCategories(), getBlogById(id)]).then(([cats, blog]) => {
      setCategories(cats);
      if (blog) {
        reset({
          title: blog.title,
          slug: blog.slug,
          excerpt: blog.excerpt ?? '',
          content: blog.content,
          category_id: blog.category_id ?? '',
          status: blog.status,
          is_featured: blog.is_featured,
          seo_title: blog.seo_title ?? '',
          seo_description: blog.seo_description ?? '',
        });
        setTags(blog.tags ?? []);
        setCoverImage(blog.cover_image ?? '');
      }
      setLoading(false);
    });
  }, [id, reset]);

  const generateSlug = useCallback(() => {
    const slug = titleValue
      ?.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim() || '';
    setValue('slug', slug);
  }, [titleValue, setValue]);

  const onSubmit = async (data: BlogFormData) => {
    setSaving(true);
    try {
      const result = await updateBlog(id, { ...data, cover_image: coverImage, tags });
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Post updated!');
        router.push('/admin/blog');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post permanently?')) return;
    setDeleting(true);
    try {
      const result = await deleteBlog(id);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Post deleted');
        router.push('/admin/blog');
      }
    } finally {
      setDeleting(false);
    }
  };

  const fieldClass = 'w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all';
  const labelClass = 'block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5';
  const errorClass = 'text-red-500 text-xs mt-1';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/blog" className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">Edit Blog Post</h1>
            <p className="text-sm text-gray-500 mt-0.5">Update and republish this article.</p>
          </div>
        </div>
        <button onClick={handleDelete} disabled={deleting}
          className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-950/30 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-100 dark:hover:bg-red-900/40 disabled:opacity-50 transition-colors">
          <Trash2 className="w-4 h-4" />
          {deleting ? 'Deleting...' : 'Delete Post'}
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Main Content */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4">
          <h2 className="font-bold text-gray-900 dark:text-white">Post Content</h2>

          <div>
            <label className={labelClass}>Title *</label>
            <input {...register('title')} placeholder="e.g. The Complete Guide to Hunza Valley" className={fieldClass} />
            {errors.title && <p className={errorClass}>{errors.title.message}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelClass.replace('mb-1.5', '')}>Slug *</label>
              <button type="button" onClick={generateSlug} className="text-xs text-blue-600 hover:text-blue-700 font-semibold">
                Regenerate from title
              </button>
            </div>
            <input {...register('slug')} placeholder="complete-guide-hunza-valley" className={fieldClass} />
            {errors.slug && <p className={errorClass}>{errors.slug.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Excerpt *</label>
            <textarea {...register('excerpt')} rows={2} placeholder="A short compelling summary..." className={fieldClass + ' resize-none'} />
            {errors.excerpt && <p className={errorClass}>{errors.excerpt.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Full Content *</label>
            <textarea {...register('content')} rows={16} placeholder="Full article..." className={fieldClass + ' resize-none font-mono text-xs leading-relaxed'} />
            {errors.content && <p className={errorClass}>{errors.content.message}</p>}
          </div>

          <TagEditor tags={tags} onChange={setTags} />
        </div>

        {/* Cover Image */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4">
          <h2 className="font-bold text-gray-900 dark:text-white">Cover Image</h2>
          {coverImage ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverImage} alt="Cover" className="w-full h-48 object-cover rounded-xl" />
              <button type="button" onClick={() => setCoverImage('')}
                className="absolute top-2 right-2 bg-red-600 text-white text-xs px-3 py-1 rounded-lg hover:bg-red-700 transition-colors">
                Change
              </button>
            </div>
          ) : (
            <CldUploadWidget
              uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET}
              options={{ folder: 'travelwithmooro/blog', cropping: true, croppingAspectRatio: 16 / 9 }}
              onSuccess={(result: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
                const info = result?.info;
                if (info && typeof info === 'object' && 'secure_url' in info) {
                  setCoverImage(info.secure_url as string);
                }
              }}
            >
              {({ open }) => (
                <button type="button" onClick={() => open()}
                  className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-blue-500 hover:text-blue-500 transition-colors">
                  <Upload className="w-6 h-6" />
                  <span className="text-sm font-medium">Upload New Cover Image</span>
                </button>
              )}
            </CldUploadWidget>
          )}
        </div>

        {/* Settings */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4">
          <h2 className="font-bold text-gray-900 dark:text-white">Post Settings</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Category</label>
              <select {...register('category_id')} className={fieldClass}>
                <option value="">No category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select {...register('status')} className={fieldClass}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input {...register('is_featured')} type="checkbox" className="w-4 h-4 accent-blue-600 rounded" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Featured post</span>
          </label>
        </div>

        {/* SEO */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4">
          <h2 className="font-bold text-gray-900 dark:text-white">SEO <span className="text-sm font-normal text-gray-400">(optional)</span></h2>
          <div>
            <label className={labelClass}>SEO Title</label>
            <input {...register('seo_title')} placeholder="Leave blank to use post title" className={fieldClass} />
          </div>
          <div>
            <label className={labelClass}>SEO Description</label>
            <textarea {...register('seo_description')} rows={2} placeholder="Leave blank to use excerpt" className={fieldClass + ' resize-none'} />
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl font-bold text-sm hover:opacity-90 disabled:opacity-50 transition-all">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Update Post'}
          </button>
          <Link href="/admin/blog" className="px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-semibold text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
