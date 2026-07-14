import { useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard } from 'lucide-react';
import { supabase } from '../Lib/supabase'; // Apna path check kar lein

export default function Navbar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <nav className="w-full bg-gray-900 border-b border-white/10 p-4 flex justify-between items-center px-8">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center font-bold text-gray-900">M</div>
        <span className="font-bold text-xl tracking-tight">MaintainIQ</span>
      </div>
      
      <div className="flex items-center gap-6">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
          <LayoutDashboard size={18} /> Dashboard
        </button>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-500/10 text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/20 transition-all"
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </nav>
  );
}