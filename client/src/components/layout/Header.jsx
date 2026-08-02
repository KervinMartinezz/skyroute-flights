import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header className="bg-teal text-cream border-b-4 border-charcoal">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="font-display text-3xl tracking-wider">
          SkyRoute
        </Link>
        <span className="hidden sm:block font-body text-sm tracking-widest uppercase text-mustard-light">
          Fly the Golden Age of Travel
        </span>
      </div>
    </header>
  );
}
