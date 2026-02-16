import { Outlet } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const { cart } = useCart();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-emerald-800 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold tracking-tight hover:opacity-90">
            Uskuna
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/" className="hover:underline">Katalog</Link>
            <Link to="/cart" className="hover:underline flex items-center gap-1">
              Savat
              {cart.length > 0 && (
                <span className="bg-amber-500 text-black text-xs px-2 py-0.5 rounded-full">
                  {cart.length}
                </span>
              )}
            </Link>
            {user ? (
              <>
                <Link to="/my-orders" className="hover:underline">Buyurtmalarim</Link>
                <button onClick={logout} className="hover:underline">Chiqish</button>
              </>
            ) : (
              <Link to="/login" className="hover:underline">Kirish</Link>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8">
        <Outlet />
      </main>
      <footer className="bg-slate-200 py-6 text-center text-slate-600 text-sm">
        © Uskuna — POS qurilmalar
      </footer>
    </div>
  );
}
