#!/usr/bin/env node

/**
 * 远程编译服务器 - 运行在 192.168.100.106 上
 * 接收 C++ 代码，使用 gcc 编译并运行，返回完整的输出日志
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const os = require('os');

const PORT = 3001;

const server = http.createServer((req, res) => {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  // 处理 OPTIONS 请求
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // 只处理 POST /compile 请求
  if (req.method !== 'POST' || req.url !== '/compile') {
    res.writeHead(404);
    res.end(JSON.stringify({ error: '404 Not Found' }));
    return;
  }

  let body = '';

  req.on('data', (chunk) => {
    body += chunk.toString();
  });

  req.on('end', async () => {
    try {
      const { code, input } = JSON.parse(body);

      if (!code) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: '代码不能为空' }));
        return;
      }

      // 创建临时目录
      const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'npcpp-'));
      const cppFile = path.join(tempDir, 'code.cpp');
      const outputFile = path.join(tempDir, 'code');
      const inputFile = path.join(tempDir, 'input.txt');

      let log = '';

      try {
        // 写入源代码文件
        fs.writeFileSync(cppFile, code);
        log += `[创建源文件] ${cppFile}\n`;

        // 写入输入文件
        if (input) {
          fs.writeFileSync(inputFile, input);
          log += `[创建输入文件] ${inputFile}\n`;
        }

        // 编译 C++ 代码
        const compileCommand = `g++ -o ${outputFile} ${cppFile} -std=c++17 2>&1`;
        log += `[编译命令] ${compileCommand}\n`;
        log += `[编译开始]\n`;

        try {
          const compileOutput = execSync(compileCommand, {
            encoding: 'utf-8',
            timeout: 10000,
            maxBuffer: 10 * 1024 * 1024
          });
          log += compileOutput;
          log += `[编译成功]\n`;
        } catch (error) {
          log += error.stdout?.toString() || '';
          log += error.stderr?.toString() || error.message;
          log += `\n[编译失败]\n`;

          res.writeHead(200);
          res.end(JSON.stringify({
            log: log,
            output: '',
            error: '编译失败'
          }));
          return;
        }

        // 运行编译后的程序
        log += `[运行开始]\n`;
        let runCommand = outputFile;
        if (input) {
          runCommand = `cat ${inputFile} | ${outputFile}`;
        }

        let output = '';
        try {
          output = execSync(runCommand, {
            encoding: 'utf-8',
            timeout: 5000,
            maxBuffer: 10 * 1024 * 1024
          });
          log += output;
          log += `\n[运行成功]\n`;
        } catch (error) {
          output = error.stdout?.toString() || '';
          const errorMsg = error.stderr?.toString() || error.message;

          log += output;
          if (errorMsg) {
            log += `\n[运行错误]\n${errorMsg}\n`;
          }

          if (error.killed) {
            log += `[错误] 程序执行超时\n`;
          }
        }

        res.writeHead(200);
        res.end(JSON.stringify({
          log: log,
          output: output,
          error: ''
        }));
      } finally {
        // 清理临时文件
        try {
          fs.rmSync(tempDir, { recursive: true });
          log += `[清理临时文件] ${tempDir}\n`;
        } catch (error) {
          console.error('清理临时文件失败:', error);
        }
      }
    } catch (error) {
      console.error('服务器错误:', error);
      res.writeHead(500);
      res.end(JSON.stringify({
        error: error.message || '服务器错误',
        log: ''
      }));
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔════════════════════════════════════════╗
║     NPC++ 远程编译服务已启动           ║
╠════════════════════════════════════════╣
║  监听端口: ${PORT}                      ║
║  监听地址: 0.0.0.0                     ║
║  编译接口: POST /compile               ║
╠════════════════════════════════════════╣
║  请求格式:                              ║
║  {                                      ║
║    "code": "C++ 源代码",               ║
║    "input": "标准输入(可选)"           ║
║  }                                      ║
║                                         ║
║  响应格式:                              ║
║  {                                      ║
║    "log": "完整的编译运行日志",        ║
║    "output": "程序输出",               ║
║    "error": "错误信息(如果有)"         ║
║  }                                      ║
╚════════════════════════════════════════╝
  `);
});

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('SIGTERM 收到，关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n服务器已停止');
  process.exit(0);
});
