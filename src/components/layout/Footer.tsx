import Link from 'next/link';
import { Mountain, Mail, Phone, MapPin, Play, Share2, Globe, MessageSquare } from 'lucide-react';

const footerLinks = {
  company: [
    { label: 'About Us', href: '/about' },
    { label: 'Our Team', href: '/about#team' },
    { label: 'Careers', href: '/careers' },
    { label: 'Blog', href: '/blog' },
    { label: 'Contact', href: '/contact' },
  ],
  tours: [
    { label: 'Hunza Valley', href: '/trips?destination=hunza-valley' },
    { label: 'Skardu', href: '/trips?destination=skardu' },
    { label: 'Fairy Meadows', href: '/trips?destination=fairy-meadows' },
    { label: 'Swat Valley', href: '/trips?destination=swat-valley' },
    { label: 'Naran Kaghan', href: '/trips?destination=naran-kaghan' },
    { label: 'Kashmir', href: '/trips?destination=kashmir' },
  ],
  support: [
    { label: 'FAQ', href: '/#faq' },
    { label: 'Booking Policy', href: '/policies/booking' },
    { label: 'Cancellation Policy', href: '/policies/cancellation' },
    { label: 'Privacy Policy', href: '/policies/privacy' },
    { label: 'Terms of Service', href: '/policies/terms' },
  ],
};

const socialLinks = [
  { icon: Globe, href: 'https://facebook.com/travelwithmooro', label: 'Facebook' },
  { icon: MessageSquare, href: 'https://instagram.com/travelwithmooro', label: 'Instagram' },
  { icon: Play, href: 'https://youtube.com/@travelwithmooro', label: 'YouTube' },
  { icon: Share2, href: 'https://twitter.com/travelwithmooro', label: 'Twitter' },
];

export function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="relative container-custom">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 py-16">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center shadow-lg">
                <Mountain className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-white font-bold text-lg">Travel With Mooro</div>
                <div className="text-xs text-gray-400 tracking-widest uppercase">Northern Pakistan Tours</div>
              </div>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6 max-w-sm">
              Your premium adventure travel partner for exploring the breathtaking landscapes of northern Pakistan. From Hunza to Skardu, we craft unforgettable experiences.
            </p>

            {/* Contact Info */}
            <div className="space-y-3">
              <a href="tel:+923001234567" className="flex items-center gap-3 text-sm hover:text-blue-400 transition-colors">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                +92 300 1234567
              </a>
              <a href="mailto:hello@travelwithmooro.com" className="flex items-center gap-3 text-sm hover:text-blue-400 transition-colors">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                hello@travelwithmooro.com
              </a>
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Gilgit Baltistan & Islamabad, Pakistan</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex gap-3 mt-6">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-10 h-10 rounded-xl bg-white/5 hover:bg-gradient-to-br hover:from-blue-600 hover:to-emerald-600 flex items-center justify-center transition-all duration-200 hover:scale-110"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h3 className="text-white font-semibold mb-5">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-blue-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-5">Our Tours</h3>
            <ul className="space-y-3">
              {footerLinks.tours.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-blue-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-5">Support</h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-400 hover:text-blue-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Newsletter */}
            <div className="mt-8">
              <h4 className="text-white font-semibold mb-3 text-sm">Newsletter</h4>
              <form className="flex gap-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-xl text-white text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} Travel With Mooro. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <span className="text-gray-500 text-sm">Accepted Payments:</span>
            <span className="px-3 py-1 bg-green-900/30 border border-green-700/30 rounded-lg text-green-400 text-xs font-semibold">Easypaisa</span>
            <span className="px-3 py-1 bg-red-900/30 border border-red-700/30 rounded-lg text-red-400 text-xs font-semibold">JazzCash</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
