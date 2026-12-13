import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SmartImage } from '../components/SmartImage';
import { useStorefront } from '../context/StorefrontContext';
import { buildGeneralWhatsAppUrl } from '../lib/whatsapp';

export function AboutPage() {
  const { business, categories, homepage } = useStorefront();
  const whatsappUrl = buildGeneralWhatsAppUrl(business.whatsappNumber);

  return (
    <div className="pt-20 bg-[#F2EEE5] min-h-screen">
      {/* Banner */}
      <section className="bg-[#151719] text-[#F2EEE5] py-16 lg:py-20 border-b border-[#B89B54]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D6BD7C] font-medium mb-3">
            About {business.businessName}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-white font-semibold max-w-3xl leading-tight mb-5 text-balance">
            {homepage.aboutHeading}
          </h1>
          <p className="text-base sm:text-lg text-[#F2EEE5]/80 max-w-2xl leading-relaxed">
            {homepage.aboutLead}
          </p>
        </div>
      </section>

      {/* Showroom & Philosophy */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 relative min-h-[340px] bg-[#151719] border border-[#151719]/10 overflow-hidden">
            <SmartImage
              src={homepage.showroomImage}
              alt="Royyce Furniture showroom exterior on Space Station Road, Tellapur"
              className="w-full h-full object-cover"
              fallbackLabel="ROYYCE FURNITURE"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-2">
                Our Design Philosophy
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold mb-3">
                Curated Luxury for Contemporary Homes
              </h2>
              <p className="text-sm sm:text-base text-[#383A3D] leading-relaxed">
                {homepage.aboutPhilosophy}
              </p>
            </div>

            <div className="pt-6 border-t border-[#151719]/10">
              <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-2">
                Personalised Experience
              </p>
              <h3 className="font-display text-xl text-[#151719] font-semibold mb-2">
                Showroom Guidance Seven Days a Week
              </h3>
              <p className="text-sm sm:text-base text-[#383A3D] leading-relaxed">
                {homepage.aboutExperience}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Collection Overview */}
      <section className="py-16 lg:py-20 bg-white border-y border-[#151719]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-2">
              What You Will Find
            </p>
            <h2 className="font-display text-3xl text-[#151719] font-semibold mb-3">
              Complete Interior &amp; Furnishing Collections
            </h2>
            <p className="text-sm text-[#383A3D] leading-relaxed">
              From signature living room seating and bedroom suites to imported statement pieces and bespoke curtains, explore every category available at our Tellapur showroom.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/collections/${cat.slug}`}
                className="p-6 bg-[#F2EEE5]/50 border border-[#151719]/10 hover:border-[#B89B54] transition-colors flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display text-xl text-[#151719] font-semibold mb-2">
                    {cat.name}
                  </h3>
                  <p className="text-sm text-[#383A3D] leading-relaxed mb-4">
                    {cat.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-[#8C7032]">
                  <span>Browse {cat.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Showroom Invitation */}
      <section className="py-16 lg:py-20 bg-[#151719] text-[#F2EEE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.2em] uppercase text-[#D6BD7C] font-medium mb-2">
              Visit Us Today
            </p>
            <h2 className="font-display text-3xl text-white font-semibold mb-3">
              Experience the Finish, Comfort &amp; Craftsmanship Firsthand
            </h2>
            <p className="text-sm text-[#F2EEE5]/80 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#B89B54] shrink-0 mt-0.5" />
              <span>{business.address} · Open {business.openingHours}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-wider uppercase hover:bg-[#D6BD7C] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Showroom</span>
            </a>
            <a
              href={`tel:${business.phoneTel}`}
              className="inline-flex items-center gap-2 px-6 py-3 border border-[#D6BD7C]/50 text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:border-[#D6BD7C] transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>Call {business.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
