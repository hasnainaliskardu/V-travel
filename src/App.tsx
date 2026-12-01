import { BookingModal } from './components/BookingModal';
import { FlightAlertsDrawer } from './components/FlightAlertsDrawer';
import { FloatingActions } from './components/FloatingActions';
import { Footer } from './components/Footer';
import { TravelAssistantDrawer } from './components/TravelAssistantDrawer';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { FlightsPage } from './pages/FlightsPage';
import { HomePage } from './pages/HomePage';
import { PackagesPage } from './pages/PackagesPage';

function AppShell() {
  const { route } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F7] text-[#0F1F15]">
      <main className="flex-1">
        {route === '/' && <HomePage />}
        {route === '/flights' && <FlightsPage />}
        {route === '/packages' && <PackagesPage />}
        {route === '/about' && <AboutPage />}
        {route === '/contact' && <ContactPage />}
      </main>
      <Footer />
      <BookingModal />
      <TravelAssistantDrawer />
      <FlightAlertsDrawer />
      <FloatingActions />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
