import React, { useState, useEffect, useMemo } from 'react';
import { ParsedReport } from '../types';
import { X, ChevronRight, ChevronLeft, Music, MessageCircle, Film, Sparkles, Share2 } from 'lucide-react';

interface Props {
  data: ParsedReport;
  onClose: () => void;
}

const WrappedView: React.FC<Props> = ({ data, onClose }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // --- Statistics Logic ---
  const mainUserName = data.mainUser.name;
  
  // 1. Top Friend (excluding main user)
  const topFriend = useMemo(() => {
    return data.aggregatedParticipants
      .filter(p => p.name !== mainUserName)
      .sort((a, b) => b.totalMessages - a.totalMessages)[0];
  }, [data, mainUserName]);

  // 2. Chat Personality
  const personality = useMemo(() => {
    const totalReels = data.global.reelsSent;
    const totalAudio = data.global.audioDuration; // in seconds
    const totalMessages = data.global.totalMessages;
    
    if (totalAudio > 3600 * 5) return { title: "The Podcast Network", desc: "You prefer talking over typing.", icon: Music };
    if (totalReels > totalMessages * 0.1) return { title: "The Reel Addicts", desc: "Your love language is meme sharing.", icon: Film };
    if (data.global.avgWordsPerMsg > 20) return { title: "The Novelists", desc: "Why say it in 5 words when 50 will do?", icon: MessageCircle };
    return { title: "The Power Texters", desc: "Pure, unadulterated speed typing.", icon: Sparkles };
  }, [data]);

  // 3. Audio Stats
  const audioHours = (data.global.audioDuration / 3600).toFixed(1);

  const slides = [
    // Slide 0: Intro
    {
      bg: "bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500",
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center p-6 animate-in fade-in zoom-in duration-700">
          <Sparkles className="w-20 h-20 text-yellow-300 mb-6 animate-pulse" />
          <h1 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tight drop-shadow-md">
            Your Chat<br/>Wrapped
          </h1>
          <p className="text-xl text-white/90 font-medium">Ready to see your highlights?</p>
        </div>
      )
    },
    // Slide 1: Total Volume
    {
      bg: "bg-gradient-to-tr from-emerald-500 via-teal-600 to-cyan-600",
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center p-6">
          <h2 className="text-2xl md:text-3xl font-bold text-white/80 mb-8 uppercase tracking-widest">The Numbers</h2>
          <div className="scale-125 transform transition-transform duration-500">
            <p className="text-white/90 text-xl mb-2">Together, you sent</p>
            <h1 className="text-6xl md:text-8xl font-black text-white mb-2 drop-shadow-lg">
              {new Intl.NumberFormat('en-US', { notation: "compact", compactDisplay: "short" }).format(data.global.totalMessages)}
            </h1>
            <p className="text-white text-2xl font-bold">Messages</p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-8 text-white/90">
             <div>
               <p className="text-sm uppercase font-semibold opacity-75">Words Typed</p>
               <p className="text-2xl font-bold">{new Intl.NumberFormat('en-US', { notation: "compact" }).format(data.global.totalWords)}</p>
             </div>
             <div>
               <p className="text-sm uppercase font-semibold opacity-75">Convos</p>
               <p className="text-2xl font-bold">{data.global.totalConversations}</p>
             </div>
          </div>
        </div>
      )
    },
    // Slide 2: Top Friend
    {
      bg: "bg-gradient-to-bl from-orange-500 via-red-500 to-pink-600",
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center p-6">
          <p className="text-2xl font-bold text-white/90 mb-8">One person stood out...</p>
          {topFriend ? (
             <div className="relative">
                <div className="w-48 h-48 rounded-full bg-white text-brand-600 flex items-center justify-center text-6xl font-bold shadow-2xl mx-auto mb-8 border-8 border-white/20">
                  {topFriend.name.charAt(0).toUpperCase()}
                </div>
                <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-yellow-900 px-4 py-1 rounded-full font-bold text-sm shadow-lg">
                  #1 MVP
                </div>
             </div>
          ) : (
             <div className="text-white text-xl">Not enough data</div>
          )}
          <h1 className="text-4xl md:text-5xl font-black text-white mb-2">{topFriend?.name}</h1>
          <p className="text-white/80 text-lg">
            contributed <span className="font-bold text-white">{topFriend?.totalMessages.toLocaleString()}</span> messages
          </p>
        </div>
      )
    },
    // Slide 3: The Personality
    {
      bg: "bg-slate-900",
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center p-6 relative overflow-hidden">
          {/* Animated Background blobs */}
          <div className="absolute top-0 left-0 w-full h-full">
             <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
             <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-yellow-600 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
             <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>
          </div>

          <div className="relative z-10">
            <p className="text-xl font-medium text-white/70 mb-6 uppercase tracking-widest">Your Chat Vibe</p>
            <personality.icon className="w-24 h-24 text-white mx-auto mb-6" />
            <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-4">
              {personality.title}
            </h1>
            <p className="text-xl text-slate-300 max-w-md mx-auto">{personality.desc}</p>
          </div>
        </div>
      )
    },
    // Slide 4: Audio Stats
    {
      bg: "bg-gradient-to-br from-blue-600 to-indigo-900",
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center p-6">
          <Music className="w-16 h-16 text-blue-300 mb-8 animate-bounce" />
          <h2 className="text-3xl font-bold text-white mb-4">You talked... a lot.</h2>
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
             <h1 className="text-6xl font-black text-white mb-2">{audioHours}</h1>
             <p className="text-xl text-blue-200 uppercase font-bold tracking-widest">Hours</p>
          </div>
          <p className="mt-8 text-white/80 text-lg max-w-md">
            That's enough time to listen to "Bohemian Rhapsody" about {Math.floor(data.global.audioDuration / 355)} times.
          </p>
        </div>
      )
    },
    // Slide 5: Emoji
    {
      bg: "bg-[#F7C948]", // Yellowish
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center p-6 text-slate-900">
          <p className="text-2xl font-bold mb-12 uppercase tracking-widest opacity-70">Top Reaction</p>
          <div className="text-[120px] md:text-[180px] leading-none mb-8 filter drop-shadow-2xl hover:scale-110 transition-transform cursor-pointer">
            {data.global.topEmoji.split(' ')[0]}
          </div>
          <p className="text-3xl font-black">It's a mood.</p>
        </div>
      )
    },
    // Slide 6: Summary
    {
      bg: "bg-slate-950",
      content: (
        <div className="flex flex-col items-center justify-center h-full text-center p-6">
           <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl max-w-sm w-full relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500"></div>
              
              <h2 className="text-2xl font-black text-white mb-6 uppercase tracking-wider">All-Time Recap</h2>
              
              <div className="space-y-6 text-left">
                 <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Total Messages</span>
                    <span className="text-white font-bold">{new Intl.NumberFormat('en-US', { notation: "compact" }).format(data.global.totalMessages)}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Top Friend</span>
                    <span className="text-white font-bold">{topFriend?.name.substring(0, 15)}</span>
                 </div>
                 <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Vibe</span>
                    <span className="text-white font-bold">{personality.title}</span>
                 </div>
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Audio</span>
                    <span className="text-white font-bold">{audioHours}h</span>
                 </div>
              </div>

              <div className="mt-8 pt-6 flex justify-center">
                 <div className="bg-gradient-to-r from-pink-500 to-orange-500 p-1 rounded-lg">
                    <div className="bg-slate-900 px-4 py-2 rounded text-white text-xs font-bold uppercase tracking-widest">
                       InstaStats
                    </div>
                 </div>
              </div>
           </div>

           <button 
             onClick={onClose}
             className="mt-8 flex items-center gap-2 text-white/50 hover:text-white transition-colors"
           >
             <X className="w-5 h-5" /> Close Wrapped
           </button>
        </div>
      )
    }
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlide]);

  const current = slides[currentSlide];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      {/* Container with aspect ratio similar to phone for aesthetic, or full screen */}
      <div className={`w-full h-full md:max-w-md md:h-[90vh] md:rounded-3xl relative overflow-hidden shadow-2xl transition-colors duration-700 ${current.bg}`}>
        
        {/* Progress Bars */}
        <div className="absolute top-4 left-0 w-full px-4 flex gap-1 z-20">
          {slides.map((_, idx) => (
             <div key={idx} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-white transition-all duration-300 ease-linear ${
                    idx < currentSlide ? 'w-full' : idx === currentSlide ? 'w-full animate-progress' : 'w-0'
                  }`} 
                />
             </div>
          ))}
        </div>

        {/* Controls Overlay */}
        <div className="absolute inset-0 z-10 flex">
           <div className="w-1/3 h-full" onClick={handlePrev}></div>
           <div className="w-2/3 h-full" onClick={handleNext}></div>
        </div>

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-8 right-6 z-30 text-white/70 hover:text-white"
        >
          <X className="w-8 h-8 drop-shadow-md" />
        </button>

        {/* Content */}
        <div className="h-full w-full relative z-0 pointer-events-none select-none">
           {current.content}
        </div>

      </div>
    </div>
  );
};

export default WrappedView;