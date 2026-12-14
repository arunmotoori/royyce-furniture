import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStorefront } from '../../context/StorefrontContext';
import { buildGeneralWhatsAppUrl } from '../../lib/whatsapp';
import { RoyyceLogo } from '../brand/RoyyceLogo';

export function SiteFooter() {
  const { business, categories, homepage, website } = useStorefront();
  const whatsappUrl = buildGeneralWhatsAppUrl(business.whatsappNumber);
  const topCategories = categories.slice(0, 8);

  return (
    <footer className="bg-[#151719] text-[#F2EEE5] border-t border-[#B89B54]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="space-y-5">
            <Link to="/" className="inline-block">
              <RoyyceLogo variant="horizontal" theme="dark" customUrl={website.logoDarkUrl} />
            </Link>
            <p className="text-sm text-[#F2EEE5]/75 leading-relaxed">
              {homepage.footerDescription}
            </p>
            <div className="flex items-center gap-4 pt-1">
              <a
                href={business.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#D6BD7C] hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
                <span>Instagram</span>
              </a>
              <span aria-hidden="true" className="text-[#B89B54]/40">·</span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#D6BD7C] hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="font-display text-base text-[#D6BD7C] tracking-wide mb-5">
              Quick Links
            </h3>
            <ul className="space-y-3 text-sm text-[#F2EEE5]/80">
              <li>
                <Link to="/" className="hover:text-[#D6BD7C] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#D6BD7C] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-[#D6BD7C] transition-colors">
                  All Collections
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#D6BD7C] transition-colors">
                  Showroom Gallery
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#D6BD7C] transition-colors">
                  Journal &amp; Blogs
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#D6BD7C] transition-colors">
                  Contact &amp; Location
                </Link>
              </li>
            </ul>
          </div>

          {/* Furniture Categories */}
          <div>
            <h3 className="font-display text-base text-[#D6BD7C] tracking-wide mb-5">
              Collections
            </h3>
            <ul className="grid grid-cols-1 gap-2.5 text-sm text-[#F2EEE5]/80">
              {topCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/collections/${cat.slug}`}
                    className="hover:text-[#D6BD7C] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Showroom Contact */}
          <div>
            <h3 className="font-display text-base text-[#D6BD7C] tracking-wide mb-5">
              Visit Our Showroom
            </h3>
            <ul className="space-y-4 text-sm text-[#F2EEE5]/80">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#B89B54] shrink-0 mt-1" />
                <span className="leading-relaxed">{business.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#B89B54] shrink-0" />
                <a href={`tel:${business.phoneTel}`} className="hover:text-[#D6BD7C] transition-colors tabular-nums">
                  {business.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#B89B54] shrink-0" />
                <a href={`mailto:${business.email}`} className="hover:text-[#D6BD7C] transition-colors break-all">
                  {business.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#B89B54] shrink-0 mt-1" />
                <span>{business.openingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F2EEE5]/60">
          <p>
            © {new Date().getFullYear()} {business.businessName}. Tellapur, Hyderabad, Telangana.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/contact" className="hover:text-[#D6BD7C] transition-colors">
              Showroom Directions
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/admin" className="hover:text-[#D6BD7C] transition-colors">
              Owner Console
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
