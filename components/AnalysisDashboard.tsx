import React, { useState, useMemo } from 'react';
import { ParsedReport, ParticipantStats } from '../types';
import { 
  MessageCircle, Type, Smile, Heart, Image as ImageIcon, 
  Mic, Film, Users, Trophy, Ban, BarChart3, List, PieChart as PieIcon,
  ArrowUpDown, Filter, Settings2, Download, Sparkles
} from 'lucide-react';
import StatsCard from './StatsCard';
import WrappedView from './WrappedView';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis, AreaChart, Area
} from 'recharts';

interface Props {
  data: ParsedReport;
  onReset: () => void;
}

const COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1'];

type ChartMetric = 'totalMessages' | 'totalWords' | 'avgWordsPerMsg' | 'reactions' | 'postsSent' | 'reelsSent' | 'audioDuration' | 'Photo' | 'Video' | 'Gif';

const METRIC_LABELS: Record<ChartMetric, string> = {
  totalMessages: 'Total Messages',
  totalWords: 'Total Words',
  avgWordsPerMsg: 'Avg Words/Msg',
  reactions: 'Reactions Sent',
  postsSent: 'Posts Shared',
  reelsSent: 'Reels Shared',
  audioDuration: 'Audio Duration (sec)',
  Photo: 'Photos Sent',
  Video: 'Videos Sent',
  Gif: 'GIFs Sent',
};

