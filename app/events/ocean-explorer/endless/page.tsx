"use client"
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ENDLESS_LEVELS } from '@/lib/endless-levels';
import { OceanLevelConfig } from '@/lib/ocean-explorer-levels';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { OceanBoard } from '@/components/events/ocean/ocean-board';
import { KrakenTag, AbyssKingTag } from '@/components/events/ocean/ocean-tags'; 
import { useLanguage } from '@/components/language-provider';
import { useAuth } from '@/components/auth-provider';
import { getEndlessProgress, updateEndlessProgress, unlockUserTag } from '@/lib/services/user-stats';

export default function EndlessOceanPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [levelConfig, setLevelConfig] = useState<OceanLevelConfig | null>(null);
  const [endlessScore, setEndlessScore] = useState(0);
  const [boardId, setBoardId] = useState(0);
  const [unlockedTag, setUnlockedTag] = useState<'kraken' | 'abyss_king' | null>(null);
  const { user } = useAuth();
  const [isLoadingScore, setIsLoadingScore] = useState(true);

  const generateNewBoard = useCallback(() => {
    const nextLevelIndex = endlessScore % ENDLESS_LEVELS.length; 
    const preCalculatedConfig = ENDLESS_LEVELS[nextLevelIndex];

    const newConfig = { ...preCalculatedConfig, level: endlessScore + 1 };

    setLevelConfig(newConfig);
    setBoardId(prev => prev + 1);
  }, [endlessScore]);

  useEffect(() => {
    async function fetchScore() {
      if (user) {
        try {
          const savedScore = await getEndlessProgress(user.uid);
          if (savedScore) {
            setEndlessScore(savedScore);
            // Fallback: Ensure tags are unlocked if the score has already passed milestones
            if (savedScore >= 15) {
              unlockUserTag(user.uid, 'kraken').catch(console.error);
            }
            if (savedScore >= 30) {
              unlockUserTag(user.uid, 'abyss_king').catch(console.error);
            }
          }
        } catch (error) {
          console.error("Failed to load endless score", error);
        }
      }
      setIsLoadingScore(false);
    }
    fetchScore();
  }, [user]);

  useEffect(() => {
    if (!isLoadingScore) {
      generateNewBoard();
    }
  }, [generateNewBoard, isLoadingScore]);

  const handleLevelComplete = useCallback(() => {
    setEndlessScore(prev => {
      const newScore = prev + 1;

      if (user) {
        updateEndlessProgress(user.uid, newScore).catch(console.error);
      }

      if (newScore === 15) {
        // Trigger logic to unlock Kraken Tag
        setUnlockedTag('kraken');
        setTimeout(() => setUnlockedTag(null), 4000);
        
        // GRANT TAG IN DATABASE
        if (user) {
          unlockUserTag(user.uid, 'kraken').catch(console.error);
        }
      } else if (newScore === 30) {
        // Trigger logic to unlock Abyss King Tag
        setUnlockedTag('abyss_king');
        setTimeout(() => setUnlockedTag(null), 4000);
        
        // GRANT TAG IN DATABASE
        if (user) {
          unlockUserTag(user.uid, 'abyss_king').catch(console.error);
        }
      }

      return newScore;
    });

    // Wait a moment for the user to see their victory before wiping the board
    setTimeout(() => {
      generateNewBoard();
    }, 2000);
  }, [generateNewBoard, user]);

  if (isLoadingScore || !levelConfig) return <div className="min-h-screen bg-[#020617] flex items-center justify-center text-cyan-400">Restoring dive logs...</div>;

  return (
    <div className="relative min-h-screen bg-[#020617] flex flex-col items-center py-8 overflow-hidden">
      
      {/* Top Navigation & Score */}
      <div className="w-full max-w-4xl px-4 sm:px-6 flex items-center justify-between gap-2 z-20 mb-6">
        <button onClick={() => router.push('/events/ocean-explorer')} className="flex items-center gap-2 text-cyan-500 hover:text-cyan-300 transition-colors font-medium">
          <ArrowLeft className="w-5 h-5"/>
          <span>Retreat</span>
        </button>
        
        <div className="flex min-w-0 flex-col items-end gap-2">
           <div className="flex flex-col items-end">
             <span className="text-cyan-200/50 text-xs uppercase tracking-widest font-bold">{t('events.ocean.endless.depth')}</span>
             <span className="text-2xl font-black text-fuchsia-400 drop-shadow-[0_0_10px_rgba(217,70,239,0.5)]">
               {endlessScore}
             </span>
           </div>
           
           {/* Render Earned Tags */}
           <div className="flex min-h-8 max-w-full flex-wrap justify-end gap-2">
             {endlessScore >= 15 && endlessScore < 30 && <KrakenTag />}
             {endlessScore >= 30 && (
               <>
                 <KrakenTag />
                 <AbyssKingTag />
               </>
             )}
           </div>
        </div>
      </div>

      {/* Board Container */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full">
         <OceanBoard 
           key={boardId} 
           levelConfig={levelConfig} 
           onComplete={handleLevelComplete} 
           isEndless={true}
         />
         
         {/* Manual Skip/Reroll Button */}
         <button 
           onClick={generateNewBoard}
           className="mt-8 flex items-center gap-2 px-4 py-2 rounded-full border border-slate-700 text-slate-400 hover:text-cyan-400 hover:border-cyan-800 transition-all text-sm"
         >
           <RefreshCw className="w-4 h-4"/>
           <span>Reroll Board</span>
         </button>
      </div>

      {/* RIGHT SIDE MYSTERY HINT */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden lg:flex flex-col items-end text-right opacity-60 max-w-[200px]">
        <span className="text-cyan-500/80 mb-2">
          <svg className="w-6 h-6 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
        </span>
        <p className="text-sm font-medium text-cyan-200 uppercase tracking-wider">
          {endlessScore < 15 ? t('events.ocean.endless.hint15') : 
           endlessScore < 30 ? t('events.ocean.endless.hint30') : ''}
        </p>
      </div>

      {/* UNLOCK NOTIFICATION OVERLAY */}
      {unlockedTag && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-500">
          <h2 className="text-center text-2xl sm:text-4xl font-black text-cyan-400 mb-8 tracking-[0.2em] drop-shadow-[0_0_15px_cyan] motion-safe:animate-pulse">
            {t('events.ocean.endless.unlocked')}
          </h2>
          <div className="tag-reward max-w-full px-4 [--tag-size:18px]">
            {unlockedTag === 'kraken' ? <KrakenTag/> : <AbyssKingTag/>}
          </div>
        </div>
      )}
    </div>
  );
}
