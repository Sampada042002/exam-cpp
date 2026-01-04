
import React, { useState, useEffect, useCallback } from 'react';
import { Question, QuizState, AppScreen } from './types';
import { CATEGORIES, INITIAL_QUESTIONS } from './constants';
import { QuizCard } from './components/QuizCard';
import { ProgressBar } from './components/ProgressBar';
import { parseQuizFromText } from './services/geminiService';

const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>(AppScreen.LANDING);
  const [questions, setQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [state, setState] = useState<QuizState>({
    currentQuestionIndex: 0,
    score: 0,
    answers: [],
    isFinished: false,
    selectedCategory: null
  });
  const [importText, setImportText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [feedbackVisible, setFeedbackVisible] = useState(false);

  const startQuiz = (category: string | null) => {
    const filteredQuestions = category 
      ? questions.filter(q => q.category === category)
      : questions;
    
    if (filteredQuestions.length === 0) {
      alert("No questions found for this category.");
      return;
    }

    setState({
      currentQuestionIndex: 0,
      score: 0,
      answers: new Array(filteredQuestions.length).fill(null),
      isFinished: false,
      selectedCategory: category
    });
    setScreen(AppScreen.QUIZ);
    setFeedbackVisible(false);
  };

  const handleAnswer = (answerIdx: number) => {
    if (feedbackVisible) return;

    const currentIdx = state.currentQuestionIndex;
    const currentQuestion = getFilteredQuestions()[currentIdx];
    const isCorrect = answerIdx === currentQuestion.correctAnswer;

    setState(prev => {
      const newAnswers = [...prev.answers];
      newAnswers[currentIdx] = answerIdx;
      return {
        ...prev,
        answers: newAnswers,
        score: isCorrect ? prev.score + 1 : prev.score
      };
    });

    setFeedbackVisible(true);
  };

  const nextQuestion = () => {
    const currentIdx = state.currentQuestionIndex;
    const total = getFilteredQuestions().length;

    if (currentIdx + 1 < total) {
      setState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1
      }));
      setFeedbackVisible(false);
    } else {
      setScreen(AppScreen.RESULTS);
    }
  };

  const getFilteredQuestions = () => {
    return state.selectedCategory 
      ? questions.filter(q => q.category === state.selectedCategory)
      : questions;
  };

  const handleImport = async () => {
    if (!importText.trim()) return;
    setIsImporting(true);
    try {
      const newQuestions = await parseQuizFromText(importText);
      setQuestions(prev => [...prev, ...newQuestions]);
      alert(`Imported ${newQuestions.length} questions successfully!`);
      setScreen(AppScreen.LANDING);
    } catch (err) {
      alert("Failed to parse questions. Please check your text format.");
    } finally {
      setIsImporting(false);
      setImportText('');
    }
  };

  const renderLanding = () => (
    <div className="max-w-4xl mx-auto py-12 px-4 text-center">
      <div className="mb-12">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
          C++ Master <span className="text-blue-600 italic">Quiz</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Challenge your understanding of core C++ concepts, from memory management to template meta-programming.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mt-12">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6 mx-auto">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
          </div>
          <h3 className="text-xl font-bold mb-3">Quick Start</h3>
          <p className="text-gray-500 mb-6">Jump into a random mix of questions across all categories.</p>
          <button 
            onClick={() => startQuiz(null)}
            className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
          >
            Start All Questions
          </button>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mb-6 mx-auto">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
          </div>
          <h3 className="text-xl font-bold mb-3">Categories</h3>
          <p className="text-gray-500 mb-6">Choose a specific topic to focus your learning.</p>
          <button 
            onClick={() => setScreen(AppScreen.CATEGORY_SELECT)}
            className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-colors"
          >
            Browse Categories
          </button>
        </div>
      </div>

      <div className="mt-12">
        <button 
          onClick={() => setScreen(AppScreen.IMPORT)}
          className="text-gray-500 flex items-center gap-2 mx-auto hover:text-blue-600 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
          Import Questions from Text (AI Powered)
        </button>
      </div>
    </div>
  );

  const renderCategorySelect = () => (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="flex items-center gap-4 mb-10">
        <button onClick={() => setScreen(AppScreen.LANDING)} className="p-2 hover:bg-gray-100 rounded-full">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-3xl font-bold text-gray-900">Select Category</h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => startQuiz(cat)}
            className="p-6 bg-white border border-gray-100 rounded-xl text-left hover:border-blue-500 hover:shadow-md transition-all group"
          >
            <h4 className="font-bold text-gray-800 group-hover:text-blue-600">{cat}</h4>
            <p className="text-sm text-gray-500 mt-1">
              {questions.filter(q => q.category === cat).length} Questions
            </p>
          </button>
        ))}
      </div>
    </div>
  );

  const renderQuiz = () => {
    const filteredQuestions = getFilteredQuestions();
    const currentQuestion = filteredQuestions[state.currentQuestionIndex];
    if (!currentQuestion) return null;

    return (
      <div className="max-w-3xl mx-auto py-8 px-4 pb-24">
        <div className="sticky top-4 z-10 bg-gray-50/80 backdrop-blur-sm pt-2 mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold text-gray-500">
              Question {state.currentQuestionIndex + 1} of {filteredQuestions.length}
            </span>
            <span className="text-sm font-bold text-blue-600">
              Score: {state.score}
            </span>
          </div>
          <ProgressBar current={state.currentQuestionIndex + 1} total={filteredQuestions.length} />
        </div>

        <QuizCard 
          question={currentQuestion} 
          onAnswer={handleAnswer}
          selectedAnswer={state.answers[state.currentQuestionIndex]}
          showFeedback={feedbackVisible}
        />

        {feedbackVisible && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-2xl animate-in slide-in-from-bottom-full duration-300">
            <div className="max-w-3xl mx-auto flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  state.answers[state.currentQuestionIndex] === currentQuestion.correctAnswer 
                  ? 'bg-green-100 text-green-600' 
                  : 'bg-red-100 text-red-600'
                }`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {state.answers[state.currentQuestionIndex] === currentQuestion.correctAnswer 
                      ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    }
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-gray-900">
                    {state.answers[state.currentQuestionIndex] === currentQuestion.correctAnswer ? 'Correct!' : 'Incorrect'}
                  </p>
                  <p className="text-sm text-gray-500">
                    Check the explanation above to learn more.
                  </p>
                </div>
              </div>
              <button 
                onClick={nextQuestion}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors"
              >
                {state.currentQuestionIndex + 1 === filteredQuestions.length ? 'Show Results' : 'Next Question'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderResults = () => {
    const total = getFilteredQuestions().length;
    const percentage = Math.round((state.score / total) * 100);
    
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <div className="bg-white p-12 rounded-3xl shadow-xl border border-gray-100">
          <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h2 className="text-4xl font-extrabold text-gray-900 mb-2">Quiz Completed!</h2>
          <p className="text-gray-500 mb-10 text-lg">Here's how you performed today.</p>
          
          <div className="grid grid-cols-2 gap-6 mb-12">
            <div className="p-6 bg-gray-50 rounded-2xl">
              <p className="text-3xl font-bold text-gray-900">{state.score}/{total}</p>
              <p className="text-sm text-gray-500 font-medium">Correct Answers</p>
            </div>
            <div className="p-6 bg-gray-50 rounded-2xl">
              <p className="text-3xl font-bold text-gray-900">{percentage}%</p>
              <p className="text-sm text-gray-500 font-medium">Final Grade</p>
            </div>
          </div>

          <div className="space-y-4">
            <button 
              onClick={() => startQuiz(state.selectedCategory)}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
            >
              Try Again
            </button>
            <button 
              onClick={() => setScreen(AppScreen.LANDING)}
              className="w-full py-4 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all"
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderImport = () => (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => setScreen(AppScreen.LANDING)} className="p-2 hover:bg-gray-100 rounded-full">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-3xl font-bold text-gray-900">Import Questions</h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <p className="text-gray-600 mb-6">
          Paste the OCR text from your PDF here. Gemini will automatically extract questions, categories, and code snippets into the interactive quiz format.
        </p>
        
        <textarea 
          className="w-full h-80 p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none font-mono text-sm"
          placeholder="Paste text from PDF here..."
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          disabled={isImporting}
        ></textarea>

        <div className="mt-8 flex justify-end gap-4">
          <button 
            disabled={isImporting}
            onClick={() => setScreen(AppScreen.LANDING)}
            className="px-6 py-3 text-gray-600 font-bold hover:bg-gray-50 rounded-xl"
          >
            Cancel
          </button>
          <button 
            disabled={isImporting || !importText.trim()}
            onClick={handleImport}
            className={`px-8 py-3 bg-blue-600 text-white rounded-xl font-bold flex items-center gap-2 ${isImporting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700 transition-all shadow-lg shadow-blue-100'}`}
          >
            {isImporting ? (
              <>
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                Processing with Gemini...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                Import Questions
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <nav className="bg-white border-b border-gray-200 px-4 py-4 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group" 
            onClick={() => setScreen(AppScreen.LANDING)}
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform">C++</div>
            <span className="font-bold text-gray-900 tracking-tight">MasterQuiz</span>
          </div>
          <div className="flex items-center gap-6 text-sm font-medium text-gray-500">
             <span className="bg-gray-100 px-3 py-1 rounded-full text-xs font-bold text-gray-600">
               {questions.length} Questions Total
             </span>
          </div>
        </div>
      </nav>

      <main>
        {screen === AppScreen.LANDING && renderLanding()}
        {screen === AppScreen.CATEGORY_SELECT && renderCategorySelect()}
        {screen === AppScreen.QUIZ && renderQuiz()}
        {screen === AppScreen.RESULTS && renderResults()}
        {screen === AppScreen.IMPORT && renderImport()}
      </main>
    </div>
  );
};

export default App;