const AnalysisDashboard: React.FC<Props> = ({ data, onReset }) => {
  const [excludeMainUser, setExcludeMainUser] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'charts' | 'leaderboard'>('overview');
  const [showWrapped, setShowWrapped] = useState(false);
  const [sortField, setSortField] = useState<keyof ParticipantStats>('totalMessages');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [overviewMetric, setOverviewMetric] = useState<'messages' | 'audio'>('messages');

  // Custom Chart State
  const [customChartX, setCustomChartX] = useState<'name'>('name');
  const [customChartY, setCustomChartY] = useState<ChartMetric>('totalMessages');
  const [customChartType, setCustomChartType] = useState<'bar' | 'area'>('bar');

  const mainUserName = data.mainUser.name;

  // Filtered Data Logic
  const filteredParticipants = useMemo(() => {
    let list = data.aggregatedParticipants;
    if (excludeMainUser) {
      list = list.filter(p => p.name !== mainUserName);
    }
    return list;
  }, [data.aggregatedParticipants, excludeMainUser, mainUserName]);

  const sortedParticipants = useMemo(() => {
    return [...filteredParticipants].sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }
      // String comparison
      return sortDirection === 'asc' 
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [filteredParticipants, sortField, sortDirection]);

  const topParticipant = filteredParticipants.length > 0 ? filteredParticipants.reduce((prev, current) => (prev.totalMessages > current.totalMessages) ? prev : current) : null;

  // Chart Data Preparation
  const chartData = useMemo(() => {
    return filteredParticipants.slice(0, 15).map(p => ({
      name: p.name.length > 12 ? p.name.substring(0, 12) + '...' : p.name,
      full_name: p.name,
      totalMessages: p.totalMessages,
      totalWords: p.totalWords,
      avgWordsPerMsg: p.avgWordsPerMsg,
      reactions: p.reactions,
      postsSent: p.postsSent,
      reelsSent: p.reelsSent,
      audioDuration: p.audioDuration,
      audioDurationMinutes: parseFloat((p.audioDuration / 60).toFixed(1)),
      Photo: p.attachments.Photo,
      Video: p.attachments.Video,
      Gif: p.attachments.Gif
    }));
  }, [filteredParticipants]);

  // Sort chart data for audio if needed, otherwise default is messages
  const overviewChartData = useMemo(() => {
    if (overviewMetric === 'messages') return chartData;
    return [...chartData].sort((a, b) => b.audioDuration - a.audioDuration);
  }, [chartData, overviewMetric]);

  const attachmentData = useMemo(() => {
    const totals = { Photo: 0, Audio: 0, Reel: 0, Gif: 0, Video: 0 };
    filteredParticipants.forEach(p => {
      totals.Photo += p.attachments.Photo;
      totals.Audio += p.attachments.Audio;
      totals.Reel += p.attachments.Reel;
      totals.Gif += p.attachments.Gif;
      totals.Video += p.attachments.Video;
    });
    return Object.entries(totals)
        .filter(([, val]) => val > 0)
        .map(([name, value]) => ({ name, value }));
  }, [filteredParticipants]);

  const hallOfFame = useMemo(() => {
    if (filteredParticipants.length === 0) return null;
    const audio = [...filteredParticipants].sort((a, b) => b.audioDuration - a.audioDuration)[0];
    const reels = [...filteredParticipants].sort((a, b) => b.reelsSent - a.reelsSent)[0];
    const reactions = [...filteredParticipants].sort((a, b) => b.reactions - a.reactions)[0];
    return { audio, reels, reactions };
  }, [filteredParticipants]);

  const formatNumber = (num: number) => new Intl.NumberFormat('fr-FR').format(num);
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes} min`;
  };

  const handleSort = (field: keyof ParticipantStats) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700">
          <p className="font-bold text-slate-800 dark:text-white mb-2">{label}</p>
          {payload.map((p: any, idx: number) => (
            <p key={idx} className="text-sm font-medium" style={{ color: p.color }}>
              {p.name}: {typeof p.value === 'number' ? formatNumber(p.value) : p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-bg transition-colors duration-300">
      
      {/* WRAPPED VIEW OVERLAY */}
      {showWrapped && <WrappedView data={data} onClose={() => setShowWrapped(false)} />}

      {/* Header */}
      <header className="bg-white/80 dark:bg-dark-card/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-brand-600 to-brand-400 text-white p-2.5 rounded-xl shadow-lg shadow-brand-500/20">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">InstaStats</h1>
              <div className="flex items-center gap-2">
                 <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  {mainUserName}
                 </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             {/* Wrapped Button */}
             <button 
               onClick={() => setShowWrapped(true)}
               className="group relative px-5 py-2 rounded-xl bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all hover:scale-105 overflow-hidden"
             >
               <span className="relative z-10 flex items-center gap-2">
                 <Sparkles className="w-4 h-4 animate-pulse" />
                 Play Wrapped
               </span>
               <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity"></div>
             </button>

            <div className="flex items-center bg-slate-100 dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
              {['overview', 'charts', 'leaderboard'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 capitalize flex items-center gap-2
                    ${activeTab === tab 
                      ? 'bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'}`}
                >
                  {tab === 'overview' && <BarChart3 className="w-4 h-4" />}
                  {tab === 'charts' && <PieIcon className="w-4 h-4" />}
                  {tab === 'leaderboard' && <List className="w-4 h-4" />}
                  {tab}
                </button>
              ))}
            </div>

            <button onClick={onReset} className="text-sm px-4 py-2 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium transition-colors">
              New File
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
        
        {/* Global Controls */}
        <div className="mb-8 flex justify-end">
           <label className="flex items-center cursor-pointer select-none bg-white dark:bg-dark-card px-4 py-2 rounded-full shadow-sm border border-slate-200 dark:border-slate-700 hover:border-brand-300 dark:hover:border-brand-700 transition-colors">
            <div className="relative">
              <input 
                type="checkbox" 
                className="sr-only" 
                checked={excludeMainUser} 
                onChange={() => setExcludeMainUser(!excludeMainUser)} 
              />
              <div className={`block w-10 h-6 rounded-full transition-colors ${excludeMainUser ? 'bg-brand-500' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
              <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${excludeMainUser ? 'transform translate-x-4' : ''}`}></div>
            </div>
            <div className="ml-3 text-slate-700 dark:text-slate-300 font-medium text-sm flex items-center gap-2">
              <Ban className="w-4 h-4 text-red-500" />
              Exclude Own Data
            </div>
          </label>
        </div>

        {/* --- OVERVIEW TAB --- */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard 
                title="Total Messages" 
                value={formatNumber(data.global.totalMessages)} 
                subtitle={`${formatNumber(data.global.totalConversations)} conversations`}
                icon={MessageCircle} 
                gradient="from-blue-500 to-cyan-500"
              />
              <StatsCard 
                title="Total Words" 
                value={formatNumber(data.global.totalWords)}
                subtitle={`~${data.global.avgWordsPerMsg} words/msg`}
                icon={Type} 
                gradient="from-emerald-500 to-teal-500"
              />
              <StatsCard 
                title="Top Emoji" 
                value={data.global.topEmoji}
                subtitle="Most frequent vibe"
                icon={Smile} 
                gradient="from-yellow-400 to-orange-500"
              />
              <StatsCard 
                title="MVP (Most Active)" 
                value={topParticipant?.name || "N/A"}
                subtitle={`${formatNumber(topParticipant?.totalMessages || 0)} messages sent`}
                icon={Trophy} 
                gradient="from-purple-500 to-indigo-600"
              />
            </div>

            {/* Main Interactive Charts Row */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* Top Contributors Chart (Replaces Scatter) */}
              <div className="xl:col-span-2 bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">Top Contributors</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Most active participants by volume</p>
                  </div>
                  <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                    <button 
                      onClick={() => setOverviewMetric('messages')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${overviewMetric === 'messages' ? 'bg-white dark:bg-slate-700 shadow text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400'}`}
                    >
                      Messages
                    </button>
                    <button 
                      onClick={() => setOverviewMetric('audio')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${overviewMetric === 'audio' ? 'bg-white dark:bg-slate-700 shadow text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400'}`}
                    >
                      Audio Time
                    </button>
                  </div>
                </div>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overviewChartData.slice(0, 10)} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                       <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" opacity={0.1} />
                       <XAxis type="number" hide />
                       <YAxis dataKey="name" type="category" width={100} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                       <RechartsTooltip cursor={{ fill: 'transparent' }} content={<CustomTooltip />} />
                       <Bar 
                         dataKey={overviewMetric === 'messages' ? 'totalMessages' : 'audioDurationMinutes'} 
                         fill={overviewMetric === 'messages' ? '#0ea5e9' : '#10b981'} 
                         radius={[0, 4, 4, 0]} 
                         barSize={24}
                         name={overviewMetric === 'messages' ? 'Messages' : 'Minutes'}
                       />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Attachments Donut */}
              <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Media Distribution</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">What type of content is shared?</p>
                <div className="flex-1 min-h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={attachmentData}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={110}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {attachmentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }} itemStyle={{ color: '#fff' }} />
                      <Legend verticalAlign="bottom" height={36} wrapperStyle={{ color: '#94a3b8' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Hall of Fame / Statistics Row */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                   <div className="flex justify-between items-start mb-4">
                     <div>
                       <p className="text-indigo-100 font-medium text-sm">Mic Drop Award 🎤</p>
                       <h4 className="text-2xl font-bold mt-1">{hallOfFame?.audio.name}</h4>
                     </div>
                     <Mic className="w-8 h-8 text-indigo-200 opacity-50" />
                   </div>
                   <p className="text-indigo-100 text-sm">
                     Spoke for <span className="font-bold text-white">{formatTime(hallOfFame?.audio.audioDuration || 0)}</span>
                   </p>
                </div>

                <div className="bg-gradient-to-br from-pink-500 to-rose-500 rounded-2xl p-6 text-white shadow-lg">
                   <div className="flex justify-between items-start mb-4">
                     <div>
                       <p className="text-pink-100 font-medium text-sm">Meme Lord 🎬</p>
                       <h4 className="text-2xl font-bold mt-1">{hallOfFame?.reels.name}</h4>
                     </div>
                     <Film className="w-8 h-8 text-pink-200 opacity-50" />
                   </div>
                   <p className="text-pink-100 text-sm">
                     Shared <span className="font-bold text-white">{hallOfFame?.reels.reelsSent}</span> reels
                   </p>
                </div>

                <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl p-6 text-white shadow-lg">
                   <div className="flex justify-between items-start mb-4">
                     <div>
                       <p className="text-amber-100 font-medium text-sm">Hype Man ❤️</p>
                       <h4 className="text-2xl font-bold mt-1">{hallOfFame?.reactions.name}</h4>
                     </div>
                     <Heart className="w-8 h-8 text-amber-200 opacity-50" />
                   </div>
                   <p className="text-amber-100 text-sm">
                     Reacted <span className="font-bold text-white">{hallOfFame?.reactions.reactions}</span> times
                   </p>
                </div>
             </div>
          </div>
        )}

        {/* --- CUSTOM CHARTS TAB --- */}
        {activeTab === 'charts' && (
           <div className="space-y-6 animate-in fade-in zoom-in duration-300">
             <div className="bg-white dark:bg-dark-card rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Settings2 className="w-5 h-5 text-brand-500" />
                      Custom Analysis
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Design your own visualization</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-3 bg-slate-50 dark:bg-slate-900/50 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
                     <div className="flex items-center gap-2 px-2">
                       <span className="text-xs font-bold text-slate-400 uppercase">Metric</span>
                       <select 
                          value={customChartY}
                          onChange={(e) => setCustomChartY(e.target.value as ChartMetric)}
                          className="bg-white dark:bg-slate-800 border-none text-sm font-medium text-slate-700 dark:text-slate-200 rounded-lg py-1.5 focus:ring-2 focus:ring-brand-500 outline-none"
                        >
                          {Object.entries(METRIC_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                          ))}
                       </select>
                     </div>
                     <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 mx-1"></div>
                     <div className="flex items-center gap-2 px-2">
                        <span className="text-xs font-bold text-slate-400 uppercase">Type</span>
                        <div className="flex bg-slate-200 dark:bg-slate-800 rounded-lg p-0.5">
                          <button 
                            onClick={() => setCustomChartType('bar')}
                            className={`p-1.5 rounded-md transition-all ${customChartType === 'bar' ? 'bg-white dark:bg-slate-600 shadow-sm text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400'}`}
                          >
                            <BarChart3 className="w-4 h-4" />
                          </button>
                          <button 
                             onClick={() => setCustomChartType('area')}
                             className={`p-1.5 rounded-md transition-all ${customChartType === 'area' ? 'bg-white dark:bg-slate-600 shadow-sm text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400'}`}
                          >
                            <Download className="w-4 h-4 rotate-180" /> {/* Just using as area icon substitute */}
                          </button>
                        </div>
                     </div>
                  </div>
                </div>

                <div className="h-[500px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {customChartType === 'bar' ? (
                      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.2} />
                        <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} angle={-45} textAnchor="end" />
                        <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <RechartsTooltip content={<CustomTooltip />} />
                        <Bar 
                          dataKey={customChartY} 
                          fill="url(#colorGradient)" 
                          radius={[4, 4, 0, 0]} 
                          name={METRIC_LABELS[customChartY]} 
                          animationDuration={1500}
                        />
                         <defs>
                          <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.9}/>
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0.7}/>
                          </linearGradient>
                        </defs>
                      </BarChart>
                    ) : (
                      <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                         <defs>
                          <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.2} />
                        <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} angle={-45} textAnchor="end" />
                        <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <RechartsTooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey={customChartY} stroke="#10b981" fillOpacity={1} fill="url(#colorArea)" />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                </div>
             </div>
           </div>
        )}

        {/* --- LEADERBOARD TAB --- */}
        {activeTab === 'leaderboard' && (
          <div className="bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/20">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Detailed Ranking
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Tip: Click headers to sort
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group" onClick={() => handleSort('name')}>
                      <div className="flex items-center gap-1">
                        Participant
                        <ArrowUpDown className={`w-3 h-3 transition-opacity ${sortField === 'name' ? 'opacity-100' : 'opacity-30 group-hover:opacity-100'}`} />
                      </div>
                    </th>
                    <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group w-32" onClick={() => handleSort('totalMessages')}>
                       <div className="flex items-center justify-end gap-1">
                        Messages
                        <ArrowUpDown className={`w-3 h-3 transition-opacity ${sortField === 'totalMessages' ? 'opacity-100' : 'opacity-30 group-hover:opacity-100'}`} />
                      </div>
                    </th>
                    <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group w-32" onClick={() => handleSort('totalWords')}>
                      <div className="flex items-center justify-end gap-1">
                        Words
                        <ArrowUpDown className={`w-3 h-3 transition-opacity ${sortField === 'totalWords' ? 'opacity-100' : 'opacity-30 group-hover:opacity-100'}`} />
                      </div>
                    </th>
                     <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group text-right" onClick={() => handleSort('audioDuration')}>
                       <div className="flex items-center justify-end gap-1">
                        Audio Time
                        <ArrowUpDown className={`w-3 h-3 transition-opacity ${sortField === 'audioDuration' ? 'opacity-100' : 'opacity-30 group-hover:opacity-100'}`} />
                      </div>
                    </th>
                     <th className="px-6 py-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group text-right" onClick={() => handleSort('reelsSent')}>
                       <div className="flex items-center justify-end gap-1">
                        Reels
                        <ArrowUpDown className={`w-3 h-3 transition-opacity ${sortField === 'reelsSent' ? 'opacity-100' : 'opacity-30 group-hover:opacity-100'}`} />
                      </div>
                    </th>
                    <th className="px-6 py-4 text-center">Top Emoji</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                  {sortedParticipants.map((p, idx) => {
                    // Calculate visual percentages for bars
                    const maxMsgs = Math.max(...sortedParticipants.map(i => i.totalMessages));
                    const msgPercent = (p.totalMessages / maxMsgs) * 100;
                    
                    const maxAudio = Math.max(...sortedParticipants.map(i => i.audioDuration));
                    const audioPercent = maxAudio > 0 ? (p.audioDuration / maxAudio) * 100 : 0;

                    return (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                        <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                              {p.name.charAt(0).toUpperCase()}
                            </div>
                            {p.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex flex-col items-end">
                            <span className="relative z-10">{formatNumber(p.totalMessages)}</span>
                            <div className="h-1 bg-blue-100 dark:bg-blue-900/30 w-full mt-1 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500" style={{ width: `${msgPercent}%` }}></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right text-slate-600 dark:text-slate-400">
                           {formatNumber(p.totalWords)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex flex-col items-end">
                             <span className={`font-mono ${p.audioDuration > 3600 ? 'text-brand-600 dark:text-brand-400 font-bold' : 'text-slate-600 dark:text-slate-400'}`}>
                              {formatTime(p.audioDuration)}
                             </span>
                              <div className="h-1 bg-green-100 dark:bg-green-900/30 w-full mt-1 rounded-full overflow-hidden max-w-[80px]">
                              <div className="h-full bg-green-500" style={{ width: `${audioPercent}%` }}></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right text-slate-600 dark:text-slate-400">
                          {p.reelsSent}
                        </td>
                        <td className="px-6 py-4 text-center text-xl group-hover:scale-125 transition-transform">{p.topEmoji}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AnalysisDashboard;