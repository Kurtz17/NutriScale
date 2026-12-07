'use client';

import {
  Activity,
  Ban,
  Droplet,
  Flame,
  Heart,
  Nut,
  ShieldAlert,
  Wheat,
} from 'lucide-react';

import ProgressBar from './progress-bar';

interface StatCardProps {
  stat: {
    title: string;
    value: string;
    progress?: number;
    status?: string;
  };
}

export default function StatCard({ stat }: StatCardProps) {
  // 🔹 Pilih icon berdasarkan title
  const getIcon = () => {
    switch (stat.title) {
      case 'WHO Z-Score (HAZ)':
      case 'Body Mass Index (BMI)':
        return <Activity className="w-5 h-5 text-gray-500" />;
      case 'Daily Calories':
        return <Flame className="w-5 h-5 text-gray-500" />;
      case 'Protein Intake':
        return <Droplet className="w-5 h-5 text-gray-500" />;
      case 'Carbohydrate Intake':
        return <Wheat className="w-5 h-5 text-gray-500" />;
      case 'Fat Intake':
        return <Nut className="w-5 h-5 text-gray-500" />;
      case 'Food Allergies':
      case 'Alergi Makanan':
        return <ShieldAlert className="w-5 h-5 text-rose-500" />;
      case 'Dietary Restrictions':
      case 'Pantangan Makanan':
        return <Ban className="w-5 h-5 text-amber-500" />;
      case 'Health Status':
        return <Heart className="w-5 h-5 text-gray-500" />;
      default:
        return null;
    }
  };

  const isAllergyOrRestriction =
    stat.title.includes('Allerg') ||
    stat.title.includes('Alergi') ||
    stat.title.includes('Restriction') ||
    stat.title.includes('Pantangan');

  const isNoData =
    isAllergyOrRestriction &&
    (stat.value.toLowerCase() === 'tidak ada' || !stat.value.trim());

  const isTagList = isAllergyOrRestriction && !isNoData;

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition duration-300 p-5 w-full">
      {/* HEADER */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        {getIcon()}
        <span>{stat.title}</span>
      </div>

      {/* VALUE */}
      <div className="mt-4">
        {isTagList ? (
          <div className="flex flex-wrap gap-1.5 mt-2 min-h-[32px] items-center">
            {stat.value.split(',').map((item, idx) => {
              const trimmed = item.trim();
              if (!trimmed) return null;
              return (
                <span
                  key={idx}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg ${
                    stat.title.includes('Allerg') ||
                    stat.title.includes('Alergi')
                      ? 'bg-rose-50 text-rose-700 border border-rose-100'
                      : 'bg-amber-50 text-amber-700 border border-amber-100'
                  }`}
                >
                  {trimmed}
                </span>
              );
            })}
          </div>
        ) : isNoData ? (
          <div className="mt-2 min-h-[32px] flex items-center">
            <span className="inline-block px-2.5 py-1 text-xs font-medium rounded-lg bg-gray-100 text-gray-500">
              Tidak Ada
            </span>
          </div>
        ) : (
          <h2 className="text-2xl font-bold text-gray-800">{stat.value}</h2>
        )}

        {/* PROGRESS (Calories & Protein only) */}
        {stat.progress !== undefined && (
          <div className="mt-3">
            <ProgressBar
              value={stat.progress}
              color={
                stat.title === 'Protein Intake'
                  ? 'green'
                  : stat.title === 'Carbohydrate Intake'
                    ? 'amber'
                    : stat.title === 'Fat Intake'
                      ? 'purple'
                      : 'blue'
              }
            />
            <div className="flex justify-between items-center mt-1">
              <p className="text-xs text-gray-400">
                {Math.round(stat.progress)}% of goal
              </p>
              {stat.progress > 100 && (
                <p className="text-xs text-red-500 font-semibold animate-pulse">
                  ⚠️ Limit exceeded!
                </p>
              )}
            </div>
          </div>
        )}

        {/* STATUS BADGE */}
        {stat.status &&
          (stat.title === 'WHO Z-Score (HAZ)' ||
            stat.title === 'Body Mass Index (BMI)') && (
            <span
              className={`inline-block mt-3 px-3 py-1 text-xs rounded-full font-medium ${
                stat.status.toLowerCase() === 'normal'
                  ? 'bg-green-100 text-green-600'
                  : stat.status.toLowerCase().includes('under')
                    ? 'bg-yellow-100 text-yellow-600'
                    : 'bg-red-100 text-red-600'
              }`}
            >
              {stat.status}
            </span>
          )}

        {/* HEALTH STATUS TEXT */}
        {stat.title === 'Health Status' && (
          <div className="mt-2">
            <p className="text-lg font-semibold text-gray-800">{stat.value}</p>
            <p className="text-sm text-gray-500">Keep up the great work!</p>
          </div>
        )}
      </div>
    </div>
  );
}
