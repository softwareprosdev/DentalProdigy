'use client';

import * as React from 'react';
import { cn } from './lib/utils';
import { useLanguage } from './language-provider';

export type ToothStatus = 'healthy' | 'decay' | 'filled' | 'crown' | 'missing' | 'root_canal';

interface OdontogramProps {
  teethStatus?: Record<string, ToothStatus>;
  onToothClick?: (id: string) => void;
  className?: string;
}

const statusColors: Record<ToothStatus, string> = {
  healthy: 'fill-white dark:fill-zinc-800',
  decay: 'fill-red-400 dark:fill-red-900',
  filled: 'fill-blue-400 dark:fill-blue-900',
  crown: 'fill-yellow-400 dark:fill-yellow-900',
  missing: 'opacity-0',
  root_canal: 'fill-purple-400 dark:fill-purple-900',
};

// Simplified paths for a visual Odontogram (Universal Numbering 1-32)
// Data sourced from standard dental vector approximations
const TEETH_PATHS = [
  // Upper Right (1-8)
  { id: '1', d: 'M30,70 L20,70 L20,40 Q20,0 40,0 Q60,0 60,40 L60,70 L50,70 Z' },
  { id: '2', d: 'M70,70 L60,70 L60,40 Q60,0 80,0 Q100,0 100,40 L100,70 L90,70 Z' },
  { id: '3', d: 'M110,70 L100,70 L100,40 Q100,0 120,0 Q140,0 140,40 L140,70 L130,70 Z' },
  { id: '4', d: 'M150,70 L140,70 L140,40 Q140,5 160,5 Q180,5 180,40 L180,70 L170,70 Z' },
  { id: '5', d: 'M190,70 L180,70 L180,40 Q180,5 195,5 Q210,5 210,40 L210,70 L200,70 Z' },
  { id: '6', d: 'M220,70 L210,70 L210,40 Q210,5 225,5 Q240,5 240,40 L240,70 L230,70 Z' },
  { id: '7', d: 'M250,70 L240,70 L240,40 Q240,10 250,10 Q260,10 260,40 L260,70 L250,70 Z' },
  { id: '8', d: 'M270,70 L260,70 L260,40 Q260,10 275,10 Q290,10 290,40 L290,70 L280,70 Z' },

  // Upper Left (9-16)
  { id: '9', d: 'M310,70 L300,70 L300,40 Q300,10 315,10 Q330,10 330,40 L330,70 L320,70 Z' },
  { id: '10', d: 'M340,70 L330,70 L330,40 Q330,10 340,10 Q350,10 350,40 L350,70 L340,70 Z' },
  { id: '11', d: 'M360,70 L350,70 L350,40 Q350,5 365,5 Q380,5 380,40 L380,70 L370,70 Z' },
  { id: '12', d: 'M390,70 L380,70 L380,40 Q380,5 395,5 Q410,5 410,40 L410,70 L400,70 Z' },
  { id: '13', d: 'M420,70 L410,70 L410,40 Q410,5 430,5 Q450,5 450,40 L450,70 L440,70 Z' },
  { id: '14', d: 'M460,70 L450,70 L450,40 Q450,0 470,0 Q490,0 490,40 L490,70 L480,70 Z' },
  { id: '15', d: 'M500,70 L490,70 L490,40 Q490,0 510,0 Q530,0 530,40 L530,70 L520,70 Z' },
  { id: '16', d: 'M540,70 L530,70 L530,40 Q530,0 550,0 Q570,0 570,40 L570,70 L560,70 Z' },

  // Lower Left (17-24)
  { id: '17', d: 'M540,130 L530,130 L530,160 Q530,200 550,200 Q570,200 570,160 L570,130 L560,130 Z' },
  { id: '18', d: 'M500,130 L490,130 L490,160 Q490,200 510,200 Q530,200 530,160 L530,130 L520,130 Z' },
  { id: '19', d: 'M460,130 L450,130 L450,160 Q450,200 470,200 Q490,200 490,160 L490,130 L480,130 Z' },
  { id: '20', d: 'M420,130 L410,130 L410,160 Q410,195 430,195 Q450,195 450,160 L450,130 L440,130 Z' },
  { id: '21', d: 'M390,130 L380,130 L380,160 Q380,195 395,195 Q410,195 410,160 L410,130 L400,130 Z' },
  { id: '22', d: 'M360,130 L350,130 L350,160 Q350,195 365,195 Q380,195 380,160 L380,130 L370,130 Z' },
  { id: '23', d: 'M340,130 L330,130 L330,160 Q330,190 340,190 Q350,190 350,160 L350,130 L340,130 Z' },
  { id: '24', d: 'M310,130 L300,130 L300,160 Q300,190 315,190 Q330,190 330,160 L330,130 L320,130 Z' },

  // Lower Right (25-32)
  { id: '25', d: 'M270,130 L260,130 L260,160 Q260,190 275,190 Q290,190 290,160 L290,130 L280,130 Z' },
  { id: '26', d: 'M250,130 L240,130 L240,160 Q240,190 250,190 Q260,190 260,160 L260,130 L250,130 Z' },
  { id: '27', d: 'M220,130 L210,130 L210,160 Q210,195 225,195 Q240,195 240,160 L240,130 L230,130 Z' },
  { id: '28', d: 'M190,130 L180,130 L180,160 Q180,195 195,195 Q210,195 210,160 L210,130 L200,130 Z' },
  { id: '29', d: 'M150,130 L140,130 L140,160 Q140,195 160,195 Q180,195 180,160 L180,130 L170,130 Z' },
  { id: '30', d: 'M110,130 L100,130 L100,160 Q100,200 120,200 Q140,200 140,160 L140,130 L130,130 Z' },
  { id: '31', d: 'M70,130 L60,130 L60,160 Q60,200 80,200 Q100,200 100,160 L100,130 L90,130 Z' },
  { id: '32', d: 'M30,130 L20,130 L20,160 Q20,200 40,200 Q60,200 60,160 L60,130 L50,130 Z' },
];

