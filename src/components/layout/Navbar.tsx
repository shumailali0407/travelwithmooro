'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Mountain, Sun, Moon, User, LogOut, ChevronDown, LayoutDashboard } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { Profile } from '@/types';

const navLinks = [
  { label: 'Home', href: '/' },
  {
    label: 'Tours',
    href: '/trips',
    children: [
      { label: 'All Tours', href: '/trips' },
      { label: 'Hunza Valley', href: '/trips?destination=hunza-valley' },
      { label: 'Skardu', href: '/trips?destination=skardu' },
      { label: 'Fairy Meadows', href: '/trips?destination=fairy-meadows' },
      { label: 'Swat Valley', href: '/trips?destination=swat-valley' },
      { label: 'Naran Kaghan', href: '/trips?destination=naran-kaghan' },
    ],
  },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authUser, setAuthUser] = useState<SupabaseUser | null>(null);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const loadUser = async (supabaseUser: SupabaseUser) => {
      setAuthUser(supabaseUser);
      const { data } = await supabase.from('profiles').select('*').eq('id', supabaseUser.id).single();
      setProfile(data ?? null);
    };

    supabase.auth.getUser().then(({ data: { user: u } }) => {
      if (u) loadUser(u);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUser(session.user);
      } else {
        setAuthUser(null);
        setProfile(null);
      }
    });
    return () => subscription.unsubscribe();
  }, [supabase]);

  // Display name/initial from profile or auth metadata fallback
  const displayName = profile?.full_name
    || authUser?.user_metadata?.full_name
    || authUser?.email?.split('@')[0]
    || 'Account';
  const displayInitial = displayName[0].toUpperCase();
  const isAdmin = profile?.role === 'admin';

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setAuthUser(null);
    setProfile(null);
  };

  // Hide navbar on all admin pages — after all hooks
  if (pathname.startsWith('/admin')) return null;

  const isHomePage = pathname === '/';
  const navBg = scrolled
    ? 'bg-white/90 dark:bg-gray-950/90 backdrop-blur-xl shadow-lg shadow-black/5'
    : isHomePage
    ? 'bg-transparent'
    : 'bg-white/90 dark:bg-gray-950/90 backdrop-blur-xl';

  const textColor = !scrolled && isHomePage ? 'text-white' : 'text-gray-800 dark:text-gray-100';
  const logoColor = !scrolled && isHomePage ? 'text-white' : 'text-blue-700 dark:text-blue-400';

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        navBg
      )}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Mountain className="w-5 h-5 text-white" />
            </div>
            <div className={cn('font-bold text-lg leading-tight', logoColor)}>
              <span className="block">Travel With</span>
              <span className="block text-xs font-semibold tracking-widest uppercase opacity-80">Mooro</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <div
                key={link.href}
                className="relative"
                onMouseEnter={() => link.children && setActiveDropdown(link.label)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <Link
                  href={link.href}
                  className={cn(
                    'flex items-center gap-1 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 hover:bg-white/10',
                    textColor,
                    pathname === link.href && 'bg-white/10 font-semibold'
                  )}
                >
                  {link.label}
                  {link.children && <ChevronDown className="w-3.5 h-3.5" />}
                </Link>

                {/* Dropdown */}
                <AnimatePresence>
                  {link.children && activeDropdown === link.label && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 mt-2 w-52 glass dark:glass-dark rounded-2xl py-2 shadow-2xl"
                    >
                      {link.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="flex items-center px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition-colors"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Theme Toggle */}
            {mounted && (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className={cn(
                  'p-2.5 rounded-xl hover:bg-white/10 transition-colors',
                  textColor
                )}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            )}

            {authUser ? (
              <div className="relative group">
                <button className={cn('flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/10 transition-colors', textColor)}>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white text-sm font-bold">
                    {displayInitial}
                  </div>
                  <span className="text-sm font-medium">{displayName.split(' ')[0]}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <div className="absolute right-0 top-full mt-2 w-52 glass dark:glass-dark rounded-2xl py-2 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition-colors">
                    <LayoutDashboard className="w-4 h-4" /> My Dashboard
                  </Link>
                  {isAdmin && (
                    <Link href="/admin" className="flex items-center gap-2 px-4 py-2.5 text-sm text-purple-700 dark:text-purple-300 hover:bg-purple-50/50 dark:hover:bg-purple-950/30 transition-colors font-medium">
                      <User className="w-4 h-4" /> Admin Panel
                    </Link>
                  )}
                  <div className="border-t border-gray-200/50 dark:border-gray-700/50 my-1" />
                  <button onClick={handleSignOut} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50/50 dark:hover:bg-red-950/30 transition-colors">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className={cn('px-4 py-2 text-sm font-medium rounded-xl hover:bg-white/10 transition-colors', textColor)}
                >
                  Sign In
                </Link>
                <Link
                  href="/trips"
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5"
                >
                  Book Now
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={cn('lg:hidden p-2.5 rounded-xl hover:bg-white/10 transition-colors', textColor)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800"
          >
            <div className="container-custom py-4 space-y-1">
              {navLinks.map((link) => (
                <div key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      'block px-4 py-3 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:text-blue-600 transition-colors',
                      pathname === link.href && 'bg-blue-50 dark:bg-blue-950/30 text-blue-600'
                    )}
                  >
                    {link.label}
                  </Link>
                  {link.children && (
                    <div className="ml-4 mt-1 space-y-1">
                      {link.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setIsOpen(false)}
                          className="block px-4 py-2 text-xs text-gray-500 dark:text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="pt-3 border-t border-gray-200 dark:border-gray-800 flex gap-3">
                {authUser ? (
                  <button onClick={handleSignOut} className="flex-1 py-3 text-sm font-medium text-red-600 bg-red-50 dark:bg-red-950/30 rounded-xl">Sign Out</button>
                ) : (
                  <>
                    <Link href="/auth/login" onClick={() => setIsOpen(false)} className="flex-1 py-3 text-sm font-medium text-center text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-xl">Sign In</Link>
                    <Link href="/trips" onClick={() => setIsOpen(false)} className="flex-1 py-3 text-sm font-semibold text-center text-white bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl">Book Now</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
