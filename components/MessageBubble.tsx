import React from 'react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';
import { Bot, User, Sparkles } from 'lucide-react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm
          ${isUser ? 'bg-indigo-600' : 'bg-white border border-slate-100'}`}
        >
          {isUser ? (
            <User className="w-5 h-5 text-white" />
          ) : (
            <Bot className="w-5 h-5 text-blue-500" />
          )}
        </div>

        {/* Bubble Content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div
            className={`px-5 py-3.5 rounded-2xl shadow-sm text-sm leading-relaxed
              ${isUser 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
              }`}
          >
            <ReactMarkdown 
              className="prose prose-sm max-w-none prose-invert={isUser}"
              components={{
                p: ({node, ...props}) => <p className={`mb-2 last:mb-0 ${isUser ? 'text-indigo-50' : 'text-slate-700'}`} {...props} />,
                ul: ({node, ...props}) => <ul className="list-disc ml-4 mb-2" {...props} />,
                ol: ({node, ...props}) => <ol className="list-decimal ml-4 mb-2" {...props} />,
                strong: ({node, ...props}) => <strong className={`font-semibold ${isUser ? 'text-white' : 'text-slate-900'}`} {...props} />,
                a: ({node, ...props}) => <a className="underline hover:opacity-80 transition-opacity" target="_blank" rel="noopener noreferrer" {...props} />,
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>

          {/* Sources Section (If available and Assistant) */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span className="text-xs text-slate-400 font-medium">Enhanced with {message.sources.length} sources</span>
            </div>
          )}
          
          <span className="text-[10px] text-slate-300 mt-1 px-1 opacity-70">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default MessageBubble;
