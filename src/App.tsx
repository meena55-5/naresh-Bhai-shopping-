import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { MarketplaceHeader } from './components/MarketplaceHeader';
import { MarketplaceFooter } from './components/MarketplaceFooter';
import { BagDrawer } from './components/BagDrawer';
import { HomePage } from './pages/HomePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { BusinessRegistrationPage } from './pages/BusinessRegistrationPage';
import { SellerVerificationPage } from './pages/SellerVerificationPage';
import { AdminControlCenterPage } from './pages/AdminControlCenterPage';
import { ContactUsPage } from './pages/ContactUsPage';
import { SupportHelpPage } from './pages/SupportHelpPage';
import { MarketingHubPage } from './pages/MarketingHubPage';
import { GoogleDrivePage } from './pages/GoogleDrivePage';
import { CustomerPhoneAuthModal } from './components/CustomerPhoneAuthModal';
import { AdminAuthGate } from './components/AdminAuthGate';

const MarketplaceShell: React.FC = () => {
  const { route, toastMessage } = useMarketplace();

  const renderActivePage = () => {
    switch (route) {
      case 'home':
        return <HomePage />;
      case 'product':
        return <ProductDetailsPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'orders':
        return <OrdersPage />;
      case 'seller':
        return <SellerDashboardPage />;
      case 'register':
        return <BusinessRegistrationPage />;
      case 'verification':
        return (
          <AdminAuthGate portalTitle="Seller KYC Verification">
            <SellerVerificationPage />
          </AdminAuthGate>
        );
      case 'admin':
        return (
          <AdminAuthGate portalTitle="Admin Control Center">
            <AdminControlCenterPage />
          </AdminAuthGate>
        );
      case 'contact':
        return <ContactUsPage />;
      case 'support':
        return <SupportHelpPage />;
      case 'marketing':
        return <MarketingHubPage />;
      case 'drive':
        return <GoogleDrivePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-text-primary font-body antialiased">
      <MarketplaceHeader />
      {renderActivePage()}
      <MarketplaceFooter />
      <BagDrawer />
      <CustomerPhoneAuthModal />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 max-w-sm bg-neutral text-on-primary px-4 py-3 rounded-xl shadow-lg border border-secondary/30 flex items-center gap-2.5"
        >
          <span className="material-symbols-outlined text-accent text-[20px]" aria-hidden="true">
            check_circle
          </span>
          <span className="font-body text-body-sm">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <MarketplaceProvider>
        <MarketplaceShell />
      </MarketplaceProvider>
    </ErrorBoundary>
  );
}