export function Odontogram({ teethStatus = {}, onToothClick, className }: OdontogramProps) {
  const { t } = useLanguage();
  
  return (
    <div className={cn('relative w-full max-w-3xl mx-auto p-4', className)}>
      <svg viewBox="0 0 600 220" className="w-full h-auto drop-shadow-lg">
        <g>
          {TEETH_PATHS.map((tooth) => {
            const status = teethStatus[tooth.id] || 'healthy';
            const statusClass = statusColors[status];
            
            return (
              <g key={tooth.id} onClick={() => onToothClick?.(tooth.id)}>
                 <path
                  d={tooth.d}
                  className={cn(
                    'stroke-zinc-400 dark:stroke-zinc-600 stroke-2 transition-all duration-200 cursor-pointer hover:opacity-80',
                    statusClass
                  )}
                />
                <text
                  x={parseFloat(tooth.d.split(' ')[0].substring(1)) + 15}
                  y={parseInt(tooth.id) <= 16 ? 90 : 110}
                  fontSize="10"
                  textAnchor="middle"
                  className="fill-zinc-500 dark:fill-zinc-400 text-[10px] select-none pointer-events-none font-medium"
                >
                  {tooth.id}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <div className="flex flex-wrap gap-4 justify-center mt-6">
        {Object.entries(statusColors).map(([status, colorClass]) => (
          <div key={status} className="flex items-center gap-2">
            <div className={cn("w-4 h-4 rounded border border-zinc-200 dark:border-zinc-700", colorClass.replace('fill-', 'bg-').replace('dark:fill-', 'dark:bg-'))} />
            <span className="text-sm capitalize text-zinc-600 dark:text-zinc-400">
               {/* Fallback to simple title case if translation missing during dev */}
              {t ? t(`odontogram.status.${status}`) : status.replace('_', ' ')}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}