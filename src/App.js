import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { CartProvider } from './store/CartContext';
import ErrorBoundary from './components/ErrorBoundary';
import CacheManager from './components/CacheManager';
import { useComponentPerformance } from './hooks/usePerformance';
import { checkForUpdates, addUpdateNotification } from './utils/cache';
import './App.css';

const HomePage = lazy(() => import('./components/HomePage'));
const AboutPage = lazy(() => import('./components/AboutPage'));
const DonatePage = lazy(() => import('./components/DonatePage'));
const AyudaAlNecesitadoPage = lazy(() => import('./components/AyudaAlNecesitadoPage'));
const PrayerRequestPage = lazy(() => import('./components/PrayerRequestPage'));
const VisitUsPage = lazy(() => import('./components/VisitUsPage'));
const EventDetailsPage = lazy(() => import('./components/EventDetailsPage'));
const EventsListPage = lazy(() => import('./components/EventsListPage'));
const NotFoundPage = lazy(() => import('./components/NotFoundPage'));
const TiendaPage = lazy(() => import('./components/tienda/TiendaPage'));
const ProductDetailPage = lazy(() => import('./components/tienda/ProductDetailPage'));

const LoadingSpinner = React.memo(() => {
  useComponentPerformance('LoadingSpinner');

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-paper">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border border-ink/10 border-t-ocean" />
        <p className="font-display text-lg text-ink/50">Cargando…</p>
      </div>
    </div>
  );
});

LoadingSpinner.displayName = 'LoadingSpinner';

const App = React.memo(() => {
  useComponentPerformance('App');

  useEffect(() => {
    checkForUpdates();
    addUpdateNotification();
  }, []);

  return (
    <ErrorBoundary>
      <Router>
        <CartProvider>
        <Layout>
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/donate" element={<DonatePage />} />
              <Route path="/ayuda-al-necesitado" element={<AyudaAlNecesitadoPage />} />
              <Route path="/prayer" element={<PrayerRequestPage />} />
              <Route path="/visit" element={<VisitUsPage />} />
              <Route path="/events" element={<EventsListPage />} />
              <Route path="/events/:slug" element={<EventDetailsPage />} />
              <Route path="/tienda" element={<TiendaPage />} />
              <Route path="/tienda/:handle" element={<ProductDetailPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
          <CacheManager />
        </Layout>
        </CartProvider>
      </Router>
    </ErrorBoundary>
  );
});

App.displayName = 'App';

export default App;
