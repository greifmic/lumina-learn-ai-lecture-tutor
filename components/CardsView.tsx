
import React, { useState } from 'react';
import { Flashcard } from '../types';

interface CardsViewProps {
  cards: Flashcard[];
}

const CardsView: React.FC<CardsViewProps> = ({ cards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentCard = cards[currentIndex];

  const nextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 150);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 150);
  };

  const exportForQuizlet = () => {
    // Standard Quizlet import format: Term;Definition\n
    const content = cards.map(c => `${c.question.replace(/;/g, ',')};${c.answer.replace(/;/g, ',')}`).join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `flashcards_quizlet_import.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!currentCard) return <div className="p-8 text-center text-slate-500">No flashcards available.</div>;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50">
      <div className="max-w-lg w-full mb-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Review Progress
            </span>
            <span className="text-sm font-bold text-slate-600">
              Card {currentIndex + 1} of {cards.length}
            </span>
          </div>
          <button 
            onClick={exportForQuizlet}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm transition-all"
          >
            <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export for Quizlet
          </button>
        </div>

        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className={`relative h-96 w-full cursor-pointer transition-all duration-500 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}
        >
          {/* Front */}
          <div className="absolute inset-0 bg-white border-2 border-slate-100 rounded-[2rem] shadow-xl flex flex-col items-center justify-center p-12 [backface-visibility:hidden]">
            <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-6">Term / Question</span>
            <p className="text-2xl font-semibold text-slate-800 text-center leading-relaxed">
              {currentCard.question}
            </p>
            <div className="mt-auto pt-8 text-slate-300 text-xs font-medium uppercase tracking-widest flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Tap to Reveal Answer
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 bg-blue-600 border-2 border-blue-500 rounded-[2rem] shadow-xl flex flex-col items-center justify-center p-12 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <span className="text-[10px] font-black text-blue-200 uppercase tracking-[0.2em] mb-6 text-opacity-80">Definition / Answer</span>
            <p className="text-xl font-medium text-white text-center leading-relaxed">
              {currentCard.answer}
            </p>
            <div className="mt-auto pt-8 text-blue-300 text-xs font-medium uppercase tracking-widest">
              Correct? Review next card.
            </div>
          </div>
        </div>
      </div>

      <div className="flex space-x-6">
        <button 
          onClick={prevCard}
          className="w-14 h-14 bg-white border border-slate-200 text-slate-600 rounded-2xl hover:bg-slate-50 transition-all shadow-md flex items-center justify-center group"
        >
          <svg className="w-6 h-6 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button 
          onClick={nextCard}
          className="w-14 h-14 bg-white border border-slate-200 text-slate-600 rounded-2xl hover:bg-slate-50 transition-all shadow-md flex items-center justify-center group"
        >
          <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="mt-12 flex space-x-2">
         {cards.map((_, i) => (
           <div key={i} className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${i === currentIndex ? 'bg-blue-600 w-6' : 'bg-slate-300'}`} />
         ))}
      </div>
    </div>
  );
};

export default CardsView;
