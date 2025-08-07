'use client';
import { useState, useEffect } from 'react';
import { Trash2, Bot, Code, Image as ImageIcon } from 'lucide-react';

export default function DashboardPage() {
  const [prompts, setPrompts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPrompts = async () => {
    try {
      const response = await fetch('/api/prompts');
      if (!response.ok) throw new Error('Failed to fetch prompts.');
      const data = await response.json();
      setPrompts(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPrompts();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this prompt?')) return;
    try {
        await fetch(`/api/prompts/${id}`, { method: 'DELETE' });
        setPrompts(prompts.filter(p => p._id !== id));
    } catch (err) {
        setError('Failed to delete prompt.');
    }
  };
  
  const getIcon = (agent) => {
    if (agent.includes('Code') || agent.includes('GitHub')) return <Code className="h-5 w-5 text-green-500" />;
    if (agent.includes('Image') || agent.includes('Midjourney')) return <ImageIcon className="h-5 w-5 text-blue-500" />;
    return <Bot className="h-5 w-5 text-indigo-500" />;
  }

  if (isLoading) return <div className="text-center">Loading prompts...</div>;
  if (error) return <div className="text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Your Saved Prompts</h1>
      {prompts.length === 0 ? (
        <p>You haven't saved any prompts yet.</p>
      ) : (
        <div className="space-y-4">
          {prompts.map((prompt) => (
            <div key={prompt._id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                    <div className="flex items-center space-x-2 mb-2">
                        {getIcon(prompt.targetAgent)}
                        <span className="text-xs text-gray-500 font-medium">{prompt.targetAgent}</span>
                    </div>
                  <h3 className="font-semibold text-gray-800">{prompt.title}</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Saved on: {new Date(prompt.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(prompt._id)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-4 space-y-4">
                <div>
                    <h4 className="text-sm font-medium text-gray-600 mb-1">Original Prompt</h4>
                    <p className="text-sm p-3 bg-gray-50 rounded-md text-gray-700">{prompt.originalPrompt}</p>
                </div>
                 <div>
                    <h4 className="text-sm font-medium text-gray-600 mb-1">Refined Prompt</h4>
                    <p className="text-sm p-3 bg-indigo-50 rounded-md text-indigo-800">{prompt.refinedPrompt}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}