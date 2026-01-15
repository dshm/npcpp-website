'use client'

import { useState } from 'react'
import Header from './components/Header'
import CodeEditor from './components/Editor'
import Output from './components/Output'

const DEFAULT_CODE = `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}
`

export default function Home() {
  const [code, setCode] = useState(DEFAULT_CODE)
  const [log, setLog] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [input, setInput] = useState('')
  const [compileOptions, setCompileOptions] = useState('')

  const handleCompile = async () => {
    setIsLoading(true)
    setLog('')
    setOutput('')
    setError('')

    try {
      const response = await fetch('/PLAYGROUND/api/compile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          input,
          compileOptions,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        setError(errorData.error || '编译失败')
        setLog(errorData.log || '')
        return
      }

      const result = await response.json()
      setLog(result.log || '')
      setOutput(result.output || '')
      setError(result.error || '')
    } catch (err: any) {
      setError(err.message || '请求失败')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header />
      <div className="flex-1 flex gap-4 p-4 min-h-0">
        <div className="flex-1 min-w-0 rounded-lg overflow-hidden border border-gray-300 shadow-sm">
          <CodeEditor
            code={code}
            setCode={setCode}
            compileOptions={compileOptions}
            setCompileOptions={setCompileOptions}
            onCompile={handleCompile}
            isLoading={isLoading}
          />
        </div>
        <div className="w-1/3 min-w-0 rounded-lg overflow-hidden border border-gray-300 shadow-sm">
          <Output
            log={log}
            output={output}
            error={error}
            isLoading={isLoading}
            input={input}
            setInput={setInput}
          />
        </div>
      </div>
    </div>
  )
}
