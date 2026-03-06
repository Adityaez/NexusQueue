'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { insforge } from '@/lib/insforge';
import { useUser } from '@insforge/nextjs';
import { ArrowRight, Activity, Users, Ticket, Clock, CheckCircle2, ChevronRight, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

type QueueToken = {
  id: string;
  user_id: string;
  name: string;
  token_number: number;
  service_type: string;
  status: string;
  created_at: string;
};

export default function Dashboard() {
  const { user, isLoaded: userLoaded } = useUser();
  const [tokens, setTokens] = useState<QueueToken[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTokens();
    
    // Setup Realtime connection
    const setupRealtime = async () => {
      await insforge.realtime.connect();
      const { ok } = await insforge.realtime.subscribe('queue_tokens');
      
      if (ok) {
        insforge.realtime.on('status_changed', (payload: any) => {
          console.log('Change received!', payload);
          fetchTokens();
        });
      }
    };

    setupRealtime();

    return () => {
      insforge.realtime.unsubscribe('queue_tokens');
      insforge.realtime.disconnect();
    };
  }, []);

  const fetchTokens = async () => {
    try {
      const { data, error } = await insforge.database
        .from('queue_tokens')
        .select('*')
        .in('status', ['waiting', 'called'])
        .order('created_at', { ascending: true });

      if (error) throw error;
      setTokens((data as QueueToken[]) || []);
    } catch (err) {
      console.error('Error fetching tokens:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentCalled = tokens.filter((t) => t.status === 'called');
  const waitingList = tokens.filter((t) => t.status === 'waiting');
  
  // Find my current active token (either waiting or called)
  const myToken = user ? tokens.find(t => t.user_id === user.id) : null;
  // Calculate people ahead of my token calculation
  const positionInQueue = myToken ? waitingList.findIndex(t => t.id === myToken.id) : -1;
  const peopleAhead = positionInQueue >= 0 ? positionInQueue : 0;
  // Let's assume average serving time is 5 minutes per person
  const estimatedWaitMins = peopleAhead * 5;

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="text-center space-y-6 max-w-3xl mx-auto py-16 relative"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none" />
        
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-sm text-indigo-300 font-medium mb-4"
        >
          <Zap className="w-4 h-4 text-indigo-400" /> Wait smarter, not harder
        </motion.div>
        
        <h1 className="text-5xl font-black tracking-tight text-white sm:text-7xl drop-shadow-2xl">
          The Future of <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-400">
            Waiting in Line
          </span>
        </h1>
        <p className="text-xl text-gray-400 font-medium tracking-wide max-w-xl mx-auto">
          Join the queue digitally, monitor your wait time from anywhere, and never waste another minute.
        </p>
        
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="pt-8 flex justify-center gap-6"
        >
          {!myToken && (
            <Link
              href="/join"
              className="relative group inline-flex items-center justify-center rounded-2xl bg-white px-8 py-4 text-base font-bold text-black shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)] transition-all active:scale-95"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500" />
              <span className="relative flex items-center gap-2">
                Join the Queue
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform duration-300" />
              </span>
            </Link>
          )}
          <Link
            href="/admin"
            className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-8 py-4 text-base font-semibold text-white hover:bg-white/10 transition-all active:scale-95"
          >
            Terminal Access
          </Link>
        </motion.div>
      </motion.div>
      
      {/* My Token Status - Premium Card */}
      <AnimatePresence>
        {userLoaded && myToken && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="group relative"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
            <div className="relative bg-black/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 md:p-12 shadow-2xl overflow-hidden">
              <div className="absolute top-0 right-0 p-32 bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none" />
              
              <div className="relative flex flex-col md:flex-row items-center justify-between gap-10">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-8 text-center md:text-left">
                  <div className="flex flex-col items-center justify-center w-32 h-32 bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-3xl shadow-inner backdrop-blur-md">
                    <span className="text-white/50 text-xs font-bold uppercase tracking-[0.2em] mb-1">Token</span>
                    <span className="text-5xl font-black text-white drop-shadow-lg">#{myToken.token_number}</span>
                  </div>
                  <div className="flex flex-col justify-center h-full pt-2">
                    <h3 className="text-3xl font-bold text-white mb-2">{myToken.name}</h3>
                    <p className="text-indigo-300 font-medium flex items-center gap-2 justify-center md:justify-start">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                      {myToken.service_type}
                    </p>
                    <div className="mt-4 inline-flex">
                      {myToken.status === 'called' ? (
                        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-medium">
                          <Activity className="w-4 h-4 animate-pulse" /> Please proceed to the desk immediately
                        </div>
                      ) : (
                         <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-medium">
                          <Clock className="w-4 h-4" /> Waiting for your turn...
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {myToken.status === 'waiting' && positionInQueue >= 0 && (
                  <div className="flex gap-4 w-full md:w-auto mt-6 md:mt-0">
                    <div className="flex-1 md:w-40 bg-black/40 border border-white/5 rounded-3xl p-6 text-center shadow-inner relative overflow-hidden">
                      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                      <div className="text-4xl font-light text-white mb-1">{peopleAhead}</div>
                      <div className="text-gray-400 text-xs font-bold uppercase tracking-widest">Ahead</div>
                    </div>
                    <div className="flex-1 md:w-40 bg-indigo-500/10 border border-indigo-500/20 rounded-3xl p-6 text-center shadow-[inset_0_0_20px_rgba(99,102,241,0.1)] relative overflow-hidden">
                       <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
                      <div className="text-4xl font-light text-indigo-300 mb-1">{estimatedWaitMins} <span className="text-lg opacity-50">m</span></div>
                      <div className="text-indigo-400/80 text-xs font-bold uppercase tracking-widest">Est. Wait</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-8">
        {/* Current Called Pane */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative rounded-[2rem] bg-black/40 border border-white/10 backdrop-blur-xl overflow-hidden shadow-2xl flex flex-col h-[500px]"
        >
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500" />
          <div className="p-8 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                  <Activity className="w-5 h-5 text-cyan-400" />
                </div>
                <h2 className="text-xl font-semibold text-white">Now Serving</h2>
              </div>
              <div className="flex gap-1.5">
                 <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                 <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/50" />
                 <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/20" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-32 bg-white/5 rounded-2xl animate-pulse" />
                  ))}
                </div>
              ) : currentCalled.length > 0 ? (
                <div className="grid gap-4">
                  <AnimatePresence>
                    {currentCalled.map((token) => (
                      <motion.div
                        key={token.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="p-6 bg-gradient-to-br from-cyan-500/10 to-blue-500/5 border border-cyan-500/20 rounded-2xl relative overflow-hidden group"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-transparent w-full -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-cyan-400 text-xs font-bold uppercase tracking-[0.2em] mb-2">Token Number</div>
                            <div className="text-5xl font-bold text-white mb-2">#{token.token_number}</div>
                            <div className="flex items-center gap-2">
                               <span className="text-gray-300 font-medium">{token.name}</span>
                               <span className="w-1 h-1 rounded-full bg-gray-600" />
                               <span className="text-gray-500 text-sm">{token.service_type}</span>
                            </div>
                          </div>
                          <div className="hidden sm:flex w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-500/20 items-center justify-center">
                            <ChevronRight className="w-8 h-8 text-cyan-400" />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                  <Ticket className="w-16 h-16 text-gray-500 mb-4" />
                  <p className="text-gray-400 text-lg">No one is currently at the desk.</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Waiting List Pane */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="relative rounded-[2rem] bg-black/40 border border-white/10 backdrop-blur-xl overflow-hidden shadow-2xl flex flex-col h-[500px]"
        >
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500" />
          <div className="p-8 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                  <Users className="w-5 h-5 text-purple-400" />
                </div>
                <h2 className="text-xl font-semibold text-white">Up Next</h2>
              </div>
              <div className="bg-white/10 px-3 py-1 text-xs font-bold text-gray-300 rounded-full border border-white/5">
                {waitingList.length} waiting
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-20 bg-white/5 rounded-2xl animate-pulse" />
                  ))}
                </div>
              ) : waitingList.length > 0 ? (
                <div className="space-y-3">
                  <AnimatePresence>
                    {waitingList.map((token, index) => (
                      <motion.div
                        key={token.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className={cn(
                          "flex items-center p-4 rounded-2xl border backdrop-blur-sm transition-all duration-300",
                          myToken?.id === token.id 
                            ? "bg-indigo-500/20 border-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.2)]" 
                            : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10"
                        )}
                      >
                        <div className={cn(
                          "flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mr-4 border",
                          myToken?.id === token.id 
                            ? "bg-indigo-500 text-white border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.5)]" 
                            : "bg-white/10 text-gray-300 border-white/10"
                        )}>
                          #{token.token_number}
                        </div>
                        <div className="flex-grow min-w-0">
                          <p className="font-semibold text-white truncate flex items-center gap-2">
                            {token.name}
                            {myToken?.id === token.id && (
                              <span className="bg-indigo-500 text-white text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-wide font-black">You</span>
                            )}
                          </p>
                          <p className="text-xs text-gray-400 truncate mt-0.5">
                            {token.service_type}
                          </p>
                        </div>
                        <div className="flex-shrink-0 flex flex-col items-end pl-4 border-l border-white/10">
                          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Queue Pos</span>
                          <span className="text-lg font-light text-gray-300 leading-none">{index + 1}</span>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-50 px-4">
                  <CheckCircle2 className="w-16 h-16 text-gray-500 mb-4" />
                  <p className="text-gray-400 text-lg mb-2">The queue is completely clear.</p>
                  <Link href="/join" className="text-indigo-400 text-sm font-semibold hover:text-indigo-300 transition-colors">
                    Claim the first spot →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
