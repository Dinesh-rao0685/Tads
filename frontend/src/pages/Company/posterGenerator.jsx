import React, { useState } from "react";
import API from "../../api/axios";
import { toast } from "react-hot-toast";

const PosterGenerator = () => {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState("");

  const suggestions = [
    "Minimalist sports car wrap, neon blue geometry lines, dark background, corporate style.",
    "Futuristic electric delivery van advertisement banner, eco-friendly green leaf theme, cinematic lighting.",
    "Bold and vibrant energy drink wrap design, splash effect, modern typography layout."
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return toast.error("Please enter a creative prompt!");
    
    setLoading(true);
    setGeneratedImage("");
    try {
      const response = await API.post("/auth/company/generate-poster", { prompt }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });

      if (response.data.success) {
        setGeneratedImage(response.data.imageUrl);
        // ✨ इमेज जनरेट होते ही इनपुट बॉक्स क्लियर (खाली) हो जाएगा
        setPrompt(""); 
        toast.success("AI Poster Generated Successfully! 🎨");
      }
    } catch (error) {
      console.error(error);
      toast.error("AI Server busy or token expired. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 📥 डाउनलोड और स्क्रीन रीसेट करने का हैंडलर
  const handleDownloadAndReset = () => {
    if (!generatedImage) return;

    // ब्राउज़र में डाउनलोड ट्रिगर करने के लिए एक नकली एंकर टैग बनाना
    const link = document.createElement("a");
    link.href = generatedImage;
    link.download = `ai-poster-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 🔄 डाउनलोड होते ही इमेज को स्क्रीन से हटाना (Reset State)
    setGeneratedImage("");
    toast.success("Poster Downloaded & Studio Reset! 🚀");
  };

  return (
    // 🌍 डायनेमिक कंटेनर: लाइट में वाइट, डार्क में जिंक-950
    <div className="p-8 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl dark:shadow-2xl max-w-full mx-auto transition-all duration-300">
      
      {/* ✨ हेडर सेक्शन */}
      <div className="flex flex-col items-center text-center gap-2 mb-6">
        <div className="p-2.5 bg-blue-50 dark:bg-zinc-900 text-blue-600 dark:text-zinc-100 rounded-xl animate-pulse border border-transparent dark:border-zinc-800">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 21l-.813-5.096L3 15l5.096-.813L9 9l.813 5.096L15 15l-5.188.904zM19.006 4.905L18 9l-.905-4.095L13 4l4.095-.905L18 1l.905 4.095L23 4l-3.994.905z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-gray-800 dark:text-zinc-100 tracking-tight">AI Campaign Poster Generator</h2>
          <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1">Create high-converting transit ads instantly with artificial intelligence</p>
        </div>
      </div>

      {/* 📝 इनपुट एरिया */}
      <div className="space-y-4">
        <div className="relative">
          <textarea
            className="w-full p-4 bg-gray-50 dark:bg-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-zinc-700 focus:border-blue-500 dark:focus:border-zinc-600 text-sm text-gray-700 dark:text-zinc-100 transition-all duration-200 resize-none placeholder-gray-400 dark:placeholder-zinc-600"
            rows="4"
            placeholder="Describe your vision (e.g., A sleek, modern food delivery truck advertisement wrap with floating fresh ingredients...)"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </div>

        {/* 💡 सुझाये गए प्रॉम्प्ट्स के चिप्स */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider text-left">Try these ideas:</p>
          <div className="flex flex-col gap-2">
            {suggestions.map((suggest, index) => (
              <button
                key={index}
                onClick={() => setPrompt(suggest)}
                className="text-left text-xs bg-white dark:bg-zinc-900/30 hover:bg-gray-50 dark:hover:bg-zinc-900 text-gray-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-zinc-200 border border-gray-200 dark:border-zinc-900 hover:border-gray-300 dark:hover:border-zinc-800 p-2.5 rounded-lg transition-all duration-200 truncate"
              >
                💡 {suggest}
              </button>
            ))}
          </div>
        </div>
        
        {/* 🚀 जेनरेट बटन */}
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full bg-blue-500 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-bold py-3 px-4 rounded-xl shadow-lg active:scale-[0.99] hover:scale-[1.01] disabled:bg-gray-200 dark:disabled:bg-zinc-800 disabled:text-gray-400 dark:disabled:text-zinc-600 disabled:scale-100 disabled:shadow-none transition-all duration-200 text-sm flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-current" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>AI is brewing your magic... 🎨</span>
            </>
          ) : (
            <>
              <span>Generate Studio Quality Poster</span>
              <span>⚡</span>
            </>
          )}
        </button>
      </div>

      <hr className="my-6 border-gray-100 dark:border-zinc-900" />

      {/* 🎬 एनिमेटेड आउटपुट बॉक्स */}
      <div className="relative">
        
        {/* ⏳ 1. हाइब्रिड एनिमेटेड स्केलेटन लोडर */}
        {loading && (
          <div className="border border-gray-200 dark:border-zinc-900 rounded-xl p-4 bg-gray-50/50 dark:bg-zinc-900/20 space-y-4 animate-pulse">
            <div className="w-full bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900 h-72 rounded-lg relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.5s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/20 dark:before:via-zinc-700/20 before:to-transparent"></div>
            <div className="h-4 bg-gray-200 dark:bg-zinc-900 rounded w-1/3 mx-auto"></div>
          </div>
        )}

        {/* 🖼️ 2. जनरेटेड इमेज और डाउनलोड बटन */}
        {generatedImage && !loading && (
          <div className="bg-gray-50 dark:bg-zinc-900/40 border border-gray-200 dark:border-zinc-900 p-4 rounded-xl text-center shadow-inner transition-all duration-500 scale-100 opacity-100 transform motion-safe:animate-[fadeIn_0.5s_ease-out]">
            <p className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-widest mb-3">AI Masterpiece Ready</p>
            
            <div className="relative group overflow-hidden rounded-lg border border-gray-200 dark:border-zinc-800 mb-4 bg-gray-100 dark:bg-zinc-950">
              <img 
                src={generatedImage} 
                alt="AI Generated Campaign" 
                className="w-full max-h-80 object-contain rounded-lg transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 dark:bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <p className="text-white dark:text-zinc-300 text-xs font-medium tracking-wide px-3 py-1.5 bg-black/60 dark:bg-zinc-900/90 rounded-full backdrop-blur-sm border border-transparent dark:border-zinc-800">Ready to Save 💾</p>
              </div>
            </div>

            {/* 📥 डाउनलोड बटन विद क्लिक एंड रीसेट एनिमेशन */}
            <button
              onClick={handleDownloadAndReset}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold py-2.5 px-4 rounded-xl transition-all duration-200 active:scale-[0.98] hover:scale-[1.005] flex items-center justify-center gap-2 shadow-md shadow-emerald-600/10"
            >
              <span>Download & Clear Studio</span>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 animate-bounce">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
            </button>
          </div>
        )}
        
        {/* 💤 3. एम्प्टी स्टेट */}
        {!generatedImage && !loading && (
          <div className="border border-dashed border-gray-200 dark:border-zinc-900 rounded-xl p-8 text-center text-gray-400 dark:text-zinc-500 bg-gray-50/50 dark:bg-zinc-900/10">
            <p className="text-sm">Your AI masterpiece will appear here</p>
            <p className="text-xs text-gray-300 dark:text-zinc-600 mt-1">Write a prompt above to unlock the magic</p>
          </div>
        )}

      </div>
    </div>
  );
};

export default PosterGenerator;