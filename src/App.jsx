import React, { useState, useEffect } from 'react';
import LZString from 'lz-string';
import Confetti from 'react-confetti';

// --- AYARLAR ---
const ACCESS_CODE = "LOVE2026"; // Müşterinin gireceği şifre
// ----------------

// Sesler
const soundCorrect = new Audio('https://cdn.pixabay.com/download/audio/2021/08/04/audio_bb630cc098.mp3?filename=success-1-6297.mp3');
const soundWrong = new Audio('https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8c8a73467.mp3?filename=negative-beeps-6008.mp3');
const soundUnlock = new Audio('https://cdn.pixabay.com/download/audio/2022/03/24/audio_73147e62d6.mp3?filename=unlock-1-45607.mp3');

export default function App() {
  const [gameData, setGameData] = useState(null);
  const [isCreatorUnlocked, setIsCreatorUnlocked] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const data = params.get('q');
    if (data) {
      try {
        const decoded = JSON.parse(LZString.decompressFromEncodedURIComponent(data));
        setGameData(decoded);
      } catch (err) {
        console.error("Invalid Link", err);
      }
    }
  }, []);

  if (gameData) {
    return <GiftBoxOpening gameData={gameData} />;
  }

  if (!isCreatorUnlocked) {
    return <LockScreen onUnlock={() => setIsCreatorUnlocked(true)} />;
  }

  return <CreatorMode />;
}

// --- 🔒 KİLİT EKRANI (Düzeltildi: Gizli Şifre + Genel Metin) ---
function LockScreen({ onUnlock }) {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);

  const handleLogin = () => {
    // Büyük/küçük harf duyarlılığını kaldırdım (love2026 yazsa da kabul etsin)
    if (input.trim().toUpperCase() === ACCESS_CODE.toUpperCase()) {
      soundUnlock.play().catch(()=>{});
      onUnlock();
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
    }
  };

  return (
    <div className="min-h-screen bg-pink-100 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-sm text-center border-4 border-white">
        <div className="text-6xl mb-4">🔐</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Creator Access</h2>
        
        {/* BURASI DEĞİŞTİ: Etsy yerine genel 'Purchase' ve 'Download' ifadesi */}
        <p className="text-gray-500 text-sm mb-6">
          Please enter the activation code included in your download file.
        </p>
        
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          // BURASI DEĞİŞTİ: Şifre gizlendi
          placeholder="Enter Activation Code"
          className={`w-full p-3 text-center text-lg border-2 rounded-xl outline-none transition-all mb-4
            ${error ? 'border-red-500 bg-red-50 animate-shake' : 'border-gray-200 focus:border-pink-500'}`}
        />
        
        <button 
          onClick={handleLogin}
          className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 rounded-xl shadow-lg transition transform active:scale-95"
        >
          Unlock
        </button>
      </div>
    </div>
  );
}

