cat > /home/claude/restaurant-app/frontend/src/components/layout/Footer.tsx << 'TSEOF'
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Instagram, Twitter, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-dark-950 border-t border-dark-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-brand-500 text-2xl">✦</span>
              <span className="font-display text-xl text-white">Bella Cucina</span>
            </div>
            <p className="text-dark-400 text-sm leading-relaxed max-w-xs">
              Authentic Italian-Mediterranean cuisine crafted with passion. Every dish tells a story of tradition and innovation.
            </p>
            <div className="flex gap-4 mt-6">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a key={i} href="#" className="p-2 rounded-lg border border-dark-800 hover:border-brand-500 text-dark-400 hover:text-brand-400 transition-colors">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Navigate</h4>
            <div className="space-y-2">
              {[['/', 'Home'], ['/menu', 'Menu'], ['/about', 'About Us'], ['/cart', 'Cart']].map(([href, label]) => (
                <Link key={href} to={href} className="block text-dark-400 hover:text-white text-sm transition-colors">{label}</Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-2 text-sm text-dark-400">
                <MapPin size={14} className="mt-0.5 text-brand-500 shrink-0" />
                <span>42 Olive Street, Downtown</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-dark-400">
                <Phone size={14} className="text-brand-500" />
                <span>+1 (555) 234-5678</span>
              </div>
              <div className="flex items-start gap-2 text-sm text-dark-400">
                <Clock size={14} className="mt-0.5 text-brand-500 shrink-0" />
                <div>
                  <div>Mon–Thu: 11am–10pm</div>
                  <div>Fri–Sat: 11am–11pm</div>
                  <div>Sun: 12pm–9pm</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-dark-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-dark-500 text-xs">© 2025 Bella Cucina. All rights reserved.</p>
          <p className="text-dark-600 text-xs">Powered with ❤️ and great olive oil.</p>
        </div>
      </div>
    </footer>
  );
}
TSEOF

echo "layout components done"