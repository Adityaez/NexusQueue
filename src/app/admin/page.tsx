'use client';

import { useEffect, useState } from 'react';
import { insforge } from '@/lib/insforge';
import { useAuth, useUser } from '@insforge/nextjs';
import { PhoneCall, CheckCircle2, Ban, History, Activity, Terminal, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

type QueueToken = {
  id: string;
  user_id: string;
  name: string;
  token_number: number;
  service_type: string;
  status: string;
  created_at: string;
};

export default function AdminDashboard() {
  const router = useRouter();
  const { isSignedIn, isLoaded: authLoaded } = useAuth();
  const { user } = useUser();
  const [tokens, setTokens] = useState<QueueToken[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoaded || !isSignedIn) return;

    fetchTokens();

    const setupRealtime = async () => {
      await insforge.realtime.connect();
      const { ok } = await insforge.realtime.subscribe('queue_tokens');
      
      if (ok) {
        insforge.realtime.on('status_changed', (payload: any) => {
          console.log('Change received in Admin!', payload);
          fetchTokens();
        });
      }
    };

    setupRealtime();

    return () => {
      insforge.realtime.unsubscribe('queue_tokens');
      insforge.realtime.disconnect();
    };
  }, [authLoaded, isSignedIn]);

  const fetchTokens = async () => {
    try {
      const { data, error } = await insforge.database
        .from('queue_tokens')
        .select('*')
        .in('status', ['waiting', 'called', 'completed']) // Also fetch completed for history if needed
        .order('created_at', { ascending: true });

      if (error) throw error;
      setTokens((data as QueueToken[]) || []);
    } catch (err) {
      console.error('Error fetching tokens:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateTokenStatus = async (id: string, newStatus: string) => {
    try {
      const updateData: any = { status: newStatus };
      if (newStatus === 'called') {
        updateData.called_at = new Date().toISOString();
      }

      const { error } = await insforge.database
        .from('queue_tokens')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;
      fetchTokens(); // Optimistic update could be added here, but relying on realtime for now
    } catch (err) {
      console.error(`Error updating token to ${newStatus}:`, err);
      alert('Failed to update token status.');
    }
  };

  if (!authLoaded) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
         <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-black/40 border border-white/10 backdrop-blur-2xl rounded-[2rem] p-10 max-w-md w-full text-center relative overflow-hidden"
         >
           <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500" />
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-red-500/20 rounded-full blur-[60px]" />
           
           <div className="relative">
             <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-red-500">
               <ShieldAlert className="w-8 h-8" />
             </div>
             <h2 className="text-2xl font-bold text-white mb-3">Admin Access Denied</h2>
             <p className="text-gray-400 mb-8 font-medium">Elevated privileges required. Please sign in to access the control terminal.</p>
             <button
               onClick={() => router.push('/')}
               className="w-full justify-center inline-flex items-center rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 px-6 py-3 text-sm font-semibold text-white transition-all active:scale-95"
             >
               Return to Dashboard
             </button>
           </div>
        </motion.div>
      </div>
    );
  }

  const waitingList = tokens.filter((t) => t.status === 'waiting');
  const calledList = tokens.filter((t) => t.status === 'called');

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mt-8 mb-8">
        <div>
           <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 mb-2"
           >
             <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
               <Terminal className="w-4 h-4" /> System Control
             </div>
           </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl font-bold text-white tracking-tight"
          >
            Terminal Dashboard
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 font-medium mt-2"
          >
            Manage the nexus active connection queue seamlessly.
          </motion.p>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-4 bg-black/40 p-4 border border-white/10 rounded-2xl backdrop-blur-md"
        >
          <div className="text-right">
            <div className="text-sm font-medium text-gray-400 tracking-wider">NETWORK STATUS</div>
            <div className="font-bold text-emerald-400 flex items-center gap-2 justify-end">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> ONLINE
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* At Desk / Active Connections */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative bg-black/40 border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl flex flex-col min-h-[500px]"
        >
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500" />
          <div className="absolute -top-32 -left-32 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px]" />
          
          <div className="p-8 pb-4 relative">
             <div className="flex items-center gap-3">
               <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                 <Activity className="w-5 h-5" />
               </div>
               <h2 className="text-xl font-bold text-white">Active Connections</h2>
             </div>
          </div>

          <div className="flex-1 p-8 pt-0 overflow-y-auto custom-scrollbar relative">
            {loading ? (
               <div className="h-32 bg-white/5 rounded-2xl animate-pulse mt-4" />
            ) : calledList.length > 0 ? (
              <div className="space-y-4">
                <AnimatePresence>
                  {calledList.map((token) => (
                    <motion.div
                      key={token.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="group bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/30 rounded-2xl p-6 relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent w-full -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative">
                        <div className="flex items-center gap-6">
                           <div className="w-16 h-16 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shadow-[inset_0_0_15px_rgba(16,185,129,0.2)]">
                             <span className="text-2xl font-black text-emerald-400">#{token.token_number}</span>
                           </div>
                           <div>
                             <h3 className="text-xl font-bold text-white mb-1">{token.name}</h3>
                             <p className="text-emerald-300/80 font-medium text-sm">{token.service_type}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => updateTokenStatus(token.id, 'completed')}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold shadow-[0_0_20px_rgba(52,211,153,0.3)] transition-all active:scale-95"
                          >
                            <CheckCircle2 className="w-5 h-5" /> Complete
                          </button>
                          <button
                            onClick={() => updateTokenStatus(token.id, 'waiting')}
                            className="inline-flex items-center justify-center p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white transition-all active:scale-95 group-hover:bg-black/40"
                            title="Return to Queue"
                          >
                            <History className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-50 py-12">
                <Terminal className="w-16 h-16 text-emerald-500/50 mb-4" />
                <p className="text-emerald-300/80 font-medium">No active connections. Call next token to begin.</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Incoming Network / Queue */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative bg-black/40 border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl flex flex-col min-h-[500px]"
        >
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-500" />
          
          <div className="p-8 pb-4 relative flex items-center justify-between">
             <div className="flex items-center gap-3">
               <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                 <History className="w-5 h-5" />
               </div>
               <h2 className="text-xl font-bold text-white">Incoming Queue</h2>
             </div>
             <div className="bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 font-bold px-4 py-1.5 rounded-full text-sm">
                {waitingList.length} Pending
             </div>
          </div>

          <div className="flex-1 p-8 pt-0 overflow-y-auto custom-scrollbar relative">
            {loading ? (
              <div className="space-y-4 mt-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 bg-white/5 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : waitingList.length > 0 ? (
              <div className="space-y-4">
                <AnimatePresence>
                  {waitingList.map((token, index) => (
                    <motion.div
                      key={token.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05 }}
                      className="group bg-white/5 border border-white/10 hover:bg-white/10 hover:border-indigo-500/30 rounded-2xl p-4 sm:p-5 transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-lg shadow-inner">
                            #{token.token_number}
                          </div>
                          <div>
                            <h3 className="font-bold text-white">{token.name}</h3>
                            <p className="text-xs text-gray-400 mt-1">{token.service_type}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateTokenStatus(token.id, 'cancelled')}
                            className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
                            title="Cancel Token"
                          >
                            <Ban className="w-5 h-5" />
                          </button>
                          
                          {index === 0 ? (
                            <button
                              onClick={() => updateTokenStatus(token.id, 'called')}
                              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all active:scale-95"
                            >
                              <PhoneCall className="w-4 h-4" /> Connect
                            </button>
                          ) : (
                            <button
                               onClick={() => updateTokenStatus(token.id, 'called')}
                               className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-indigo-500/20 hover:text-indigo-300 text-gray-300 font-bold border border-white/5 hover:border-indigo-500/30 transition-all active:scale-95"
                             >
                               Jump Queue
                             </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-50 py-12">
                <CheckCircle2 className="w-16 h-16 text-indigo-500/50 mb-4" />
                <p className="text-indigo-300/80 font-medium">All queues clear. Awaiting incoming connections.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
