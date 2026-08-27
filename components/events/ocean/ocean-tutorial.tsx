"use client"
import { useState } from 'react';
import { X, ChevronRight, ChevronLeft } from 'lucide-react';

import { useLanguage } from '@/components/language-provider';

interface OceanTutorialProps {
  onClose: () => void;
}

export function OceanTutorial({ onClose }: OceanTutorialProps) {
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const totalSteps = 3;

  const stepsContent = [
    {
      title: t('events.ocean.tutorial.step1.title'),
      desc: t('events.ocean.tutorial.step1.desc'),
      icon: "🌊"
    },
    {
      title: t('events.ocean.tutorial.step2.title'),
      desc: t('events.ocean.tutorial.step2.desc'),
      icon: "🎯"
    },
    {
      title: t('events.ocean.tutorial.step3.title'),
      desc: t('events.ocean.tutorial.step3.desc'),
      icon: "🧩"
    }
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020617]/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-slate-900 border border-cyan-500/50 rounded-2xl shadow-[0_0_30px_rgba(34,211,238,0.2)] overflow-hidden">
        
        {/* Animated Top Glow */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse" />

        {/* Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-cyan-400 transition-colors z-10">
          <X className="w-5 h-5"/>
        </button>

        <div className="p-8 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-cyan-950 border border-cyan-500/50 flex items-center justify-center text-3xl mb-6 shadow-[0_0_15px_rgba(34,211,238,0.4)]">
            {stepsContent[step - 1].icon}
          </div>
          
          <h3 className="text-2xl font-bold text-cyan-50 mb-3 tracking-wide">
            {stepsContent[step - 1].title}
          </h3>
          <p className="text-cyan-200/70 text-sm leading-relaxed min-h-[60px]">
            {stepsContent[step - 1].desc}
          </p>

          {/* Navigation */}
          <div className="flex items-center justify-between w-full mt-8">
            <button 
              onClick={() => setStep(s => Math.max(1, s - 1))}
              className={`p-2 rounded-full border ${step === 1 ? 'border-transparent text-transparent pointer-events-none' : 'border-slate-700 text-cyan-400 hover:bg-slate-800'}`}
            >
              <ChevronLeft className="w-5 h-5"/>
            </button>
            
            {/* Dots */}
            <div className="flex gap-2">
              {[1, 2, 3].map(i => (
                <div key={i} className={`w-2 h-2 rounded-full transition-all ${step === i ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,1)] scale-125' : 'bg-slate-700'}`} />
              ))}
            </div>

            {step < totalSteps ? (
              <button 
                onClick={() => setStep(s => Math.min(totalSteps, s + 1))}
                className="p-2 rounded-full border border-slate-700 text-cyan-400 hover:bg-slate-800 transition-colors"
              >
                <ChevronRight className="w-5 h-5"/>
              </button>
            ) : (
              <button 
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-cyan-500 text-slate-900 font-bold hover:bg-cyan-400 transition-colors text-sm"
              >
                {t('events.ocean.tutorial.button')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
