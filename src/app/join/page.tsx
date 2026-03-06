'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { insforge } from '@/lib/insforge';
import { useAuth, useUser } from '@insforge/nextjs';
import { LogIn, UserPlus, Clock, ArrowRight, Loader2, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function JoinQueuePage() {
  const router = useRouter();
  const { isSignedIn, isLoaded } = useAuth();
  const { user } = useUser();
  
  const SERVICE_TYPES = [
    'General Inquiry',
    'Technical Support',
    'Billing & Payments',
    'Consultation',
    'Pick-up/Delivery',
  ];

  const [name, setName] = useState('');
  const [serviceType, setServiceType] = useState(SERVICE_TYPES[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isLoaded) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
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
           <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-rose-500 via-orange-500 to-yellow-500" />
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-rose-500/20 rounded-full blur-[60px]" />
           
           <div className="relative">
             <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-rose-400">
               <LogIn className="w-8 h-8" />
             </div>
             <h2 className="text-2xl font-bold text-white mb-3">Authentication Required</h2>
             <p className="text-gray-400 mb-8 font-medium">Please sign in to join the queue and receive your digital token.</p>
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !user) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const { error: insertError } = await insforge.database
        .from('queue_tokens')
        .insert([
          {
            user_id: user.id,
            name: name.trim(),
            service_type: serviceType,
            status: 'waiting',
          },
        ]);

      if (insertError) throw insertError;

      // Successful insertion, redirect to dashboard
      router.push('/');
      router.refresh();
    } catch (err: any) {
      console.error('Error joining queue:', err);
      setError(err.message || 'Failed to join the queue. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-12 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-black/40 border border-white/10 backdrop-blur-2xl rounded-[2rem] shadow-2xl overflow-hidden relative"
      >
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-indigo-500/20 rounded-full blur-[100px]" />
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-purple-500/20 rounded-full blur-[100px]" />
        
        <div className="relative p-8 md:p-12">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-6 shadow-lg shadow-indigo-500/20 text-white">
              <Zap className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent">Get Your Digital Token</h1>
            <p className="mt-3 text-indigo-300/70 font-medium">Enter your details to join the priority queue.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm font-medium flex items-center gap-3"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                {error}
              </motion.div>
            )}

            <div className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-gray-300 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3.5 text-white placeholder-gray-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm transition-colors"
                  placeholder="e.g. Jane Doe"
                  required
                />
              </div>

              <div>
                <label htmlFor="serviceType" className="block text-sm font-semibold text-gray-300 mb-2">
                  Service Type <span className="text-gray-500 font-normal ml-2">What do you need help with?</span>
                </label>
                <div className="relative">
                  <select
                    id="serviceType"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="block w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3.5 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm appearance-none transition-colors"
                  >
                    {SERVICE_TYPES.map((type) => (
                      <option key={type} value={type} className="bg-gray-900 text-white">
                        {type}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                    <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="group w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.2)] text-base font-bold text-white bg-indigo-600 hover:bg-indigo-500 hover:shadow-[0_0_30px_rgba(99,102,241,0.4)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                  Generating Token...
                </>
              ) : (
                <>
                  Confirm & Join Queue
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
