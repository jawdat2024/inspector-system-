import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateScore(sections: any[]): number {
  let totalRating = 0;
  let maxRating = 0;

  sections.forEach(section => {
    section.items.forEach((item: any) => {
      if (item.rating !== undefined) {
        totalRating += item.rating;
        maxRating += 5;
      }
    });
  });

  if (maxRating === 0) return 0;
  return Math.round((totalRating / maxRating) * 100);
}

export function getScoreRating(score: number): { text: string; color: string } {
  if (score >= 95) return { text: 'Excellent', color: 'text-green-400' };
  if (score >= 90) return { text: 'Very Good', color: 'text-blue-400' };
  if (score >= 80) return { text: 'Good', color: 'text-yellow-400' };
  if (score >= 70) return { text: 'Needs Improvement', color: 'text-orange-400' };
  return { text: 'Critical', color: 'text-red-500' };
}
