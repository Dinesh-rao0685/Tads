import React from 'react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-hidden">
      
      {/* 🔮 बैकग्राउंड एम्बिएंट ग्लो (डार्क मोड में गहराई देने के लिए) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[300px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none hidden dark:block"></div>

      {/* 🌐 नैवबार */}
      <header className="max-w-7xl w-full mx-auto px-6 py-5 flex justify-between items-center relative z-10">
        <h1 className="text-xl font-black tracking-widest bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
          📢 TRANSITADS
        </h1>
        <button 
          onClick={() => navigate('/login')} 
          className="bg-gray-950 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-950 text-sm font-semibold px-6 py-2.5 rounded-full shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
        >
          Sign In
        </button>
      </header>

      {/* 🚀 मेन हीरो सेक्शन */}
      <main className="max-w-4xl w-full mx-auto px-4 text-center my-auto py-16 relative z-10 flex flex-col items-center">
        
        {/* एनिमेटेड पल्सिंग बैज */}
        <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-bold px-4 py-1.5 rounded-full mb-6 uppercase tracking-wider animate-pulse">
          ⚡ Next-Gen Transit Marketing
        </div>

        <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-6 leading-tight max-w-3xl">
          Earning While Driving. <br />
          <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
            Advertising While Growing.
          </span>
        </h2>
        
        <p className="text-lg md:text-xl max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
          “India’s most trusted transit advertising platform. Turn your auto into an earning machine or take your brand to every street.”
        </p>

        {/* 🎴 कार्ड्स कंटेनर (Uses Global .app-card) */}
        <div className="grid md:grid-cols-2 gap-6 w-full max-w-2xl mx-auto">
          
          {/* 🚗 ड्राइवर कार्ड */}
          <div 
            onClick={() => navigate('/register/driver')} 
            className="app-card p-8 group cursor-pointer text-center transform hover:-translate-y-2 hover:border-blue-500 dark:hover:border-blue-500/50"
          >
            <div className="text-5xl mb-4 transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 inline-block">
              🚗
            </div>
            <h3 className="text-xl font-bold mb-2 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
              Register as Driver
            </h3>
            <p className="text-sm leading-relaxed">
              “Put advertisements on your vehicle and start earning a fixed extra income every month.”
            </p>
            <div className="mt-5 text-sm font-bold text-blue-600 dark:text-blue-400 flex items-center justify-center gap-1 opacity-80 group-hover:opacity-100 transition-all">
              Join as Partner <span className="transform group-hover:translate-x-1 transition-transform">&rarr;</span>
            </div>
          </div>

          {/* 🏢 कंपनी कार्ड */}
          <div 
            onClick={() => navigate('/register/company')} 
            className="app-card p-8 group cursor-pointer text-center transform hover:-translate-y-2 hover:border-purple-500 dark:hover:border-purple-500/50"
          >
            <div className="text-5xl mb-4 transform group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 inline-block">
              🏢
            </div>
            <h3 className="text-xl font-bold mb-2 transition-colors group-hover:text-purple-600 dark:group-hover:text-purple-400">
              Register as Company
            </h3>
            <p className="text-sm leading-relaxed">
              “Launch your advertisement across thousands of autos and vehicles in the city and boost your brand value.”
            </p>
            <div className="mt-5 text-sm font-bold text-purple-600 dark:text-purple-400 flex items-center justify-center gap-1 opacity-80 group-hover:opacity-100 transition-all">
              Start Campaign <span className="transform group-hover:translate-x-1 transition-transform">&rarr;</span>
            </div>
          </div>

        </div>
      </main>

      {/* फ़ुटर */}
      <footer className="text-center py-6 text-xs font-medium border-t border-gray-200/50 dark:border-white/5 relative z-10">
        &copy; 2026 TransitAds Marketplace. Built for Scale.
      </footer>
    </div>
  );
};

export default Landing;