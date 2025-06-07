const { useState, useCallback, useMemo, useEffect, useRef } = React;

    // ============================================================================
    // Icons
    // ============================================================================
    const Icons = {
      Upload: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
      FileText: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>,
      FilePlus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>,
      FileDiff: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M12 18v-6"/><path d="M9 15h6"/><path d="M9 9h1"/><path d="M14 9h1"/></svg>,
      Folder: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>,
      Archive: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>,
      Play: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
      Eye: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
      CheckCircle: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
      XCircle: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>,
      AlertTriangle: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
      AlertOctagon: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
      Copy: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
      Trash2: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>,
      ChevronDown: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>,
      ChevronRight: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>,
      Code: (props) => <svg xmlns="http://www.w3.org/2000/svg" width={props?.size || 20} height={props?.size || 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
      RefreshCw: () => <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>,
      Github: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>,
      Download: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
      Edit: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
      Save: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
      X: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
      Info: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
      Zap: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
      Layers: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
      Target: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
      MapPin: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
      GripVertical: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>,
      Undo: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>,
      Redo: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>,
      Network: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><line x1="12" y1="12" x2="12" y2="8"/></svg>,
      ArrowUp: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>,
      ArrowDown: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>,
      Template: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>,
      Keyboard: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" ry="2"/><path d="M6 8h.001"/><path d="M10 8h.001"/><path d="M14 8h.001"/><path d="M18 8h.001"/><path d="M8 12h.001"/><path d="M12 12h.001"/><path d="M16 12h.001"/><path d="M7 16h10"/></svg>,
      Wand: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8 19 13"/><path d="M15 9h0"/><path d="M17.8 6.2 19 5"/><path d="m3 21 9-9"/><path d="M12.2 6.2 11 5"/></svg>,
      Search: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
      Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
      GitMerge: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/></svg>,
      GitCompare: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><path d="M11 18H8a2 2 0 0 1-2-2V9"/></svg>,
      Regex: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3v10"/><path d="m12.67 5.5 8.66 5"/><path d="m12.67 10.5 8.66-5"/><path d="M9 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2z"/></svg>,
      Filter: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
      Sliders: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>,
      Pause: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>,
      SkipForward: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>,
      Shield: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
      Link: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>,
    };

    // ============================================================================
    // Syntax Highlighting Utilities
    // ============================================================================
    const getLanguageFromFileName = (fileName) => {
      if (!fileName) return 'text';
      const ext = fileName.split('.').pop()?.toLowerCase();
      const langMap = {
        'js': 'javascript', 'jsx': 'jsx', 'ts': 'typescript', 'tsx': 'tsx',
        'py': 'python', 'java': 'java', 'c': 'c', 'cpp': 'cpp', 'h': 'c',
        'go': 'go', 'rs': 'rust', 'css': 'css', 'html': 'html',
        'json': 'json', 'yaml': 'yaml', 'yml': 'yaml', 'md': 'markdown',
        'sql': 'sql', 'sh': 'bash', 'bash': 'bash',
      };
      return langMap[ext] || 'text';
    };

    const highlightCode = (code, language) => {
      if (!code) return '';
      try {
        if (Prism.languages[language]) {
          return Prism.highlight(code, Prism.languages[language], language);
        }
      } catch (e) {}
      return code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    };

    const SyntaxHighlightedCode = ({ code, language, className = '' }) => {
      const highlighted = useMemo(() => highlightCode(code, language), [code, language]);
      return (
        <pre className={`bg-gray-900/60 rounded-lg p-3 text-sm overflow-x-auto font-mono whitespace-pre ${className}`}>
          <code dangerouslySetInnerHTML={{ __html: highlighted }} />
        </pre>
      );
    };

    // ============================================================================
    // LCS-based Diff Algorithm
    // ============================================================================
    const computeLCS = (a, b) => {
      const m = a.length, n = b.length;
      const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          dp[i][j] = a[i-1] === b[j-1] ? dp[i-1][j-1] + 1 : Math.max(dp[i-1][j], dp[i][j-1]);
        }
      }
      return dp;
    };

    const backtrackLCS = (dp, a, b, i, j) => {
      if (i === 0 || j === 0) return [];
      if (a[i-1] === b[j-1]) return [...backtrackLCS(dp, a, b, i-1, j-1), { type: 'same', aIdx: i-1, bIdx: j-1 }];
      return dp[i-1][j] > dp[i][j-1] ? backtrackLCS(dp, a, b, i-1, j) : backtrackLCS(dp, a, b, i, j-1);
    };

    const computeDiff = (oldLines, newLines) => {
      const dp = computeLCS(oldLines, newLines);
      const lcs = backtrackLCS(dp, oldLines, newLines, oldLines.length, newLines.length);
      
      const result = [];
      let ai = 0, bi = 0, li = 0;
      
      while (ai < oldLines.length || bi < newLines.length) {
        if (li < lcs.length && lcs[li].aIdx === ai && lcs[li].bIdx === bi) {
          result.push({ type: 'same', content: oldLines[ai], oldLine: ai + 1, newLine: bi + 1 });
          ai++; bi++; li++;
        } else if (ai < oldLines.length && (li >= lcs.length || lcs[li].aIdx !== ai)) {
          result.push({ type: 'del', content: oldLines[ai], oldLine: ai + 1 });
          ai++;
        } else if (bi < newLines.length) {
          result.push({ type: 'add', content: newLines[bi], newLine: bi + 1 });
          bi++;
        }
      }
      return result;
    };

    // ============================================================================
    // FIUP Parser & Generator
    // ============================================================================
    const parseFIUP = (text) => {
      let content = text;
      const codeBlockPattern = /```(?:fiup)?\s*\n([\s\S]*?)```/g;
      let extracted = '';
      let match;
      while ((match = codeBlockPattern.exec(text)) !== null) {
        extracted += match[1] + '\n';
      }
      if (extracted) content = extracted;
      
      const patches = [];
      const blockPattern = /<<<FIUP>>>([\s\S]*?)<<<END>>>/g;
      
      while ((match = blockPattern.exec(content)) !== null) {
        const block = match[0];
        const inner = match[1];
        
        const fileMatch = inner.match(/\[FILE\]:\s*(.+?)(?:\n|$)/);
        const file = fileMatch ? fileMatch[1].trim() : '';
        
        const opMatch = inner.match(/\[OP\]:\s*(REPLACE|INSERT_AFTER|INSERT_BEFORE|DELETE|CREATE)(?:\n|$)/i);
        const operation = opMatch ? opMatch[1].toUpperCase() : '';
        
        // Check for regex flag
        const regexMatch = inner.match(/\[REGEX\]:\s*(true|false)(?:\n|$)/i);
        const useRegex = regexMatch ? regexMatch[1].toLowerCase() === 'true' : false;
        
        // Check for condition
        const conditionMatch = inner.match(/\[CONDITION\]:\s*(.+?)(?:\n|$)/);
        const condition = conditionMatch ? conditionMatch[1].trim() : '';
        
        let anchor = '';
        let contentText = '';
        
        const anchorMatch = inner.match(/\[ANCHOR\]\s*\n([\s\S]*?)(?=\[CONTENT\]|\[REGEX\]|\[CONDITION\]|$)/);
        if (anchorMatch) anchor = anchorMatch[1].replace(/\n$/, '');
        
        const contentMatch = inner.match(/\[CONTENT\]\s*\n([\s\S]*?)$/);
        if (contentMatch) contentText = contentMatch[1].replace(/\n$/, '');
        
        patches.push({
          id: crypto.randomUUID(),
          file,
          operation,
          anchor,
          content: contentText,
          raw: block,
          selectedMatchIndex: null,
          useRegex,
          condition,
          enabled: true
        });
      }
      
      return patches;
    };

    const generateRaw = (patch) => {
      let raw = `<<<FIUP>>>\n[FILE]: ${patch.file}\n[OP]: ${patch.operation}`;
      
      if (patch.useRegex) raw += `\n[REGEX]: true`;
      if (patch.condition) raw += `\n[CONDITION]: ${patch.condition}`;
      
      if (patch.operation === 'CREATE') {
        raw += `\n[CONTENT]\n${patch.content}`;
      } else {
        raw += `\n[ANCHOR]\n${patch.anchor}`;
        if (patch.operation !== 'DELETE') {
          raw += `\n[CONTENT]\n${patch.content}`;
        }
      }
      return raw + `\n<<<END>>>`;
    };

    // ============================================================================
    // Reverse FIUP Generation (Diff to Patches)
    // ============================================================================
    const generateFIUPFromDiff = (oldContent, newContent, fileName) => {
      const oldLines = oldContent.split('\n');
      const newLines = newContent.split('\n');
      const diff = computeDiff(oldLines, newLines);
      
      const patches = [];
      let i = 0;
      
      while (i < diff.length) {
        const item = diff[i];
        
        if (item.type === 'same') {
          i++;
          continue;
        }
        
        // Find contiguous change block
        const changeStart = i;
        const delLines = [];
        const addLines = [];
        
        while (i < diff.length && diff[i].type !== 'same') {
          if (diff[i].type === 'del') delLines.push(diff[i].content);
          if (diff[i].type === 'add') addLines.push(diff[i].content);
          i++;
        }
        
        // Build anchor from context (3 lines before if available)
        let anchorLines = [];
        let contextStart = changeStart - 1;
        let contextCount = 0;
        
        while (contextStart >= 0 && contextCount < 3) {
          if (diff[contextStart].type === 'same') {
            anchorLines.unshift(diff[contextStart].content);
            contextCount++;
          }
          contextStart--;
        }
        
        if (delLines.length > 0 && addLines.length > 0) {
          // REPLACE
          patches.push({
            id: crypto.randomUUID(),
            file: fileName,
            operation: 'REPLACE',
            anchor: delLines.join('\n'),
            content: addLines.join('\n'),
            raw: '',
            selectedMatchIndex: null,
            useRegex: false,
            condition: '',
            enabled: true
          });
        } else if (delLines.length > 0) {
          // DELETE
          patches.push({
            id: crypto.randomUUID(),
            file: fileName,
            operation: 'DELETE',
            anchor: delLines.join('\n'),
            content: '',
            raw: '',
            selectedMatchIndex: null,
            useRegex: false,
            condition: '',
            enabled: true
          });
        } else if (addLines.length > 0 && anchorLines.length > 0) {
          // INSERT_AFTER
          patches.push({
            id: crypto.randomUUID(),
            file: fileName,
            operation: 'INSERT_AFTER',
            anchor: anchorLines.join('\n'),
            content: addLines.join('\n'),
            raw: '',
            selectedMatchIndex: null,
            useRegex: false,
            condition: '',
            enabled: true
          });
        }
      }
      
      // Generate raw for each patch
      patches.forEach(p => { p.raw = generateRaw(p); });
      
      return patches;
    };

    // ============================================================================
    // Conflict Detection
    // ============================================================================
    const detectConflicts = (patches, files, fuzzyMatch) => {
      const conflicts = [];
      const filePatches = {};
      
      // Group patches by file
      patches.forEach((patch, index) => {
        if (!filePatches[patch.file]) filePatches[patch.file] = [];
        filePatches[patch.file].push({ patch, index });
      });
      
      // For each file, detect overlapping regions
      Object.entries(filePatches).forEach(([fileName, patchList]) => {
        if (patchList.length < 2) return;
        
        const content = files[fileName] || '';
        if (!content && patchList[0].patch.operation !== 'CREATE') return;
        
        // Calculate modification ranges
        const ranges = patchList.map(({ patch, index }) => {
          if (patch.operation === 'CREATE') return { index, start: 0, end: 0, patch };
          
          const pos = findAnchorPosition(content, patch.anchor, patch.useRegex, fuzzyMatch);
          if (pos === -1) return null;
          
          const beforeLines = content.substring(0, pos).split('\n').length;
          const anchorLines = patch.anchor.split('\n').length;
          
          return {
            index,
            start: beforeLines,
            end: beforeLines + anchorLines - 1,
            patch
          };
        }).filter(Boolean);
        
        // Check for overlaps
        for (let i = 0; i < ranges.length; i++) {
          for (let j = i + 1; j < ranges.length; j++) {
            const a = ranges[i];
            const b = ranges[j];
            
            if (a.start <= b.end && b.start <= a.end) {
              conflicts.push({
                file: fileName,
                patches: [a.index, b.index],
                lines: [Math.max(a.start, b.start), Math.min(a.end, b.end)],
                severity: a.patch.operation === 'DELETE' || b.patch.operation === 'DELETE' ? 'high' : 'medium'
              });
            }
          }
        }
      });
      
      return conflicts;
    };

    const findAnchorPosition = (content, anchor, useRegex, fuzzyMatch) => {
      if (useRegex) {
        try {
          const regex = new RegExp(anchor, 'm');
          const match = content.match(regex);
          return match ? match.index : -1;
        } catch (e) {
          return -1;
        }
      }
      
      let searchContent = content;
      let searchAnchor = anchor;
      
      if (fuzzyMatch) {
        searchContent = content.replace(/[ \t]+/g, ' ').split('\n').map(l => l.trim()).join('\n');
        searchAnchor = anchor.replace(/[ \t]+/g, ' ').split('\n').map(l => l.trim()).join('\n');
      }
      
      return searchContent.indexOf(searchAnchor);
    };

    // ============================================================================
    // Patch Merging
    // ============================================================================
    const canMergePatches = (p1, p2) => {
      if (p1.file !== p2.file) return false;
      if (p1.operation === 'CREATE' || p2.operation === 'CREATE') return false;
      if (p1.operation === 'DELETE' && p2.operation === 'DELETE') return true;
      if (p1.operation === 'REPLACE' && p2.operation === 'REPLACE') return true;
      if (p1.operation === 'INSERT_AFTER' && p2.operation === 'INSERT_AFTER') return true;
      return false;
    };

    const mergePatches = (patches) => {
      if (patches.length < 2) return patches;
      
      const merged = [];
      let current = { ...patches[0] };
      
      for (let i = 1; i < patches.length; i++) {
        const next = patches[i];
        
        if (canMergePatches(current, next) && current.file === next.file) {
          // Try to merge consecutive patches
          if (current.operation === 'REPLACE' && next.operation === 'REPLACE') {
            // Check if next anchor is in current content
            if (current.content.includes(next.anchor)) {
              current.content = current.content.replace(next.anchor, next.content);
              current.raw = generateRaw(current);
              continue;
            }
          }
          
          if (current.operation === 'INSERT_AFTER' && next.operation === 'INSERT_AFTER') {
            // Check if anchors are consecutive
            if (current.content.endsWith(next.anchor) || next.anchor === current.content.split('\n').slice(-3).join('\n')) {
              current.content = current.content + '\n' + next.content;
              current.raw = generateRaw(current);
              continue;
            }
          }
          
          if (current.operation === 'DELETE' && next.operation === 'DELETE') {
            // Try to merge delete anchors if consecutive
            current.anchor = current.anchor + '\n' + next.anchor;
            current.raw = generateRaw(current);
            continue;
          }
        }
        
        merged.push(current);
        current = { ...next };
      }
      
      merged.push(current);
      return merged;
    };

    // ============================================================================
    // Condition Evaluation
    // ============================================================================
    const evaluateCondition = (content, condition) => {
      if (!condition) return true;
      
      // Simple condition syntax: 
      // "contains: text" - check if content contains text
      // "not_contains: text" - check if content doesn't contain text
      // "regex: pattern" - check if regex matches
      // "line_count > N" - check line count
      
      const containsMatch = condition.match(/^contains:\s*(.+)$/i);
      if (containsMatch) {
        return content.includes(containsMatch[1]);
      }
      
      const notContainsMatch = condition.match(/^not_contains:\s*(.+)$/i);
      if (notContainsMatch) {
        return !content.includes(notContainsMatch[1]);
      }
      
      const regexMatch = condition.match(/^regex:\s*(.+)$/i);
      if (regexMatch) {
        try {
          return new RegExp(regexMatch[1]).test(content);
        } catch (e) {
          return false;
        }
      }
      
      const lineCountMatch = condition.match(/^line_count\s*(>|<|>=|<=|==)\s*(\d+)$/i);
      if (lineCountMatch) {
        const op = lineCountMatch[1];
        const num = parseInt(lineCountMatch[2]);
        const lineCount = content.split('\n').length;
        switch (op) {
          case '>': return lineCount > num;
          case '<': return lineCount < num;
          case '>=': return lineCount >= num;
          case '<=': return lineCount <= num;
          case '==': return lineCount === num;
        }
      }
      
      // Default: treat as "contains"
      return content.includes(condition);
    };

    // ============================================================================
    // Apply Simulation with Regex & Conditions
    // ============================================================================
    const findAllMatches = (content, anchor, useRegex, fuzzyMatch) => {
      const normalizedContent = content.replace(/\r\n/g, '\n');
      let matches = [];
      
      if (useRegex) {
        try {
          const regex = new RegExp(anchor, 'gm');
          let match;
          while ((match = regex.exec(normalizedContent)) !== null) {
            const beforeText = normalizedContent.substring(0, match.index);
            const line = beforeText.split('\n').length;
            const lines = normalizedContent.split('\n');
            const startLine = Math.max(0, line - 2);
            const endLine = Math.min(lines.length, line + match[0].split('\n').length + 1);
            
            matches.push({
              position: match.index,
              line,
              preview: lines.slice(startLine, endLine).join('\n'),
              matchedText: match[0],
              startLine: startLine + 1,
              endLine
            });
          }
        } catch (e) {
          return [];
        }
      } else {
        let searchContent = normalizedContent;
        let searchAnchor = anchor.replace(/\r\n/g, '\n');
        
        if (fuzzyMatch) {
          searchContent = normalizedContent.split('\n').map(l => l.trimEnd()).join('\n').replace(/[ \t]+/g, ' ');
          searchAnchor = searchAnchor.split('\n').map(l => l.trimEnd()).join('\n').replace(/[ \t]+/g, ' ');
        }
        
        let pos = 0;
        while ((pos = searchContent.indexOf(searchAnchor, pos)) !== -1) {
          const beforeText = normalizedContent.substring(0, pos);
          const line = beforeText.split('\n').length;
          const lines = normalizedContent.split('\n');
          const startLine = Math.max(0, line - 2);
          const endLine = Math.min(lines.length, line + searchAnchor.split('\n').length + 1);
          
          matches.push({
            position: pos,
            line,
            preview: lines.slice(startLine, endLine).join('\n'),
            matchedText: fuzzyMatch ? anchor : searchAnchor,
            startLine: startLine + 1,
            endLine
          });
          pos += 1;
        }
      }
      
      return matches;
    };

    const simulateApply = (content, patch, fuzzyMatch = false, matchIndex = null) => {
      if (patch.operation === 'CREATE') {
        return { success: true, message: '新建文件', result: patch.content, isCreate: true };
      }
      
      // Check condition first
      if (patch.condition && !evaluateCondition(content, patch.condition)) {
        return { 
          success: false, 
          message: `条件不满足: ${patch.condition}`, 
          result: content,
          conditionFailed: true
        };
      }
      
      const normalizedContent = content.replace(/\r\n/g, '\n');
      const allMatches = findAllMatches(normalizedContent, patch.anchor, patch.useRegex, fuzzyMatch);
      
      if (allMatches.length === 0) {
        return { 
          success: false, 
          message: patch.useRegex ? '正则无匹配' : '锚点未找到', 
          result: content
        };
      }
      
      if (allMatches.length > 1 && matchIndex === null) {
        return { 
          success: false, 
          message: `找到 ${allMatches.length} 处匹配`, 
          result: content,
          multipleMatches: allMatches,
          matchCount: allMatches.length
        };
      }
      
      const targetMatch = matchIndex !== null ? allMatches[matchIndex] : allMatches[0];
      if (!targetMatch) {
        return { success: false, message: '选择的匹配索引无效', result: content };
      }
      
      const pos = targetMatch.position;
      const matchedText = patch.useRegex ? targetMatch.matchedText : patch.anchor.replace(/\r\n/g, '\n');
      
      const before = normalizedContent.slice(0, pos);
      const after = normalizedContent.slice(pos + matchedText.length);
      let result;
      
      switch (patch.operation) {
        case 'REPLACE':
          result = before + patch.content + after;
          break;
        case 'INSERT_AFTER':
          result = before + matchedText + '\n' + patch.content + after;
          break;
        case 'INSERT_BEFORE':
          result = before + patch.content + '\n' + matchedText + after;
          break;
        case 'DELETE':
          result = before + after;
          break;
        default:
          result = content;
      }
      
      return { 
        success: true, 
        message: `${patch.useRegex ? '正则' : (fuzzyMatch ? '宽松' : '精确')}匹配 @ 行 ${targetMatch.line}`,
        result,
        line: targetMatch.line,
        fuzzyMatched: fuzzyMatch,
        regexMatched: patch.useRegex
      };
    };

    // ============================================================================
    // Breakpoint Preview
    // ============================================================================
    const computeBreakpointState = (patches, files, fuzzyMatch, breakpointIndex) => {
      const states = {};
      const fileContents = { ...files };
      
      for (let i = 0; i <= breakpointIndex && i < patches.length; i++) {
        const patch = patches[i];
        if (!patch.enabled) continue;
        
        const fileName = patch.file;
        
        if (patch.operation === 'CREATE') {
          fileContents[fileName] = patch.content;
          states[fileName] = { content: patch.content, appliedPatches: [i] };
          continue;
        }
        
        const content = fileContents[fileName] || '';
        const result = simulateApply(content, patch, fuzzyMatch, patch.selectedMatchIndex);
        
        if (result.success) {
          fileContents[fileName] = result.result;
          if (!states[fileName]) {
            states[fileName] = { content: result.result, appliedPatches: [i] };
          } else {
            states[fileName].content = result.result;
            states[fileName].appliedPatches.push(i);
          }
        }
      }
      
      return { states, fileContents };
    };

    // ============================================================================
    // Validation
    // ============================================================================
    const validatePatch = (patch) => {
      const errors = [];
      const warnings = [];
      
      if (!patch.file) errors.push('文件路径为空');
      
      if (patch.operation === 'CREATE') {
        if (!patch.content?.trim()) errors.push('CREATE 但内容为空');
      } else {
        if (!patch.anchor?.trim()) errors.push('锚点为空');
        const anchorLines = patch.anchor?.trim().split('\n').length || 0;
        if (anchorLines < 2 && !patch.useRegex) warnings.push(`锚点仅 ${anchorLines} 行`);
        if (patch.operation !== 'DELETE' && !patch.content?.trim()) {
          warnings.push('内容为空');
        }
        if (patch.useRegex) {
          try { new RegExp(patch.anchor); } 
          catch (e) { errors.push(`正则语法错误: ${e.message}`); }
        }
      }
      
      if (patch.condition) {
        // Validate condition syntax
        const validPatterns = [
          /^contains:\s*.+$/i,
          /^not_contains:\s*.+$/i,
          /^regex:\s*.+$/i,
          /^line_count\s*(>|<|>=|<=|==)\s*\d+$/i
        ];
        const isValid = validPatterns.some(p => p.test(patch.condition));
        if (!isValid) warnings.push('条件语法可能无效');
      }
      
      return { valid: errors.length === 0, errors, warnings };
    };

    const opColors = {
      REPLACE: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30', gradient: 'from-blue-500 to-cyan-500' },
      INSERT_AFTER: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30', gradient: 'from-emerald-500 to-green-500' },
      INSERT_BEFORE: { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/30', gradient: 'from-teal-500 to-cyan-500' },
      DELETE: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30', gradient: 'from-red-500 to-orange-500' },
      CREATE: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/30', gradient: 'from-violet-500 to-purple-500' }
    };

    const operations = ['REPLACE', 'INSERT_AFTER', 'INSERT_BEFORE', 'DELETE', 'CREATE'];

    // ============================================================================
    // History Hook
    // ============================================================================
    const useHistory = (initialState, maxHistory = 50) => {
      const [history, setHistory] = useState([initialState]);
      const [currentIndex, setCurrentIndex] = useState(0);
      
      const current = history[currentIndex];
      
      const push = useCallback((newState) => {
        setHistory(prev => {
          const newHistory = prev.slice(0, currentIndex + 1);
          newHistory.push(newState);
          if (newHistory.length > maxHistory) newHistory.shift();
          return newHistory;
        });
        setCurrentIndex(prev => Math.min(prev + 1, maxHistory - 1));
      }, [currentIndex, maxHistory]);
      
      const undo = useCallback(() => {
        if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
      }, [currentIndex]);
      
      const redo = useCallback(() => {
        if (currentIndex < history.length - 1) setCurrentIndex(prev => prev + 1);
      }, [currentIndex, history.length]);
      
      return { current, push, undo, redo, canUndo: currentIndex > 0, canRedo: currentIndex < history.length - 1 };
    };

    // ============================================================================
    // Keyboard Shortcuts Hook
    // ============================================================================
    const useKeyboardShortcuts = (handlers) => {
      useEffect(() => {
        const handleKeyDown = (e) => {
          const isMod = e.ctrlKey || e.metaKey;
          if (isMod && e.key === 'z' && !e.shiftKey) { e.preventDefault(); handlers.undo?.(); }
          if (isMod && e.key === 'z' && e.shiftKey) { e.preventDefault(); handlers.redo?.(); }
          if (isMod && e.key === 'y') { e.preventDefault(); handlers.redo?.(); }
          if (isMod && e.key === 's') { e.preventDefault(); handlers.save?.(); }
          if (isMod && e.key === 'Enter') { e.preventDefault(); handlers.parse?.(); }
          if (e.key === 'Escape') handlers.escape?.();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
      }, [handlers]);
    };

    // ============================================================================
    // Toast Component
    // ============================================================================
    const Toast = ({ message, type, onClose }) => {
      useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
      }, [onClose]);

      const colors = {
        success: 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300',
        error: 'bg-red-500/20 border-red-500/50 text-red-300',
        info: 'bg-accent-500/20 border-accent-500/50 text-accent-300',
        warning: 'bg-amber-500/20 border-amber-500/50 text-amber-300'
      };

      return (
        <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-xl border ${colors[type]} z-50 glass shadow-lg`}>
          {message}
        </div>
      );
    };

    // ============================================================================
    // Modal Components
    // ============================================================================
    const Modal = ({ children, onClose, title, icon: Icon }) => (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 modal-backdrop" onClick={onClose}>
        <div className="modal-content bg-gray-900 rounded-2xl border border-gray-700/50 max-w-2xl w-full shadow-2xl max-h-[85vh] overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between p-5 border-b border-gray-800">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              {Icon && <Icon />}
              {title}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 transition-colors">
              <Icons.X />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">
            {children}
          </div>
        </div>
      </div>
    );

    // ============================================================================
    // Reverse Generation Modal
    // ============================================================================
    const ReverseGenerateModal = ({ onClose, onGenerate, files }) => {
      const [oldFile, setOldFile] = useState('');
      const [newFile, setNewFile] = useState('');
      const [oldContent, setOldContent] = useState('');
      const [newContent, setNewContent] = useState('');
      const [fileName, setFileName] = useState('');
      const [mode, setMode] = useState('files'); // 'files' or 'paste'
      
      const fileList = Object.keys(files);
      
      const handleGenerate = () => {
        let old = mode === 'files' ? files[oldFile] : oldContent;
        let newC = mode === 'files' ? files[newFile] : newContent;
        let name = mode === 'files' ? newFile : fileName;
        
        if (!old || !newC || !name) return;
        
        const patches = generateFIUPFromDiff(old, newC, name);
        onGenerate(patches);
        onClose();
      };
      
      return (
        <Modal onClose={onClose} title="逆向生成 FIUP" icon={Icons.GitCompare}>
          <div className="space-y-4">
            <div className="flex gap-2 p-1 bg-gray-800/50 rounded-lg w-fit">
              <button
                onClick={() => setMode('files')}
                className={`px-3 py-1.5 rounded-md text-sm transition-all ${mode === 'files' ? 'bg-accent-500 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                从已上传文件
              </button>
              <button
                onClick={() => setMode('paste')}
                className={`px-3 py-1.5 rounded-md text-sm transition-all ${mode === 'paste' ? 'bg-accent-500 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                粘贴内容
              </button>
            </div>
            
            {mode === 'files' ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">原始文件</label>
                  <select
                    value={oldFile}
                    onChange={e => setOldFile(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="">选择文件...</option>
                    {fileList.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">修改后文件</label>
                  <select
                    value={newFile}
                    onChange={e => setNewFile(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="">选择文件...</option>
                    {fileList.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">文件名</label>
                  <input
                    type="text"
                    value={fileName}
                    onChange={e => setFileName(e.target.value)}
                    placeholder="src/example.py"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">原始内容</label>
                    <textarea
                      value={oldContent}
                      onChange={e => setOldContent(e.target.value)}
                      placeholder="粘贴原始代码..."
                      className="w-full h-48 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm font-mono resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">修改后内容</label>
                    <textarea
                      value={newContent}
                      onChange={e => setNewContent(e.target.value)}
                      placeholder="粘贴修改后代码..."
                      className="w-full h-48 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm font-mono resize-none"
                    />
                  </div>
                </div>
              </div>
            )}
            
            <div className="flex justify-end gap-2 pt-4 border-t border-gray-800">
              <button onClick={onClose} className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 text-sm">
                取消
              </button>
              <button
                onClick={handleGenerate}
                disabled={(mode === 'files' && (!oldFile || !newFile)) || (mode === 'paste' && (!oldContent || !newContent || !fileName))}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-accent-500 to-violet-500 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Icons.Wand /> 生成补丁
              </button>
            </div>
          </div>
        </Modal>
      );
    };

    // ============================================================================
    // Conflict Display
    // ============================================================================
    const ConflictPanel = ({ conflicts, patches, onJumpToPatch }) => {
      if (conflicts.length === 0) return null;
      
      return (
        <div className="mb-4 p-4 bg-red-500/10 rounded-xl border border-red-500/30">
          <div className="flex items-center gap-2 text-red-400 font-medium mb-3">
            <Icons.AlertOctagon />
            检测到 {conflicts.length} 个冲突
          </div>
          <div className="space-y-2">
            {conflicts.map((conflict, idx) => (
              <div key={idx} className="p-3 bg-black/30 rounded-lg flex items-center justify-between">
                <div className="text-sm">
                  <span className="text-gray-400">{conflict.file}</span>
                  <span className="text-red-400 ml-2">
                    补丁 #{conflict.patches[0] + 1} 与 #{conflict.patches[1] + 1} 
                    在行 {conflict.lines[0]}-{conflict.lines[1]} 重叠
                  </span>
                </div>
                <div className="flex gap-1">
                  {conflict.patches.map(pIdx => (
                    <button
                      key={pIdx}
                      onClick={() => onJumpToPatch(patches[pIdx]?.id)}
                      className="px-2 py-1 text-xs rounded bg-red-500/20 hover:bg-red-500/30 text-red-300"
                    >
                      #{pIdx + 1}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    };

    // ============================================================================
    // Breakpoint Slider
    // ============================================================================
    const BreakpointSlider = ({ patches, value, onChange, onPreview }) => {
      const enabledCount = patches.filter(p => p.enabled).length;
      
      return (
        <div className="p-4 bg-gray-800/30 rounded-xl border border-gray-700/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-300">
              <Icons.Sliders />
              断点预览
            </div>
            <div className="text-sm text-accent-400">
              应用到第 {value + 1} 个补丁
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="0"
              max={patches.length - 1}
              value={value}
              onChange={e => onChange(parseInt(e.target.value))}
              className="flex-1"
            />
            <button
              onClick={() => onPreview(value)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-500/20 hover:bg-accent-500/30 text-accent-400 text-sm"
            >
              <Icons.Eye /> 预览
            </button>
          </div>
          
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>开始</span>
            <span>第 {value + 1} / {patches.length} 个补丁</span>
            <span>全部</span>
          </div>
        </div>
      );
    };

    // ============================================================================
    // DiffView Component
    // ============================================================================
    const DiffView = ({ original, modified, fileName }) => {
      const lang = getLanguageFromFileName(fileName);
      
      const diff = useMemo(() => {
        const oldLines = (original || '').split('\n');
        const newLines = (modified || '').split('\n');
        return computeDiff(oldLines, newLines);
      }, [original, modified]);
      
      return (
        <div className="bg-gray-900/50 rounded-xl overflow-hidden border border-gray-700/50">
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700/50 bg-gray-800/30">
            <span className="text-xs text-gray-400 font-mono">{fileName}</span>
            <span className="text-xs text-gray-500">
              +{diff.filter(d => d.type === 'add').length} / -{diff.filter(d => d.type === 'del').length}
            </span>
          </div>
          <div className="overflow-x-auto max-h-96">
            <pre className="text-sm font-mono">
              {diff.map((line, idx) => (
                <div key={idx} className={`px-4 py-0.5 flex ${
                  line.type === 'add' ? 'bg-emerald-500/10 text-emerald-300' : 
                  line.type === 'del' ? 'bg-red-500/10 text-red-300' : 
                  'text-gray-400'
                }`}>
                  <span className="w-10 text-gray-600 select-none text-right pr-2 shrink-0">{line.oldLine || ''}</span>
                  <span className="w-10 text-gray-600 select-none text-right pr-2 shrink-0">{line.newLine || ''}</span>
                  <span className="w-5 select-none shrink-0">{line.type === 'add' ? '+' : line.type === 'del' ? '-' : ' '}</span>
                  <span className="flex-1 whitespace-pre">{line.content}</span>
                </div>
              ))}
            </pre>
          </div>
        </div>
      );
    };

    // ============================================================================
    // PatchCard Component
    // ============================================================================
    const PatchCard = ({ 
      patch, 
      index, 
      expanded, 
      onToggle, 
      onDelete, 
      onUpdate,
      onMoveUp,
      onMoveDown,
      canMoveUp,
      canMoveDown,
      fileContent,
      accumulatedContent,
      fuzzyMatch,
      hasConflict
    }) => {
      const [isEditing, setIsEditing] = useState(false);
      const [editData, setEditData] = useState({
        file: patch.file,
        operation: patch.operation,
        anchor: patch.anchor,
        content: patch.content,
        useRegex: patch.useRegex,
        condition: patch.condition
      });

      const validation = useMemo(() => validatePatch(patch), [patch]);
      const effectiveContent = accumulatedContent || fileContent;
      const language = getLanguageFromFileName(patch.file);
      
      const applyResult = useMemo(() => {
        if (!patch.enabled) return { success: false, message: '已禁用', disabled: true };
        if (patch.operation === 'CREATE') return simulateApply('', patch, false);
        if (!effectiveContent) return null;
        
        const result = simulateApply(effectiveContent, patch, fuzzyMatch, patch.selectedMatchIndex);
        if (result.success) return result;
        
        if (!patch.useRegex && fuzzyMatch) {
          const fuzzyResult = simulateApply(effectiveContent, patch, true, patch.selectedMatchIndex);
          if (fuzzyResult.success) return { ...fuzzyResult, wasFuzzy: true };
        }
        
        return result;
      }, [effectiveContent, patch, fuzzyMatch]);
      
      const color = opColors[patch.operation] || opColors.REPLACE;

      const handleSaveEdit = (e) => {
        e?.stopPropagation();
        onUpdate({ ...patch, ...editData, raw: generateRaw(editData), selectedMatchIndex: null });
        setIsEditing(false);
      };

      const handleSelectMatch = (matchIdx) => {
        onUpdate({ ...patch, selectedMatchIndex: matchIdx });
      };

      const handleToggleEnabled = (e) => {
        e.stopPropagation();
        onUpdate({ ...patch, enabled: !patch.enabled });
      };
      
      return (
        <div className={`rounded-xl border transition-all duration-200 ${hasConflict ? 'border-red-500/50 conflict-pulse' : color.border} ${color.bg} ${!patch.enabled ? 'opacity-50' : ''}`}>
          <div className="flex items-center gap-2 p-4 cursor-pointer hover:bg-white/5" onClick={onToggle}>
            <button
              onClick={handleToggleEnabled}
              className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                patch.enabled 
                  ? 'bg-accent-500 border-accent-500 text-white' 
                  : 'border-gray-600 text-transparent hover:border-gray-500'
              }`}
            >
              {patch.enabled && <Icons.CheckCircle />}
            </button>
            
            <div className="text-gray-500">
              {expanded ? <Icons.ChevronDown /> : <Icons.ChevronRight />}
            </div>
            
            <span className="text-gray-600 text-xs font-mono w-6">#{index + 1}</span>
            
            <span className={`px-2 py-0.5 rounded text-xs font-mono font-medium ${color.text} ${color.bg} border ${color.border}`}>
              {patch.operation}
            </span>
            
            <span className="text-gray-300 font-mono text-sm flex-1 truncate">{patch.file}</span>
            
            <div className="flex items-center gap-1.5">
              {patch.useRegex && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/30">
                  <Icons.Regex />
                </span>
              )}
              {patch.condition && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30" title={patch.condition}>
                  <Icons.Filter />
                </span>
              )}
              {hasConflict && (
                <span className="text-red-400"><Icons.AlertOctagon /></span>
              )}
              {validation.warnings.length > 0 && (
                <span className="text-yellow-500"><Icons.AlertTriangle /></span>
              )}
              {applyResult?.success === true && (
                <span className="text-emerald-500"><Icons.CheckCircle /></span>
              )}
              {applyResult?.success === false && !applyResult?.disabled && (
                <span className="text-red-500"><Icons.XCircle /></span>
              )}
            </div>
            
            <div className="flex items-center gap-1">
              <button onClick={(e) => { e.stopPropagation(); onMoveUp(); }} disabled={!canMoveUp} className="p-1 rounded hover:bg-gray-700/50 text-gray-500 hover:text-gray-300 disabled:opacity-30">
                <Icons.ArrowUp />
              </button>
              <button onClick={(e) => { e.stopPropagation(); onMoveDown(); }} disabled={!canMoveDown} className="p-1 rounded hover:bg-gray-700/50 text-gray-500 hover:text-gray-300 disabled:opacity-30">
                <Icons.ArrowDown />
              </button>
              <button onClick={(e) => { e.stopPropagation(); setEditData({ file: patch.file, operation: patch.operation, anchor: patch.anchor, content: patch.content, useRegex: patch.useRegex, condition: patch.condition }); setIsEditing(true); }} className="p-1.5 rounded-lg hover:bg-accent-500/20 text-gray-500 hover:text-accent-400">
                <Icons.Edit />
              </button>
              <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-500 hover:text-red-400">
                <Icons.Trash2 />
              </button>
            </div>
          </div>
          
          {expanded && (
            <div className="px-4 pb-4 space-y-4">
              {isEditing ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">操作类型</label>
                      <select
                        value={editData.operation}
                        onChange={(e) => setEditData(prev => ({ ...prev, operation: e.target.value }))}
                        className={`w-full px-3 py-2 rounded-lg text-sm font-mono ${color.text} bg-black/30 border ${color.border}`}
                      >
                        {operations.map(op => <option key={op} value={op}>{op}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">文件路径</label>
                      <input
                        type="text"
                        value={editData.file}
                        onChange={(e) => setEditData(prev => ({ ...prev, file: e.target.value }))}
                        className="w-full bg-black/30 border border-gray-600 rounded-lg px-3 py-2 text-sm font-mono"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editData.useRegex}
                        onChange={(e) => setEditData(prev => ({ ...prev, useRegex: e.target.checked }))}
                        className="w-4 h-4 rounded border-gray-600 bg-gray-800"
                      />
                      <Icons.Regex /> 正则匹配
                    </label>
                    <div className="flex-1">
                      <input
                        type="text"
                        value={editData.condition}
                        onChange={(e) => setEditData(prev => ({ ...prev, condition: e.target.value }))}
                        placeholder="条件 (如: contains: something)"
                        className="w-full bg-black/30 border border-gray-600 rounded-lg px-3 py-1.5 text-sm font-mono"
                      />
                    </div>
                  </div>
                  
                  {editData.operation !== 'CREATE' && (
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">{editData.useRegex ? '正则表达式' : 'ANCHOR'}</label>
                      <textarea
                        value={editData.anchor}
                        onChange={(e) => setEditData(prev => ({ ...prev, anchor: e.target.value }))}
                        className="edit-area w-full bg-black/30 rounded-lg p-3 text-sm text-gray-300 font-mono whitespace-pre border border-gray-600 focus:border-accent-500 resize-y min-h-[80px]"
                      />
                    </div>
                  )}
                  
                  {editData.operation !== 'DELETE' && (
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">CONTENT</label>
                      <textarea
                        value={editData.content}
                        onChange={(e) => setEditData(prev => ({ ...prev, content: e.target.value }))}
                        className="edit-area w-full bg-black/30 rounded-lg p-3 text-sm text-emerald-300 font-mono whitespace-pre border border-gray-600 focus:border-accent-500 resize-y min-h-[80px]"
                      />
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 pt-2 border-t border-gray-700/50">
                    <button onClick={handleSaveEdit} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 text-sm font-medium">
                      <Icons.Save /> 保存
                    </button>
                    <button onClick={() => setIsEditing(false)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-700/50 hover:bg-gray-700 text-gray-400 text-sm">
                      <Icons.X /> 取消
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {(!validation.valid || validation.warnings.length > 0) && (
                    <div className="space-y-1">
                      {validation.errors.map((err, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-red-400"><Icons.XCircle /> {err}</div>
                      ))}
                      {validation.warnings.map((warn, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-yellow-500"><Icons.AlertTriangle /> {warn}</div>
                      ))}
                    </div>
                  )}
                  
                  {applyResult && (
                    <div>
                      <div className={`flex items-center gap-2 text-sm ${applyResult.success ? 'text-emerald-400' : (applyResult.disabled ? 'text-gray-500' : 'text-red-400')}`}>
                        {applyResult.success ? <Icons.CheckCircle /> : <Icons.XCircle />}
                        {applyResult.message}
                        {applyResult.regexMatched && <span className="text-xs text-fuchsia-400 ml-1">(正则)</span>}
                        {applyResult.wasFuzzy && <span className="text-xs text-yellow-400 ml-1">(宽松)</span>}
                      </div>
                      
                      {applyResult.multipleMatches && (
                        <div className="mt-3 p-4 bg-orange-500/10 rounded-lg border border-orange-500/30">
                          <div className="flex items-center gap-2 text-sm font-medium text-orange-300 mb-3">
                            <Icons.Target />
                            找到 {applyResult.matchCount} 处匹配：
                          </div>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {applyResult.multipleMatches.map((match, idx) => (
                              <div 
                                key={idx}
                                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                                  patch.selectedMatchIndex === idx 
                                    ? 'bg-orange-500/20 border-orange-500/50' 
                                    : 'bg-black/20 border-gray-700 hover:border-orange-500/30'
                                }`}
                                onClick={() => handleSelectMatch(idx)}
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  <Icons.MapPin />
                                  <span className="text-sm font-medium text-orange-300">行 {match.line}</span>
                                  {patch.selectedMatchIndex === idx && (
                                    <span className="text-xs bg-orange-500/30 px-2 py-0.5 rounded">已选</span>
                                  )}
                                </div>
                                <SyntaxHighlightedCode code={match.preview} language={language} className="text-xs" />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {patch.condition && (
                    <div className="flex items-center gap-2 text-sm text-amber-400 bg-amber-500/10 p-2 rounded-lg">
                      <Icons.Filter />
                      条件: <code className="font-mono text-xs bg-black/30 px-1 rounded">{patch.condition}</code>
                    </div>
                  )}
                  
                  {patch.operation !== 'CREATE' && (
                    <div>
                      <div className="text-xs text-gray-500 mb-1.5 font-medium flex items-center gap-2">
                        {patch.useRegex ? <><Icons.Regex /> 正则表达式</> : 'ANCHOR'}
                      </div>
                      <SyntaxHighlightedCode code={patch.anchor} language={patch.useRegex ? 'text' : language} />
                    </div>
                  )}
                  
                  {patch.content && (
                    <div>
                      <div className="text-xs text-gray-500 mb-1.5 font-medium">CONTENT</div>
                      <SyntaxHighlightedCode code={patch.content} language={language} className="text-emerald-300" />
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      );
    };

    // ============================================================================
    // Main App Component
    // ============================================================================
    function FIUPApp() {
      const [patchText, setPatchText] = useState('');
      const patchHistory = useHistory([]);
      const fileHistory = useHistory({});
      const [expandedPatch, setExpandedPatch] = useState(null);
      const [activeTab, setActiveTab] = useState('input');
      const [previewFile, setPreviewFile] = useState(null);
      const [toast, setToast] = useState(null);
      const [isDragging, setIsDragging] = useState(false);
      const [fuzzyMatch, setFuzzyMatch] = useState(true);
      const [incrementalMode, setIncrementalMode] = useState(true);
      const [breakpointIndex, setBreakpointIndex] = useState(0);
      const [showReverseModal, setShowReverseModal] = useState(false);
      
      const patches = patchHistory.current;
      const files = fileHistory.current;
      
      const setPatches = useCallback((newPatches) => {
        const result = typeof newPatches === 'function' ? newPatches(patches) : newPatches;
        patchHistory.push(result);
        setBreakpointIndex(result.length - 1);
      }, [patches, patchHistory]);
      
      const setFiles = useCallback((newFiles) => {
        const result = typeof newFiles === 'function' ? newFiles(files) : newFiles;
        fileHistory.push(result);
      }, [files, fileHistory]);
      
      const showToast = (message, type = 'info') => setToast({ message, type });
      
      // Keyboard shortcuts
      useKeyboardShortcuts({
        undo: () => { if (patchHistory.canUndo) { patchHistory.undo(); showToast('撤销', 'info'); } },
        redo: () => { if (patchHistory.canRedo) { patchHistory.redo(); showToast('重做', 'info'); } },
        parse: () => { if (activeTab === 'input' && patchText.trim()) handleParse(); },
        escape: () => setShowReverseModal(false),
      });
      
      // Conflict detection
      const conflicts = useMemo(() => detectConflicts(patches, files, fuzzyMatch), [patches, files, fuzzyMatch]);
      
      // Breakpoint state
      const breakpointState = useMemo(() => {
        return computeBreakpointState(patches, files, fuzzyMatch, breakpointIndex);
      }, [patches, files, fuzzyMatch, breakpointIndex]);
      
      // Accumulated contents
      const accumulatedContents = useMemo(() => {
        if (!incrementalMode) return {};
        
        const result = {};
        const fileContents = { ...files };
        
        patches.forEach((patch) => {
          if (!patch.enabled) return;
          
          const fileName = patch.file;
          
          if (patch.operation === 'CREATE') {
            result[patch.id] = '';
            fileContents[fileName] = patch.content;
            return;
          }
          
          result[patch.id] = fileContents[fileName] || '';
          
          const applyResult = simulateApply(fileContents[fileName] || '', patch, fuzzyMatch, patch.selectedMatchIndex);
          if (applyResult.success) fileContents[fileName] = applyResult.result;
        });
        
        return result;
      }, [patches, files, fuzzyMatch, incrementalMode]);
      
      const handleParse = useCallback(() => {
        const parsed = parseFIUP(patchText);
        setPatches(parsed);
        if (parsed.length > 0) {
          setExpandedPatch(parsed[0].id);
          setActiveTab('patches');
          showToast(`成功解析 ${parsed.length} 个补丁`, 'success');
        } else {
          showToast('未找到有效的 FIUP 补丁', 'error');
        }
      }, [patchText, setPatches]);
      
      const handleMergePatches = useCallback(() => {
        if (patches.length < 2) {
          showToast('至少需要2个补丁才能合并', 'warning');
          return;
        }
        const merged = mergePatches(patches);
        if (merged.length === patches.length) {
          showToast('没有可合并的补丁', 'info');
        } else {
          setPatches(merged);
          showToast(`已合并: ${patches.length} → ${merged.length} 个补丁`, 'success');
        }
      }, [patches, setPatches]);
      
      const handleReverseGenerate = useCallback((newPatches) => {
        setPatches([...patches, ...newPatches]);
        showToast(`生成了 ${newPatches.length} 个补丁`, 'success');
        setActiveTab('patches');
      }, [patches, setPatches]);
      
      // File upload handlers
      const handleFileUpload = useCallback(async (e) => {
        const uploadedFiles = Array.from(e.target.files);
        const newFiles = {};
        
        for (const file of uploadedFiles) {
          if (file.name.endsWith('.zip')) {
            try {
              const zip = await JSZip.loadAsync(file);
              const promises = [];
              
              zip.forEach((relativePath, zipEntry) => {
                if (!zipEntry.dir && !relativePath.startsWith('__MACOSX') && !relativePath.startsWith('.')) {
                  promises.push(
                    zipEntry.async('string').then(content => {
                      newFiles[relativePath] = content;
                    }).catch(() => {})
                  );
                }
              });
              
              await Promise.all(promises);
              showToast(`从 ${file.name} 解压 ${Object.keys(newFiles).length} 个文件`, 'success');
            } catch (err) {
              showToast(`解压失败`, 'error');
            }
          } else {
            const content = await file.text();
            const path = file.webkitRelativePath || file.name;
            newFiles[path] = content;
          }
        }
        
        if (Object.keys(newFiles).length > 0) {
          setFiles(prev => ({ ...prev, ...newFiles }));
          if (!uploadedFiles[0]?.name.endsWith('.zip')) {
            showToast(`已加载 ${Object.keys(newFiles).length} 个文件`, 'success');
          }
        }
        
        e.target.value = '';
      }, [setFiles]);

      const handleFileDrop = useCallback(async (e) => {
        e.preventDefault();
        setIsDragging(false);
        
        const items = Array.from(e.dataTransfer.items);
        const newFiles = {};
        
        const processEntry = async (entry, path = '') => {
          if (entry.isFile) {
            return new Promise((resolve) => {
              entry.file(async (file) => {
                if (file.name.endsWith('.zip')) {
                  try {
                    const zip = await JSZip.loadAsync(file);
                    const promises = [];
                    zip.forEach((relativePath, zipEntry) => {
                      if (!zipEntry.dir && !relativePath.startsWith('__MACOSX')) {
                        promises.push(
                          zipEntry.async('string').then(content => { newFiles[relativePath] = content; }).catch(() => {})
                        );
                      }
                    });
                    await Promise.all(promises);
                  } catch (err) {}
                } else {
                  const content = await file.text();
                  newFiles[path + file.name] = content;
                }
                resolve();
              });
            });
          } else if (entry.isDirectory) {
            const reader = entry.createReader();
            return new Promise((resolve) => {
              reader.readEntries(async (entries) => {
                for (const e of entries) await processEntry(e, path + entry.name + '/');
                resolve();
              });
            });
          }
        };
        
        for (const item of items) {
          const entry = item.webkitGetAsEntry?.();
          if (entry) await processEntry(entry);
        }
        
        if (Object.keys(newFiles).length > 0) {
          setFiles(prev => ({ ...prev, ...newFiles }));
          showToast(`已加载 ${Object.keys(newFiles).length} 个文件`, 'success');
        }
      }, [setFiles]);

      const movePatch = useCallback((index, direction) => {
        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= patches.length) return;
        
        setPatches(prev => {
          const newPatches = [...prev];
          [newPatches[index], newPatches[newIndex]] = [newPatches[newIndex], newPatches[index]];
          return newPatches;
        });
      }, [patches.length, setPatches]);
      
      const handlePreview = useCallback((fileName) => {
        const originalContent = files[fileName] || '';
        const modifiedContent = breakpointState.fileContents[fileName] || originalContent;
        setPreviewFile({ name: fileName, original: originalContent, modified: modifiedContent });
      }, [files, breakpointState]);

      const handlePreviewBreakpoint = useCallback((bpIndex) => {
        const state = computeBreakpointState(patches, files, fuzzyMatch, bpIndex);
        const affectedFiles = Object.keys(state.states);
        if (affectedFiles.length > 0) {
          const fileName = affectedFiles[0];
          setPreviewFile({
            name: fileName,
            original: files[fileName] || '',
            modified: state.fileContents[fileName] || ''
          });
          setActiveTab('preview');
        }
      }, [patches, files, fuzzyMatch]);

      const handleCopyPatches = useCallback(() => {
        navigator.clipboard.writeText(patches.map(p => p.raw).join('\n\n'));
        showToast('已复制', 'success');
      }, [patches]);

      const handleExport = useCallback(() => {
        if (!previewFile) return;
        const blob = new Blob([previewFile.modified], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = previewFile.name.split('/').pop();
        a.click();
        URL.revokeObjectURL(url);
        showToast(`已导出`, 'success');
      }, [previewFile]);
      
      const stats = useMemo(() => {
        const byOp = { REPLACE: 0, INSERT_AFTER: 0, INSERT_BEFORE: 0, DELETE: 0, CREATE: 0 };
        patches.forEach(p => { if (byOp.hasOwnProperty(p.operation)) byOp[p.operation]++; });
        return { byOp, total: patches.length, enabled: patches.filter(p => p.enabled).length };
      }, [patches]);

      const matchedFiles = useMemo(() => {
        const matched = {};
        Object.keys(files).forEach(fileName => {
          const patchCount = patches.filter(p => 
            p.file === fileName || p.file.endsWith('/' + fileName) || fileName.endsWith(p.file)
          ).length;
          if (patchCount > 0) matched[fileName] = patchCount;
        });
        return matched;
      }, [files, patches]);

      const conflictPatchIds = useMemo(() => {
        const ids = new Set();
        conflicts.forEach(c => c.patches.forEach(idx => ids.add(patches[idx]?.id)));
        return ids;
      }, [conflicts, patches]);

      return (
        <div 
          className={`min-h-screen bg-gray-950 text-white ${isDragging ? 'ring-2 ring-inset ring-accent-500' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
          onDrop={handleFileDrop}
        >
          {isDragging && (
            <div className="fixed inset-0 bg-accent-500/10 backdrop-blur-sm z-50 flex items-center justify-center pointer-events-none">
              <div className="bg-gray-900/90 border-2 border-dashed border-accent-500 rounded-2xl p-12 text-center">
                <div className="flex justify-center gap-4 mb-4 text-accent-400">
                  <Icons.Upload />
                  <Icons.Folder />
                  <Icons.Archive />
                </div>
                <p className="text-xl font-medium">释放文件以上传</p>
              </div>
            </div>
          )}

          {showReverseModal && (
            <ReverseGenerateModal
              onClose={() => setShowReverseModal(false)}
              onGenerate={handleReverseGenerate}
              files={files}
            />
          )}

          <header className="border-b border-gray-800/50 glass sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-500 via-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-accent-500/20">
                  <Icons.Code size={20} />
                </div>
                <div>
                  <h1 className="text-base font-semibold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">FIUP Tool v4.0</h1>
                  <p className="text-xs text-gray-500">专业版 · 冲突检测 · 逆向生成 · 正则锚点</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { patchHistory.undo(); showToast('撤销', 'info'); }}
                  disabled={!patchHistory.canUndo}
                  className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white disabled:opacity-30"
                  title="撤销"
                >
                  <Icons.Undo />
                </button>
                <button
                  onClick={() => { patchHistory.redo(); showToast('重做', 'info'); }}
                  disabled={!patchHistory.canRedo}
                  className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white disabled:opacity-30"
                  title="重做"
                >
                  <Icons.Redo />
                </button>
                
                <div className="w-px h-6 bg-gray-700 mx-1" />
                
                <button
                  onClick={() => setShowReverseModal(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium feature-badge text-accent-300 hover:bg-accent-500/20 transition-all"
                  title="逆向生成"
                >
                  <Icons.GitCompare />
                  <span className="hidden sm:inline">逆向生成</span>
                </button>
                
                <button
                  onClick={handleMergePatches}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium feature-badge text-violet-300 hover:bg-violet-500/20 transition-all"
                  title="合并补丁"
                >
                  <Icons.GitMerge />
                  <span className="hidden sm:inline">合并</span>
                </button>
                
                <button
                  onClick={() => setIncrementalMode(!incrementalMode)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    incrementalMode ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-gray-800/50 text-gray-400 border border-gray-700'
                  }`}
                  title="增量模式"
                >
                  <Icons.Layers />
                </button>
                
                <button
                  onClick={() => setFuzzyMatch(!fuzzyMatch)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    fuzzyMatch ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' : 'bg-gray-800/50 text-gray-400 border border-gray-700'
                  }`}
                  title="宽松匹配"
                >
                  <Icons.Zap />
                </button>
                
                <a href="https://github.com/Thankyou-Cheems/FIUP" target="_blank" className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white">
                  <Icons.Github />
                </a>
              </div>
            </div>
          </header>
          
          <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Sidebar */}
              <div className="lg:w-72 xl:w-80 flex-shrink-0">
                <div className="lg:sticky lg:top-20 space-y-4">
                  {/* File Upload */}
                  <div className="glass rounded-xl p-4">
                    <div className="text-sm font-medium text-gray-300 mb-3 flex items-center gap-2">
                      <Icons.Upload />
                      上传文件
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <label className="flex flex-col items-center gap-1 p-3 rounded-lg border border-dashed border-gray-700 hover:border-accent-500/50 cursor-pointer transition-colors">
                        <Icons.FileText />
                        <span className="text-xs text-gray-400">文件</span>
                        <input type="file" multiple className="hidden" onChange={handleFileUpload} />
                      </label>
                      <label className="flex flex-col items-center gap-1 p-3 rounded-lg border border-dashed border-gray-700 hover:border-accent-500/50 cursor-pointer transition-colors">
                        <Icons.Folder />
                        <span className="text-xs text-gray-400">文件夹</span>
                        <input type="file" webkitdirectory="" className="hidden" onChange={handleFileUpload} />
                      </label>
                      <label className="flex flex-col items-center gap-1 p-3 rounded-lg border border-dashed border-gray-700 hover:border-accent-500/50 cursor-pointer transition-colors">
                        <Icons.Archive />
                        <span className="text-xs text-gray-400">ZIP</span>
                        <input type="file" accept=".zip" className="hidden" onChange={handleFileUpload} />
                      </label>
                    </div>
                  </div>

                  {/* File List */}
                  <div className="glass rounded-xl overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
                      <h3 className="text-sm font-medium text-gray-300">文件 ({Object.keys(files).length})</h3>
                      {Object.keys(files).length > 0 && (
                        <button onClick={() => { setFiles({}); showToast('已清空', 'info'); }} className="text-xs text-gray-500 hover:text-red-400">清空</button>
                      )}
                    </div>
                    <div className="max-h-48 overflow-y-auto">
                      {Object.keys(files).length === 0 ? (
                        <div className="px-4 py-6 text-center text-gray-600 text-sm">暂无文件</div>
                      ) : (
                        <div className="p-2 space-y-1">
                          {Object.entries(files).slice(0, 15).map(([name]) => {
                            const patchCount = matchedFiles[name] || 0;
                            return (
                              <div key={name} className="flex items-center gap-2 p-2 rounded-lg group hover:bg-gray-800/50 text-xs">
                                <Icons.FileText />
                                <span className="flex-1 truncate text-gray-300 font-mono" title={name}>{name}</span>
                                {patchCount > 0 && <span className="px-1.5 py-0.5 rounded bg-accent-500/20 text-accent-400">{patchCount}</span>}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Breakpoint Slider */}
                  {patches.length > 1 && (
                    <BreakpointSlider
                      patches={patches}
                      value={breakpointIndex}
                      onChange={setBreakpointIndex}
                      onPreview={handlePreviewBreakpoint}
                    />
                  )}

                  {/* Feature badges */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="feature-badge rounded-lg p-2 text-center text-accent-300">
                      <Icons.AlertOctagon /> 冲突检测
                    </div>
                    <div className="feature-badge rounded-lg p-2 text-center text-violet-300">
                      <Icons.GitMerge /> 补丁合并
                    </div>
                    <div className="feature-badge rounded-lg p-2 text-center text-fuchsia-300">
                      <Icons.Regex /> 正则锚点
                    </div>
                    <div className="feature-badge rounded-lg p-2 text-center text-amber-300">
                      <Icons.Filter /> 条件应用
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Content */}
              <div className="flex-1 min-w-0">
                <div className="flex gap-1 p-1 glass rounded-xl mb-4 w-fit">
                  {[
                    { id: 'input', label: '输入', icon: Icons.FileText },
                    { id: 'patches', label: `补丁 (${stats.total})`, icon: Icons.Code },
                    { id: 'preview', label: '预览', icon: Icons.Eye }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeTab === tab.id 
                          ? 'bg-gradient-to-r from-accent-500 to-violet-500 text-white shadow-lg' 
                          : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                      }`}
                    >
                      <tab.icon />
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Conflict Panel */}
                {conflicts.length > 0 && activeTab === 'patches' && (
                  <ConflictPanel 
                    conflicts={conflicts} 
                    patches={patches}
                    onJumpToPatch={(id) => { setExpandedPatch(id); }}
                  />
                )}
            
                {activeTab === 'input' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-medium">输入 FIUP 补丁</h2>
                      <button
                        onClick={handleParse}
                        disabled={!patchText.trim()}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-accent-500 to-violet-500 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm shadow-lg shadow-accent-500/20"
                      >
                        <Icons.Play /> 解析
                      </button>
                    </div>
                    
                    <textarea
                      value={patchText}
                      onChange={(e) => setPatchText(e.target.value)}
                      placeholder="粘贴 FIUP 补丁内容...&#10;&#10;支持新特性:&#10;[REGEX]: true  - 启用正则匹配&#10;[CONDITION]: contains: xxx  - 条件应用"
                      className="w-full h-80 bg-gray-900/50 border border-gray-700/50 rounded-xl p-4 font-mono text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-accent-500/50 resize-none"
                    />
                  </div>
                )}
            
                {activeTab === 'patches' && (
                  <div className="space-y-3">
                    {stats.total > 0 && (
                      <div className="flex items-center gap-4 p-3 glass rounded-xl text-sm">
                        <div className="flex items-center gap-4 flex-1 flex-wrap">
                          {Object.entries(stats.byOp).map(([op, count]) => count > 0 && (
                            <div key={op} className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${opColors[op]?.gradient}`} />
                              <span className="text-gray-400">{op}</span>
                              <span className="font-medium">{count}</span>
                            </div>
                          ))}
                          <div className="text-gray-500">|</div>
                          <div className="text-gray-400">启用: {stats.enabled}/{stats.total}</div>
                        </div>
                        <button onClick={handleCopyPatches} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs">
                          <Icons.Copy /> 复制
                        </button>
                      </div>
                    )}
                    
                    {patches.length === 0 ? (
                      <div className="text-center py-16 text-gray-500">
                        <div className="mx-auto mb-4 opacity-30"><Icons.Code size={48} /></div>
                        <p className="mb-4">暂无补丁</p>
                        <button
                          onClick={() => setShowReverseModal(true)}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg feature-badge text-accent-300 text-sm hover:bg-accent-500/20"
                        >
                          <Icons.GitCompare /> 从文件对比生成
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {patches.map((patch, index) => (
                          <PatchCard
                            key={patch.id}
                            patch={patch}
                            index={index}
                            expanded={expandedPatch === patch.id}
                            onToggle={() => setExpandedPatch(expandedPatch === patch.id ? null : patch.id)}
                            onDelete={() => setPatches(prev => prev.filter(p => p.id !== patch.id))}
                            onUpdate={(updated) => setPatches(prev => prev.map(p => p.id === updated.id ? updated : p))}
                            onMoveUp={() => movePatch(index, -1)}
                            onMoveDown={() => movePatch(index, 1)}
                            canMoveUp={index > 0}
                            canMoveDown={index < patches.length - 1}
                            fileContent={files[patch.file] || Object.entries(files).find(([k]) => patch.file.endsWith(k) || k.endsWith(patch.file))?.[1]}
                            accumulatedContent={incrementalMode ? accumulatedContents[patch.id] : null}
                            fuzzyMatch={fuzzyMatch}
                            hasConflict={conflictPatchIds.has(patch.id)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
            
                {activeTab === 'preview' && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <h2 className="text-lg font-medium">预览变更</h2>
                      {previewFile && (
                        <button onClick={handleExport} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 text-sm ml-auto">
                          <Icons.Download /> 导出
                        </button>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {Object.keys(matchedFiles).length === 0 && Object.keys(files).length === 0 ? (
                        <div className="w-full text-center py-8 border-2 border-dashed border-gray-700 rounded-xl text-gray-400">
                          请先上传文件
                        </div>
                      ) : (
                        Object.keys(matchedFiles).map(name => (
                          <button
                            key={name}
                            onClick={() => handlePreview(name)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all ${
                              previewFile?.name === name 
                                ? 'bg-accent-500/20 border-accent-500/50 text-accent-300' 
                                : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600 text-gray-300'
                            }`}
                          >
                            <Icons.FileText />
                            {name.split('/').pop()}
                            <span className="px-1.5 py-0.5 rounded bg-accent-500/30 text-xs">{matchedFiles[name]}</span>
                          </button>
                        ))
                      )}
                    </div>
                    
                    {previewFile && (
                      <DiffView 
                        original={previewFile.original} 
                        modified={previewFile.modified} 
                        fileName={previewFile.name}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </main>
          
          <footer className="border-t border-gray-800/50 mt-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between text-xs text-gray-500">
              <span>FIUP Tool v4.0 专业版</span>
              <span className="hidden sm:inline">冲突检测 · 补丁合并 · 逆向生成 · 正则锚点 · 条件应用 · 断点预览</span>
              <a href="https://github.com/Thankyou-Cheems" target="_blank" className="hover:text-gray-300">猹Cheems</a>
            </div>
          </footer>

          {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
      );
    }

    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(<FIUPApp />);

