import { NextRequest, NextResponse } from 'next/server'
import { execSync } from 'child_process'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

export async function POST(request: NextRequest) {
  try {
    const { code, input, compileOptions } = await request.json()

    if (!code) {
      return NextResponse.json(
        { error: '代码不能为空' },
        { status: 400 }
      )
    }

    // 创建临时目录
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'npcpp-'))
    const cppFile = path.join(tempDir, 'code.cpp')
    const outputFile = path.join(tempDir, 'code')
    const inputFile = path.join(tempDir, 'input.txt')

    let log = '' // 完整的编译运行日志

    try {
      // 写入源代码文件
      fs.writeFileSync(cppFile, code)
      log += `[创建源文件] ${cppFile}\n`

      // 写入输入文件
      if (input) {
        fs.writeFileSync(inputFile, input)
        log += `[创建输入文件] ${inputFile}\n`
      }

      // 编译 C++ 代码
      // 构建编译命令：用户选项 + 默认选项 + 输出文件 + 源文件
      const userOptions = compileOptions?.trim() || ''
      const defaultOptions = '-std=c++17'
      const compileCommand = `g++ -o ${outputFile} ${cppFile} ${userOptions} ${defaultOptions} 2>&1`
      log += `[编译命令] ${compileCommand}\n`
      log += `[编译开始]\n`

      try {
        const compileOutput = execSync(compileCommand, {
          encoding: 'utf-8',
          timeout: 10000,
          maxBuffer: 10 * 1024 * 1024
        })
        log += compileOutput
        log += `[编译成功]\n`
      } catch (error: any) {
        log += error.stdout?.toString() || ''
        log += error.stderr?.toString() || error.message
        log += `\n[编译失败]\n`

        return NextResponse.json(
          {
            log: log,
            output: '',
            error: '编译失败'
          },
          { status: 200 }
        )
      }

      // 运行编译后的程序
      log += `[运行开始]\n`
      let runCommand = outputFile
      if (input) {
        runCommand = `cat ${inputFile} | ${outputFile}`
      }

      let output = ''
      try {
        output = execSync(runCommand, {
          encoding: 'utf-8',
          timeout: 5000,
          maxBuffer: 10 * 1024 * 1024
        })
        log += output
        log += `\n[运行成功]\n`
      } catch (error: any) {
        output = error.stdout?.toString() || ''
        const errorMsg = error.stderr?.toString() || error.message

        log += output
        if (errorMsg) {
          log += `\n[运行错误]\n${errorMsg}\n`
        }

        if (error.killed) {
          log += `[错误] 程序执行超时\n`
        }
      }

      return NextResponse.json({
        log: log,
        output: output,
        error: ''
      })
    } finally {
      // 清理临时文件
      try {
        fs.rmSync(tempDir, { recursive: true })
        log += `[清理临时文件] ${tempDir}\n`
      } catch (error) {
        console.error('清理临时文件失败:', error)
      }
    }
  } catch (error: any) {
    console.error('编译错误:', error)
    return NextResponse.json(
      { error: error.message || '服务器错误', log: '' },
      { status: 500 }
    )
  }
}
