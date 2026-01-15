'use client'

import { useState } from 'react'
import Editor from '@monaco-editor/react'

interface EditorProps {
  code: string
  setCode: (code: string) => void
  compileOptions: string
  setCompileOptions: (options: string) => void
  onCompile: () => void
  isLoading: boolean
}

export default function CodeEditor({ code, setCode, compileOptions, setCompileOptions, onCompile, isLoading }: EditorProps) {
  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setCode(value)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col bg-white border-b border-gray-200">
        <div className="flex items-center justify-between p-4">
          <h2 className="text-lg font-semibold text-slate-900">编辑器</h2>
          <button
            onClick={onCompile}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-md font-medium transition-colors"
          >
            {isLoading ? '编译中...' : '编译运行'}
          </button>
        </div>

        {/* 编译选项输入框 */}
        <div className="px-4 pb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            编译选项 (g++ flags)
          </label>
          <input
            type="text"
            value={compileOptions}
            onChange={(e) => setCompileOptions(e.target.value)}
            placeholder="例如: -O2 -Wall -Wextra -std=c++20"
            className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded text-slate-900 text-sm placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
          />
          <p className="text-xs text-slate-600 mt-1">
            默认: -std=c++17，可添加如 -O2 (优化), -Wall (警告), -g (调试信息) 等选项
          </p>
        </div>
      </div>
      <div className="flex-1">
        <Editor
          height="100%"
          defaultLanguage="cpp"
          value={code}
          onChange={handleEditorChange}
          theme="vs-light"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: '"Fira Code", "Courier New", monospace',
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: 'on',
            lineNumbersMinChars: 3,
          }}
          onMount={(editor) => {
            // 确保编辑器使用亮色主题的正确颜色
            const editorElement = editor.getDomNode()
            if (editorElement) {
              editorElement.style.backgroundColor = '#ffffff'
            }
          }}
        />
      </div>
    </div>
  )
}
