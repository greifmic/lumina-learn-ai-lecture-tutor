
import React, { useState } from 'react';
import { QuizQuestion } from '../types';

interface TestViewProps {
  questions: QuizQuestion[];
}

const TestView: React.FC<TestViewProps> = ({ questions }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [isQuizFinished, setIsQuizFinished] = useState(false);

  const currentQuestion = questions[currentIndex];

  const handleOptionSelect = (index: number) => {
    if (showResult) return;
    setSelectedOption(index);
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null) return;
    if (selectedOption === currentQuestion.correctAnswerIndex) {
      setScore(prev => prev + 1);
    }
    setShowResult(true);
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowResult(false);
    } else {
      setIsQuizFinished(true);
    }
  };

  const resetQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setShowResult(false);
    setScore(0);
    setIsQuizFinished(false);
  };

  if (questions.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50">
        <p className="text-slate-500">No test questions available for this lecture.</p>
      </div>
    );
  }

  if (isQuizFinished) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50">
        <div className="max-w-md w-full p-10 bg-white rounded-3xl shadow-xl border border-slate-100 text-center">
          <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Test Complete!</h2>
          <p className="text-slate-500 mb-6">You've finished the concept understanding quiz.</p>
          
          <div className="bg-slate-50 rounded-2xl p-6 mb-8">
            <div className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-1">Your Score</div>
            <div className="text-5xl font-black text-blue-600">{score} / {questions.length}</div>
            <div className="mt-2 text-sm text-slate-500">
              {score === questions.length ? "Perfect understanding!" : score >= questions.length / 2 ? "Great job, almost there." : "A good start, try reviewing the summary again."}
            </div>
          </div>

          <button
            onClick={resetQuiz}
            className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-md"
          >
            Retake Test
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50">
      <div className="max-w-2xl w-full">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question {currentIndex + 1} of {questions.length}</span>
            <span className="text-xs font-bold text-blue-600">{Math.round(((currentIndex) / questions.length) * 100)}% Complete</span>
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 transition-all duration-500" 
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 md:p-10 mb-6">
          <h3 className="text-xl md:text-2xl font-bold text-slate-900 mb-8 leading-snug">
            {currentQuestion.question}
          </h3>

          <div className="space-y-4 mb-8">
            {currentQuestion.options.map((option, idx) => {
              let buttonClass = "w-full text-left px-6 py-4 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between ";
              
              if (showResult) {
                if (idx === currentQuestion.correctAnswerIndex) {
                  buttonClass += "border-green-500 bg-green-50 text-green-700 ";
                } else if (idx === selectedOption) {
                  buttonClass += "border-red-500 bg-red-50 text-red-700 ";
                } else {
                  buttonClass += "border-slate-100 text-slate-400 opacity-60 ";
                }
              } else {
                if (idx === selectedOption) {
                  buttonClass += "border-blue-500 bg-blue-50 text-blue-700 ";
                } else {
                  buttonClass += "border-slate-100 hover:border-blue-200 hover:bg-slate-50 text-slate-700 ";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionSelect(idx)}
                  className={buttonClass}
                >
                  <span className="text-base font-medium">{option}</span>
                  {showResult && idx === currentQuestion.correctAnswerIndex && (
                    <svg className="w-6 h-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                  {showResult && idx === selectedOption && idx !== currentQuestion.correctAnswerIndex && (
                    <svg className="w-6 h-6 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>

          {showResult && (
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 animate-fadeIn">
              <div className="flex items-center space-x-2 mb-2">
                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <span className="font-bold text-blue-800 uppercase tracking-wider text-xs">Explanation</span>
              </div>
              <p className="text-blue-900 text-sm leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex justify-end">
          {!showResult ? (
            <button
              onClick={handleCheckAnswer}
              disabled={selectedOption === null}
              className="px-10 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg flex items-center"
            >
              Check Answer
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              className="px-10 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all shadow-lg flex items-center"
            >
              {currentIndex < questions.length - 1 ? "Next Question" : "Finish Test"}
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestView;
