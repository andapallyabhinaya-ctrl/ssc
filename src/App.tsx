import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Ghost } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };

const SONGS = [
  {
    id: 1,
    title: "Synthwave Alpha",
    artist: "AI Gen Node",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "Neon Horizon",
    artist: "AI Gen Node",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    title: "Cybernetic Groove",
    artist: "AI Gen Node",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

export default function App() {
  // Game State
  const [snake, setSnake] = useState<{ x: number; y: number }[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<{ x: number; y: number }>(INITIAL_DIRECTION);
  const [nextDirection, setNextDirection] = useState<{ x: number; y: number }>(INITIAL_DIRECTION);
  const [food, setFood] = useState<{ x: number; y: number }>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isGameRunning, setIsGameRunning] = useState(false);

  // Audio State
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Generate random food position
  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, [snake]);

  // Restart Game
  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setNextDirection(INITIAL_DIRECTION);
    setScore(0);
    setIsGameOver(false);
    setIsGameRunning(true);
    setFood({ x: 5, y: 5 });
  };

  // Game Loop
  useEffect(() => {
    if (!isGameRunning || isGameOver) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: (head.x + nextDirection.x + GRID_SIZE) % GRID_SIZE,
          y: (head.y + nextDirection.y + GRID_SIZE) % GRID_SIZE,
        };

        // Check collision with self
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setIsGameOver(true);
          setIsGameRunning(false);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check collision with food
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => s + 10);
          setFood(generateFood());
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
      setDirection(nextDirection);
    };

    const gameInterval = setInterval(moveSnake, 120);
    return () => clearInterval(gameInterval);
  }, [isGameRunning, isGameOver, nextDirection, food, generateFood]);

  // Keyboard Controls (Snake)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
      }

      setNextDirection((prevDir) => {
        switch (e.key) {
          case 'ArrowUp':
            if (direction.y !== 1) return { x: 0, y: -1 };
            break;
          case 'ArrowDown':
            if (direction.y !== -1) return { x: 0, y: 1 };
            break;
          case 'ArrowLeft':
            if (direction.x !== 1) return { x: -1, y: 0 };
            break;
          case 'ArrowRight':
            if (direction.x !== -1) return { x: 1, y: 0 };
            break;
        }
        return prevDir;
      });
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  // Audio Controls
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentSongIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const playNextSong = () => {
    setCurrentSongIndex((prev) => (prev + 1) % SONGS.length);
    setIsPlaying(true);
  };

  const playPrevSong = () => {
    setCurrentSongIndex((prev) => (prev - 1 + SONGS.length) % SONGS.length);
    setIsPlaying(true);
  };

  const handleSongEnded = () => {
    playNextSong();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 md:p-8 font-sans selection:bg-fuchsia-500/30">
      <audio
        ref={audioRef}
        src={SONGS[currentSongIndex].url}
        onEnded={handleSongEnded}
        preload="metadata"
      />

      {/* Header */}
      <header className="mb-8 text-center animate-pulse duration-3000">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter drop-shadow-[0_0_15px_rgba(236,72,153,0.8)] flex items-center justify-center gap-3">
          <Ghost className="w-10 h-10 text-cyan-400" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">
            Neon Snake
          </span>
        </h1>
        <p className="mt-2 text-fuchsia-400 tracking-widest uppercase text-sm font-semibold opacity-80">
          Retro Arcade & Synth Lounge
        </p>
      </header>

      <div className="w-full max-w-6xl flex flex-col xl:flex-row gap-8 items-center xl:items-start justify-center">
        
        {/* Play Area / Snake Game */}
        <div className="flex-1 w-full max-w-lg flex flex-col items-center">
          
          <div className="w-full flex justify-between items-end mb-4 px-2">
             <div className="flex flex-col">
               <span className="text-xs uppercase tracking-widest text-cyan-500 font-bold mb-1">Score</span>
               <span className="text-3xl font-mono text-fuchsia-400 drop-shadow-[0_0_8px_rgba(236,72,153,0.8)] leading-none">{score.toString().padStart(4, '0')}</span>
             </div>
             
             {!isGameRunning && !isGameOver && (
               <button 
                 onClick={resetGame}
                 className="px-6 py-2 bg-transparent border-2 border-cyan-400 text-cyan-400 font-bold tracking-widest uppercase rounded cursor-pointer hover:bg-cyan-400 hover:text-slate-950 transition-all shadow-[0_0_10px_rgba(34,211,238,0.5)] hover:shadow-[0_0_20px_rgba(34,211,238,0.8)]"
               >
                 Start Game
               </button>
             )}
          </div>

          <div 
            className="w-full aspect-square bg-slate-900 border-2 border-fuchsia-500 rounded-lg overflow-hidden relative shadow-[0_0_30px_rgba(236,72,153,0.3)] ring-1 ring-white/10"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
              gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
            }}
          >
            {/* Grid Overlay */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:5%_5%]" />

            {/* Game Over Overlay */}
            {isGameOver && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                <h2 className="text-4xl font-black text-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.8)] mb-2 animate-bounce">GAME OVER</h2>
                <p className="text-xl text-slate-300 font-mono mb-6">Final Score: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-8 py-3 bg-fuchsia-600 text-white font-bold tracking-widest uppercase rounded cursor-pointer hover:bg-fuchsia-500 transition-all shadow-[0_0_15px_rgba(236,72,153,0.6)]"
                >
                  Play Again
                </button>
              </div>
            )}

            {/* Snake */}
            {snake.map((segment, index) => {
              const isHead = index === 0;
              return (
                <div
                  key={`${index}-${segment.x}-${segment.y}`}
                  style={{
                    gridColumnStart: segment.x + 1,
                    gridRowStart: segment.y + 1,
                  }}
                  className={`${
                    isHead ? 'bg-cyan-400 z-10 shadow-[0_0_10px_rgba(34,211,238,1)] rounded-sm' : 'bg-cyan-500/80 shadow-[0_0_5px_rgba(34,211,238,0.5)] rounded-sm scale-90'
                  }`}
                />
              );
            })}

            {/* Food */}
            <div
              style={{
                gridColumnStart: food.x + 1,
                gridRowStart: food.y + 1,
              }}
              className="bg-fuchsia-500 rounded-full scale-75 shadow-[0_0_12px_rgba(236,72,153,1)] animate-pulse"
            />
          </div>

          {/* Mobile Controls Hint */}
          <div className="mt-6 text-sm text-slate-500 flex items-center gap-2">
            <span className="hidden md:inline">Use Arrow Keys to move</span>
            <span className="md:hidden">Swipe to move is not supported yet, attach a keyboard!</span>
          </div>

        </div>

        {/* Media / Audio Panel */}
        <div className="w-full max-w-sm flex flex-col gap-6">
          
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-md shadow-xl relative overflow-hidden group">
            {/* Ambient background glow for player */}
            <div className={`absolute -inset-20 bg-cyan-500/10 blur-3xl rounded-[100%] transition-opacity duration-1000 pointer-events-none ${isPlaying ? 'opacity-100' : 'opacity-0'}`} />

            <div className="relative z-10">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
                Now Playing
                {isPlaying && (
                  <span className="flex gap-1 items-end ml-auto h-4">
                    <span className="w-1 bg-cyan-400 h-full animate-[bounce_1s_infinite_100ms]" />
                    <span className="w-1 bg-fuchsia-400 h-3/4 animate-[bounce_1s_infinite_200ms]" />
                    <span className="w-1 bg-cyan-400 h-1/2 animate-[bounce_1s_infinite_300ms]" />
                  </span>
                )}
              </h3>

              <div className="mb-6">
                <p className="text-fuchsia-400 font-bold text-lg leading-tight truncate">
                  {SONGS[currentSongIndex].title}
                </p>
                <p className="text-slate-400 text-sm">
                  {SONGS[currentSongIndex].artist}
                </p>
              </div>

              {/* Progress bar mock */}
              <div className="w-full h-1 bg-slate-800 rounded-full mb-6 overflow-hidden">
                <div className={`h-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 ${isPlaying ? 'w-full animate-[pulse_4s_ease-in-out_infinite]' : 'w-0'}`} />
              </div>

              <div className="flex items-center justify-between">
                <button 
                  onClick={playPrevSong}
                  className="p-3 text-slate-300 hover:text-cyan-400 transition-colors"
                >
                  <SkipBack className="w-6 h-6 fill-current" />
                </button>
                
                <button 
                  onClick={togglePlayPause}
                  className="w-16 h-16 rounded-full bg-slate-800 border-2 border-fuchsia-500 flex items-center justify-center text-white hover:bg-fuchsia-500 transition-all shadow-[0_0_15px_rgba(236,72,153,0.3)] hover:shadow-[0_0_25px_rgba(236,72,153,0.6)]"
                >
                  {isPlaying ? (
                    <Pause className="w-8 h-8 fill-current" />
                  ) : (
                    <Play className="w-8 h-8 fill-current ml-1" />
                  )}
                </button>

                <button 
                  onClick={playNextSong}
                  className="p-3 text-slate-300 hover:text-cyan-400 transition-colors"
                >
                  <SkipForward className="w-6 h-6 fill-current" />
                </button>
              </div>

              <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between">
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-2 text-sm"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  {isMuted ? 'Muted' : 'Sound On'}
                </button>
                <span className="text-xs font-mono text-slate-600">Track {currentSongIndex + 1} / {SONGS.length}</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800/50">
            <h4 className="text-sm uppercase tracking-widest text-slate-400 font-bold mb-4">Playlist</h4>
            <ul className="space-y-3">
              {SONGS.map((song, index) => (
                <li 
                  key={song.id} 
                  className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                    index === currentSongIndex 
                      ? 'bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-300' 
                      : 'hover:bg-slate-800/50 text-slate-400'
                  }`}
                  onClick={() => {
                    setCurrentSongIndex(index);
                    setIsPlaying(true);
                  }}
                >
                  <div>
                    <p className={`font-semibold text-sm ${index === currentSongIndex ? 'text-fuchsia-400' : 'text-slate-300'}`}>{song.title}</p>
                    <p className="text-xs opacity-70">{song.artist}</p>
                  </div>
                  {index === currentSongIndex && isPlaying && (
                    <Volume2 className="w-4 h-4 text-cyan-400 animate-pulse" />
                  )}
                </li>
              ))}
            </ul>
          </div>
          
        </div>

      </div>
    </div>
  );
}
