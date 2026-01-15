# NPC++ 在线编译器

一个基于 Next.js 的在线 C++ 代码编译和运行环境。

## 功能特性

- **在线编码**: 使用 Monaco Editor 进行代码编辑，具有语法高亮和代码补全
- **实时编译**: 一键编译和运行 C++ 代码
- **自定义编译选项**: 支持用户自定义 gcc 编译参数（如 -O2, -Wall, -std=c++20 等）
- **输入输出管理**: 支持为程序提供标准输入，实时查看输出结果
- **暗色主题**: 友好的深色界面设计，减少眼睛疲劳
- **完整的编译日志**: 详细的编译和运行时错误信息、警告提示

## 技术栈

- **前端框架**: Next.js 14
- **编程语言**: TypeScript
- **编辑器**: Monaco Editor
- **样式框架**: Tailwind CSS
- **编译工具**: g++ (C++17 标准)
- **运行时**: Node.js

## 项目结构

```
npcpp-playground/
├── app/
│   ├── api/
│   │   └── compile/
│   │       └── route.ts          # 编译 API 路由
│   ├── components/
│   │   ├── Editor.tsx            # 代码编辑器组件
│   │   ├── Output.tsx            # 输出/输入组件
│   │   └── Header.tsx            # 头部组件
│   ├── layout.tsx                # 根布局
│   ├── page.tsx                  # 主页面
│   ├── globals.css               # 全局样式
├── public/                       # 静态资源目录
├── package.json                  # 项目依赖配置
├── tsconfig.json                 # TypeScript 配置
├── next.config.js                # Next.js 配置
├── tailwind.config.js            # Tailwind CSS 配置
└── postcss.config.js             # PostCSS 配置
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 `http://localhost:3000` 即可使用在线编译器。

### 生产构建

```bash
npm run build
npm start
```

## 使用方法

1. **编写代码**: 在左侧编辑器中编写 C++ 代码
2. **设置编译选项** (可选): 在编辑器下方的"编译选项"输入框中填写自定义的 gcc 参数
   - 例如: `-O2 -Wall -Wextra` (开启优化和所有警告)
   - 例如: `-std=c++20` (使用 C++20 标准)
   - 例如: `-g` (包含调试信息)
3. **提供输入** (可选): 在右侧的"输入"标签页中输入程序所需的输入数据
4. **编译运行**: 点击"编译运行"按钮
5. **查看结果**: 在右侧的"编译日志"标签页中查看完整的编译和运行日志，包括 gcc 的所有输出信息

## API 接口

### POST `/api/compile`

编译和运行 C++ 代码。

**请求体**:
```json
{
  "code": "C++ 源代码",
  "input": "标准输入（可选）",
  "compileOptions": "gcc 编译选项（可选，例如: -O2 -Wall）"
}
```

**响应**:
```json
{
  "log": "完整的编译运行日志（包含gcc输出）",
  "output": "程序的标准输出",
  "error": "错误信息（如果有的话）"
}
```

## 示例程序

### Hello World
```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}
```

### 读取输入
```cpp
#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    cout << a + b << endl;
    return 0;
}
```

## 安全考虑

- 代码执行有 5 秒的超时限制，防止无限循环
- 输出缓冲区限制为 10MB
- 编译和运行都在隔离的临时目录中进行
- 执行完成后自动清理临时文件

## 依赖版本

- Node.js: 18.17+
- g++: 支持 C++17 标准
- npm: 9.6+

## 常见问题

**Q: 如何输入多行数据?**
A: 在右侧"输入"标签页中直接输入多行内容，每行按 Enter 键换行即可。

**Q: 如何使用不同的 C++ 标准?**
A: 在"编译选项"中填写 `-std=c++20` 或 `-std=c++14` 等。用户指定的标准会覆盖默认的 C++17。

**Q: 如何查看编译警告?**
A: 在"编译选项"中加入 `-Wall -Wextra` 来开启所有警告。编译的警告信息会在编译日志中显示。

**Q: 如何进行代码优化?**
A: 在"编译选项"中加入 `-O2` (中等优化) 或 `-O3` (最高优化)。

**Q: 程序运行超时怎么办?**
A: 默认超时时间是 5 秒。如果程序需要更长时间，可以在 `app/api/compile/route.ts` 中修改 timeout 参数。

**Q: 支持哪些编译选项?**
A: 支持所有 g++ 命令行选项，包括但不限于：
- `-O0`, `-O1`, `-O2`, `-O3` - 优化级别
- `-Wall`, `-Wextra`, `-Werror` - 警告控制
- `-g`, `-ggdb` - 调试信息
- `-std=c++11`, `-std=c++14`, `-std=c++17`, `-std=c++20` - C++ 标准
- `-fPIC`, `-shared` - 生成位置无关代码或共享库

## 许可证

MIT
