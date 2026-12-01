import { Award, CheckCircle2, Compass, MapPin, Phone, ShieldCheck, Star } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useApp } from '../context/AppContext';
import { ASSETS, BUSINESS_INFO } from '../data/travelData';

export function AboutPage() {
  const { openBookingModal, navigate } = useApp();

  return (
    <div className="min-h-screen bg-[#F7F9F7]">
      <Navbar variant="solid" />

      {/* Header */}
      <section className="relative bg-[#0E1F14] text-white overflow-hidden">
        <img
          src={ASSETS.shigarFort}
          alt="Historic Shigar Valley and Karakoram cliffs in Skardu"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1F14]/95 via-[#0E1F14]/75 to-[#1B7031]/50" />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-8 py-14 sm:py-20 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8CC63F]">
            About V Travel &amp; Tours Skardu
          </p>
          <h1
            className="font-display text-3xl sm:text-5xl font-bold tracking-tight max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Rooted in Skardu. Licensed for Every Route Across Pakistan &amp; Beyond.
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
            Operating from the heart of CMH Chowk in Gamba Skardu, V Travel &amp; Tours pairs
            licensed Gilgit-Baltistan tour operations with responsive domestic and international
            airline ticketing.
          </p>
        </div>
      </section>

      {/* Story & Credentials */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-3xl font-bold text-[#0E1F14]">
              Why Traveling Through a Local Skardu Desk Matters
            </h2>
            <p className="text-sm sm:text-base text-[#2A3F30] leading-relaxed">
              Traveling to Gilgit-Baltistan is unlike booking a standard city break. Mountain
              flights between Islamabad, Lahore, Karachi, and Skardu Airport (KDU) rely on visual
              weather windows over Nanga Parbat and the Indus gorge.
            </p>
            <p className="text-sm sm:text-base text-[#2A3F30] leading-relaxed">
              Because our office sits physically at{' '}
              <strong className="text-[#0E1F14]">{BUSINESS_INFO.address}</strong>, our team handles
              rebookings, hotel extensions, overland 4x4 transitions, and international onward
              connections in real time—never leaving travelers stranded with an unreachable call
              center.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl bg-white border border-[#E2EAE3] p-5 space-y-1.5">
                <Award className="h-5 w-5 text-[#1B7031]" />
                <h3 className="font-display text-base font-bold text-[#0E1F14]">
                  Official GB Tourism License
                </h3>
                <p className="text-xs text-[#4A5D50] leading-relaxed">
                  Listed as a licensed tour operator with the Gilgit-Baltistan Tourism Department.
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E2EAE3] p-5 space-y-1.5">
                <Star className="h-5 w-5 text-[#1B7031]" />
                <h3 className="font-display text-base font-bold text-[#0E1F14]">
                  5.0 / 5 Google Rating
                </h3>
                <p className="text-xs text-[#4A5D50] leading-relaxed">
                  Backed by verified 5-star reviews for responsive ticketing and local hospitality.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-[#E2EAE3] bg-white shadow-sm">
              <img
                src={ASSETS.shangrilaLake}
                alt="Emerald waters of Lower Kachura Lake in Skardu"
                className="w-full h-80 sm:h-96 object-cover"
              />
              <div className="p-6 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <img
                    src={BUSINESS_INFO.logoUrl}
                    alt="V Travel Skardu emblem"
                    className="h-11 w-auto object-contain rounded-lg border border-[#E2EAE3] px-2.5 py-1 bg-white"
                  />
                  <div>
                    <p className="font-display text-base font-bold text-[#0E1F14]">
                      {BUSINESS_INFO.name}
                    </p>
                    <p className="text-xs text-[#1B7031] font-medium">
                      Airline Ticketing · Reservations · Tour Operations
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#4A5D50] leading-relaxed">
                  Walk-in consultations welcome at First Floor, HBL Bank, Gamba Skardu, CMH Chowk
                  (Opposite NBP Bank) until 8:30 PM PKT.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Standards */}
      <section className="bg-white border-y border-[#E2EAE3] py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl font-bold text-[#0E1F14]">
              Our Service Standards
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: 'Honest Inventory & Pricing',
                desc: 'We never quote fabricated availability. Every flight request is verified directly against authorized airline tariffs before you pay.',
              },
              {
                icon: Compass,
                title: 'Local Balti Ground Network',
                desc: 'Experienced 4x4 drivers and trusted hospitality partners across Skardu, Shigar, Khaplu, Deosai, and Hunza.',
              },
              {
                icon: CheckCircle2,
                title: 'Direct Accountability',
                desc: 'Reach our Skardu desk directly at +92 348 4511415 or +92 370 5198026 on phone and WhatsApp.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-3xl bg-[#F7F9F7] border border-[#E2EAE3] p-6 space-y-3"
                >
                  <Icon className="h-6 w-6 text-[#1B7031]" />
                  <h3 className="font-display text-lg font-bold text-[#0E1F14]">{card.title}</h3>
                  <p className="text-sm text-[#4A5D50] leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openBookingModal()}
              className="px-6 py-3 rounded-full bg-[#1B7031] hover:bg-[#124C21] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Submit a Booking Request
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#D4DFD5] bg-white hover:border-[#1B7031] text-sm font-semibold text-[#0E1F14] transition-colors cursor-pointer"
            >
              <MapPin className="h-4 w-4 text-[#1B7031]" />
              Visit CMH Chowk Office
            </button>
            <a
              href={BUSINESS_INFO.phonePrimaryHref}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#1B7031] font-mono-tabular"
            >
              <Phone className="h-4 w-4" />
              {BUSINESS_INFO.phonePrimary}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