// --- 🎁 HEDİYE KUTUSU EFEKTİ ---
function GiftBoxOpening({ gameData }) {
  const [isOpen, setIsOpen] = useState(false);

  if (isOpen) {
    return (
      <div className="min-h-screen bg-pink-50 flex items-center justify-center p-4 font-sans text-gray-800 animate-fade-in">
        <PlayerMode data={gameData} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-red-500 flex flex-col items-center justify-center p-4 cursor-pointer" onClick={() => setIsOpen(true)}>
      <h1 className="text-white text-3xl font-bold mb-8 animate-pulse text-center">Tap to Open Your Surprise! 🎁</h1>
      <div className="text-9xl animate-bounce hover:scale-110 transition-transform duration-300">
        🎁
      </div>
      <p className="text-white/80 mt-8 text-sm">(It's specifically for you!)</p>
    </div>
  );
}

// --- CREATOR MODE ---
function CreatorMode() {
  const [questions, setQuestions] = useState([
    { q: "", a: "" }, { q: "", a: "" }, { q: "", a: "" }, { q: "", a: "" }, { q: "", a: "" }
  ]);
  const [rewards, setRewards] = useState({ win: "", lose: "" });
  const [generatedLink, setGeneratedLink] = useState("");

  const updateQuestion = (index, field, value) => {
    const newQ = [...questions];
    newQ[index][field] = value;
    setQuestions(newQ);
  };

  const generateLink = () => {
    const validQuestions = questions.filter(q => q.q.trim() !== "" && q.a.trim() !== "");
    if (validQuestions.length === 0) { alert("Please enter at least one question!"); return; }

    const gamePackage = {
      questions: validQuestions,
      rewards: { win: rewards.win || "A Big Hug! 🤗", lose: rewards.lose || "Buy me Coffee! ☕" }
    };

    const stringified = JSON.stringify(gamePackage);
    const compressed = LZString.compressToEncodedURIComponent(stringified);
    const url = `${window.location.origin}/?q=${compressed}`;
    setGeneratedLink(url);
  };

  return (
    <div className="min-h-screen bg-pink-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl max-w-2xl w-full border-4 border-pink-200 overflow-y-auto max-h-[90vh]">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-pink-600">💘 Create Your Love Quiz</h1>
          <p className="text-gray-500 text-sm mt-2">Unlocked & Ready! Let's make it special.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-green-50 p-4 rounded-xl border border-green-200">
            <label className="block text-green-800 font-bold mb-2">🏆 Prize (If they win)</label>
            <input type="text" placeholder="e.g. Romantic Dinner" className="w-full p-2 border rounded bg-white" onChange={(e) => setRewards({...rewards, win: e.target.value})} />
          </div>
          <div className="bg-red-50 p-4 rounded-xl border border-red-200">
            <label className="block text-red-800 font-bold mb-2">😈 Penalty (If they lose)</label>
            <input type="text" placeholder="e.g. Foot Massage" className="w-full p-2 border rounded bg-white" onChange={(e) => setRewards({...rewards, lose: e.target.value})} />
          </div>
        </div>
        
        <div className="space-y-6">
          {questions.map((item, index) => (
            <div key={index} className="bg-pink-50 p-4 rounded-xl border border-pink-100">
              <div className="flex gap-2 items-center mb-2">
                <span className="bg-pink-200 text-pink-700 font-bold w-6 h-6 flex items-center justify-center rounded-full text-xs">{index + 1}</span>
                <label className="text-sm font-bold text-gray-700">Question</label>
              </div>
              <input type="text" placeholder={`Question...`} className="w-full p-2 border border-gray-300 rounded-lg mb-3 bg-white" value={item.q} onChange={(e) => updateQuestion(index, 'q', e.target.value)} />
              <input type="text" placeholder="Correct Answer..." className="w-full p-2 border border-green-200 rounded-lg bg-white" value={item.a} onChange={(e) => updateQuestion(index, 'a', e.target.value)} />
            </div>
          ))}
        </div>

        <div className="mt-8 sticky bottom-0 bg-white pt-4 border-t">
          <button onClick={generateLink} className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 text-white font-bold py-4 rounded-xl shadow-lg transition transform active:scale-95 text-lg">✨ Generate Quiz Link</button>
        </div>

        {generatedLink && (
          <div className="mt-6 p-4 bg-gray-900 rounded-xl text-center">
            <p className="text-white font-bold mb-2">🎉 Link Ready!</p>
            <div className="flex gap-2">
              <input readOnly value={generatedLink} className="flex-1 p-2 text-sm border rounded bg-gray-800 text-white"/>
              <button onClick={() => navigator.clipboard.writeText(generatedLink)} className="bg-green-500 text-white px-4 rounded hover:bg-green-600 font-bold">Copy</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --- PLAYER MODE ---
function PlayerMode({ data }) {
  const questionsList = data.questions || data; 
  const rewards = data.rewards || { win: "My Love ❤️", lose: "Nothing" };
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [answerInput, setAnswerInput] = useState("");
  const [feedback, setFeedback] = useState(null);

  const playSound = (type) => {
    if(type === 'correct') { soundCorrect.currentTime = 0; soundCorrect.play().catch(()=>{}); }
    else { soundWrong.currentTime = 0; soundWrong.play().catch(()=>{}); }
  };

  const checkAnswer = () => {
    if(!answerInput.trim()) return;
    const correctAnswer = questionsList[currentQ].a.toLowerCase().trim();
    const userAnswer = answerInput.toLowerCase().trim();
    if (userAnswer === correctAnswer) { setScore(score + 1); setFeedback('correct'); playSound('correct'); }
    else { setFeedback('wrong'); playSound('wrong'); }
    setTimeout(() => {
      setFeedback(null);
      if (currentQ < questionsList.length - 1) { setCurrentQ(currentQ + 1); setAnswerInput(""); }
      else { setShowResult(true); }
    }, 1500);
  };

  if (showResult) {
    const successRate = (score / questionsList.length) * 100;
    const isWinner = successRate >= 80;
    return (
      <div className="text-center p-8 bg-white rounded-3xl shadow-2xl max-w-md w-full border-4 border-pink-300">
        {isWinner && <Confetti recycle={false} numberOfPieces={500} />}
        <h1 className="text-6xl mb-4">{isWinner ? '🏆' : '💀'}</h1>
        <h2 className={`text-3xl font-bold mb-2 ${isWinner ? 'text-green-600' : 'text-red-600'}`}>{isWinner ? "YOU WON!" : "YOU LOST!"}</h2>
        <p className="text-5xl font-black text-gray-800 my-6">{score} / {questionsList.length}</p>
        <div className={`p-6 rounded-xl border-2 ${isWinner ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <p className="text-sm uppercase font-bold text-gray-500 mb-2">{isWinner ? "YOUR PRIZE:" : "YOUR PENALTY:"}</p>
          <p className="text-2xl font-bold text-gray-800">{isWinner ? rewards.win : rewards.lose}</p>
        </div>
        <button onClick={() => window.location.reload()} className="mt-8 text-gray-400 underline text-sm">Play Again</button>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 md:p-10 rounded-3xl shadow-2xl max-w-md w-full text-center relative overflow-hidden border border-gray-100">
      <div className="absolute top-0 left-0 w-full h-3 bg-gray-100">
        <div className="h-full bg-gradient-to-r from-pink-400 to-pink-600 transition-all duration-500 ease-out" style={{ width: `${((currentQ + 1) / questionsList.length) * 100}%` }}></div>
      </div>
      <div className="mt-6 mb-2 text-pink-400 text-sm font-bold tracking-widest uppercase">QUESTION {currentQ + 1}</div>
      <h2 className="text-2xl md:text-3xl font-bold mb-10 text-gray-800 leading-tight">{questionsList[currentQ].q}</h2>
      <input type="text" value={answerInput} onChange={(e) => setAnswerInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && checkAnswer()} placeholder="Type your answer..." disabled={feedback !== null} className={`w-full p-4 border-2 rounded-xl mb-6 text-center text-xl outline-none transition-all ${feedback === 'correct' ? 'border-green-500 bg-green-50 text-green-700' : feedback === 'wrong' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 focus:border-pink-500 focus:shadow-pink-100'}`} />
      {feedback === null && (<button onClick={checkAnswer} className="w-full bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-xl shadow-lg transition transform active:scale-95">Submit Answer ➜</button>)}
      {feedback === 'correct' && <div className="text-green-600 font-bold mb-4 animate-bounce">CORRECT! 🎉</div>}
      {feedback === 'wrong' && <div className="text-red-500 font-bold mb-4 animate-shake">NOPE! 🙈 Answer: {questionsList[currentQ].a}</div>}
    </div>
  );
}