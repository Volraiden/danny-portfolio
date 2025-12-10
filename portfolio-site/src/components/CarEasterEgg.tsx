'use client';

import { useState } from 'react';

export default function CarEasterEgg() {
  const [isOpen, setIsOpen] = useState(false);
  const [isClicked, setIsClicked] = useState(false);

  const handleClick = () => {
    setIsClicked(true);
    setIsOpen(!isOpen);
  };

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => setIsClicked(false), 300);
  };

  return (
    <>
      <style>{`
        @keyframes drive-by {
          0% { transform: translateX(-100px) translateY(0) rotate(0deg); }
          25% { transform: translateX(0) translateY(-5px) rotate(-2deg); }
          50% { transform: translateX(100px) translateY(0) rotate(0deg); }
          75% { transform: translateX(0) translateY(5px) rotate(2deg); }
          100% { transform: translateX(-100px) translateY(0) rotate(0deg); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }
        .car-animation {
          animation: drive-by 8s ease-in-out infinite;
        }
        .car-paused {
          animation: none;
        }
        .car-hover:hover {
          transform: scale(1.1);
          transition: transform 0.3s ease;
        }
        .modal-animation {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>

      {/* Car Icon */}
      <button
        onClick={handleClick}
        className={`fixed bottom-4 right-4 z-40 p-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full shadow-lg hover:shadow-xl transition-all duration-300 ${
          isClicked ? 'car-paused' : 'car-animation car-hover'
        }`}
        aria-label="Photography Journey"
      >
        <svg 
          className="w-6 h-6 text-red-600 dark:text-red-400" 
          fill="currentColor" 
          viewBox="0 0 24 24"
        >
          <path d="M5,11L6.5,6H17.5L19,11M17.5,16A1.5,1.5 0 0,1 16,14.5A1.5,1.5 0 0,1 17.5,13A1.5,1.5 0 0,1 19,14.5A1.5,1.5 0 0,1 17.5,16M6.5,16A1.5,1.5 0 0,1 5,14.5A1.5,1.5 0 0,1 6.5,13A1.5,1.5 0 0,1 8,14.5A1.5,1.5 0 0,1 6.5,16M18.92,6C18.72,5.42 18.16,5 17.5,5H6.5C5.84,5 5.28,5.42 5.08,6L3,12V16A2,2 0 0,0 5,18H19A2,2 0 0,0 21,16V12L18.92,6Z" />
        </svg>
      </button>

      {/* Modal */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={handleClose}
        >
          <div 
            className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md mx-4 shadow-2xl modal-animation"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Photography Journey
              </h3>
              <button
                onClick={handleClose}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center flex-shrink-0 mt-1">
                  <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  I started with a <span className="font-semibold text-blue-600 dark:text-blue-400">Nikon Camera</span> doing <span className="font-semibold">Automotive Photography</span> and I'm still doing it but better.
                </p>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-xl p-4">
                  <svg className="w-5 h-5 text-red-600 dark:text-red-400 mb-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
                  </svg>
                  <p className="text-sm italic text-gray-700 dark:text-gray-300">
                    "Cars are the sculptures of our everyday lives. I capture their curves, their power, their soul."
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">— Daniel Lee Buckley</p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm text-gray-500 dark:text-gray-400">Still capturing moments, one frame at a time</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
