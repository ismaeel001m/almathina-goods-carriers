import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { BusinessProvider } from './lib/business';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { ServicesPage } from './pages/Services';
import { ServiceDetail } from './pages/ServiceDetail';
import { FleetPage } from './pages/Fleet';
import { CoveragePage } from './pages/Coverage';
import { QuotePage } from './pages/Quote';
import { TrackPage } from './pages/Track';
import { AboutPage } from './pages/About';
import { ContactPage } from './pages/Contact';
import { NotFound } from './pages/NotFound';
import { LegalRoute } from './pages/legal/LegalRoute';
import { RestrictedGoodsPage } from './pages/legal/RestrictedGoods';
import { ReviewPage } from './pages/Review';
import { BusinessConsole } from './pages/admin/Business';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <BusinessProvider>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="services/:slug" element={<ServiceDetail />} />
          <Route path="fleet" element={<FleetPage />} />
          <Route path="coverage" element={<CoveragePage />} />
          <Route path="quote" element={<QuotePage />} />
          <Route path="track" element={<TrackPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="terms" element={<LegalRoute slug="terms" />} />
          <Route path="privacy" element={<LegalRoute slug="privacy" />} />
          <Route path="refunds" element={<LegalRoute slug="refunds" />} />
          <Route path="grievance" element={<LegalRoute slug="grievance" />} />
          <Route path="cookies" element={<LegalRoute slug="cookies" />} />
          <Route path="restricted-goods" element={<RestrictedGoodsPage />} />
          <Route path="review" element={<ReviewPage />} />
          <Route path="admin/business" element={<BusinessConsole />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BusinessProvider>
  );
}
