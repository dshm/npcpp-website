'use client'

import { useState } from 'react'

interface OutputProps {
  output: string
  log: string
  error: string
  isLoading: boolean
  input: string
  setInput: (input: string) => void
}

export default function Output({ output, log, error, isLoading, input, setInput }: OutputProps) {
  const [activeTab, setActiveTab] = useState<'log' | 'input'>('log')

  return (
    <div className="flex flex-col h-full">
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('log')}
          className={`flex-1 px-4 py-3 font-medium transition-colors ${
            activeTab === 'log'
              ? 'border-b-2 border-blue-500 text-blue-500 bg-gray-50'
              : 'text-slate-600 hover:text-slate-900 bg-white'
          }`}
        >
          编译日志
        </button>
        <button
          onClick={() => setActiveTab('input')}
          className={`flex-1 px-4 py-3 font-medium transition-colors ${
            activeTab === 'input'
              ? 'border-b-2 border-blue-500 text-blue-500 bg-gray-50'
              : 'text-slate-600 hover:text-slate-900 bg-white'
          }`}
        >
          输入
        </button>
      </div>

      <div className="flex-1 overflow-auto bg-white">
        {activeTab === 'log' ? (
          <div className="p-4 font-mono text-sm">
            {isLoading ? (
              <div className="text-slate-600">编译运行中...</div>
            ) : error ? (
              <div>
                <div className="text-red-500 mb-3">{error}</div>
                {log && <div className="text-slate-700 whitespace-pre-wrap">{log}</div>}
              </div>
            ) : log ? (
              <div className="text-slate-700 whitespace-pre-wrap">{log}</div>
            ) : (
              <div className="text-slate-500">点击"编译运行"查看编译日志</div>
            )}
          </div>
        ) : (
          <div className="p-4 h-full">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="在此输入程序所需的输入数据..."
              className="w-full h-full p-3 bg-gray-50 text-slate-900 rounded border border-gray-300 font-mono text-sm focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>
        )}
      </div>
    </div>
  )
}
