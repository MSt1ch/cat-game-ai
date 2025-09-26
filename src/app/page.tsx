'use client';
import { useState, useEffect } from 'react';
import GameContainer from '@/components/game/GameContainer';

const Starfield = () => {
  const [stars, setStars] = useState<{ x: number; y: number; size: number; delay: number }[]>([]);

  useEffect(() => {
    const generateStars = () => {
      const newStars = Array.from({ length: 100 }).map(() => ({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2 + 1,
        delay: Math.random() * 5,
      }));
      setStars(newStars);
    };
    generateStars();
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {stars.map((star, i) => (
        <div
          key={i}
          className="star"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
    </div>
  );
};

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 md:p-12 relative overflow-hidden">
      <Starfield />
      <div className="z-10 text-center mb-8">
        <h1 className="text-4xl md:text-6xl font-bold text-primary font-headline">Space Cat Navigator</h1>
        <p className="text-muted-foreground mt-2">
          Стрелки: Двигаться, Пробел: Стрелять. Команды: meow/purr (автопилот), meow-meow, purr-meow.
        </p>
      </div>
      <GameContainer />
    </main>
  );
}
