import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { FileSet, Message } from './types';
import * as DomoService from './services/domoService';
import MessageBubble from './components/MessageBubble';
import TypingIndicator from './components/TypingIndicator';
import FileSetSelector from './components/FileSetSelector';

// Constants
const DEFAULT_FILESET_ID = '312061c3-852a-4eb0-99a3-06f393b4b759';

const AVAILABLE_FILESETS: FileSet[] = [
  { id: DEFAULT_FILESET_ID, name: 'General Knowledge' },
  { id: 'finance-v1-2024', name: 'Financial Reports' },
  { id: 'hr-policies-2024', name: 'HR Policies' },
  { id: 'tech-specs-v2', name: 'Technical Docs' },
];

const SYSTEM_PROMPT_TEMPLATE = (context: string) => `
You are a helpful, intelligent assistant. 
Use the following context retrieved from our knowledge base to answer the user's question.
If the context doesn't contain the answer, say so politely, but try to answer from general knowledge if appropriate, distinguishing it clearly.

CONTEXT:
${context}
`;

function App() {
  // State
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I'm your RAG-enabled assistant. How can I help you analyze your documents today?",
      timestamp: Date.now(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentFileSet, setCurrentFileSet] = useState(DEFAULT_FILESET_ID);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Handlers
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue.trim();
    setInputValue('');
    
    // 1. Add User Message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userText,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // 2. Perform RAG Search
      const contextChunks = await DomoService.performRagSearch(userText, currentFileSet, 3);
      
      let prompt = userText;
      let sources: string[] = [];

      if (contextChunks && contextChunks.length > 0) {
        // Construct the prompt with context
        const contextString = contextChunks.join('\n\n---\n\n');
        prompt = `${SYSTEM_PROMPT_TEMPLATE(contextString)}\n\nUSER QUESTION:\n${userText}`;
        sources = [`Found ${contextChunks.length} relevant segments.`];
      }

      // 3. Generate AI Response
      const aiResponseText = await DomoService.generateAiResponse(prompt);

      // 4. Add Assistant Message
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponseText,
        timestamp: Date.now(),
        sources: sources.length > 0 ? sources : undefined
      };

      setMessages(prev => [...prev, assistantMessage]);

    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, something went wrong while processing your request.",
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden">
      
      {/* Header */}
      <header className="flex-none bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md">
            <Sparkles size={16} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-800 tracking-tight">Data Assistant</h1>
            <p className="text-xs text-slate-500">Powered by Domo AI & RAG</p>
          </div>
        </div>

        <FileSetSelector 
          currentFileSet={currentFileSet}
          onChange={setCurrentFileSet}
          options={AVAILABLE_FILESETS}
        />
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 scroll-smooth">
        <div className="max-w-3xl mx-auto space-y-2">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          
          {isLoading && (
            <div className="flex justify-start w-full">
               <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none px-4 py-2 shadow-sm">
                  <TypingIndicator />
               </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="flex-none bg-white/80 backdrop-blur-md border-t border-slate-200 p-4 sm:p-6">
        <div className="max-w-3xl mx-auto relative">
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-full px-2 py-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-400 transition-all duration-200">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your documents..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-slate-700 placeholder:text-slate-400 px-4 py-2 text-sm sm:text-base outline-none"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className={`p-2.5 rounded-full transition-all duration-200 flex-shrink-0
                ${inputValue.trim() && !isLoading
                  ? 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700 hover:scale-105 active:scale-95' 
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
            >
              <Send size={18} className={inputValue.trim() && !isLoading ? 'translate-x-0.5' : ''} />
            </button>
          </div>
          <div className="text-center mt-2">
            <p className="text-[10px] text-slate-400">
              AI generated responses may vary. Check sources for accuracy.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
