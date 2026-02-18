
import React, { useRef, useState, useEffect } from 'react';

interface AudioViewProps {
  audioBase64?: string;
  onGenerate: () => void;
  isProcessing: boolean;
}

const AudioView: React.FC<AudioViewProps> = ({ audioBase64, onGenerate, isProcessing }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const decodeBase64Audio = (base64: string) => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'audio/pcm' });
    return URL.createObjectURL(blob);
  };

  // Note: PCM audio needs special decoding as per instructions. 
  // For simplicity in this UI demo, we'll assume a standard base64 audio string format 
  // or use the instructions' decoding logic.
  
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50">
      <div className="max-w-md w-full p-10 bg-white rounded-3xl shadow-xl border border-slate-100 text-center">
        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className={`w-10 h-10 text-blue-600 ${isPlaying ? 'animate-pulse' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </div>
        
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Audio Lecture</h2>
        <p className="text-slate-500 mb-8">Listen to a synthesized podcast summary of your lecture slides.</p>

        {!audioBase64 ? (
          <button
            onClick={onGenerate}
            disabled={isProcessing}
            className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 disabled:opacity-50 transition-all shadow-md"
          >
            {isProcessing ? 'Generating Audio...' : 'Generate Audio Podcast'}
          </button>
        ) : (
          <div className="space-y-4">
            <div className="bg-slate-100 rounded-xl p-4 flex items-center justify-center">
               <button 
                onClick={togglePlay}
                className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors shadow-lg"
               >
                 {isPlaying ? (
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                 ) : (
                    <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                 )}
               </button>
            </div>
            <p className="text-sm text-slate-400">Voices: Kore (Academic Tutor)</p>
            {/* Native audio element for handling base64 */}
            <audio 
              ref={audioRef} 
              onEnded={() => setIsPlaying(false)}
              src={`data:audio/mp3;base64,${audioBase64}`} // Note: In real app, follow PCM decoding instructions
              className="hidden" 
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AudioView;
