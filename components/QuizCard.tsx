
import React, { useState } from 'react';
import { Question } from '../types';
import { getAnswerExplanation } from '../services/geminiService';

interface QuizCardProps {
  question: Question;
  onAnswer: (index: number) => void;
  selectedAnswer: number | null;
  showFeedback: boolean;
}

export const QuizCard: React.FC<QuizCardProps> = ({ 
  question, 
  onAnswer, 
  selectedAnswer, 
  showFeedback 
}) => {
  const [explanation, setExplanation] = useState<string | null>(question.explanation || null);
  const [loadingExplanation, setLoadingExplanation] = useState(false);

  const fetchExplanation = async () => {
    if (explanation || loadingExplanation) return;
    setLoadingExplanation(true);
    try {
      const exp = await getAnswerExplanation(question);
      setExplanation(exp);
    } catch (error) {
      setExplanation("Could not load AI explanation at this time.");
    } finally {
      setLoadingExplanation(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-4">
        <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full uppercase tracking-wider">
          {question.category}
        </span>
      </div>

      <h2 className="text-xl font-bold text-gray-800 mb-6 leading-snug">
        {question.text}
      </h2>

      {question.codeSnippet && (
        <div className="mb-6 bg-gray-900 rounded-lg p-4 overflow-x-auto border border-gray-700">
          <pre className="text-gray-100 font-mono text-sm leading-relaxed whitespace-pre">
            <code>{question.codeSnippet}</code>
          </pre>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3">
        {question.options.map((option, idx) => {
          let btnClass = "w-full text-left p-4 rounded-lg border-2 transition-all duration-200 flex items-center justify-between ";
          
          if (showFeedback) {
            if (idx === question.correctAnswer) {
              btnClass += "bg-green-50 border-green-500 text-green-800 font-semibold";
            } else if (idx === selectedAnswer) {
              btnClass += "bg-red-50 border-red-500 text-red-800";
            } else {
              btnClass += "bg-gray-50 border-gray-100 text-gray-400 opacity-60";
            }
          } else {
            if (idx === selectedAnswer) {
              btnClass += "bg-blue-50 border-blue-600 text-blue-900 ring-2 ring-blue-100";
            } else {
              btnClass += "bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50/30 text-gray-700";
            }
          }

          return (
            <button
              key={idx}
              disabled={showFeedback}
              onClick={() => onAnswer(idx)}
              className={btnClass}
            >
              <span>{option}</span>
              {showFeedback && idx === question.correctAnswer && (
                <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          );
        })}
      </div>

      {showFeedback && (
        <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-100 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="font-bold text-blue-900">Explanation</h3>
          </div>
          
          {!explanation && !loadingExplanation ? (
            <button 
              onClick={fetchExplanation}
              className="text-sm text-blue-700 underline hover:text-blue-900 font-medium"
            >
              Ask AI for a detailed explanation...
            </button>
          ) : loadingExplanation ? (
            <div className="flex items-center gap-2 text-sm text-blue-700 italic">
              <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
              Gemini is thinking...
            </div>
          ) : (
            <p className="text-blue-800 text-sm leading-relaxed">
              {explanation}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
