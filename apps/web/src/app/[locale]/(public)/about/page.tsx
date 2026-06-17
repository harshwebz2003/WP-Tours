import { Compass, ShieldCheck, Heart, Award } from 'lucide-react';
import SectionTitle from '@/components/ui/SectionTitle';

export const metadata = {
  title: 'About Us',
  description: 'Learn about WP Tours & Travels, the leading luxury travel provider in Galle, Sri Lanka.',
};

const VALUES = [
  {
    icon: <ShieldCheck className="text-teal" size={24} />,
    title: "Uncompromised Safety",
    description: "Every driver is verified, and our premium vehicles undergo daily safety checks for secure travel."
  },
  {
    icon: <Heart className="text-gold" size={24} />,
    title: "True Lankan Hospitality",
    description: "Experience genuine warmth, care, and attention to detail that Sri Lanka is famous for."
  },
  {
    icon: <Compass className="text-teal" size={24} />,
    title: "Bespoke Adventures",
    description: "We tailor-make tour packages to match your preferences, giving you control over your dream trip."
  },
  {
    icon: <Award className="text-gold" size={24} />,
    title: "Global Standards",
    description: "We combine local insights with international service standards for Expedia/Airbnb-level quality."
  }
];

export default function AboutPage() {
  return (
    <div className="bg-black py-16 min-h-screen">
      <div className="container mx-auto px-6 md:px-12 max-w-5xl">
        <SectionTitle
          title="About WP Tours & Travels"
          subtitle="Discover our history, mission, and the core values that make us Sri Lanka's preferred luxury travel partner."
        />

        {/* Story Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
          <div className="flex flex-col gap-5">
            <span className="text-xs font-bold text-gold tracking-widest uppercase">Our Story</span>
            <h3 className="font-playfair text-2xl md:text-3xl font-bold text-white leading-tight">
              Providing Safe, Comfortable and Reliable Travels Across Sri Lanka
            </h3>
            <p className="font-inter text-sm text-gray-400 font-light leading-relaxed">
              Founded in Galle, Sri Lanka, WP Tours & Travels started with a simple vision: to bridge the gap between local travel experiences and international service expectations. We understand that a perfect holiday requires seamless logistics, premium comfort, and absolute peace of mind.
            </p>
            <p className="font-inter text-sm text-gray-400 font-light leading-relaxed">
              Today, we operate a premium fleet of luxury sedans, SUVs, and high-roof vans, catering to solo explorers, couples, and large tour groups. Whether you want to climb the heights of Sigiriya, trek through the misty valleys of Ella, or watch leopards in Yala, our professional English-speaking driver-guides ensure a memorable journey.
            </p>
          </div>

          {/* Image visual wrapper */}
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/10 shadow-glass-md">
            <img
              src="https://images.unsplash.com/photo-1546708973-b339540b5162?auto=format&fit=crop&q=80&w=800"
              alt="Sri Lanka tea highlands"
              className="object-cover h-full w-full hover:scale-105 transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            <div className="absolute bottom-5 left-5 z-10 flex flex-col">
              <span className="text-xs text-gold uppercase tracking-wider font-semibold">Galle Office</span>
              <span className="text-sm text-white font-medium">Walahanduwa, Galle, Sri Lanka</span>
            </div>
          </div>
        </div>

        {/* Core Values Section */}
        <div className="flex flex-col gap-10">
          <div className="text-center">
            <span className="text-xs font-bold text-teal tracking-widest uppercase block mb-2">Values</span>
            <h3 className="font-playfair text-2xl font-bold text-white">What We Stand For</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {VALUES.map((val, idx) => (
              <div
                key={idx}
                className="glass rounded-3xl p-6 md:p-8 border border-white/5 bg-dark/40 flex flex-col gap-4"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5">
                  {val.icon}
                </div>
                <h4 className="font-playfair text-lg font-bold text-white">{val.title}</h4>
                <p className="font-inter text-xs text-gray-400 font-light leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
