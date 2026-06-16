import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { Volume2, VolumeX, Music, Play, Pause } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface SoundPlayerRef {
  play: () => void;
  stop: () => void;
}

interface SoundPlayerProps {
  playTriggered: boolean;
  audioUrl?: string;
}

// Beautiful royalty-free Happy Birthday/festive instrumental soundtrack
const DEFAULT_AUDIO_URL = 'https://assets.mixkit.co/active_storage/sfx/123/123.wav'; 
// A sweet ukulele/happy background track:
const FESTIVE_BG_MUSIC_URL = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3'; // Instrumental upbeat

function getYouTubeID(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

const SoundPlayer = forwardRef<SoundPlayerRef, SoundPlayerProps>(function SoundPlayer(
  { playTriggered, audioUrl },
  ref
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytPlayerRef = useRef<any>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [synthPlaying, setSynthPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isControllerVisible, setIsControllerVisible] = useState(false);
  const [isYtReady, setIsYtReady] = useState(false);
  
  const synthTimeoutsRef = useRef<number[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);

  const ytId = getYouTubeID(audioUrl || '');
  const isYouTube = !!ytId;

  useImperativeHandle(ref, () => ({
    play: () => {
      setIsPlaying(true);
      if (isYouTube) {
        const ytPlayer = ytPlayerRef.current;
        if (ytPlayer && typeof ytPlayer.playVideo === 'function') {
          try {
            ytPlayer.playVideo();
          } catch (e) {
            console.error("YT playVideo error:", e);
          }
        }
        // Always try to play fallback standard audio if YouTube does not successfully start within 1.5s
        setTimeout(() => {
          const playerState = ytPlayer && typeof ytPlayer.getPlayerState === 'function' ? ytPlayer.getPlayerState() : -1;
          const YT_State = (window as any).YT?.PlayerState;
          const isActivelyPlaying = YT_State && playerState === YT_State.PLAYING;
          
          if (!isActivelyPlaying) {
            console.warn("YouTube player failed to start in time, running standard audio fallback.");
            const audio = audioRef.current;
            if (audio) {
              audio.play().catch(() => playSynthesizedMelody());
            } else {
              playSynthesizedMelody();
            }
          }
        }, 1500);
      } else {
        const audio = audioRef.current;
        if (audio) {
          audio.play()
            .catch(() => playSynthesizedMelody());
        } else {
          playSynthesizedMelody();
        }
      }
    },
    stop: () => {
      setIsPlaying(false);
      stopSynthesizedMelody();
      const ytPlayer = ytPlayerRef.current;
      if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
        try {
          ytPlayer.pauseVideo();
          ytPlayer.seekTo(0, true);
        } catch (e) {}
      }
      if (audioRef.current) {
        try {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        } catch (e) {}
      }
    }
  }));

  // Play a full synthesized Happy Birthday cute melody as a high-fidelity fallback/complement
  const playSynthesizedMelody = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;
      
      // Notes definitions for Happy Birthday (Note, Duration in fractions of a second)
      const melody = [
        { note: 261.63, dur: 0.35, delay: 0 },      // C4
        { note: 261.63, dur: 0.15, delay: 0.4 },    // C4
        { note: 293.66, dur: 0.5, delay: 0.6 },     // D4
        { note: 261.63, dur: 0.5, delay: 1.15 },    // C4
        { note: 349.23, dur: 0.5, delay: 1.7 },     // F4
        { note: 329.63, dur: 1.0, delay: 2.25 },    // E4

        { note: 261.63, dur: 0.35, delay: 3.4 },    // C4
        { note: 261.63, dur: 0.15, delay: 3.8 },    // C4
        { note: 293.66, dur: 0.5, delay: 4.0 },     // D4
        { note: 261.63, dur: 0.5, delay: 4.55 },    // C4
        { note: 392.00, dur: 0.5, delay: 5.1 },     // G4
        { note: 349.23, dur: 1.0, delay: 5.65 },    // F4

        { note: 261.63, dur: 0.35, delay: 6.8 },    // C4
        { note: 261.63, dur: 0.15, delay: 7.2 },    // C4
        { note: 523.25, dur: 0.5, delay: 7.4 },     // C5
        { note: 440.00, dur: 0.5, delay: 7.95 },    // A4
        { note: 349.23, dur: 0.5, delay: 8.5 },     // F4
        { note: 329.63, dur: 0.5, delay: 9.05 },    // E4
        { note: 293.66, dur: 1.0, delay: 9.6 },     // D4

        { note: 466.16, dur: 0.35, delay: 10.8 },   // A#4
        { note: 466.16, dur: 0.15, delay: 11.2 },   // A#4
        { note: 440.00, dur: 0.5, delay: 11.4 },    // A4
        { note: 349.23, dur: 0.5, delay: 11.95 },   // F4
        { note: 392.00, dur: 0.5, delay: 12.5 },    // G4
        { note: 349.23, dur: 1.2, delay: 13.05 }    // F4
      ];

      setSynthPlaying(true);

      melody.forEach((item) => {
        const timeoutId = window.setTimeout(() => {
          if (isMuted || !playTriggered) return;

          // Cute warm chime synthesis
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator(); // simple secondary harmonic for fullness
          const gainNode = ctx.createGain();

          osc1.type = 'triangle';
          osc2.type = 'sine';

          osc1.frequency.setValueAtTime(item.note, ctx.currentTime);
          osc2.frequency.setValueAtTime(item.note * 2, ctx.currentTime); // octave harmonic

          // Smooth attack and decay envelope
          gainNode.gain.setValueAtTime(0, ctx.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.05); // attack
          gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + item.dur); // decay

          osc1.connect(gainNode);
          osc2.connect(gainNode);
          gainNode.connect(ctx.destination);

          osc1.start();
          osc2.start();

          osc1.stop(ctx.currentTime + item.dur);
          osc2.stop(ctx.currentTime + item.dur);
        }, item.delay * 1000);

        synthTimeoutsRef.current.push(timeoutId);
      });

      // Loop synthesized song recursively
      const loopTimeout = window.setTimeout(() => {
        if (playTriggered && !isMuted) {
          playSynthesizedMelody();
        }
      }, 15000);
      synthTimeoutsRef.current.push(loopTimeout);

    } catch (e) {
      console.warn('Web Audio synthesis failed', e);
    }
  };

  const stopSynthesizedMelody = () => {
    synthTimeoutsRef.current.forEach((id) => clearTimeout(id));
    synthTimeoutsRef.current = [];
    setSynthPlaying(false);
    if (audioContextRef.current) {
      try {
        audioContextRef.current.close();
      } catch (e) {}
      audioContextRef.current = null;
    }
  };

  // YouTube player initialization API loading and player creation
  useEffect(() => {
    if (!isYouTube || !ytId) return;

    // Load YouTube API script
    if (!(window as any).YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    let intervalId: any;

    const initPlayer = () => {
      const YT = (window as any).YT;
      if (YT && YT.Player) {
        clearInterval(intervalId);

        if (ytPlayerRef.current) {
          try {
            ytPlayerRef.current.destroy();
          } catch (e) {}
        }

        ytPlayerRef.current = new YT.Player('yt-player-placeholder', {
          height: '200',
          width: '320',
          videoId: ytId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            showinfo: 0,
            iv_load_policy: 3,
            origin: window.location.origin
          },
          events: {
            onReady: (event: any) => {
              setIsYtReady(true);
              setDuration(event.target.getDuration() || 0);
              if (isMuted) {
                event.target.mute();
              } else {
                event.target.unMute();
              }
              if (playTriggered) {
                event.target.playVideo();
                setIsPlaying(true);
              }
            },
            onStateChange: (event: any) => {
              const state = event.data;
              const YT_State = (window as any).YT.PlayerState;
              if (state === YT_State.PLAYING) {
                setIsPlaying(true);
              } else if (state === YT_State.PAUSED) {
                setIsPlaying(false);
              } else if (state === YT_State.ENDED) {
                event.target.seekTo(0);
                event.target.playVideo();
              }
            }
          }
        });
      }
    };

    if ((window as any).YT && (window as any).YT.Player) {
      initPlayer();
    } else {
      intervalId = setInterval(initPlayer, 150);
    }

    // Set up global callback helper if window.YT is taking time
    (window as any).onYouTubeIframeAPIReady = () => {
      initPlayer();
    };

    return () => {
      clearInterval(intervalId);
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch (e) {}
        ytPlayerRef.current = null;
      }
      setIsYtReady(false);
    };
  }, [audioUrl, ytId, isYouTube]);

  // Sync state if playTriggered changes
  useEffect(() => {
    let fallbackTimer: number | null = null;

    if (playTriggered) {
      setIsPlaying(true);
      if (isYouTube) {
        const ytPlayer = ytPlayerRef.current;
        if (ytPlayer && typeof ytPlayer.playVideo === 'function' && isYtReady) {
          try {
            ytPlayer.playVideo();
          } catch (e) {}
        }
        
        // Timeout to verify if YouTube active streaming is working or blocked
        fallbackTimer = window.setTimeout(() => {
          const playerState = ytPlayer && typeof ytPlayer.getPlayerState === 'function' ? ytPlayer.getPlayerState() : -1;
          const YT_State = (window as any).YT?.PlayerState;
          const isActivelyPlaying = YT_State && playerState === YT_State.PLAYING;
          
          if (!isActivelyPlaying) {
            console.warn("YouTube player is unplayable or blocked in sandbox, triggering fallback standard audio:");
            const audio = audioRef.current;
            if (audio) {
              audio.play().catch(() => playSynthesizedMelody());
            } else {
              playSynthesizedMelody();
            }
          }
        }, 1500);

      } else {
        const audio = audioRef.current;
        if (audio) {
          audio.play()
            .then(() => {
              console.log('Audio file playback started successfully.');
            })
            .catch((err) => {
              console.warn('Audio tag play blocked/failed. Fallback to synthesis.', err);
              playSynthesizedMelody();
            });
        } else {
          playSynthesizedMelody();
        }
      }
    } else {
      setIsPlaying(false);
      stopSynthesizedMelody();
      const ytPlayer = ytPlayerRef.current;
      if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
        try {
          ytPlayer.pauseVideo();
          ytPlayer.seekTo(0, true);
        } catch (e) {}
      }
      if (audioRef.current) {
        try {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        } catch (e) {}
      }
    }

    return () => {
      stopSynthesizedMelody();
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
      }
    };
  }, [playTriggered, isYouTube, isYtReady]);

  // Periodic updates of current duration / time for progress slider
  useEffect(() => {
    if (isYouTube) {
      if (!isPlaying) return;
      const interval = setInterval(() => {
        const ytPlayer = ytPlayerRef.current;
        if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function' && typeof ytPlayer.getDuration === 'function') {
          setCurrentTime(ytPlayer.getCurrentTime());
          const dur = ytPlayer.getDuration();
          if (dur) setDuration(dur);
        }
      }, 500);
      return () => clearInterval(interval);
    } else {
      const audio = audioRef.current;
      if (!audio) return;

      const updateTime = () => setCurrentTime(audio.currentTime);
      const updateDuration = () => setDuration(audio.duration || 0);

      audio.addEventListener('timeupdate', updateTime);
      audio.addEventListener('loadedmetadata', updateDuration);

      return () => {
        audio.removeEventListener('timeupdate', updateTime);
        audio.removeEventListener('loadedmetadata', updateDuration);
      };
    }
  }, [isPlaying, isYouTube]);

  // Handle mute toggles
  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    
    if (isYouTube) {
      const ytPlayer = ytPlayerRef.current;
      if (ytPlayer && typeof ytPlayer.mute === 'function') {
        if (nextMuted) {
          ytPlayer.mute();
        } else {
          ytPlayer.unMute();
        }
      }
    } else if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }

    if (nextMuted) {
      stopSynthesizedMelody();
    } else if (playTriggered && !synthPlaying && !isYouTube && (!audioRef.current || audioRef.current.paused)) {
      playSynthesizedMelody();
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopSynthesizedMelody();
      const ytPlayer = ytPlayerRef.current;
      if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
        try {
          ytPlayer.pauseVideo();
        } catch (e) {}
      }
      if (audioRef.current) {
        try {
          audioRef.current.pause();
        } catch (e) {}
      }
    } else {
      setIsPlaying(true);
      if (isYouTube) {
        const ytPlayer = ytPlayerRef.current;
        if (ytPlayer && typeof ytPlayer.playVideo === 'function') {
          try {
            ytPlayer.playVideo();
          } catch (e) {}
        }
        
        // Timeout check if YouTube audio got blocked/stuck
        setTimeout(() => {
          const playerState = ytPlayer && typeof ytPlayer.getPlayerState === 'function' ? ytPlayer.getPlayerState() : -1;
          const YT_State = (window as any).YT?.PlayerState;
          const isActivelyPlaying = YT_State && playerState === YT_State.PLAYING;
          
          if (!isActivelyPlaying) {
            console.warn("YouTube manual play fallback.");
            const audio = audioRef.current;
            if (audio) {
              audio.play().catch(() => playSynthesizedMelody());
            } else {
              playSynthesizedMelody();
            }
          }
        }, 1500);

      } else {
        const audio = audioRef.current;
        if (audio) {
          audio.play()
            .catch(() => playSynthesizedMelody());
        } else {
          playSynthesizedMelody();
        }
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (isYouTube) {
      const ytPlayer = ytPlayerRef.current;
      if (ytPlayer && typeof ytPlayer.seekTo === 'function') {
        ytPlayer.seekTo(time, true);
      }
    } else if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const songTitle = isYouTube 
    ? 'Mimi Teddy - Happy Birthday to You Ji' 
    : (synthPlaying ? 'Synthesizer Mode' : 'Happy Birthday to You Ji');

  return (
    <div id="audio-controller" className="fixed top-4 right-4 z-50 flex items-center space-x-2">
      {/* Hidden standard audio fallback element (rendered unconditionally as robust fallback) */}
      <audio
        ref={audioRef}
        src={isYouTube ? FESTIVE_BG_MUSIC_URL : (audioUrl || FESTIVE_BG_MUSIC_URL)}
        loop
        preload="auto"
        className="hidden"
      />

      {/* Hidden YouTube iframe player target */}
      {isYouTube && (
        <div key={audioUrl} className="absolute pointer-events-none opacity-0 w-0 h-0 overflow-hidden" style={{ top: -500, left: -500 }}>
          <div id="yt-player-placeholder" />
        </div>
      )}

      {/* Discreet Animated Music Floating Indicator */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center space-x-1 bg-white/75 backdrop-blur-md px-3 py-1.5 rounded-full border border-pink-100 shadow-sm"
          >
            <div className="flex space-x-0.5 items-end h-3 w-4">
              <span className="w-0.5 bg-pink-400 rounded-full animate-pulse h-2" style={{ animationDelay: '0.1s' }} />
              <span className="w-0.5 bg-rose-400 rounded-full animate-pulse h-3.5" style={{ animationDelay: '0.3s' }} />
              <span className="w-0.5 bg-pink-500 rounded-full animate-pulse h-2.5" style={{ animationDelay: '0.5s' }} />
              <span className="w-0.5 bg-amber-400 rounded-full animate-pulse h-1.5" style={{ animationDelay: '0.2s' }} />
            </div>
            <span className="text-xs font-medium text-pink-700 font-sans">
              {synthPlaying ? 'Playing Melody 🎵' : 'Playing Track 🎶'}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Music Control Trigger Button */}
      <button
        onClick={() => setIsControllerVisible(!isControllerVisible)}
        id="sound-player-toggle"
        className="p-2.5 bg-white/90 backdrop-blur-md rounded-full shadow-md border hover:bg-pink-50 transition-all border-pink-100 active:scale-95 flex items-center justify-center text-pink-600 cursor-pointer"
        title="Toggle Music Controller"
      >
        <Music className={`h-5 w-5 ${isPlaying ? 'animate-spin-slow' : ''}`} />
      </button>

      {/* Floating Controller Panel */}
      <AnimatePresence>
        {isControllerVisible && (
          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            className="absolute right-0 top-14 bg-white/95 backdrop-blur-lg border border-pink-100 shadow-xl rounded-2xl p-4 w-72 flex flex-col space-y-3 z-50 text-slate-700"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bubbly text-sm text-pink-600 font-semibold">Birthday Music Player</h4>
                <p className="text-[10px] text-slate-500 truncate max-w-[180px]">
                  {songTitle}
                </p>
              </div>
              <button
                onClick={toggleMute}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="h-4 w-4 text-red-500" /> : <Volume2 className="h-4 w-4 text-pink-600" />}
              </button>
            </div>

            {/* Seek slider */}
            {duration > 0 && (
              <div className="space-y-1">
                <input
                  type="range"
                  min="0"
                  max={duration}
                  step="1"
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full accent-pink-500 h-1 bg-pink-100 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            )}

            <div className="flex items-center space-x-2 pt-1 border-t border-slate-100">
              <button
                onClick={togglePlayPause}
                disabled={!playTriggered}
                className={`w-full py-1.5 flex items-center justify-center space-x-1.5 text-xs font-semibold rounded-lg transition-all ${
                  !playTriggered
                     ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                     : 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-sm hover:opacity-90 cursor-pointer'
                }`}
              >
                {isPlaying ? (
                  <>
                     <Pause className="h-3 w-3 fill-current" />
                     <span>Pause Music</span>
                  </>
                ) : (
                  <>
                     <Play className="h-3 w-3 fill-current" />
                     <span>Play Music</span>
                  </>
                )}
              </button>
            </div>

            {!playTriggered && (
                <p className="text-[9px] text-center text-slate-400 italic">
                  Blow Lakshita's candles to unlock the music! 🧁
                </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

export default SoundPlayer;
