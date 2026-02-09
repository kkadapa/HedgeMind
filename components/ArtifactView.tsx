import React from 'react';
import { ResearchArtifact } from '../types';
import ReactMarkdown from 'react-markdown';
import { FileCode, FileText, BarChart2, Download } from 'lucide-react';
import { ChartVisualizer } from './ChartVisualizer';

interface ArtifactViewProps {
  artifact: ResearchArtifact | null;
}

export const ArtifactView: React.FC<ArtifactViewProps> = ({ artifact }) => {
  if (!artifact) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-terminal-gray opacity-30">
        <FileText className="w-16 h-16 mb-4" />
        <span className="font-mono">No active artifact selected</span>
      </div>
    );
  }

  const getIcon = () => {
    switch (artifact.type) {
      case 'code': return <FileCode className="w-5 h-5 text-terminal-blue" />;
      case 'chart': return <BarChart2 className="w-5 h-5 text-terminal-green" />;
      default: return <FileText className="w-5 h-5 text-terminal-gray" />;
    }
  };

  const handleDownload = () => {
    const extension = artifact.type === 'code' ? 'py' : artifact.type === 'json' || artifact.type === 'chart' ? 'json' : 'md';
    const blob = new Blob([artifact.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${artifact.title.replace(/\s+/g, '_').toLowerCase()}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col bg-terminal-bg border border-terminal-border rounded-lg overflow-hidden">
      <div className="flex items-center px-4 py-3 bg-[#161B22] border-b border-terminal-border shrink-0">
        {getIcon()}
        <span className="ml-3 font-mono text-sm font-semibold truncate">{artifact.title}</span>
        <div className="ml-auto flex items-center space-x-3">
          <span className="text-xs text-terminal-gray px-2 py-1 bg-terminal-border rounded uppercase">
            {artifact.type}
          </span>
          <button 
            onClick={handleDownload}
            className="text-terminal-gray hover:text-terminal-blue transition-colors p-1"
            title="Download Artifact"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6">
        {artifact.type === 'chart' ? (
          <ChartVisualizer data={artifact.data?.equityCurve || []} metrics={artifact.data?.metrics || null} />
        ) : artifact.type === 'code' ? (
          <pre className="font-mono text-sm text-terminal-text bg-[#0D1117] p-4 rounded border border-terminal-border overflow-x-auto">
            <code>{artifact.content}</code>
          </pre>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown
              components={{
                code({ node, inline, className, children, ...props }: any) {
                  return (
                    <code
                      className={`${className} bg-terminal-border px-1 py-0.5 rounded text-terminal-blue`}
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },
                pre({ node, children, ...props }: any) {
                  return (
                    <pre
                      className="bg-[#161B22] p-4 rounded-lg overflow-x-auto border border-terminal-border my-4"
                      {...props}
                    >
                      {children}
                    </pre>
                  );
                }
              }}
            >
              {artifact.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};