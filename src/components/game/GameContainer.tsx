'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { CatShip } from './CatShip';
import Hud from './Hud';
import CommandConsole from './CommandConsole';
import GameOver from './GameOver';

const GAME_WIDTH = 800;
const GAME_HEIGHT = 600;
const SHIP_WIDTH = 50;
const SHIP_SPEED = 300; // pixels per second
const PROJECTILE_SPEED = 500;
const MAX_ENERGY = 100;
const MAX_HULL = 20;
const ENERGY_REGEN_RATE = 1; // per second
const AUTOPILOT_ENERGY_DRAIN = 1; // per second
const SHOT_COST = 5;
const HULL_DAMAGE = 3;
const ASTEROID_SPAWN_RATE = 2000; // ms
const ENERGY_PICKUP_VALUE = 10;
const ENERGY_PICKUP_SPEED = 100; // pixels per second
const MAX_PURR_CHARGES = 3;
const AUTOPILOT_UPDATE_INTERVAL = 250; // ms

type GameObject = {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

type Asteroid = GameObject & { speed: number };
type Projectile = GameObject;
type EnergyPickup = GameObject;

export default function GameContainer() {
  const [gameStatus, setGameStatus] = useState<'playing' | 'ejecting' | 'gameOver'>('playing');
  const [ship, setShip] = useState<GameObject>({ id: 0, x: GAME_WIDTH / 2 - SHIP_WIDTH / 2, y: GAME_HEIGHT - 70, width: SHIP_WIDTH, height: 60 });
  const [asteroids, setAsteroids] = useState<Asteroid[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [energyPickups, setEnergyPickups] = useState<EnergyPickup[]>([]);
  const [explosions, setExplosions] = useState<GameObject[]>([]);
  
  const [energy, setEnergy] = useState(MAX_ENERGY);
  const [hull, setHull] = useState(MAX_HULL);
  const [score, setScore] = useState(0);
  const [autopilot, setAutopilot] = useState(false);
  const [purrChargeUses, setPurrChargeUses] = useState(MAX_PURR_CHARGES);

  const keysPressed = useRef<Record<string, boolean>>({});
  const lastTime = useRef(performance.now());
  const gameLoopRef = useRef<number>();
  const lastAsteroidSpawn = useRef(0);
  const nextId = useRef(1);
  const lastAutopilotUpdate = useRef(0);
  const shipTargetX = useRef<number | null>(null);

  const getNextId = () => {
    const id = nextId.current;
    nextId.current += 1;
    return id;
  };

  const resetGame = () => {
    setShip({ id: 0, x: GAME_WIDTH / 2 - SHIP_WIDTH / 2, y: GAME_HEIGHT - 70, width: SHIP_WIDTH, height: 60 });
    setAsteroids([]);
    setProjectiles([]);
    setEnergyPickups([]);
    setEnergy(MAX_ENERGY);
    setHull(MAX_HULL);
    setScore(0);
    setAutopilot(false);
    setPurrChargeUses(MAX_PURR_CHARGES);
    setGameStatus('playing');
    lastTime.current = performance.now();
    nextId.current = 1;
    shipTargetX.current = null;
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  };

  const processCommand = (command: string): string | undefined => {
    switch (command.toLowerCase()) {
      case 'meow':
        setAutopilot(true);
        shipTargetX.current = ship.x;
        return 'Autopilot enabled.';
      case 'purr':
        setAutopilot(false);
        shipTargetX.current = null;
        return 'Autopilot disabled.';
      case 'meow-meow':
        if (energy >= 50) {
          setEnergy(e => e - 50);
          setExplosions(prev => [...prev, ...asteroids.map(a => ({...a, id: getNextId()}))]);
          setAsteroids([]);
          return 'All asteroids destroyed!';
        } else {
          return 'Insufficient energy for meow-meow.';
        }
      case 'purr-meow':
        if (purrChargeUses > 0) {
          setEnergy(MAX_ENERGY);
          setPurrChargeUses(p => p - 1);
          return 'Energy fully recharged!';
        } else {
          return 'No purr-meow charges remaining.';
        }
      default:
        return 'Unknown command.';
    }
  };

  const gameLoop = useCallback((time: number) => {
    if (gameStatus !== 'playing') return;

    const deltaTime = (time - lastTime.current) / 1000;
    lastTime.current = time;

    let shipMovementX = 0;
    
    // --- Ship Movement ---
    if (!autopilot) {
      if (keysPressed.current['arrowleft']) {
          shipMovementX -= SHIP_SPEED * deltaTime;
      }
      if (keysPressed.current['arrowright']) {
          shipMovementX += SHIP_SPEED * deltaTime;
      }
    } else {
      setEnergy(e => Math.max(0, e - AUTOPILOT_ENERGY_DRAIN * deltaTime));
      if (time - lastAutopilotUpdate.current > AUTOPILOT_UPDATE_INTERVAL) {
        lastAutopilotUpdate.current = time;
  
        const threats = asteroids.filter(a => a.y < ship.y && a.y > ship.y - 400 && Math.abs(a.x - ship.x) < a.width / 2 + ship.width / 2 + 50);
  
        if (threats.length > 0) {
          const closestThreat = threats.sort((a, b) => (ship.y - a.y) - (ship.y - b.y))[0];
  
          const shipCenterX = ship.x + ship.width / 2;
          const threatCenterX = closestThreat.x + closestThreat.width / 2;
  
          const willCollide = Math.abs(threatCenterX - shipCenterX) < (closestThreat.width / 2 + ship.width / 2);
  
          if (willCollide) {
            const dodgeLeft = ship.x - ship.width;
            const dodgeRight = ship.x + ship.width;
            
            const isLeftSafe = !asteroids.some(a => 
                a.y < ship.y && 
                Math.abs(a.x - dodgeLeft) < a.width / 2 + ship.width / 2
            );
            
            const isRightSafe = !asteroids.some(a => 
                a.y < ship.y && 
                Math.abs(a.x - dodgeRight) < a.width / 2 + ship.width / 2
            );

            if (ship.x > GAME_WIDTH / 2 && isLeftSafe) {
                shipTargetX.current = Math.max(0, ship.x - ship.width * 1.5);
            } else if (isRightSafe) {
                shipTargetX.current = Math.min(GAME_WIDTH - ship.width, ship.x + ship.width * 1.5);
            } else if (isLeftSafe) {
                shipTargetX.current = Math.max(0, ship.x - ship.width * 1.5);
            }
          }
        } else {
            if (Math.abs(ship.x - GAME_WIDTH/2) > 100) {
                shipTargetX.current = GAME_WIDTH / 2 - ship.width / 2;
            }
        }
      }
      
      if (shipTargetX.current !== null) {
        const diff = shipTargetX.current - ship.x;
        if (Math.abs(diff) > 5) {
            shipMovementX = Math.sign(diff) * SHIP_SPEED * deltaTime;
        } else {
            shipTargetX.current = null;
        }
      }
    }

    setShip(prevShip => ({
        ...prevShip,
        x: Math.max(0, Math.min(GAME_WIDTH - SHIP_WIDTH, prevShip.x + shipMovementX))
    }));

    if (!autopilot) {
        setEnergy(e => Math.min(MAX_ENERGY, e + ENERGY_REGEN_RATE * deltaTime));
    }

    // --- Asteroid Generation ---
    if (time - lastAsteroidSpawn.current > ASTEROID_SPAWN_RATE) {
      lastAsteroidSpawn.current = time;
      const size = Math.random() * 40 + 20;
      setAsteroids(prev => [...prev, {
        id: getNextId(),
        x: Math.random() * (GAME_WIDTH - size),
        y: -size,
        width: size,
        height: size,
        speed: Math.random() * 50 + 50,
      }]);
    }
    
    // --- Update Positions ---
    setAsteroids(prev => prev.map(a => ({ ...a, y: a.y + a.speed * deltaTime })).filter(a => a.y < GAME_HEIGHT));
    setProjectiles(prev => prev.map(p => ({ ...p, y: p.y - PROJECTILE_SPEED * deltaTime })).filter(p => p.y > -p.height));
    setEnergyPickups(prev => prev.map(e => ({ ...e, y: e.y + ENERGY_PICKUP_SPEED * deltaTime })).filter(e => e.y < GAME_HEIGHT));


    // --- Collision Detection ---
    let newHull = hull;
    let newScore = score;
    let newEnergy = energy;
    
    const hitAsteroidIds = new Set<number>();
    const spentProjectileIds = new Set<number>();
    const collectedPickupIds = new Set<number>();
    const newExplosions: GameObject[] = [];
    const newEnergyPickups: EnergyPickup[] = [];

    // Projectile vs Asteroid
    for (const projectile of projectiles) {
        if (spentProjectileIds.has(projectile.id)) continue;
        for (const asteroid of asteroids) {
            if (hitAsteroidIds.has(asteroid.id)) continue;

            if (checkCollision(projectile, asteroid)) {
                hitAsteroidIds.add(asteroid.id);
                spentProjectileIds.add(projectile.id);
                newExplosions.push({...asteroid, id: getNextId()});
                newScore += Math.round(100 / asteroid.width);
                
                if (Math.random() < 0.25) { // 25% chance to drop energy
                  newEnergyPickups.push({ id: getNextId(), x: asteroid.x, y: asteroid.y, width: 20, height: 20 });
                }
            }
        }
    }
    
    // Ship vs Asteroid
    for (const asteroid of asteroids) {
      if (hitAsteroidIds.has(asteroid.id)) continue;
      if (checkCollision(ship, asteroid)) {
        newHull -= HULL_DAMAGE;
        hitAsteroidIds.add(asteroid.id);
        newExplosions.push({...asteroid, id: getNextId()});
      }
    }
    
    // Ship vs Energy Pickup
    for (const pickup of energyPickups) {
        if(checkCollision(ship, pickup)) {
            newEnergy = Math.min(MAX_ENERGY, newEnergy + ENERGY_PICKUP_VALUE);
            collectedPickupIds.add(pickup.id);
        }
    }
    
    if (newHull !== hull) setHull(newHull);
    if (newScore !== score) setScore(newScore);
    if (newEnergy !== energy) setEnergy(newEnergy);

    if (newExplosions.length > 0) {
      setExplosions(prev => [...prev, ...newExplosions]);
    }
    
    if (hitAsteroidIds.size > 0) {
      setAsteroids(prev => prev.filter(a => !hitAsteroidIds.has(a.id)));
    }
    if (spentProjectileIds.size > 0) {
      setProjectiles(prev => prev.filter(p => !spentProjectileIds.has(p.id)));
    }
    if (collectedPickupIds.size > 0 || newEnergyPickups.length > 0) {
      setEnergyPickups(prev => [...prev.filter(p => !collectedPickupIds.has(p.id)), ...newEnergyPickups]);
    }


    if (newHull <= 0) {
      setGameStatus('ejecting');
      setTimeout(() => setGameStatus('gameOver'), 2000);
      return;
    }

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [gameStatus, hull, energy, score, autopilot, ship, asteroids, projectiles, energyPickups]);
  
  const checkCollision = (obj1: GameObject, obj2: GameObject) => {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;
      if (e.key === ' ') {
        e.preventDefault();
        setEnergy(prevEnergy => {
          if (prevEnergy >= SHOT_COST) {
            setProjectiles(prev => [...prev, {
              id: getNextId(),
              x: ship.x + SHIP_WIDTH / 2 - 2.5,
              y: ship.y,
              width: 5,
              height: 10,
            }]);
            return prevEnergy - SHOT_COST;
          }
          return prevEnergy;
        });
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    gameLoopRef.current = requestAnimationFrame(gameLoop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [gameLoop, ship.x, ship.y]);
  
  useEffect(() => {
    if (explosions.length > 0) {
        const timer = setTimeout(() => setExplosions([]), 500);
        return () => clearTimeout(timer);
    }
  }, [explosions]);
  
  useEffect(() => {
    if (autopilot && energy <= 0) {
      setAutopilot(false);
      shipTargetX.current = null;
    }
  }, [energy, autopilot]);

  if (gameStatus === 'gameOver') {
    return <GameOver score={Math.round(score)} onRestart={resetGame} />;
  }

  return (
    <div className="z-10 flex flex-col items-center">
      <div
        className="relative bg-background/50 border-2 border-primary/50 shadow-lg shadow-primary/20"
        style={{ width: GAME_WIDTH, height: GAME_HEIGHT, overflow: 'hidden' }}
      >
        <Hud energy={energy} hull={hull} score={Math.round(score)} autopilot={autopilot} purrChargeUses={purrChargeUses} />
        
        {gameStatus === 'ejecting' && (
            <>
                <div className="absolute pod-eject" style={{ left: ship.x, top: ship.y }}>
                    <svg width="20" height="30" viewBox="0 0 20 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10 0 L18 10 L2 10 Z" fill="hsl(var(--primary))"/>
                        <rect x="2" y="10" width="16" height="20" rx="4" fill="#B0C4DE"/>
                    </svg>
                </div>
                <div className="absolute text-2xl text-accent font-bold left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2">
                  Cat saved!
                </div>
                <div className="explosion" style={{ left: ship.x - ship.width/2, top: ship.y - ship.height/2 }}></div>
            </>
        )}
        
        {gameStatus === 'playing' && (
            <div style={{ position: 'absolute', left: ship.x, top: ship.y }}>
              <CatShip isThrusting={!!(keysPressed.current['arrowleft'] || keysPressed.current['arrowright'] || (autopilot && shipTargetX.current !== null))} />
            </div>
        )}

        {projectiles.map(p => (
          <div key={p.id} className="absolute bg-accent rounded-sm" style={{ left: p.x, top: p.y, width: p.width, height: p.height }} />
        ))}
        {asteroids.map(a => (
          <div key={a.id} className="absolute bg-stone-500 rounded-full" style={{ left: a.x, top: a.y, width: a.width, height: a.height }} />
        ))}
        {energyPickups.map(e => (
          <div key={e.id} className="absolute text-accent font-bold text-2xl" style={{ left: e.x, top: e.y, width: e.width, height: e.height }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-full h-full"><path d="M11.9999 1.5C6.74992 1.5 2.49992 5.75 2.49992 11C2.49992 16.25 6.74992 20.5 11.9999 20.5C17.2499 20.5 21.4999 16.25 21.4999 11C21.4999 5.75 17.2499 1.5 11.9999 1.5ZM11.9999 18.5C7.85992 18.5 4.49992 15.14 4.49992 11C4.49992 6.86 7.85992 3.5 11.9999 3.5C16.1399 3.5 19.4999 6.86 19.4999 11C19.4999 15.14 16.1399 18.5 11.9999 18.5ZM13.4999 12.5V15.5H10.4999V12.5H7.49992L11.9999 5.5L16.4999 12.5H13.4999Z"/></svg>
          </div>
        ))}
        {explosions.map(e => (
          <div key={e.id} className="explosion" style={{ left: e.x, top: e.y, width: e.width, height: e.height }}/>
        ))}

      </div>
      <CommandConsole onCommand={processCommand} disabled={gameStatus !== 'playing'} />
    </div>
  );
}
