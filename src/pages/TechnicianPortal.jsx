import { useState, useEffect } from 'react';
import { supabase } from '../Lib/supabase';
import { CheckCircle, Clock, CheckSquare, LogOut, Upload } from 'lucide-react';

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
        alert("Invalid Email or Password!");
      }
    } else {
      const { data, error } = await supabase.from('technicians').insert([{ name, role, email, password }]).select().single();
      if (!error && data) {
        setTechUser(data);
        localStorage.setItem('techUser', JSON.stringify(data));
        alert("Signup Successful!");
      } else {
        alert("Error signing up. Email might already exist.");
      }
    }
    setLoading(false);
  };

  const handleLogout = () => {
    setTechUser(null);
    localStorage.removeItem('techUser');
  };

  // 👉 Updated Complete Task with Image Upload
  const handleTechComplete = async (issueId, file) => {
    if (!window.confirm("Are you sure you want to mark this task as completed?")) return;
    setLoading(true);
    let techImageUrl = null;

    try {
      if (file) {
        console.log("Technician selected file:", file.name);
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
        const filePath = `tech-completions/${fileName}`;

        // 👉 Capital 'Evidence' bucket use ho rahi hai
        const { error: uploadError } = await supabase.storage
          .from('Evidence')
          .upload(filePath, file);

        if (uploadError) {
          console.error("Tech Photo Upload Error:", uploadError);
          alert("Photo Upload Failed: " + uploadError.message);
        } else {
          const { data } = supabase.storage.from('Evidence').getPublicUrl(filePath);
          techImageUrl = data.publicUrl;
          console.log("Tech Photo Public URL:", techImageUrl);
        }
      } else {
        console.log("No completion photo selected by technician.");
      }

      // Update issue table with completion image URL
      const { error } = await supabase
        .from('issues')
        .update({ 
          status: 'Completed', 
          tech_image: techImageUrl 
        })
        .eq('id', issueId);

      if (!error) {
        fetchTasks();
        alert("Task completed successfully!");
      } else {
        alert("Error updating status: " + error.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!techUser) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
        <div className="bg-gray-900 border border-white/10 p-8 rounded-2xl w-full max-w-md">
          <h1 className="text-3xl font-bold text-yellow-400 flex justify-center items-center gap-2 mb-2">
            <CheckSquare /> Tech Portal
          </h1>
          <p className="text-gray-400 text-center mb-8">{isLoginMode ? "Login to view your tasks" : "Create technician account"}</p>
          <form onSubmit={handleAuth} className="space-y-4">
            {!isLoginMode && (
              <>
                <input required type="text" placeholder="Full Name (e.g. Ali Raza)" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white outline-none" />
                <input required type="text" placeholder="Specialty (e.g. Electrician)" value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white outline-none" />
              </>
            )}
            <input required type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white outline-none" />
            <input required type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white outline-none" />
            <button type="submit" disabled={loading} className="w-full bg-yellow-500 text-gray-900 font-bold p-3 rounded-lg hover:bg-yellow-400 transition-all">
              {loading ? "Processing..." : isLoginMode ? "Login" : "Sign Up"}
            </button>
          </form>
          <p className="text-gray-400 text-center mt-6 text-sm">
            {isLoginMode ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => setIsLoginMode(!isLoginMode)} className="text-yellow-400 font-bold hover:underline">{isLoginMode ? "Sign up here" : "Login here"}</button>
          </p>
        </div>
      </div>
    );
  }

  const pendingTasks = issues.filter(issue => issue.status !== 'Completed');
  const completedTasks = issues.filter(issue => issue.status === 'Completed');

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="bg-gray-900 border border-white/10 p-6 rounded-2xl mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Welcome, {techUser.name}</h1>
            <p className="text-gray-400 text-sm">{techUser.role} • {techUser.email}</p>
          </div>
          <button onClick={handleLogout} className="text-red-400 hover:bg-red-500/10 p-2 rounded-lg flex gap-2 items-center transition-all">
            <LogOut size={18} /> Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* PENDING TASKS */}
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-yellow-400"><Clock size={20} /> My Pending Tasks ({pendingTasks.length})</h2>
            <div className="space-y-4">
              {pendingTasks.length === 0 ? <p className="text-gray-500">No tasks assigned!</p> : pendingTasks.map(task => (
                <div key={task.id} className="bg-yellow-500/10 border border-yellow-500/20 p-5 rounded-2xl">
                  <h3 className="font-bold text-lg">{task.title}</h3>
                  <p className="text-sm text-gray-400 mb-3">{task.description}</p>
                  <p className="text-xs text-gray-500 mb-4">Asset: <span className="text-white">{task.assets?.name}</span></p>
                  
                  {/* 👉 Image Upload for Proof (FIXED ID AND CLICK HANDLER) */}
                  <div className="bg-black/30 p-3 rounded-lg border border-white/5 space-y-3">
                    <label className="block text-xs text-yellow-400 font-bold">Upload Completion Photo:</label>
                    <input 
                      type="file" 
                      accept="image/*" 
                      id={`file-input-${task.id}`} 
                      className="w-full text-xs text-gray-400 file:mr-3 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-yellow-500 file:text-gray-900 cursor-pointer"
                    />
                    <button 
                      onClick={() => {
                        const fileElement = document.getElementById(`file-input-${task.id}`);
                        const selectedFile = fileElement ? fileElement.files[0] : null;
                        handleTechComplete(task.id, selectedFile);
                      }} 
                      className="w-full bg-yellow-500 text-gray-900 font-bold py-2 rounded-lg text-sm hover:bg-yellow-400 transition-all flex items-center justify-center gap-1"
                    >
                      Complete Task ✅
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* COMPLETED TASKS */}
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-green-400"><CheckCircle size={20} /> Completed ({completedTasks.length})</h2>
            <div className="space-y-4">
              {completedTasks.length === 0 ? <p className="text-gray-500">No completed tasks yet.</p> : completedTasks.map(task => (
                <div key={task.id} className="bg-white/5 border border-white/10 p-5 rounded-2xl opacity-60">
                  <h3 className="font-bold text-lg line-through text-gray-400">{task.title}</h3>
                  <p className="text-xs text-gray-500 mt-2">Asset: {task.assets?.name}</p>
                  {task.tech_image && (
                    <img src={task.tech_image} alt="Done" className="w-32 h-20 object-cover rounded mt-2 border border-white/10" />
                  )}
                  <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded inline-block mt-2 text-xs">Completed</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}