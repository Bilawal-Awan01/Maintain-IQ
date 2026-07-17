import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../Lib/supabase';
import { Shield, Wrench } from 'lucide-react'; // Shield icon added for admin feel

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
    // Dark futuristic background
    <div className="relative flex min-h-screen items-center justify-center bg-[#070B14] px-4 overflow-hidden font-sans">
      
      {/* Background Glowing Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00F5FF]/10 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#A855F7]/10 rounded-full blur-[150px] pointer-events-none"></div>

      {/* Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-md space-y-8 rounded-3xl border border-white/10 bg-[#0F172A]/60 p-8 shadow-[0_0_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
        
        <div className="flex flex-col items-center">
          <div className="bg-[#00F5FF]/10 p-4 rounded-2xl border border-[#00F5FF]/30 shadow-[0_0_20px_rgba(0,245,255,0.2)] mb-6">
            <Shield size={32} className="text-[#00F5FF]" />
          </div>
          <h2 className="text-center text-3xl font-extrabold tracking-wider text-white font-mono">
            MAINTAIN<span className="text-[#00F5FF]">IQ</span>
          </h2>
          <p className="mt-2 text-center text-[10px] font-bold tracking-widest uppercase text-[#94A3B8]">
            Super Admin Access Terminal
          </p>
        </div>
        
        {error && (
          <div className="rounded-xl border border-[#FF4D6D]/30 bg-[#FF4D6D]/10 p-4 text-sm text-[#FF4D6D] backdrop-blur-md text-center font-medium shadow-[0_0_15px_rgba(255,77,109,0.15)]">
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#64748B] mb-2">
                Terminal ID (Email)
              </label>
              <input
                type="email"
                required
                className="mt-1 block w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3.5 text-white placeholder-[#64748B] transition-all focus:border-[#00F5FF] focus:outline-none focus:shadow-[0_0_12px_rgba(0,245,255,0.15)] font-mono sm:text-sm"
                placeholder="admin@maintainiq.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-[#64748B] mb-2">
                Authorization Code (Password)
              </label>
              <input
                type="password"
                required
                className="mt-1 block w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3.5 text-white placeholder-[#64748B] transition-all focus:border-[#00F5FF] focus:outline-none focus:shadow-[0_0_12px_rgba(0,245,255,0.15)] font-mono sm:text-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group relative flex w-full justify-center rounded-xl bg-[#00F5FF] px-4 py-3.5 text-sm font-bold tracking-widest uppercase text-[#061018] shadow-[0_0_20px_rgba(0,245,255,0.2)] transition-all hover:bg-[#67F9FF] hover:shadow-[0_0_25px_rgba(0,245,255,0.4)] focus:outline-none disabled:opacity-50"
          >
            {loading ? 'AUTHENTICATING...' : 'INITIALIZE LOGIN'}
          </button>
        </form>
        
        {/* --- 👉 TECHNICIAN GATEWAY --- */}
        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <p className="text-[#64748B] text-xs mb-4 uppercase tracking-widest font-bold">Field Unit Access</p>
          <button 
            onClick={() => navigate('/technician')} 
            className="w-full bg-[#A855F7]/10 border border-[#A855F7]/30 text-[#A855F7] font-bold tracking-wider uppercase p-3 rounded-xl hover:bg-[#A855F7]/20 hover:shadow-[0_0_15px_rgba(168,85,247,0.2)] transition-all flex items-center justify-center gap-2 text-xs"
          >
            <Wrench size={16} /> Tech Node Gateway
          </button>
        </div>

      </div>
    </div>
  );
}