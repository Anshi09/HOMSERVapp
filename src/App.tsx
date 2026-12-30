import { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, X } from 'lucide-react';
import {
  MobileBottomNav,
  MobileTopHeader,
} from '@/src/components/navigation/AppShellNav';
import { AuthFlow } from '@/src/features/auth/AuthFlow';
import { HomeScreen } from '@/src/features/home/HomeScreen';
import { ExploreScreen } from '@/src/features/explore/ExploreScreen';
import { ServiceDetailScreen } from '@/src/features/explore/ServiceDetailScreen';
import { ProfessionalProfileScreen } from '@/src/features/explore/ProfessionalProfileScreen';
import { DirectBookingScreen } from '@/src/features/bookings/DirectBookingScreen';
import { MyBookingsScreen } from '@/src/features/bookings/MyBookingsScreen';
import { BookingDetailScreen } from '@/src/features/bookings/BookingDetailScreen';
import { PostJobScreen } from '@/src/features/jobs/PostJobScreen';
import { JobDetailScreen } from '@/src/features/jobs/JobDetailScreen';
import { ChatScreen, NotificationsScreen } from '@/src/features/chat/ChatAndNotifications';
import { CheckoutScreen } from '@/src/features/checkout/CheckoutScreen';
import { ReviewsScreen } from '@/src/features/reviews/ReviewsScreen';
import { ComplaintsScreen } from '@/src/features/complaints/ComplaintsScreen';
import {
  AddressesScreen,
  PaymentHistoryScreen,
  ProfileScreen,
  SettingsScreen,
} from '@/src/features/profile/ProfileAndSettings';
import { CITIES } from '@/src/services/mock/seedData';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import type { CityId, MainTab } from '@/src/types';

export default function App() {
  const {
    isAuthenticated,
    signInDemoCustomer,
    route,
    selectedCity,
    selectedArea,
    setLocation,
    notifications,
    goTab,
    toastMessage,
    clearToast,
  } = useHomeServeStore();

  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [draftCity, setDraftCity] = useState<CityId>(selectedCity);
  const [draftArea, setDraftArea] = useState(selectedArea);

  // Honor ?autostart=1 so automated testing or instant preview can skip welcome screen
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !isAuthenticated) {
      signInDemoCustomer();
    }
  }, [isAuthenticated, signInDemoCustomer]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(clearToast, 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage, clearToast]);

  // Scroll to top when route changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route]);

  const shellClasses =
    'relative mx-auto flex min-h-screen w-full max-w-[430px] flex-col bg-[#F8FAFC] text-[#0F172A] shadow-[0_0_0_1px_rgba(15,23,42,0.06),0_20px_50px_-15px_rgba(15,23,42,0.18)]';

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#E9EEF5]">
        <div className={shellClasses}>
          <AuthFlow />
          {toastMessage && (
            <div
              role="status"
              className="fixed right-0 bottom-5 left-0 z-50 mx-auto flex w-[calc(100%-2rem)] max-w-[398px] items-center gap-2 rounded-2xl bg-[#0F172A] px-4 py-3 text-xs font-medium text-white shadow-lg"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
              <span className="flex-1">{toastMessage}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeTab: MainTab = route.view === 'tab' ? route.tab : 'home';
  const cityInfo = CITIES.find((c) => c.id === selectedCity) ?? CITIES[0];
  const draftCityInfo = CITIES.find((c) => c.id === draftCity) ?? CITIES[0];
  const isTabRoot = route.view === 'tab';

  const openLocationPicker = () => {
    setDraftCity(selectedCity);
    setDraftArea(selectedArea);
    setLocationModalOpen(true);
  };

  const renderScreen = () => {
    switch (route.view) {
      case 'tab':
        if (route.tab === 'explore') return <ExploreScreen />;
        if (route.tab === 'bookings') return <MyBookingsScreen />;
        if (route.tab === 'notifications') return <NotificationsScreen />;
        if (route.tab === 'profile') return <ProfileScreen />;
        return <HomeScreen onOpenLocationModal={openLocationPicker} />;
      case 'service-detail':
        return <ServiceDetailScreen serviceId={route.serviceId} />;
      case 'professional-profile':
        return (
          <ProfessionalProfileScreen
            professionalId={route.professionalId}
            serviceId={route.serviceId}
          />
        );
      case 'direct-booking':
        return (
          <DirectBookingScreen
            initialServiceId={route.serviceId}
            initialProfessionalId={route.professionalId}
          />
        );
      case 'post-job':
        return <PostJobScreen />;
      case 'job-detail':
        return <JobDetailScreen jobId={route.jobId} />;
      case 'booking-detail':
        return <BookingDetailScreen bookingId={route.bookingId} />;
      case 'chat':
        return <ChatScreen bookingId={route.bookingId} />;
      case 'checkout':
        return <CheckoutScreen bookingId={route.bookingId} />;
      case 'reviews':
        return <ReviewsScreen initialMode={route.mode} initialBookingId={route.bookingId} />;
      case 'complaints':
        return <ComplaintsScreen initialBookingId={route.bookingId} />;
      case 'addresses':
        return <AddressesScreen />;
      case 'payment-history':
        return <PaymentHistoryScreen />;
      case 'settings':
        return <SettingsScreen section={route.section} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#E9EEF5]">
      <div className={shellClasses}>
        {isTabRoot && (
          <MobileTopHeader
            selectedArea={selectedArea}
            selectedCityName={cityInfo.name}
            unreadCount={unreadCount}
            onOpenLocation={openLocationPicker}
            onOpenNotifications={() => goTab('notifications')}
          />
        )}

        <main className={`flex-1 px-4 pb-24 ${isTabRoot ? 'pt-3.5' : 'pt-0'}`}>
          {renderScreen()}
        </main>

        <MobileBottomNav
          activeTab={activeTab}
          unreadCount={unreadCount}
          onSelectTab={goTab}
        />

        {/* Mobile Location Bottom Sheet */}
        {locationModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose city and service locality"
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 backdrop-blur-xs"
          >
            <div className="w-full max-w-[430px] rounded-t-3xl bg-white p-5 pb-6 shadow-xl animate-sheet-up">
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300" aria-hidden="true" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#2563EB]" />
                  <h2 className="text-base font-bold text-[#0F172A]">Select service location</h2>
                </div>
                <button
                  type="button"
                  aria-label="Close location picker"
                  onClick={() => setLocationModalOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {CITIES.map((city) => {
                  const active = city.id === draftCity;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => {
                        setDraftCity(city.id);
                        setDraftArea(city.areas[0]);
                      }}
                      className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <p className="text-sm font-bold">{city.name}</p>
                      <p className="text-[11px] opacity-75">{city.activePros} verified pros</p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4">
                <label htmlFor="modal-area" className="block text-xs font-semibold text-slate-700">
                  Locality
                </label>
                <select
                  id="modal-area"
                  value={draftArea}
                  onChange={(e) => setDraftArea(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  {draftCityInfo.areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setLocation(draftCity, draftArea);
                  setLocationModalOpen(false);
                }}
                className="mt-5 flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#2563EB] text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Confirm location
              </button>
            </div>
          </div>
        )}

        {/* Toast Feedback scoped inside mobile app */}
        {toastMessage && (
          <div
            role="status"
            className="fixed right-0 bottom-[74px] left-0 z-50 mx-auto flex w-[calc(100%-2rem)] max-w-[398px] items-center gap-2 rounded-2xl bg-[#0F172A] px-4 py-3 text-xs font-medium text-white shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
            <span className="flex-1">{toastMessage}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={clearToast}
              className="text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
