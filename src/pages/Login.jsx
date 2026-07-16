import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../Lib/supabase';
import { CheckSquare, ArrowRight, Wrench } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    // Dark background with hidden overflow for the glowing orbs
    <div className="relative flex min-h-screen items-center justify-center bg-gray-950 px-4 overflow-hidden font-sans">
      
      {/* Background Glowing Orbs */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-cyan-500/30 blur-[100px] mix-blend-screen"></div>
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-fuchsia-600/30 blur-[100px] mix-blend-screen"></div>

      {/* Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-md space-y-8 rounded-2xl border border-white/10 bg-white/5 p-8 shadow-[0_4px_30px_rgba(0,0,0,0.1)] backdrop-blur-xl">
        
        <div>
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
            Maintain<span className="text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]">IQ</span>
          </h2>
          <p className="mt-2 text-center text-sm text-gray-300">
            System Access Required
          </p>
        </div>
        
        {error && (
          <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-sm text-red-200 backdrop-blur-md">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-gray-400">
                Email Address
              </label>
              <input
                type="email"
                required
                className="mt-1 block w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 text-white placeholder-gray-500 backdrop-blur-sm transition-all focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 sm:text-sm"
                placeholder="admin@maintainiq.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-gray-400">
                Password
              </label>
              <input
                type="password"
                required
                className="mt-1 block w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 text-white placeholder-gray-500 backdrop-blur-sm transition-all focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 sm:text-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group relative flex w-full justify-center rounded-lg bg-cyan-500 px-4 py-3 text-sm font-bold tracking-wide text-gray-900 shadow-[0_0_15px_rgba(34,211,238,0.4)] transition-all hover:bg-cyan-400 hover:shadow-[0_0_25px_rgba(34,211,238,0.6)] focus:outline-none disabled:opacity-50"
          >
            {loading ? 'AUTHENTICATING...' : 'INITIALIZE LOGIN'}
          </button>
        </form>
        {/* --- 👉 TECHNICIAN GATEWAY (NEW SECTION) --- */}
        <div className="mt-8 pt-6 border-t border-white/5 text-center">
          <p className="text-gray-400 text-sm mb-3">Are you a staff technician?</p>
          <button 
            onClick={() => navigate('/technician')} 
            className="w-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 font-medium p-3 rounded-lg hover:bg-yellow-500/20 transition-all flex items-center justify-center gap-2 text-sm"
          >
            <Wrench size={16} /> Register / Login as Technician
          </button>
      </div>
    </div>
  </div>
  )};