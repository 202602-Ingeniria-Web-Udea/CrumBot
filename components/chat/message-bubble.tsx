import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CrumbotLogo } from '@/components/crumbot-logo';

type MessageBubbleProps = {
  role: 'user' | 'assistant';
  content: string;
};

export function MessageBubble({ role, content }: MessageBubbleProps) {
  if (role === 'user') {
    return (
      <div className='flex justify-end'>
        <div className='max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm whitespace-pre-wrap text-primary-foreground shadow-xs'>
          {content}
        </div>
      </div>
    );
  }

  // Las respuestas del asistente vienen en Markdown; remarkGfm agrega tablas y tachados.
  return (
    <div className='flex items-end gap-2'>
      <CrumbotLogo className='size-8' />
      <div className='chat-markdown max-w-[85%] rounded-2xl rounded-bl-sm border bg-card px-4 py-3 text-sm shadow-xs'>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
      </div>
    </div>
  );
}
