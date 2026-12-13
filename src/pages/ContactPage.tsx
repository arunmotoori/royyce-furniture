import React from 'react';
import {
  Clock,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { ShowroomMap } from '../components/ShowroomMap';
import { SmartImage } from '../components/SmartImage';
import { useStorefront } from '../context/StorefrontContext';
import { buildDirectionsUrl, buildGeneralWhatsAppUrl } from '../lib/whatsapp';

export function ContactPage() {
  const { business, homepage } = useStorefront();
  const whatsappUrl = buildGeneralWhatsAppUrl(business.whatsappNumber);
  const directionsUrl = buildDirectionsUrl(
    business.googleMapsQuery || `${business.businessName}, ${business.address}`,
    business.latitude,
    business.longitude,
    business.placeId
  );

  return (
    <div className="pt-20 bg-[#F2EEE5] min-h-screen">
      <section className="bg-[#151719] text-[#F2EEE5] py-16 border-b border-[#B89B54]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D6BD7C] font-medium mb-2">
            Showroom Location &amp; Enquiries
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-white font-semibold mb-4">
            Contact &amp; Visit Us
          </h1>
          <p className="text-sm sm:text-base text-[#F2EEE5]/80 max-w-2xl">
            Speak with our Tellapur showroom team via WhatsApp or phone, or visit us in person any day of the week.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Contact Card */}
          <div className="lg:col-span-5 bg-white border border-[#151719]/10 p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-2">
                {business.businessName}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold mb-6">
                Showroom Details
              </h2>

              <div className="space-y-5 text-sm text-[#383A3D]">
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#8C7032] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#151719] mb-1">Showroom Address</p>
                    <p className="leading-relaxed">{business.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#8C7032] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#151719] mb-1">Telephone &amp; WhatsApp</p>
                    <a
                      href={`tel:${business.phoneTel}`}
                      className="text-[#151719] hover:text-[#8C7032] font-medium tabular-nums"
                    >
                      {business.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#8C7032] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#151719] mb-1">Email</p>
                    <a
                      href={`mailto:${business.email}`}
                      className="text-[#151719] hover:text-[#8C7032] break-all"
                    >
                      {business.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#8C7032] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#151719] mb-1">Opening Hours</p>
                    <p>{business.openingHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Instagram className="w-5 h-5 text-[#8C7032] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#151719] mb-1">Instagram</p>
                    <a
                      href={business.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#8C7032] hover:underline"
                    >
                      <span>@roycefurnitures</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-8 mt-8 border-t border-[#151719]/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-wider uppercase hover:bg-[#D6BD7C] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`tel:${business.phoneTel}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#383A3D] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#D6BD7C]" />
                <span>Call Now</span>
              </a>
              <a
                href={`mailto:${business.email}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-[#151719]/20 text-[#151719] text-xs font-semibold tracking-wider uppercase hover:border-[#B89B54] transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-[#151719]/20 text-[#151719] text-xs font-semibold tracking-wider uppercase hover:border-[#B89B54] transition-colors"
              >
                <MapPin className="w-4 h-4" />
                <span>Get Directions</span>
              </a>
            </div>
          </div>

          {/* Storefront Photograph */}
          <div className="lg:col-span-7 relative min-h-[340px] bg-[#151719] border border-[#151719]/10 overflow-hidden">
            <SmartImage
              src={homepage.showroomImage}
              alt="Royyce Furniture showroom building on Space Station Road, Tellapur"
              className="w-full h-full object-cover"
              fallbackLabel="ROYYCE FURNITURE"
            />
          </div>
        </div>

        {/* Interactive Google Map */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#8C7032] font-semibold mb-1">
                Tellapur, Hyderabad
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#151719] font-semibold">
                Find Us on Google Maps
              </h2>
            </div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#151719] text-[#F2EEE5] text-xs font-semibold tracking-wider uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors self-start sm:self-auto"
            >
              <span>Get Directions</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <ShowroomMap business={business} />
        </section>
      </div>
    </div>
  );
}
