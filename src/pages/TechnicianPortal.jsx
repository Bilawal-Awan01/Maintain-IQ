
import { useState, useEffect } from 'react';
import { supabase } from '../Lib/supabase';
import { CheckCircle, Clock, CheckSquare, LogOut, Upload, Zap } from 'lucide-react';

export default function TechnicianPortal() {
  const [techUser, setTechUser] = useState(null);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedTech = localStorage.getItem('techUser');
    if (savedTech) setTechUser(JSON.parse(savedTech));
  }, []);

  useEffect(() => {
    if (techUser) fetchTasks();
  }, [techUser]);

  const fetchTasks = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('issues')
      .select('*, assets(name)')
      .eq('assigned_to', techUser.name)
      .order('created_at', { ascending: false });

    if (data) setIssues(data);
    setLoading(false);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (isLoginMode) {
      const { data } = await supabase.from('technicians').select('*').eq('email', email).eq('password', password).single();
      if (data) {
        setTechUser(data);
        localStorage.setItem('techUser', JSON.stringify(data));
      } else {
        alert("Invalid Access Code!");
      }
    } else {
      const { data, error } = await supabase.from('technicians').insert([{ name, role, email, password }]).select().single();
      if (!error && data) {
        setTechUser(data);
        localStorage.setItem('techUser', JSON.stringify(data));
        alert("Registration Successful!");
      } else {
        alert("Error registering unit. Identity might already exist.");
      }
    }
    setLoading(false);
  };

  const handleLogout = () => {
    setTechUser(null);
    localStorage.removeItem('techUser');
  };

  const handleTechComplete = async (issueId, file) => {
    if (!window.confirm("Verify resolution protocol?")) return;
    setLoading(true);
    let techImageUrl = null;

    try {
      if (file) {
        console.log("Technician selected file:", file.name);
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
        const filePath = `tech-completions/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('Evidence')
          .upload(filePath, file);

        if (uploadError) {
          console.error("Tech Photo Upload Error:", uploadError);
          alert("Upload Failed: " + uploadError.message);
        } else {
          const { data } = supabase.storage.from('Evidence').getPublicUrl(filePath);
          techImageUrl = data.publicUrl;
        }
      }

      const { error } = await supabase
        .from('issues')
        .update({ 
          status: 'Completed', 
          tech_image: techImageUrl 
        })
        .eq('id', issueId);

      if (!error) {
        fetchTasks();
        alert("Log successfully updated.");
      } else {
        alert("System error: " + error.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- LOGIN & SIGNUP VIEW ---
  if (!techUser) {
    return (
      // 👉 Fixed Main Wrapper
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center p-6 text-[#F8FAFC] relative font-sans">
        {/* 👉 Ambient Background safely wrapped */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#00F5FF]/10 rounded-full blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#A855F7]/10 rounded-full blur-[120px] pointer-events-none"></div>
        </div>

        <div className="bg-[#0F172A]/60 backdrop-blur-2xl border border-white/10 p-8 rounded-3xl w-full max-w-md shadow-[0_0_40px_rgba(0,0,0,0.5)] z-10 relative">
          
          <div className="flex justify-center mb-6">
             <div className="bg-[#00F5FF]/10 p-4 rounded-2xl border border-[#00F5FF]/30 shadow-[0_0_20px_rgba(0,245,255,0.2)]">
               <Zap size={32} className="text-[#00F5FF]" />
             </div>
          </div>
          
          <h1 className="text-3xl font-bold text-center tracking-wider mb-2 font-mono">
            TECH <span className="text-[#00F5FF]">NODE</span>
          </h1>
          <p className="text-[#64748B] text-center mb-8 text-sm uppercase tracking-widest">{isLoginMode ? "Establish Connection" : "Register New Unit"}</p>
          
          <form onSubmit={handleAuth} className="space-y-4">
            {!isLoginMode && (
              <>
                <input required type="text" placeholder="Unit Name (e.g. T-800)" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white placeholder-[#64748B] outline-none focus:border-[#00F5FF] focus:shadow-[0_0_12px_rgba(0,245,255,0.15)] transition-all font-mono" />
                <input required type="text" placeholder="Specialization (e.g. Network)" value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white placeholder-[#64748B] outline-none focus:border-[#00F5FF] focus:shadow-[0_0_12px_rgba(0,245,255,0.15)] transition-all font-mono" />
              </>
            )}
            <input required type="email" placeholder="Identifier Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white placeholder-[#64748B] outline-none focus:border-[#00F5FF] focus:shadow-[0_0_12px_rgba(0,245,255,0.15)] transition-all font-mono" />
            <input required type="password" placeholder="Access Code" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white placeholder-[#64748B] outline-none focus:border-[#00F5FF] focus:shadow-[0_0_12px_rgba(0,245,255,0.15)] transition-all font-mono" />
            
            <button type="submit" disabled={loading} className="w-full mt-4 bg-[#00F5FF] text-[#061018] font-bold tracking-widest p-3.5 rounded-xl hover:bg-[#67F9FF] shadow-[0_0_20px_rgba(0,245,255,0.2)] transition-all uppercase">
              {loading ? "Processing..." : isLoginMode ? "Connect" : "Initialize"}
            </button>
          </form>
          
          <p className="text-[#64748B] text-center mt-6 text-sm font-mono">
            {isLoginMode ? "No credentials? " : "Authorized? "}
            <button onClick={() => setIsLoginMode(!isLoginMode)} className="text-[#00F5FF] hover:text-[#67F9FF] font-bold hover:underline transition-all">
              {isLoginMode ? "Register Here" : "Login Here"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // --- MAIN TECH PORTAL VIEW ---
  const pendingTasks = issues.filter(issue => issue.status !== 'Completed');
  const completedTasks = issues.filter(issue => issue.status === 'Completed');

  return (
    // 👉 Fixed Main Wrapper
    <div className="min-h-screen bg-[#070B14] text-[#F8FAFC] p-6 md:p-12 font-sans relative">
      
      {/* 👉 Ambient Background safely wrapped */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[50%] w-[50%] h-[50%] bg-[#00F5FF]/5 rounded-full blur-[150px] pointer-events-none"></div>
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        
        {/* HEADER */}
        <div className="bg-[#0F172A]/60 backdrop-blur-xl border border-white/10 p-6 rounded-3xl mb-10 flex flex-col sm:flex-row justify-between items-center shadow-lg gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#00F5FF]/10 border border-[#00F5FF]/30 flex items-center justify-center text-[#00F5FF] text-xl font-bold shadow-[0_0_15px_rgba(0,245,255,0.15)]">
              {techUser.name.charAt(0)}
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest">Active Unit</p>
              <h1 className="text-2xl font-bold text-white tracking-wide">{techUser.name}</h1>
              <p className="text-[#00F5FF] text-xs font-mono">{techUser.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="bg-[#FF4D6D]/10 border border-[#FF4D6D]/30 text-[#FF4D6D] hover:bg-[#FF4D6D]/20 px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all hover:shadow-[0_0_15px_rgba(255,77,109,0.2)] font-semibold text-sm">
            <LogOut size={16} /> Disconnect
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* PENDING TASKS */}
          <div>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-[#00F5FF] tracking-wide">
              <Clock size={20} className="text-[#00F5FF]" /> Pending Directives ({pendingTasks.length})
            </h2>
            <div className="space-y-5">
              {pendingTasks.length === 0 ? <p className="text-[#64748B] font-mono text-sm border border-dashed border-white/10 p-6 rounded-2xl text-center bg-white/5">No active directives.</p> : pendingTasks.map(task => (
                <div key={task.id} className="bg-[#0F172A]/70 backdrop-blur-md border border-[#00F5FF]/30 p-6 rounded-2xl shadow-[0_0_15px_rgba(0,245,255,0.05)] hover:shadow-[0_0_20px_rgba(0,245,255,0.15)] hover:border-[#00F5FF]/60 transition-all">
                  <h3 className="font-bold text-lg text-white mb-2">{task.title}</h3>
                  <p className="text-sm text-[#94A3B8] mb-4 leading-relaxed">{task.description}</p>
                  
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono border bg-black/40 border-white/10 mb-5 text-[#00F5FF]">
                    Asset Target: {task.assets?.name}
                  </div>
                  
                  {/* Image Upload for Proof */}
                  <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                    <label className="block text-[10px] uppercase tracking-widest text-[#94A3B8] font-bold mb-3">Upload Resolution Scan</label>
                    <input 
                      type="file" 
                      accept="image/*" 
                      id={`file-input-${task.id}`} 
                      className="w-full text-xs text-[#94A3B8] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#A855F7]/10 file:text-[#A855F7] hover:file:bg-[#A855F7]/20 file:border file:border-[#A855F7]/30 file:cursor-pointer mb-4 cursor-pointer"
                    />
                    <button 
                      onClick={() => {
                        const fileElement = document.getElementById(`file-input-${task.id}`);
                        const selectedFile = fileElement ? fileElement.files[0] : null;
                        handleTechComplete(task.id, selectedFile);
                      }} 
                      className="w-full bg-[#00F5FF] text-[#061018] font-bold tracking-widest uppercase py-3 rounded-xl text-sm hover:bg-[#67F9FF] shadow-[0_0_15px_rgba(0,245,255,0.2)] transition-all flex items-center justify-center gap-2"
                    >
                      <CheckSquare size={16} /> Mark Resolved
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* COMPLETED TASKS */}
          <div>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-[#22C55E] tracking-wide">
              <CheckCircle size={20} className="text-[#22C55E]" /> Resolved Logs ({completedTasks.length})
            </h2>
            <div className="space-y-5">
              {completedTasks.length === 0 ? <p className="text-[#64748B] font-mono text-sm border border-dashed border-white/10 p-6 rounded-2xl text-center bg-white/5">No completed logs.</p> : completedTasks.map(task => (
                <div key={task.id} className="bg-white/5 border border-white/10 p-6 rounded-2xl opacity-70 hover:opacity-100 transition-opacity">
                  <h3 className="font-bold text-lg line-through text-[#64748B] mb-2">{task.title}</h3>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-mono border bg-black/20 border-white/10 text-[#94A3B8] mb-3">
                    Asset: {task.assets?.name}
                  </div>
                  
                  {task.tech_image && (
                    <div className="mt-2 mb-3">
                      <p className="text-[10px] text-[#22C55E] font-bold uppercase tracking-widest mb-1">Resolution Scan attached</p>
                      <img src={task.tech_image} alt="Done" className="w-32 h-20 object-cover rounded-lg border border-[#22C55E]/30" />
                    </div>
                  )}
                  <div className="mt-2 inline-flex border border-[#22C55E]/30 bg-[#22C55E]/10 text-[#22C55E] px-2.5 py-1 rounded-md font-mono text-[10px] uppercase tracking-widest">Status: Resolved</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}