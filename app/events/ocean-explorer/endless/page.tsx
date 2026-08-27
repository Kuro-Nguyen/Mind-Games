"use client"
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { generateOceanLevel } from '@/lib/level-generator';
import { OceanLevelConfig } from '@/lib/ocean-explorer-levels';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { OceanBoard } from '@/components/events/ocean/ocean-board';
import { KrakenTag, AbyssKingTag } from '@/components/events/ocean/ocean-tags'; 

export default function EndlessOceanPage() {
  const router = useRouter();
  const [levelConfig, setLevelConfig] = useState<OceanLevelConfig | null>(null);
  const [endlessScore, setEndlessScore] = useState(0);
  const [boardId, setBoardId] = useState(0);

  const generateNewBoard = useCallback(() => {
    // Rule: Strictly 10x10 map
    const size = 10;
    // Rule: Random fishes between 4 and 6
    const numFishes = Math.floor(Math.random() * 3) + 4; 
    // Rule: Random seed for infinite variations
    const randomSeed = Math.floor(Math.random() * 1000000); 

    const newConfig = generateOceanLevel(999, size, numFishes, randomSeed);
    setLevelConfig(newConfig);
    setBoardId(prev => prev + 1);
  }, []);

  useEffect(() => {
    generateNewBoard();
  }, [generateNewBoard]);

  const handleLevelComplete = useCallback(() => {
    setEndlessScore(prev => {
      const newScore = prev + 1;

      if (newScore === 50) {
        // Trigger logic to unlock Kraken Tag
        console.log("Unlocked KRAKEN tag!");
      }

      if (newScore === 100) {
        // Trigger logic to unlock Abyss King Tag
        console.log("Unlocked ABYSS KING tag!");
      }

      return newScore;
    });

    // Wait a moment for the user to see their victory before wiping the board
    setTimeout(() => {
      generateNewBoard();
    }, 2000);
  }, [generateNewBoard]);

  if (!levelConfig) return <div className="min-h-screen bg-[#020617] flex items-center justify-center text-cyan-400">Diving into the abyss...</div>;

  return (
    <div className="relative min-h-screen bg-[#020617] flex flex-col items-center py-8 overflow-hidden">
      
      {/* Top Navigation & Score */}
      <div className="w-full max-w-4xl px-6 flex items-center justify-between z-20 mb-6">
        <button onClick={() => router.push('/events/ocean-explorer')} className="flex items-center gap-2 text-cyan-500 hover:text-cyan-300 transition-colors font-medium">
          <ArrowLeft className="w-5 h-5"/>
          <span>Retreat</span>
        </button>
        
        <div className="flex flex-col items-end gap-2">
           <div className="flex flex-col items-end">
             <span className="text-cyan-200/50 text-xs uppercase tracking-widest font-bold">Endless Depth</span>
             <span className="text-2xl font-black text-fuchsia-400 drop-shadow-[0_0_10px_rgba(217,70,239,0.5)]">
               {endlessScore}
             </span>
           </div>
           
           {/* Render Earned Tags */}
           <div className="flex gap-2 h-8">
             {endlessScore >= 50 && endlessScore < 100 && <KrakenTag />}
             {endlessScore >= 100 && (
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
    </div>
  );
}
