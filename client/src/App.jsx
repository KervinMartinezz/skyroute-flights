import { Routes, Route } from 'react-router-dom';
import PageShell from './components/layout/PageShell';
import { BookingProvider } from './context/BookingContext';
import SearchPage from './pages/SearchPage';
import ResultsPage from './pages/ResultsPage';
import FlightDetailsPage from './pages/FlightDetailsPage';
import BookingPage from './pages/BookingPage';
import ConfirmationPage from './pages/ConfirmationPage';

export default function App() {
  return (
    <BookingProvider>
      <PageShell>
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/flights/:id" element={<FlightDetailsPage />} />
          <Route path="/booking/:id" element={<BookingPage />} />
          <Route path="/confirmation/:reference" element={<ConfirmationPage />} />
        </Routes>
      </PageShell>
    </BookingProvider>
  );
}
