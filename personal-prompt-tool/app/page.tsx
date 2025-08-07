'use client';
import { useState } from 'react';
import { Sparkles, Save, Clipboard } from 'lucide-react';

export default function HomePage() {
  const [originalPrompt, setOriginalPrompt] = useState('');
  const [targetAgent, setTargetAgent] = useState('General Chatbot (like ChatGPT)');
  const [refinedPrompt, setRefinedPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');

  const handleRefine = async () => {
    if (!originalPrompt) {
      setError('Please enter a prompt to refine.');
      return;
    }
    setError('');
    setIsLoading(true);
    setRefinedPrompt('');

    try {
      const response = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalPrompt, targetAgent }),
      });

      if (!response.ok) {
        throw new Error('Failed to refine prompt. Please try again.');
      }

      const data = await response.json();
      setRefinedPrompt(data.refinedPrompt);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 3000);
  };

  const handleSave = async () => {
    if (!refinedPrompt) return;
    try {
        await fetch('/api/prompts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                originalPrompt,
                refinedPrompt,
                targetAgent,
                title: originalPrompt.substring(0, 30) + '...'
            }),
        });
        showNotification('Prompt saved successfully!');
    } catch (err) {
        setError('Failed to save prompt.');
    }
  };
  
  const handleCopy = () => {
    if (!refinedPrompt) return;
    navigator.clipboard.writeText(refinedPrompt);
    showNotification('Refined prompt copied to clipboard!');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Column */}
        <div className="space-y-6">
          <div>
            <label htmlFor="original-prompt" className="block text-sm font-medium text-gray-700 mb-1">Your Draft Prompt</label>
            <textarea
              id="original-prompt"
              rows={10}
              className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g., create a python function to sort a list"
              value={originalPrompt}
              onChange={(e) => setOriginalPrompt(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="target-agent" className="block text-sm font-medium text-gray-700 mb-1">Target AI Agent</label>
            <select
              id="target-agent"
              className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              value={targetAgent}
              onChange={(e) => setTargetAgent(e.target.value)}
            >
              <option>General Chatbot (like ChatGPT)</option>
              <option>GitHub Copilot (Code Generation)</option>
              <option>Cursor (Code Editing & Refactoring)</option>
              <option>Midjourney (Image Generation)</option>
            </select>
          </div>
          <button
            onClick={handleRefine}
            disabled={isLoading}
            className="w-full flex justify-center items-center px-4 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300"
          >
            <Sparkles className="mr-2 h-5 w-5" />
            {isLoading ? 'Refining...' : 'Refine Prompt'}
          </button>
        </div>

        {/* Output Column */}
        <div className="space-y-4">
          <label className="block text-sm font-medium text-gray-700">Refined Prompt</label>
          <div className="w-full h-full min-h-[200px] p-3 bg-white border border-gray-300 rounded-lg shadow-sm relative">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            )}
            <pre className="whitespace-pre-wrap font-sans text-sm text-gray-800">{refinedPrompt}</pre>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex space-x-2">
             <button
                onClick={handleCopy}
                disabled={!refinedPrompt || isLoading}
                className="flex-1 flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                <Clipboard className="mr-2 h-4 w-4" />
                Copy
            </button>
            <button
                onClick={handleSave}
                disabled={!refinedPrompt || isLoading}
                className="flex-1 flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 disabled:bg-green-300"
            >
                <Save className="mr-2 h-4 w-4" />
                Save
            </button>
          </div>
        </div>
      </div>
       {notification && (
        <div className="fixed bottom-5 right-5 bg-gray-800 text-white py-2 px-4 rounded-lg shadow-lg animate-fade-in-out">
          {notification}
        </div>
      )}
    </div>
  );
}