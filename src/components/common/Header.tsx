'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, Key, Settings, Check, ShieldCheck, ExternalLink } from 'lucide-react';
import { GradientButton } from '@/components/ui/gradient-button';

interface HeaderProps {
  apiKey: string;
  setApiKey: (key: string) => void;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  onLogoClick?: () => void;
  onBack?: () => void;
  backText?: string;
}

export function Header({ apiKey, setApiKey, selectedModel, setSelectedModel, onLogoClick, onBack, backText }: HeaderProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    // Permanently lock into dark monochrome theme
    document.documentElement.classList.add('dark');
  }, []);

  const handleSaveSettings = () => {
    setApiKey(tempKey);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setShowSettings(false);
    }, 1000);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-neutral-800/80 bg-black/95 backdrop-blur-md shadow-2xl">
        <div className="w-full px-6 sm:px-10 lg:px-16 min-h-[110px] py-6 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            {/* Always Visible Back Button at Far Corner */}
            {onBack && (
              <GradientButton
                onClick={onBack}
                variant="variant"
                className="min-w-[130px] px-5 py-3 text-sm font-bold shrink-0 flex items-center gap-2 shadow-lg"
                title="Go Back"
              >
                <span className="text-base">⬅</span>
                <span>{backText || 'Back to Home'}</span>
              </GradientButton>
            )}

            {/* Brand Logo & Title - Pure Monochrome & Silver */}
            <div
              onClick={onLogoClick}
              className={`flex items-center space-x-4 ${onLogoClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
            >
              <div className="w-14 h-14 rounded-2xl bg-neutral-900 border border-neutral-700 flex items-center justify-center shadow-lg shadow-black text-white font-bold shrink-0">
                <Sparkles className="w-7 h-7 animate-pulse text-white/90" />
              </div>
              <div>
                <div className="flex items-center space-x-3 mb-1">
                  <span className="text-3xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-neutral-200 to-neutral-400">
                    GrowEasy
                  </span>
                  <span className="text-xs px-3 py-1 rounded-md font-bold bg-neutral-900 text-neutral-300 border border-neutral-800 tracking-wider uppercase">
                    LeadFlow AI
                  </span>
                </div>
                <p className="text-sm font-medium text-neutral-400 hidden sm:block">
                  Two-Phase Intelligent CRM Lead Extraction Engine
                </p>
              </div>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex items-center space-x-4">
            {/* AI Engine Status Badge */}
            <div
              className="flex items-center space-x-2.5 px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide border bg-neutral-900/90 border-neutral-800 text-neutral-200 shadow-sm"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
              <span className="hidden sm:inline text-white">⚡ Gemini 2.5 Flash Connected</span>
              <span className="sm:hidden text-white">⚡ Gemini 2.5</span>
            </div>

            {/* Settings Modal Trigger */}
            <button
              onClick={() => {
                setTempKey(apiKey);
                setShowSettings(true);
              }}
              className="p-3 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer border border-transparent hover:border-neutral-800"
              title="AI Settings"
            >
              <Settings className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-neutral-950 border border-neutral-800 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div className="flex items-center space-x-2">
                <Settings className="w-5 h-5 text-white" />
                <h3 className="text-lg font-bold text-white">AI Engine Configuration</h3>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="text-neutral-500 hover:text-white text-sm font-semibold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-neutral-900/90 rounded-xl border border-neutral-800 flex items-center justify-between">
                <div className="flex items-center space-x-3.5">
                  <div className="p-2.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Google Gemini Authentication</h4>
                    <p className="text-xs text-neutral-400 mt-0.5">Securely Loaded from Backend Config (.env.local)</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-md text-xs font-bold tracking-wider uppercase">
                  Active
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
                  AI Model Version
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Recommended - Fastest & High Accuracy)</option>
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash (Standard & Stable)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (Max Reasoner - Deeper Understanding)</option>
                  <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                </select>
              </div>

              <div className="p-3 bg-neutral-900/80 rounded-xl border border-neutral-800 flex items-start space-x-2.5 text-xs text-neutral-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong>System Authentication:</strong> Your API key is loaded securely from the server environment (.env.local) and never exposed in browser storage.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <GradientButton
                onClick={handleSaveSettings}
                className="min-w-[140px] px-5 py-2.5 text-xs"
              >
                {savedSuccess ? (
                  <span className="flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>Saved!</span>
                  </span>
                ) : (
                  <span>Save Configuration</span>
                )}
              </GradientButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

