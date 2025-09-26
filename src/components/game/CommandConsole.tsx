'use client';

import { useState, useTransition, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Terminal, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type CommandConsoleProps = {
  onCommand: (command: string) => string | undefined;
  disabled: boolean;
};

const commands = [
    { command: 'meow', description: 'Enable autopilot' },
    { command: 'purr', description: 'Disable autopilot' },
    { command: 'meow-meow', description: 'Destroy all asteroids (costs 50 energy)' },
    { command: 'purr-meow', description: 'Recharge energy (uses 1 charge)' },
];

export default function CommandConsole({ onCommand, disabled }: CommandConsoleProps) {
  const [input, setInput] = useState('');
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ message: string; key: number } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isPending || disabled) return;

    startTransition(() => {
      const feedbackMessage = onCommand(input);
      if (feedbackMessage) {
        setFeedback({ message: feedbackMessage, key: Date.now() });
      }
      setInput('');
    });
  };
  
    useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => {
        setFeedback(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);


  const handleCommandSelect = (command: string) => {
    setInput(command);
  }

  return (
    <div className="z-10 w-full max-w-lg mt-4 relative">
        {feedback && (
          <div
            key={feedback.key}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-full bg-popover text-popover-foreground px-3 py-1.5 text-sm rounded-md shadow-lg animate-in fade-in"
          >
            {feedback.message}
          </div>
        )}
      <form onSubmit={handleSubmit} className="flex w-full items-center space-x-2">
        <div className="relative flex-grow">
          <Terminal className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Enter command... (e.g. 'meow')"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isPending || disabled}
            className="pl-10 text-base"
          />
        </div>
        
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" disabled={disabled}>
                    <ChevronDown className="h-4 w-4" />
                    <span className="sr-only">Show Commands</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {commands.map(({ command, description }) => (
                    <DropdownMenuItem key={command} onSelect={() => handleCommandSelect(command)}>
                        <span className="font-mono">{command}</span>
                        <span className="ml-4 text-muted-foreground">{description}</span>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>

        <Button type="submit" disabled={isPending || disabled}>
          Execute
        </Button>
      </form>
    </div>
  );
}
