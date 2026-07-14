import { useState, useEffect } from 'react';
import { supabase } from '../Lib/supabase';
import { QRCodeCanvas } from 'qrcode.react';
import { Plus, QrCode, Server, MapPin, LogOut, Tags } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const [assets, setAssets] = useState([]);
  const [categories, setCategories] = useState([]); // Dynamic Categories
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState('assets'); // 'assets' ya 'issues'
  const [issues, setIssues] = useState([]); // Issues fetch karne ke liye

  // Category Adding Logic
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const navigate = useNavigate();

  // Form States
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');

  // 1. Fetch Assets AND Categories from Supabase
  const fetchData = async () => {
    setLoading(true);
    // Assets fetch
    const { data: assetsData } = await supabase.from('assets').select('*');
    // Issues fetch (Naya table)
    const { data: issuesData } = await supabase
      .from('issues')
      .select('*, assets(name)') // Assets ka naam bhi sath layega
      .order('created_at', { ascending: false });

    if (assetsData) setAssets(assetsData);
    if (issuesData) setIssues(issuesData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 2. Save New Category to Database
  const handleAddNewCategory = async () => {
    if (!newCategoryName.trim()) return;

    const { error } = await supabase
      .from('categories')
      .insert([{ name: newCategoryName }]);

    if (!error) {
      setNewCategoryName('');
      setShowNewCategoryInput(false);
      fetchData(); // Refresh list to show new category
      setCategory(newCategoryName); // Auto-select the newly created category
    } else {
      alert("Error adding category. It might already exist!");
    }
  };

  // 3. Add New Asset
  const handleAddAsset = async (e) => {
    e.preventDefault();
    const { error } = await supabase
      .from('assets')
      .insert([{ name, location, category }]);

    if (!error) {
      setName('');
      setLocation('');
      setShowForm(false);
      fetchData();
    } else {
      alert("Error adding asset!");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const baseUrl = window.location.origin;

 return (
  <div className="flex min-h-screen bg-gray-950 text-white">
    {/* Sidebar */}
    <div className="w-64 border-r border-white/10 p-6 flex flex-col">
      <h1 className="text-xl font-bold mb-10 text-cyan-400">MaintainIQ</h1>
      <nav className="flex flex-col gap-4">
        <button onClick={() => setActiveTab('assets')} className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5">
          <Server size={20} /> Active Assets
        </button>
        <button onClick={() => setActiveTab('issues')} className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5">
          <Tags size={20} /> Tickets ({issues.length})
        </button>
        <button className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 text-red-400 mt-auto" onClick={handleLogout}>
          <LogOut size={20} /> Logout
        </button>
      </nav>
    </div>

    {/* Main Content */}
    <div className="flex-1 p-8">
      {/* Yahan wahi code aayega jo pehle content mein tha */}
    </div>
  </div>
)};