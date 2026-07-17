import { useState, useEffect } from 'react';
import { supabase } from '../Lib/supabase';
import { QRCodeCanvas } from 'qrcode.react';
import { Server, Tags, LogOut, Users, MapPin, QrCode, Plus, Trash2, Settings, Bell, User, Palette, ShieldAlert, ChevronRight, CheckCircle, Clock } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export default function Dashboard() {
  const [assets, setAssets] = useState([]);
  const [issues, setIssues] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('assets'); 
  const [pageError, setPageError] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const navigate = useNavigate();
  const baseUrl = window.location.origin;

  // Form States
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [assetName, setAssetName] = useState('');
  const [assetLocation, setAssetLocation] = useState('');

  const [showTechForm, setShowTechForm] = useState(false);
  const [techName, setTechName] = useState('');
  const [techRole, setTechRole] = useState('');

  // Notifications State
  const [showNotifications, setShowNotifications] = useState(false);

  // App Settings States (Local)
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(true); 

  const fetchData = async () => {
    try {
      setLoading(true);
      setPageError('');

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) setAdminEmail(session.user.email);

      const { data: assetsData, error: aErr } = await supabase.from('assets').select('*');
      if (aErr) throw new Error("Assets Error: " + aErr.message);

      const { data: techData, error: tErr } = await supabase.from('technicians').select('*');
      if (tErr) throw new Error("Technicians Error: " + tErr.message);

      const { data: issuesData, error: iErr } = await supabase.from('issues').select('*, assets(name)').order('created_at', { ascending: false });
      if (iErr) throw new Error("Issues Error: " + iErr.message);

      setAssets(assetsData || []);
      setTechnicians(techData || []);
      setIssues(issuesData || []);
    } catch (err) {
      setPageError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const handleAddAsset = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('assets').insert([{ name: assetName, location: assetLocation }]);
    if (!error) {
      setAssetName(''); setAssetLocation(''); setShowAssetForm(false); fetchData();
    } else alert("Error: " + error.message);
  };

  const deleteAsset = async (id) => {
    if (window.confirm("Are you sure you want to delete this asset?")) {
      await supabase.from('assets').delete().eq('id', id);
      fetchData();
    }
  };

  const handleAddTech = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('technicians').insert([{ name: techName, role: techRole }]);
    if (!error) {
      setTechName(''); setTechRole(''); setShowTechForm(false); fetchData();
    } else alert("Error: " + error.message);
  };

  const deleteTech = async (id) => {
    if (window.confirm("Are you sure you want to delete this technician?")) {
      await supabase.from('technicians').delete().eq('id', id);
      fetchData();
    }
  };

  const assignTechnician = async (issueId, technicianName) => {
    const { error } = await supabase.from('issues').update({ assigned_to: technicianName, status: 'In Progress' }).eq('id', issueId);
    if (!error) fetchData();
  };

  const clearCompletedTickets = async () => {
    if (window.confirm("⚠️ Warning: Are you sure you want to permanently delete all completed tickets from the database?")) {
      const { error } = await supabase.from('issues').delete().eq('status', 'Completed');
      if (!error) {
        alert("All completed tickets have been deleted!");
        fetchData();
      } else {
        alert("Error: " + error.message);
      }
    }
  };

  const recentNotifications = issues.slice(0, 5).map(issue => ({
    id: issue.id,
    type: issue.status === 'Completed' ? 'success' : 'alert',
    message: issue.status === 'Completed' 
      ? `Task Done: ${issue.title} by ${issue.assigned_to}` 
      : `New Ticket: ${issue.title} on ${issue.assets?.name}`
  }));
  const unreadCount = issues.filter(i => i.status === 'Open').length;

  return (
    //  CHANGED: h-screen aur overflow-hidden laga diya (App Layout)
// Dashboard.jsx ki sab se pehli div
<div className="flex h-screen w-screen font-sans bg-[#070B14] text-[#F8FAFC] relative overflow-hidden">      
      {/* Background Effects (Absolute, no overflow properties) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-[#00F5FF]/10 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[35%] h-[35%] rounded-full bg-[#A855F7]/10 blur-[120px]"></div>
      </div>

      {/* 🚀 GLASS SIDEBAR (Fixed w-64, flex-shrink-0 to lock it) */}
{/* 🚀 GLASS SIDEBAR */}
        <div className="w-64 h-full z-20 flex flex-col bg-[#070B14]/80 backdrop-blur-xl border-r border-white/10 flex-shrink-0 relative overflow-y-auto">        <div className="p-6 flex items-center gap-3">
          <div className="bg-[#00F5FF]/10 p-2 rounded-xl border border-[#00F5FF]/30 shadow-[0_0_15px_rgba(0,245,255,0.2)]">
            <ShieldAlert size={24} className="text-[#00F5FF]" />
          </div>
          <h1 className="text-2xl font-bold tracking-wider">M<span className="text-[#00F5FF]">IQ</span></h1>
        </div>
        
        <nav className="flex flex-col px-4 gap-3 flex-1 mt-6">
          <p className="px-3 text-[10px] font-bold text-[#64748B] uppercase tracking-widest mb-1">Command Center</p>
          
          <button onClick={() => setActiveTab('assets')} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'assets' ? 'bg-[#00F5FF]/10 text-[#00F5FF] border border-[#00F5FF]/20 shadow-[0_0_15px_rgba(0,245,255,0.1)]' : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#00F5FF]'}`}>
            <Server size={18} /> Assets
          </button>
          <button onClick={() => setActiveTab('issues')} className={`flex justify-between items-center px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'issues' ? 'bg-[#00F5FF]/10 text-[#00F5FF] border border-[#00F5FF]/20 shadow-[0_0_15px_rgba(0,245,255,0.1)]' : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#00F5FF]'}`}>
            <div className="flex items-center gap-3"><Tags size={18} /> Work Orders</div>
            {issues.length > 0 && <span className={`text-[10px] py-0.5 px-2 rounded-full font-bold ${activeTab === 'issues' ? 'bg-[#00F5FF]/20' : 'bg-white/10'}`}>{issues.length}</span>}
          </button>
          <button onClick={() => setActiveTab('technicians')} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'technicians' ? 'bg-[#00F5FF]/10 text-[#00F5FF] border border-[#00F5FF]/20 shadow-[0_0_15px_rgba(0,245,255,0.1)]' : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#00F5FF]'}`}>
            <Users size={18} /> Cyber Team
          </button>
          
          <p className="px-3 text-[10px] font-bold text-[#64748B] uppercase tracking-widest mt-6 mb-1">System</p>
          <button onClick={() => setActiveTab('settings')} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'settings' ? 'bg-[#00F5FF]/10 text-[#00F5FF] border border-[#00F5FF]/20 shadow-[0_0_15px_rgba(0,245,255,0.1)]' : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#00F5FF]'}`}>
            <Settings size={18} /> Settings
          </button>

          <Link to="/technician" target="_blank" className="mt-8 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-[#A855F7] border border-[#A855F7]/30 bg-[#A855F7]/10 hover:bg-[#A855F7]/20 hover:shadow-[0_0_15px_rgba(168,85,247,0.15)] transition-all font-semibold text-sm">
            Tech Portal <ChevronRight size={16} />
          </Link>
        </nav>
        
        <div className="p-4 mt-auto">
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-3 p-3 rounded-xl bg-[#FF4D6D]/10 border border-[#FF4D6D]/20 hover:shadow-[0_0_15px_rgba(255,77,109,0.2)] text-[#FF4D6D] font-medium transition-all">
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </div>

      {/* 🚀 MAIN CONTENT AREA (👉 Sirf yeh hissa scroll hoga overflow-y-auto ke sath) */}
      <div className="flex-1 h-full overflow-y-auto relative z-10 flex flex-col scroll-smooth">
        
        {/* 🚀 TOP NAVBAR */}
        <div className="h-20 flex-shrink-0 flex justify-between items-center px-8 sticky top-0 z-30 bg-[#070B14]/70 backdrop-blur-xl border-b border-white/10">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold tracking-wide capitalize text-[#F8FAFC]">
              {activeTab === 'issues' ? 'Work Orders' : activeTab === 'technicians' ? 'Team Roster' : activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative">
              <button onClick={() => setShowNotifications(!showNotifications)} className="p-2.5 rounded-xl border border-white/10 bg-white/5 hover:border-[#00F5FF]/50 hover:shadow-[0_0_12px_rgba(0,245,255,0.15)] transition-all relative">
                <Bell size={18} className="text-[#94A3B8]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#FF4D6D] text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border border-[#070B14] shadow-[0_0_10px_rgba(255,77,109,0.5)]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 rounded-2xl shadow-2xl overflow-hidden border border-white/10 bg-[#0F172A]/90 backdrop-blur-2xl z-50">
                  <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                    <h3 className="font-bold text-sm text-[#F8FAFC]">System Alerts</h3>
                    <span className="text-xs font-semibold text-[#00F5FF] cursor-pointer hover:underline" onClick={() => setActiveTab('issues')}>View all</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {recentNotifications.length > 0 ? (
                      recentNotifications.map(note => (
                        <div key={note.id} className="p-4 border-b border-white/5 hover:bg-white/5 transition-colors flex gap-3 items-start">
                          <div className={`p-1.5 rounded-full mt-0.5 border ${note.type === 'success' ? 'bg-[#22C55E]/10 border-[#22C55E]/30 text-[#22C55E]' : 'bg-[#3B82F6]/10 border-[#3B82F6]/30 text-[#00F5FF]'}`}>
                            {note.type === 'success' ? <CheckCircle size={14} /> : <Clock size={14} />}
                          </div>
                          <p className="text-sm text-[#94A3B8]">
                            {note.message}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-[#64748B] text-sm">No new alerts.</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="h-8 w-px bg-white/10"></div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#00F5FF]/10 border border-[#00F5FF]/30 flex items-center justify-center text-[#00F5FF] font-bold shadow-[0_0_15px_rgba(0,245,255,0.15)]">
                {adminEmail ? adminEmail.charAt(0).toUpperCase() : 'A'}
              </div>
              <div className="hidden md:block text-sm">
                <p className="font-bold leading-tight text-[#F8FAFC]">Overlord</p>
                <p className="text-xs text-[#64748B] font-mono">{adminEmail}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 🚀 PAGE CONTENT (Yeh hissa easily expand aur scroll hoga) */}
        <div className="p-8 max-w-7xl mx-auto w-full flex-1">
          {pageError && (
            <div className="bg-[#FF4D6D]/10 border border-[#FF4D6D]/30 text-[#FF4D6D] p-4 rounded-xl mb-6 flex items-center gap-3 backdrop-blur-md">
              <ShieldAlert size={20} />
              <p className="font-medium text-sm">{pageError}</p>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <div className="w-12 h-12 border-4 border-white/5 border-t-[#00F5FF] rounded-full animate-spin shadow-[0_0_15px_rgba(0,245,255,0.5)]"></div>
              <p className="font-mono text-[#00F5FF] text-sm tracking-widest animate-pulse">SYNCING DB...</p>
            </div>
          ) : (
            <>
              {/* --- ASSETS TAB --- */}
              {activeTab === 'assets' && (
                <div className="animate-in fade-in duration-300">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h2 className="text-2xl font-bold tracking-wide">Network Assets</h2>
                      <p className="text-sm mt-1 text-[#94A3B8]">Manage connected hardware and facilities.</p>
                    </div>
                    <button onClick={() => setShowAssetForm(!showAssetForm)} className="bg-[#00F5FF] text-[#061018] hover:bg-[#67F9FF] shadow-[0_0_20px_rgba(0,245,255,0.15)] hover:shadow-[0_0_25px_rgba(0,245,255,0.3)] px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all">
                      <Plus size={18} /> {showAssetForm ? 'Close Node' : 'Initialize Asset'}
                    </button>
                  </div>

                  {showAssetForm && (
                    <form onSubmit={handleAddAsset} className="bg-[#0F172A]/55 backdrop-blur-md border border-white/10 p-6 rounded-2xl mb-8 flex flex-col md:flex-row gap-5 items-end shadow-lg">
                      <div className="flex-1 w-full">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#94A3B8] mb-2">Asset Identifier</label>
                        <input type="text" required value={assetName} onChange={(e) => setAssetName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-[#64748B] outline-none focus:border-[#00F5FF] focus:shadow-[0_0_12px_rgba(0,245,255,0.15)] transition-all font-mono" placeholder="e.g. SRV-001" />
                      </div>
                      <div className="flex-1 w-full">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#94A3B8] mb-2">Sector / Location</label>
                        <input type="text" required value={assetLocation} onChange={(e) => setAssetLocation(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-[#64748B] outline-none focus:border-[#00F5FF] focus:shadow-[0_0_12px_rgba(0,245,255,0.15)] transition-all font-mono" placeholder="e.g. Server Rack Alpha" />
                      </div>
                      <button type="submit" className="w-full md:w-auto bg-white/10 border border-white/20 hover:border-[#00F5FF]/50 hover:bg-[#00F5FF]/10 text-white px-8 py-3 rounded-xl font-semibold transition-all">Deploy</button>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {assets.map((asset) => (
                      <div key={asset.id} className="bg-[#0F172A]/55 backdrop-blur-md border border-white/10 p-6 rounded-2xl relative group hover:border-[#00F5FF]/30 hover:shadow-[0_0_20px_rgba(0,245,255,0.05)] transition-all">
                        <button onClick={() => deleteAsset(asset.id)} className="absolute top-5 right-5 text-[#64748B] hover:text-[#FF4D6D] opacity-0 group-hover:opacity-100 transition-opacity bg-white/5 hover:bg-[#FF4D6D]/10 rounded-lg p-2 border border-transparent hover:border-[#FF4D6D]/30">
                          <Trash2 size={16} />
                        </button>
                        <div className="w-12 h-12 rounded-xl mb-4 flex items-center justify-center bg-[#00F5FF]/10 border border-[#00F5FF]/20">
                          <Server size={22} className="text-[#00F5FF]" />
                        </div>
                        <h3 className="font-bold text-lg mb-1 pr-10 tracking-wide font-mono">{asset.name}</h3>
                        <p className="text-sm flex items-center gap-1.5 mb-6 text-[#94A3B8]">
                          <MapPin size={14}/> {asset.location}
                        </p>
                        
                        <div className="flex items-center justify-between border-t border-white/10 pt-5">
                          <Link to={`/public/asset/${asset.id}`} target="_blank" className="text-[#A855F7] hover:text-[#C084FC] text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                            <QrCode size={16}/> Access Port
                          </Link>
                          <div className="bg-white/90 p-1.5 rounded-lg border border-white/20">
                            <QRCodeCanvas value={`${baseUrl}/public/asset/${asset.id}`} size={40} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- ISSUES TAB --- */}
              {activeTab === 'issues' && (
                <div className="animate-in fade-in duration-300">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h2 className="text-2xl font-bold tracking-wide">Active Work Orders</h2>
                      <p className="text-sm mt-1 text-[#94A3B8]">Monitor system anomalies and dispatch tech units.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {issues.map((issue) => (
                      <div key={issue.id} className="bg-[#0F172A]/55 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex flex-col xl:flex-row gap-6 shadow-lg hover:border-white/20 transition-all">
                        
                        {/* Issue Details */}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-bold text-lg text-white">{issue.title}</h4>
                            {/* Cyber Status Badges */}
                            <span className={`text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-md font-bold border ${
                              issue.status === 'Completed' ? 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30 shadow-[0_0_10px_rgba(34,197,94,0.2)]' : 
                              issue.status === 'In Progress' ? 'bg-[#3B82F6]/15 text-[#3B82F6] border-[#3B82F6]/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]' : 
                              'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                            }`}>
                              {issue.status || 'Pending'}
                            </span>
                          </div>
                          <p className="text-sm mb-4 leading-relaxed text-[#94A3B8]">{issue.description}</p>
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm border bg-white/5 border-white/10">
                            <MapPin size={14} className="text-[#64748B]" />
                            <span className="font-mono text-[#00F5FF] text-xs uppercase tracking-wider">{issue.assets?.name}</span>
                          </div>
                        </div>

                        {/* Image Evidence Area */}
                        <div className="flex gap-4 p-4 rounded-xl border border-white/5 bg-black/20">
                          <div className="w-24">
                            <p className="text-[10px] font-bold uppercase tracking-wider mb-2 text-[#64748B]">Scan (User)</p>
                            {issue.user_image ? (
                              <a href={issue.user_image} target="_blank" rel="noreferrer">
                                <img src={issue.user_image} alt="Issue" className="w-full h-16 object-cover rounded-lg border border-white/10 hover:border-[#00F5FF] hover:shadow-[0_0_10px_rgba(0,245,255,0.3)] transition-all" />
                              </a>
                            ) : (
                              <div className="w-full h-16 bg-white/5 border border-dashed border-white/10 rounded-lg flex items-center justify-center text-[10px] text-[#64748B]">N/A</div>
                            )}
                          </div>
                          
                          <div className="w-24">
                            <p className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${issue.status === 'Completed' ? 'text-[#22C55E]' : 'text-[#64748B]'}`}>Proof (Tech)</p>
                            {issue.tech_image ? (
                              <a href={issue.tech_image} target="_blank" rel="noreferrer">
                                <img src={issue.tech_image} alt="Completed" className="w-full h-16 object-cover rounded-lg border border-[#22C55E]/30 hover:border-[#22C55E] hover:shadow-[0_0_10px_rgba(34,197,94,0.3)] transition-all" />
                              </a>
                            ) : (
                              <div className="w-full h-16 bg-white/5 border border-dashed border-white/10 rounded-lg flex items-center justify-center text-[10px] text-[#64748B]">
                                {issue.status === 'Completed' ? 'N/A' : 'Awaiting'}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Assignee Actions */}
                        <div className="flex flex-col justify-center min-w-[220px]">
                          <label className="text-[10px] font-bold uppercase tracking-widest mb-1.5 text-[#94A3B8]">Dispatch Unit</label>
                          <select 
                            onChange={(e) => assignTechnician(issue.id, e.target.value)}
                            value={issue.assigned_to || ""}
                            className="w-full p-3 rounded-xl border bg-white/5 border-white/10 text-sm text-white outline-none focus:border-[#00F5FF] focus:shadow-[0_0_12px_rgba(0,245,255,0.15)] transition-all cursor-pointer font-mono disabled:opacity-50 disabled:cursor-not-allowed appearance-none"
                            disabled={issue.status === 'Completed'}
                          >
                            <option value="" disabled className="bg-[#0F172A]">Select Unit...</option>
                            {technicians.map(tech => (
                              <option key={tech.id} value={tech.name} className="bg-[#0F172A] text-white">{tech.name} [{tech.role}]</option>
                            ))}
                          </select>
                        </div>
                        
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- TECHNICIANS TAB --- */}
              {activeTab === 'technicians' && (
                <div className="animate-in fade-in duration-300">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h2 className="text-2xl font-bold tracking-wide">Cyber Team Roster</h2>
                      <p className="text-sm mt-1 text-[#94A3B8]">Manage authorized maintenance personnel.</p>
                    </div>
                    <button onClick={() => setShowTechForm(!showTechForm)} className="bg-[#00F5FF] text-[#061018] hover:bg-[#67F9FF] shadow-[0_0_20px_rgba(0,245,255,0.15)] hover:shadow-[0_0_25px_rgba(0,245,255,0.3)] px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all">
                      <Plus size={18} /> {showTechForm ? 'Cancel Registration' : 'Register Unit'}
                    </button>
                  </div>

                  {showTechForm && (
                    <form onSubmit={handleAddTech} className="bg-[#0F172A]/55 backdrop-blur-md border border-white/10 p-6 rounded-2xl mb-8 flex flex-col md:flex-row gap-5 items-end shadow-lg">
                      <div className="flex-1 w-full">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#94A3B8] mb-2">Unit Name</label>
                        <input type="text" required value={techName} onChange={(e) => setTechName(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-[#64748B] outline-none focus:border-[#00F5FF] focus:shadow-[0_0_12px_rgba(0,245,255,0.15)] transition-all font-mono" placeholder="e.g. Agent K" />
                      </div>
                      <div className="flex-1 w-full">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#94A3B8] mb-2">Specialization</label>
                        <input type="text" required value={techRole} onChange={(e) => setTechRole(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-[#64748B] outline-none focus:border-[#00F5FF] focus:shadow-[0_0_12px_rgba(0,245,255,0.15)] transition-all font-mono" placeholder="e.g. Hardware Engineer" />
                      </div>
                      <button type="submit" className="w-full md:w-auto bg-white/10 border border-white/20 hover:border-[#00F5FF]/50 hover:bg-[#00F5FF]/10 text-white px-8 py-3 rounded-xl font-semibold transition-all">Authorize</button>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {technicians.map((tech) => (
                      <div key={tech.id} className="bg-[#0F172A]/55 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex justify-between items-center hover:border-white/20 transition-all shadow-lg group">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-[#A855F7]/10 text-[#A855F7] border border-[#A855F7]/30 flex items-center justify-center font-bold text-lg font-mono shadow-[0_0_10px_rgba(168,85,247,0.1)]">
                            {tech.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-bold text-lg leading-tight tracking-wide">{tech.name}</h3>
                            <p className="text-xs font-mono mt-1 text-[#00F5FF]">{tech.role}</p>
                          </div>
                        </div>
                        <button onClick={() => deleteTech(tech.id)} className="text-[#64748B] hover:text-[#FF4D6D] bg-white/5 hover:bg-[#FF4D6D]/10 p-2.5 rounded-xl border border-transparent hover:border-[#FF4D6D]/30 transition-all">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- SETTINGS TAB --- */}
              {activeTab === 'settings' && (
                <div className="max-w-4xl animate-in fade-in duration-300">
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold tracking-wide">Core Settings</h2>
                    <p className="text-sm mt-1 text-[#94A3B8]">Configure system protocols and database integrity.</p>
                  </div>
                  
                  {/* Profile Section */}
                  <div className="bg-[#0F172A]/55 backdrop-blur-md border border-white/10 p-6 rounded-2xl mb-6 flex flex-col sm:flex-row items-start gap-6 shadow-lg">
                    <div className="p-4 bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20 rounded-2xl shadow-[0_0_15px_rgba(59,130,246,0.15)]">
                      <User size={28} />
                    </div>
                    <div className="flex-1 w-full">
                      <h3 className="text-lg font-bold mb-1">Commander Profile</h3>
                      <p className="text-sm mb-6 text-[#94A3B8]">Primary auth token details.</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl border bg-white/5 border-white/10">
                          <span className="text-[10px] font-bold uppercase tracking-widest block mb-1 text-[#64748B]">Terminal ID (Email)</span>
                          <span className="font-mono text-sm text-white">{adminEmail || "Loading..."}</span>
                        </div>
                        <div className="p-4 rounded-xl border bg-white/5 border-white/10">
                          <span className="text-[10px] font-bold uppercase tracking-widest block mb-1 text-[#64748B]">Clearance Level</span>
                          <span className="font-mono text-sm text-[#00F5FF]">Level 9 (Super Admin)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Danger Zone */}
                  <div className="bg-[#FF4D6D]/5 backdrop-blur-md border border-[#FF4D6D]/20 p-6 rounded-2xl flex flex-col sm:flex-row items-start gap-6 shadow-[0_0_20px_rgba(255,77,109,0.05)]">
                    <div className="p-4 bg-[#FF4D6D]/10 text-[#FF4D6D] border border-[#FF4D6D]/30 rounded-2xl shadow-[0_0_15px_rgba(255,77,109,0.15)]">
                      <ShieldAlert size={28} />
                    </div>
                    <div className="flex-1 w-full">
                      <h3 className="text-lg font-bold text-[#FF4D6D] mb-1 tracking-wide">Destruction Protocol</h3>
                      <p className="text-sm text-[#FF4D6D]/70 mb-6">Irreversible database actions. Proceed with extreme caution.</p>
                      <button 
                        onClick={clearCompletedTickets}
                        className="bg-[#FF4D6D]/10 hover:bg-[#FF4D6D]/20 text-[#FF4D6D] border border-[#FF4D6D]/30 px-5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 hover:shadow-[0_0_15px_rgba(255,77,109,0.2)]"
                      >
                        <Trash2 size={18} /> Purge Completed Logs
                      </button>
                    </div>
                  </div>

                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}