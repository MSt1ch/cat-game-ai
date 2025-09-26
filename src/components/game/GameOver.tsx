'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

type GameOverProps = {
  score: number;
  onRestart: () => void;
};

export default function GameOver({ score, onRestart }: GameOverProps) {
  return (
    <div className="z-20 w-full max-w-lg" style={{width: 800}}>
      <Card className="text-center bg-background/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-5xl font-headline text-destructive">GAME OVER</CardTitle>
          <CardDescription className="text-lg">Your cat-ship met an unfortunate end.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-xl">Final Score:</p>
          <p className="text-6xl font-bold text-primary">{score}</p>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button onClick={onRestart} size="lg" className="text-xl px-10 py-6">
            Again?
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
