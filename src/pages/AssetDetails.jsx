import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../Lib/supabase';
import { AlertTriangle, ArrowLeft } from 'lucide-react';

export default function AssetDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null); // 👈 New State for Image
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAsset();
  }, [id]);

  const fetchAsset = async () => {
    const { data } = await supabase.from('assets').select('*').eq('id', id).single();
    if (data) setAsset(data);
  };

  const handleReportIssue = async (e) => {
    e.preventDefault();
    setLoading(true);
    let imageUrl = null;

    try {
      console.log("Selected Image File Status:", imageFile); // 👈 Yeh test karega ke photo select hui ya nahi

      // 1. Image Upload Logic (using 'Evidence' bucket)
      if (imageFile) {
        console.log("Starting upload process for:", imageFile.name);
        
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`; // More secure file name
        const filePath = `user-reports/${fileName}`;

        // Supabase bucket mein upload request
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('Evidence')
          .upload(filePath, imageFile, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error("Supabase Storage Upload Error Details:", uploadError);
          alert("Storage Upload Failed: " + uploadError.message);
        } else {
          console.log("Upload successful! File path:", uploadData.path);
          
          // Public URL generate karna
          const { data } = supabase.storage.from('Evidence').getPublicUrl(filePath);
          imageUrl = data.publicUrl;
          console.log("Generated Public URL:", imageUrl); // 👈 Agar yahan URL print ho gaya toh database mein lazmi jayega
        }
      } else {
        console.log("No image was selected by the user.");
      }

      // 2. Insert Issue into Database
      console.log("Inserting into database with image URL:", imageUrl);
      
      const { error } = await supabase.from('issues').insert([
        { 
          title, 
          description, 
          asset_id: id, 
          status: 'Open', 
          user_image: imageUrl // 👈 exact database column mapping
        }
      ]);

      if (!error) {
        alert("Issue Reported Successfully!");
        setTitle('');
        setDescription('');
        setImageFile(null);
        
        // Form input field ko reset karne ke liye
        const fileInput = document.getElementById('user-image-input');
        if (fileInput) fileInput.value = '';
      } else {
        console.error("Database Insert Error:", error);
        alert("Database Error: " + error.message);
      }
    } catch (err) {
      console.error("Catch Block Error:", err);
    } finally {
      setLoading(false);
    }
  };
  if (!asset) return <div className="text-white p-10">Loading Asset Details...</div>;

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6 flex items-center justify-center">
      <div className="bg-gray-900 border border-white/10 p-8 rounded-2xl w-full max-w-lg">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 text-sm">
          <ArrowLeft size={16} /> Back
        </button>

        <h1 className="text-2xl font-bold text-cyan-400 mb-2">Report Issue for {asset.name}</h1>
        <p className="text-gray-400 text-sm mb-6">Location: {asset.location} • Tag: {asset.tag_number}</p>

        <form onSubmit={handleReportIssue} className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Issue Title</label>
            <input required type="text" placeholder="e.g. AC not cooling" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-cyan-500" />
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Description</label>
            <textarea required rows="4" placeholder="Describe the problem in detail..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-cyan-500" />
          </div>

          {/* 👉 Image Upload Input Field */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">Upload Photo of the Issue (Optional)</label>
            <input 
              type="file" 
              accept="image/*" 
              onChange={(e) => setImageFile(e.target.files[0])} 
              className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-white outline-none text-sm file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-cyan-500 file:text-gray-900 hover:file:bg-cyan-400" 
            />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-red-500 text-white font-bold p-3 rounded-lg hover:bg-red-400 transition-all flex items-center justify-center gap-2">
            <AlertTriangle size={18} /> {loading ? "Submitting..." : "Report Issue / Complain"}
          </button>
        </form>
      </div>
    </div>
  );
}