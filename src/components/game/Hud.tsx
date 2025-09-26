import { Zap, Heart, Shield, RadioTower, Cat } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

type HudProps = {
  energy: number;
  hull: number;
  score: number;
  autopilot: boolean;
  purrChargeUses: number;
};

const HudItem = ({ icon, label, value, maxValue, showProgress = false }: { icon: React.ReactNode, label: string, value: string | number, maxValue?: number, showProgress?: boolean }) => (
  <div className="flex items-center gap-3 bg-background/50 backdrop-blur-sm p-2 rounded-lg border border-primary/20">
    {icon}
    <div className="flex-grow">
      <div className="flex justify-between items-baseline">
        <span className="font-bold text-sm text-primary-foreground/80">{label}</span>
        <span className="font-mono font-bold text-lg">{value}</span>
      </div>
      {showProgress && maxValue && <Progress value={typeof value === 'number' ? (value / maxValue) * 100 : 0} className="h-2 mt-1" />}
    </div>
  </div>
);

export default function Hud({ energy, hull, score, autopilot, purrChargeUses }: HudProps) {
  return (
    <>
      {/* Top-left HUD */}
      <div className="absolute top-4 left-4 flex flex-col gap-2 w-52">
        <HudItem icon={<Zap className="w-6 h-6 text-yellow-400" />} label="Energy" value={`${Math.round(energy)}%`} maxValue={100} showProgress />
        <HudItem icon={<Heart className="w-6 h-6 text-red-500" />} label="Hull" value={`${hull}/20`} maxValue={20} showProgress />
      </div>

      {/* Top-right HUD */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 w-52 text-right items-end">
        <div className="bg-background/50 backdrop-blur-sm p-2 rounded-lg border border-primary/20 w-full">
            <span className="font-bold text-sm text-primary-foreground/80">Score</span>
            <p className="font-mono font-bold text-3xl">{score}</p>
        </div>
      </div>
      
      {/* Bottom-left HUD */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-2 w-52">
         <div className={`flex items-center gap-3 bg-background/50 backdrop-blur-sm p-2 rounded-lg border border-primary/20 transition-colors ${autopilot ? 'border-accent' : 'border-primary/20'}`}>
            <RadioTower className={`w-6 h-6 transition-colors ${autopilot ? 'text-accent' : 'text-muted-foreground'}`} />
            <div>
                <span className="font-bold text-sm text-primary-foreground/80">Autopilot</span>
                <p className={`font-bold text-lg leading-tight ${autopilot ? 'text-accent' : 'text-muted-foreground'}`}>{autopilot ? 'ENABLED' : 'DISABLED'}</p>
            </div>
        </div>
      </div>
      
      {/* Bottom-right HUD */}
       <div className="absolute bottom-4 right-4 flex flex-col gap-2 w-52">
         <div className="flex items-center gap-3 bg-background/50 backdrop-blur-sm p-2 rounded-lg border border-primary/20">
            <Cat className="w-6 h-6 text-primary" />
            <div>
                <span className="font-bold text-sm text-primary-foreground/80">Purr-Charge</span>
                <p className="font-mono font-bold text-lg leading-tight">{purrChargeUses} / 3</p>
            </div>
        </div>
      </div>
    </>
  );
}
