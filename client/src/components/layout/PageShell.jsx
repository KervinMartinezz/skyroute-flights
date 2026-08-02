import Header from './Header';
import Footer from './Footer';

export default function PageShell({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-cream bg-grain">
      <Header />
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-10">{children}</main>
      <Footer />
    </div>
  );
}
