import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { SystemProvider } from './context/SystemContext';
import { CartProvider } from './context/CartContext';
import { OrderProvider } from './context/OrderContext';

import { Navbar } from './components/common/Navbar';
import { SurgeBanner } from './components/common/SurgeBanner';
import { AuthModal } from './components/common/AuthModal';
import { ToastContainer } from './components/common/ToastContainer';
import { NotificationCenter } from './components/common/NotificationCenter';

import { CartDrawer } from './components/customer/CartDrawer';
import { CheckoutModal } from './components/customer/CheckoutModal';
import { OrderTrackingModal } from './components/customer/OrderTrackingModal';
import { AIChefModal } from './components/customer/AIChefModal';

import { CustomerPortal } from './pages/CustomerPortal';
import { RestaurantPortal } from './pages/RestaurantPortal';
import { DeliveryPortal } from './pages/DeliveryPortal';
import { AdminDashboard } from './pages/AdminDashboard';
import { ArchitectureHub } from './pages/ArchitectureHub';
import { AppView } from './types';

export const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('CUSTOMER');
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  const [isAIChefOpen, setIsAIChefOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-orange-500 selection:text-white">
      {/* Dynamic Surge Warning Banner */}
      <SurgeBanner onOpenArchitecture={() => setCurrentView('ARCHITECTURE')} />

      {/* Main Top Navigation */}
      <Navbar
        currentView={currentView}
        onNavigate={setCurrentView}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAI={() => setIsAIChefOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      {/* Active Screen View */}
      <main className="flex-1">
        {currentView === 'CUSTOMER' && (
          <CustomerPortal onOpenAI={() => setIsAIChefOpen(true)} />
        )}
        {currentView === 'RESTAURANT' && <RestaurantPortal />}
        {currentView === 'DELIVERY' && <DeliveryPortal />}
        {currentView === 'ADMIN' && <AdminDashboard />}
        {currentView === 'ARCHITECTURE' && <ArchitectureHub />}
      </main>

      {/* Customer Modals & Drawers */}
      <CartDrawer />
      <CheckoutModal />
      <OrderTrackingModal />
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      <NotificationCenter 
        isOpen={isNotificationsOpen} 
        onClose={() => setIsNotificationsOpen(false)} 
        onNavigate={setCurrentView}
      />
      <AIChefModal isOpen={isAIChefOpen} onClose={() => setIsAIChefOpen(false)} />

      {/* Floating System Alerts / Toasts */}
      <ToastContainer />

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 py-8 px-4 sm:px-6 lg:px-8 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-white font-bold text-sm">
              QuickBite Delivery • Enterprise Order Orchestration System
            </div>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Microservices Architecture with Eureka Discovery, Spring Cloud API Gateway, OpenTelemetry Traces, Resilience4j & Apache Kafka
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
            <button
              onClick={() => setCurrentView('CUSTOMER')}
              className="hover:text-white transition"
            >
              Customer Storefront
            </button>
            <span>•</span>
            <button
              onClick={() => setCurrentView('RESTAURANT')}
              className="hover:text-white transition"
            >
              Operator Dashboard
            </button>
            <span>•</span>
            <button
              onClick={() => setCurrentView('DELIVERY')}
              className="hover:text-white transition text-sky-400"
            >
              Courier Portal
            </button>
            <span>•</span>
            <button
              onClick={() => setCurrentView('ADMIN')}
              className="hover:text-white transition text-purple-400"
            >
              Admin Analytics
            </button>
            <span>•</span>
            <button
              onClick={() => setCurrentView('ARCHITECTURE')}
              className="text-emerald-400 hover:underline transition"
            >
              Microservices Telemetry
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export function App() {
  return (
    <SystemProvider>
      <AuthProvider>
        <CartProvider>
          <OrderProvider>
            <AppContent />
          </OrderProvider>
        </CartProvider>
      </AuthProvider>
    </SystemProvider>
  );
}

export default App;
