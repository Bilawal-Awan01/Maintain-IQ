import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../Lib/supabase';

export default function ProtectedRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-900">
        {/* Neon glowing loading text */}
        <div className="text-cyan-400 animate-pulse text-xl font-bold tracking-widest drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]">
          INITIALIZING...
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return children;
}