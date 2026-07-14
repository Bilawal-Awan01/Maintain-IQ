import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../Lib/supabase';
import { AlertTriangle, MapPin, Tag, Camera, CheckCircle } from 'lucide-react';

export default function PublicReport() {
  const { id } = useParams(); // URL se asset ka ID nikalne ke liye
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // 1. Fetch Asset Details when someone scans the QR
  useEffect(() => {
    const fetchAsset = async () => {
      // .single() ko hata kar .maybeSingle() lagaya
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .eq('id', id)
        .maybeSingle(); 

      if (error) {
        setError('Database error: ' + error.message);
      } else if (!data) {
        // Agar data na mile toh exact ID screen par dikhayein
        setError('Asset nahi mila! System mein ye ID check karein: ' + id);
      } else {
        setAsset(data);
      }
      setLoading(false);
    };

    if (id) fetchAsset();
  }, [id]);
  // 2. Handle Issue Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    let imageUrl = null;

    try {
      // Agar user ne tasweer (Evidence) upload ki hai
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${id}/${fileName}`; // Folder by asset ID

        // Supabase 'Evidence' bucket mein upload karein
        const { error: uploadError } = await supabase.storage
          .from('Evidence')
          .upload(filePath, imageFile);

        if (uploadError) throw uploadError;

        // Upload ke baad public URL nikalain
        const { data: publicUrlData } = supabase.storage
          .from('Evidence')
          .getPublicUrl(filePath);
        
        imageUrl = publicUrlData.publicUrl;
      }

      // Ab database ke 'issues' table mein record save karein
      const { error: insertError } = await supabase
        .from('issues')
        .insert([{
          asset_id: id,
          title,
          description,
          image_url: imageUrl
        }]);

      if (insertError) throw insertError;

      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert('Error submitting report: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-950 flex justify-center items-center text-cyan-400 animate-pulse">Scanning Asset Details...</div>;
  
  if (error) return <div className="min-h-screen bg-gray-950 flex justify-center items-center text-red-500 font-bold">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans flex flex-col items-center py-10 px-4 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-cyan-600/20 blur-[100px] z-0"></div>
      <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-fuchsia-600/20 blur-[100px] z-0"></div>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Maintain<span className="text-cyan-400">IQ</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">Public Issue Reporting Portal</p>
        </div>

        {/* Asset Info Card */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl mb-6 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <Tag className="text-fuchsia-400" size={20} />
            <h2 className="text-xl font-bold text-white">{asset.name}</h2>
          </div>
          <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
            <MapPin size={16} /> {asset.location}
          </div>
          <div className="inline-block mt-3 text-[10px] uppercase tracking-widest text-cyan-400 font-bold bg-cyan-500/10 px-2 py-1 rounded-full border border-cyan-500/20">
            {asset.category}
          </div>
        </div>

        {/* Success Message or Form */}
        {submitted ? (
          <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-8 backdrop-blur-xl text-center shadow-[0_0_20px_rgba(34,197,94,0.2)]">
            <CheckCircle className="mx-auto text-green-400 mb-4" size={48} />
            <h3 className="text-xl font-bold text-white mb-2">Issue Reported!</h3>
            <p className="text-sm text-gray-400">Thank you for helping us maintain our facilities. The technical team has been notified.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-lg">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-6 border-b border-white/10 pb-3">
              <AlertTriangle className="text-yellow-400" size={18} /> Report a Problem
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-gray-400 mb-2">Issue Title</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. AC is leaking water" className="w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 text-white focus:border-cyan-400 focus:outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-gray-400 mb-2">Details</label>
                <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows="3" placeholder="Please describe what is wrong..." className="w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 text-white focus:border-cyan-400 focus:outline-none resize-none"></textarea>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-gray-400 mb-2">Upload Evidence (Photo)</label>
                <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 bg-black/20 px-4 py-4 text-gray-400 hover:border-cyan-400 hover:text-cyan-400 transition-colors">
                  <Camera size={20} />
                  <span className="text-sm">{imageFile ? imageFile.name : 'Tap to take photo'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files[0])} />
                </label>
              </div>

              <button type="submit" disabled={submitting} className="w-full mt-4 rounded-lg bg-cyan-500 px-4 py-3 text-sm font-bold text-gray-900 shadow-[0_0_15px_rgba(34,211,238,0.4)] transition-all hover:bg-cyan-400 disabled:opacity-50">
                {submitting ? 'SUBMITTING...' : 'SUBMIT REPORT'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}