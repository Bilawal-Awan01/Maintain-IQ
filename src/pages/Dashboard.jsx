import { useState, useEffect } from 'react';
import { supabase } from '../Lib/supabase';
import { QRCodeCanvas } from 'qrcode.react';
import { Server, Tags, LogOut, Users, MapPin, QrCode, Plus, Trash2, Settings, Bell, User, Palette, ShieldAlert } from 'lucide-react';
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

      // Get Admin Email from Session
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

  // --- CRUD FUNCTIONS ---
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

  // 👉 DANGER ZONE: Clear Completed Tickets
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

  // Generate recent notifications from issues
  const recentNotifications = issues.slice(0, 5).map(issue => ({
    id: issue.id,
    type: issue.status === 'Completed' ? 'success' : 'alert',
    message: issue.status === 'Completed' 
      ? `Task Done: ${issue.title} by ${issue.assigned_to}` 
      : `New Ticket: ${issue.title} on ${issue.assets?.name}`
  }));
  const unreadCount = issues.filter(i => i.status === 'Open').length;

  return (
    <div className="flex min-h-screen bg-gray-950 text-white font-sans">
      
      {/* SIDEBAR */}
      <div className="w-64 border-r border-white/10 bg-gray-900 p-6 flex flex-col fixed h-full z-20">
        <h1 className="text-2xl font-bold mb-10 text-cyan-400">MaintainIQ</h1>
        <nav className="flex flex-col gap-4 flex-1">
          <button onClick={() => setActiveTab('assets')} className={`flex items-center gap-3 p-3 rounded-lg transition-all ${activeTab === 'assets' ? 'bg-cyan-500/20 text-cyan-400' : 'hover:bg-white/5'}`}>
            <Server size={20} /> Active Assets
          </button>
          <button onClick={() => setActiveTab('issues')} className={`flex items-center gap-3 p-3 rounded-lg transition-all ${activeTab === 'issues' ? 'bg-fuchsia-500/20 text-fuchsia-400' : 'hover:bg-white/5'}`}>
            <Tags size={20} /> Tickets ({issues.length})
          </button>
          <button onClick={() => setActiveTab('technicians')} className={`flex items-center gap-3 p-3 rounded-lg transition-all ${activeTab === 'technicians' ? 'bg-yellow-500/20 text-yellow-400' : 'hover:bg-white/5'}`}>
            <Users size={20} /> Technicians
          </button>
          
          {/* 👉 NEW SETTINGS TAB */}
          <button onClick={() => setActiveTab('settings')} className={`flex items-center gap-3 p-3 rounded-lg transition-all mt-4 border-t border-white/10 pt-6 ${activeTab === 'settings' ? 'text-white' : 'text-gray-400 hover:text-white'}`}>
            <Settings size={20} /> Settings
          </button>

          <Link 
            to="/technician" 
            target="_blank" 
            className="flex items-center justify-center gap-2 p-3 rounded-lg text-yellow-400 border border-yellow-500/30 bg-yellow-500/10 hover:bg-yellow-500/20 transition-all font-bold mt-6 text-sm"
          >
            Open Technician Portal ↗
          </Link>
        </nav>
        <button onClick={handleLogout} className="flex items-center gap-3 p-3 rounded-lg hover:bg-red-500/10 text-red-400 mt-auto">
          <LogOut size={20} /> Logout
        </button>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 ml-64 flex flex-col relative">
        
        {/* 👉 TOP BAR (With Notifications) */}
        <div className="h-16 border-b border-white/10 flex justify-end items-center px-8 bg-gray-950/80 backdrop-blur-md sticky top-0 z-10">
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)} 
              className="p-2 rounded-full hover:bg-white/10 transition-all relative"
            >
              <Bell size={22} className="text-gray-300" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border-2 border-gray-950">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-gray-800 border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50">
                <div className="p-4 border-b border-white/10 bg-gray-900 flex justify-between items-center">
                  <h3 className="font-bold">Notifications</h3>
                  <span className="text-xs text-cyan-400 cursor-pointer" onClick={() => setActiveTab('issues')}>View all</span>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {recentNotifications.length > 0 ? (
                    recentNotifications.map(note => (
                      <div key={note.id} className="p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                        <p className="text-sm text-gray-300">
                          <span className={note.type === 'success' ? 'text-green-400 font-bold' : 'text-fuchsia-400 font-bold'}>
                            {note.type === 'success' ? '✓ ' : '⚠️ '}
                          </span>
                          {note.message}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center text-gray-500 text-sm">No recent activity</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PAGE CONTENT */}
        <div className="p-8">
          {pageError && (
            <div className="bg-red-500/20 border border-red-500 p-6 rounded-xl mb-6">
              <h2 className="text-xl font-bold text-red-500">Database Error</h2>
              <p className="text-red-400 mt-2">{pageError}</p>
            </div>
          )}

          {loading ? (
            <div className="text-cyan-400 animate-pulse text-xl text-center mt-20 font-bold">Loading Data...</div>
          ) : (
            <>
              {/* ASSETS TAB */}
              {activeTab === 'assets' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Active Assets</h2>
                    <button onClick={() => setShowAssetForm(!showAssetForm)} className="bg-cyan-500 hover:bg-cyan-400 text-gray-900 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all">
                      <Plus size={18} /> {showAssetForm ? 'Cancel' : 'Add New Asset'}
                    </button>
                  </div>

                  {showAssetForm && (
                    <form onSubmit={handleAddAsset} className="bg-white/5 p-6 rounded-2xl border border-white/10 mb-8 flex gap-4 items-end">
                      <div className="flex-1">
                        <label className="block text-sm text-gray-400 mb-1">Asset Name</label>
                        <input type="text" required value={assetName} onChange={(e) => setAssetName(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-cyan-500" placeholder="e.g. Generator A" />
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm text-gray-400 mb-1">Location</label>
                        <input type="text" required value={assetLocation} onChange={(e) => setAssetLocation(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-cyan-500" placeholder="e.g. Server Room" />
                      </div>
                      <button type="submit" className="bg-cyan-500 text-gray-900 px-6 py-3 rounded-lg font-bold">Save Asset</button>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {assets.map((asset) => (
                      <div key={asset.id} className="bg-white/5 p-6 rounded-2xl border border-white/10 relative group">
                        <button onClick={() => deleteAsset(asset.id)} className="absolute top-4 right-4 text-red-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 size={18} />
                        </button>
                        <h3 className="font-bold text-lg text-white mb-2 pr-8">{asset.name}</h3>
                        <p className="text-gray-400 text-sm flex items-center gap-1 mb-4"><MapPin size={14}/> {asset.location}</p>
                        
                        <div className="bg-white p-2 rounded-xl inline-block mb-4">
                          <QRCodeCanvas value={`${baseUrl}/public/asset/${asset.id}`} size={80} />
                        </div>
                        
                        <div className="border-t border-white/10 pt-4">
                          <Link to={`/public/asset/${asset.id}`} target="_blank" className="text-cyan-400 hover:text-cyan-300 text-sm flex items-center gap-1">
                            <QrCode size={16}/> Preview Public Page
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ISSUES TAB */}
              {activeTab === 'issues' && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold mb-6">Maintenance Tickets</h2>
                  {issues.map((issue) => (
                    <div key={issue.id} className="bg-white/5 p-6 rounded-2xl border border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="flex-1">
                        <h4 className="font-bold text-lg text-white">{issue.title}</h4>
                        <p className="text-gray-400 text-sm mb-2">{issue.description}</p>
                        <div className="flex flex-wrap gap-4 items-center">
                          <span className="text-xs text-fuchsia-400 bg-fuchsia-400/10 px-2 py-1 rounded">Asset: {issue.assets?.name}</span>
                          <span className="text-xs text-yellow-400 bg-yellow-400/10 px-2 py-1 rounded">Status: {issue.status || 'Open'}</span>
                        </div>

                        <div className="flex gap-4 mt-4">
                          {/* User Image */}
                          {issue.user_image ? (
                            <div>
                              <p className="text-xs text-gray-400 mb-1">Issue Photo (User):</p>
                              <a href={issue.user_image} target="_blank" rel="noreferrer">
                                <img src={issue.user_image} alt="Issue" className="w-32 h-20 object-cover rounded-lg border border-white/10 hover:border-cyan-400 transition-all cursor-zoom-in" />
                              </a>
                            </div>
                          ) : (
                            <div>
                              <p className="text-xs text-gray-500 mb-1">No Issue Photo</p>
                              <div className="w-32 h-20 bg-black/30 border border-dashed border-white/5 rounded-lg flex items-center justify-center text-xs text-gray-600">No Preview</div>
                            </div>
                          )}

                          {/* Tech Completion Image */}
                          {issue.tech_image ? (
                            <div>
                              <p className="text-xs text-green-400 mb-1">Completion Photo (Tech):</p>
                              <a href={issue.tech_image} target="_blank" rel="noreferrer">
                                <img src={issue.tech_image} alt="Completed" className="w-32 h-20 object-cover rounded-lg border border-green-500/20 hover:border-green-400 transition-all cursor-zoom-in" />
                              </a>
                            </div>
                          ) : (
                            issue.status === 'Completed' ? (
                              <div>
                                <p className="text-xs text-gray-500 mb-1">No Completion Photo</p>
                                <div className="w-32 h-20 bg-black/30 border border-dashed border-white/5 rounded-lg flex items-center justify-center text-xs text-gray-600">No Image</div>
                              </div>
                            ) : null
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 self-stretch md:self-auto justify-center min-w-[200px]">
                        <select 
                          onChange={(e) => assignTechnician(issue.id, e.target.value)}
                          value={issue.assigned_to || ""}
                          className="bg-gray-800 text-white p-2 rounded-lg text-sm border border-white/10 outline-none w-full"
                          disabled={issue.status === 'Completed'}
                        >
                          <option value="" disabled>Assign Tech...</option>
                          {technicians.map(tech => (
                            <option key={tech.id} value={tech.name}>{tech.name} ({tech.role})</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TECHNICIANS TAB */}
              {activeTab === 'technicians' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Technicians Directory</h2>
                    <button onClick={() => setShowTechForm(!showTechForm)} className="bg-yellow-500 hover:bg-yellow-400 text-gray-900 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all">
                      <Plus size={18} /> {showTechForm ? 'Cancel' : 'Add Technician'}
                    </button>
                  </div>

                  {showTechForm && (
                    <form onSubmit={handleAddTech} className="bg-white/5 p-6 rounded-2xl border border-white/10 mb-8 flex gap-4 items-end">
                      <div className="flex-1">
                        <label className="block text-sm text-gray-400 mb-1">Technician Name</label>
                        <input type="text" required value={techName} onChange={(e) => setTechName(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-yellow-500" placeholder="e.g. Ali Raza" />
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm text-gray-400 mb-1">Specialty / Role</label>
                        <input type="text" required value={techRole} onChange={(e) => setTechRole(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-yellow-500" placeholder="e.g. Electrician" />
                      </div>
                      <button type="submit" className="bg-yellow-500 text-gray-900 px-6 py-3 rounded-lg font-bold">Save</button>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {technicians.map((tech) => (
                      <div key={tech.id} className="bg-white/5 p-6 rounded-2xl border border-white/10 flex justify-between items-center">
                        <div>
                          <h3 className="font-bold text-lg text-white">{tech.name}</h3>
                          <p className="text-yellow-400 text-sm">{tech.role}</p>
                        </div>
                        <button onClick={() => deleteTech(tech.id)} className="text-red-500 hover:text-red-400 bg-red-500/10 p-2 rounded-lg">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 👉 SETTINGS TAB */}
              {activeTab === 'settings' && (
                <div className="max-w-3xl">
                  <h2 className="text-2xl font-bold mb-8">Platform Settings</h2>
                  
                  {/* Profile Section */}
                  <div className="bg-white/5 border border-white/10 p-6 rounded-2xl mb-6 flex items-start gap-4">
                    <div className="p-3 bg-blue-500/20 text-blue-400 rounded-full">
                      <User size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold mb-1">Admin Profile</h3>
                      <p className="text-sm text-gray-400 mb-4">Manage your administrative account details.</p>
                      <div className="bg-black/30 p-3 rounded-lg inline-block border border-white/5">
                        <span className="text-xs text-gray-500 block mb-1">Logged in as</span>
                        <span className="text-sm font-mono text-white">{adminEmail || "Loading email..."}</span>
                      </div>
                    </div>
                  </div>

                  {/* Preferences Section */}
                  <div className="bg-white/5 border border-white/10 p-6 rounded-2xl mb-6 flex items-start gap-4">
                    <div className="p-3 bg-purple-500/20 text-purple-400 rounded-full">
                      <Palette size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold mb-1">System Preferences</h3>
                      <p className="text-sm text-gray-400 mb-6">Customize how the dashboard behaves.</p>
                      
                      <div className="space-y-4 border-t border-white/10 pt-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-sm">Email Notifications</p>
                            <p className="text-xs text-gray-500">Receive an email when a new ticket is generated.</p>
                          </div>
                          <button 
                            onClick={() => setEmailAlerts(!emailAlerts)} 
                            className={`w-12 h-6 rounded-full transition-all relative ${emailAlerts ? 'bg-cyan-500' : 'bg-gray-700'}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${emailAlerts ? 'left-7' : 'left-1'}`}></div>
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-sm">Dark Mode</p>
                            <p className="text-xs text-gray-500">Keep the dashboard in stealth mode.</p>
                          </div>
                          <button 
                            onClick={() => setDarkMode(!darkMode)} 
                            className={`w-12 h-6 rounded-full transition-all relative ${darkMode ? 'bg-cyan-500' : 'bg-gray-700'}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${darkMode ? 'left-7' : 'left-1'}`}></div>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Danger Zone */}
                  <div className="bg-red-500/5 border border-red-500/20 p-6 rounded-2xl flex items-start gap-4">
                    <div className="p-3 bg-red-500/20 text-red-400 rounded-full">
                      <ShieldAlert size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-red-400 mb-1">Danger Zone</h3>
                      <p className="text-sm text-gray-400 mb-4">Permanent destructive actions for database management.</p>
                      <button 
                        onClick={clearCompletedTickets}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2"
                      >
                        <Trash2 size={16} /> Delete All "Completed" Tickets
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