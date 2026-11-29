import { forwardRef, HTMLAttributes } from 'react';
import { Copy, Check } from 'lucide-react';
import { useState, useCallback } from 'react';
import { Highlight, themes } from 'prism-react-renderer';
import { cn } from '../../utils/helpers';

interface CodeBlockProps extends HTMLAttributes<HTMLDivElement> {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
  copyable?: boolean;
}

const LANGUAGE_ALIASES: Record<string, string> = {
  js: 'javascript',
  ts: 'typescript',
  py: 'python',
  rb: 'ruby',
  sh: 'bash',
};

export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(
  ({ code, language = 'text', showLineNumbers = true, copyable = true, className, children, ...props }, ref) => {
    const [copied, setCopied] = useState(false);
    const lang = LANGUAGE_ALIASES[language.toLowerCase()] || language.toLowerCase();

    const handleCopy = useCallback(async () => {
      try {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }, [code]);

    return (
      <Highlight theme={themes.nightOwl} code={code} language={lang}>
        {({ style, tokens, getLineProps, getTokenProps }) => (
          <div ref={ref} className={cn('relative rounded-xl overflow-hidden bg-gray-950', className)} {...props}>
            {copyable && (
              <div className="absolute top-2 right-2 z-10">
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                  aria-label={copied ? 'Copied!' : 'Copy code'}
                >
                  {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            )}
            <pre className={cn('p-4 overflow-x-auto', style)}>
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  <span className="inline-block w-8 text-right text-gray-500 select-none mr-4">{i + 1}</span>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </pre>
            {children}
          </div>
        )}
      </Highlight>
    );
  }
);

CodeBlock.displayName = 'CodeBlock';