import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/layout/WhatsAppButton';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Premium Navbar */}
      <Navbar />

      {/* Main Page Content */}
      <main className="flex-grow pt-20">
        {children}
      </main>

      {/* Floating WhatsApp Button */}
      <WhatsAppButton />

      {/* Branded Footer */}
      <Footer />
    </div>
  );
}
