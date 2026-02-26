# FIUP - File Incremental Update Protocol v3.0

**让 AI 修改代码不再抓狂的补丁协议**

[English](#english) | [中文](#中文) | [在线工具](https://thankyou-cheems.github.io/FIUP/)

---

## 中文

### 2026 状态更新：Chatbox 补丁流已是兼容方案

对于可以直接访问仓库的 Code Agent（如 Claude Code、Codex），**优先让 Agent 直接改文件并执行验证**，通常比 FIUP 在 chatbox 里传补丁更高效、更稳定。

原因（以 Claude Code 一类 Agent 的工作方式为例）：

1. **仓库感知**：先读取真实文件、目录结构和当前 diff，不依赖聊天窗口里的片段上下文。
2. **直接变更**：通过工具链直接编辑文件并生成最小化变更，而不是让人手工复制粘贴补丁。
3. **验证闭环**：可在同一流程中运行 `test/lint/build`，根据结果继续修复，直到可用。
4. **提交可追溯**：按 commit 粒度组织改动，review 与回滚成本更低。

**FIUP 当前定位**：当模型无法直接访问仓库（纯 chatbox / 无本地工具权限）时，FIUP 仍是可用的文本补丁兼容方案。  
参考：  
- https://docs.anthropic.com/en/docs/claude-code/overview  
- https://docs.anthropic.com/en/docs/claude-code/common-workflows

### 为什么需要 FIUP？

当你让 ChatGPT/Claude 修改代码时，是否遇到过这些问题：

- 🤯 AI 给出的行号完全对不上
- 📋 不得不手动复制粘贴一大段代码
- 🔄 AI 输出完整文件，浪费 token 还容易遗漏
- 😵 用 `git apply` 应用 diff 总是失败

**根本原因**：LLM 处理的是 token 流，无法准确计算行号。

**FIUP v3.0 的解决方案**：
1. 用**唯一文本锚点**代替行号定位
2. 用 **` ```fiup ` 代码块**包裹补丁，保留原始缩进
3. **简化的语法**：LLM 只需原样复制代码，无需任何格式转换

### 快速开始

```bash
# 克隆仓库
git clone https://github.com/Thankyou-Cheems/FIUP.git
cd FIUP

# 直接使用（无需安装依赖）
python fiup.py apply patch.fiup -t ./your_project

# 或从剪贴板应用（需要 pyperclip）
pip install pyperclip
python fiup.py -c -t ./your_project

# 或使用在线工具（无需安装）
# https://thankyou-cheems.github.io/FIUP/
```

### 使用流程

#### 1. 让 AI 输出 FIUP 格式

在对话中告诉 AI：

```
修改代码时请使用 FIUP v3.0 格式：
- 用 ```fiup 代码块包裹
- 用 <<<FIUP>>> 和 <<<END>>> 标记
- 锚点 3-6 行确保唯一性
- 保持原始缩进
```

或上传 `FIUP.md` 协议文档作为上下文。

#### 2. AI 输出示例

````
```fiup
<<<FIUP>>>
[FILE]: src/main.py
[OP]: REPLACE
[ANCHOR]
def hello():
    print("Hello")
    return None
[CONTENT]
def hello(name: str = "World"):
    """Say hello to someone."""
    print(f"Hello, {name}!")
    return {"greeted": name}
<<<END>>>
```
````

**关键**：` ```fiup ` 代码块会保留原始缩进，AI 只需原样复制代码即可。

#### 3. 应用补丁

```bash
# 预览变更
python fiup.py preview patch.fiup -t ./project

# 应用（自动备份）
python fiup.py apply patch.fiup -t ./project

# 从剪贴板直接应用
python fiup.py -c -t ./project

# 出错了？一键恢复
python fiup.py undo -t ./project
```

### 命令速查

| 命令 | 说明 |
|:---|:---|
| `fiup apply <patch> -t <dir>` | 应用补丁 |
| `fiup preview <patch> -t <dir>` | 预览变更（详细 diff） |
| `fiup validate <patch>` | 验证补丁格式 |
| `fiup extract <file> -o out.fiup` | 从 AI 对话中提取补丁 |
| `fiup undo -t <dir>` | 从最近备份恢复 |
| `fiup undo -t <dir> --list` | 列出所有备份 |
| `fiup -c -t <dir>` | 从剪贴板应用 |
| `fiup diff <file1> <file2>` | 比较两个文件 |

### 操作类型

| 操作 | 用途 | ANCHOR | CONTENT |
|:---|:---|:---|:---|
| `REPLACE` | 替换代码 | 旧代码 | 新代码 |
| `INSERT_AFTER` | 在锚点后插入 | 定位点（保留） | 新增代码 |
| `INSERT_BEFORE` | 在锚点前插入 | 定位点（保留） | 新增代码 |
| `DELETE` | 删除代码 | 要删除的代码 | 省略 |
| `CREATE` | 新建文件 | 省略 | 完整文件内容 |

### v3.0 格式说明

```
```fiup                    ← 代码块包裹（保留缩进）
<<<FIUP>>>                 ← 补丁开始
[FILE]: path/to/file.py    ← 文件路径
[OP]: REPLACE              ← 操作类型
[ANCHOR]                   ← 锚点区域开始
def old_func():
    pass                   ← 原样复制，保持缩进
[CONTENT]                  ← 内容区域开始
def new_func():
    return True
<<<END>>>                  ← 补丁结束
```                        ← 代码块结束
```

### 文件说明

```
FIUP/
├── fiup.py           # 命令行入口（Python 3.10+）
├── fiup_core/        # 核心实现（parser / matcher / applier / cli）
├── FIUP.md           # 协议文档（给 AI 看）
├── tests/            # unittest 回归测试
├── site/
│   ├── index.html    # 在线 Web 工具入口页面
│   ├── app.jsx       # 前端应用逻辑（Babel/React）
│   └── styles.css    # 前端样式
└── README.md
```

### 开发验证

```bash
# 运行回归测试
python -m unittest discover -s tests -v
```

### 常见问题

**Q: 锚点找不到怎么办？**

工具会显示最相似的代码片段，检查是否：
- 文件已被修改
- AI 产生了"幻觉"
- 缩进不匹配（空格 vs 制表符）

**Q: 锚点匹配到多处？**

让 AI 扩展锚点，包含更多上下文（如函数签名、注释、更多行）。

**Q: 支持哪些语言？**

所有文本文件都支持，与编程语言无关。

**Q: 为什么要用 ` ```fiup ` 包裹？**

Markdown 代码块会保留原始空格和缩进，防止 Web 界面压缩空白字符。

---

## English

### 2026 Status: chatbox patch flow is now a fallback

When a code agent can access your repository directly (for example, Claude Code or Codex), **agent-driven file edits plus validation** are usually more effective than passing FIUP patches through a chatbox.

Why this is generally better (using Claude Code style workflows as reference):

1. **Repository-aware context**: reads real files, structure, and current diffs instead of relying on pasted snippets.
2. **Direct change execution**: edits files through tools and produces concrete diffs, avoiding manual patch copy/paste.
3. **Verification loop**: runs `test/lint/build` in the same flow and iterates on failures.
4. **Traceable history**: changes are organized as commits that are easier to review and roll back.

**Current FIUP positioning**: a compatibility protocol for environments where the model cannot access the repo directly (pure chatbox / no local tooling access).  
Reference:  
- https://docs.anthropic.com/en/docs/claude-code/overview  
- https://docs.anthropic.com/en/docs/claude-code/common-workflows

### Why FIUP?

Problems when asking AI to modify code:

- 🤯 Line numbers are always wrong
- 📋 Manual copy-paste of large code blocks
- 🔄 AI outputs entire files, wasting tokens
- 😵 `git apply` fails on AI-generated diffs

**Root cause**: LLMs process token streams, not line-numbered files.

**FIUP v3.0 solution**:
1. Use **unique text anchors** instead of line numbers
2. Wrap in **` ```fiup ` code block** to preserve indentation
3. **Simple syntax**: LLM just copies code as-is, no format conversion

### Quick Start

```bash
git clone https://github.com/Thankyou-Cheems/FIUP.git
cd FIUP

# Apply patch
python fiup.py apply patch.fiup -t ./your_project

# From clipboard
pip install pyperclip
python fiup.py -c -t ./your_project

# Or use the online tool (no installation)
# https://thankyou-cheems.github.io/FIUP/
```

### Usage

#### 1. Instruct AI to use FIUP

```
Use FIUP v3.0 format for code changes:
- Wrap in ```fiup code block
- Use <<<FIUP>>> and <<<END>>> markers
- Use 3-6 line anchors for uniqueness
- Keep original indentation
```

Or upload `FIUP.md` as context.

#### 2. AI Output Example

````
```fiup
<<<FIUP>>>
[FILE]: src/main.py
[OP]: REPLACE
[ANCHOR]
def hello():
    print("Hello")
    return None
[CONTENT]
def hello(name: str = "World"):
    """Say hello to someone."""
    print(f"Hello, {name}!")
    return {"greeted": name}
<<<END>>>
```
````

**Key**: The ` ```fiup ` code block preserves original indentation.

#### 3. Apply the patch

```bash
# Preview
python fiup.py preview patch.fiup -t ./project

# Apply
python fiup.py apply patch.fiup -t ./project

# Undo if needed
python fiup.py undo -t ./project
```

### Commands

| Command | Description |
|:---|:---|
| `apply <patch> -t <dir>` | Apply patch |
| `preview <patch> -t <dir>` | Preview changes |
| `validate <patch>` | Validate format |
| `extract <file>` | Extract patches from AI chat |
| `undo -t <dir>` | Restore from backup |
| `-c -t <dir>` | Apply from clipboard |

### Operations

| Op | ANCHOR | CONTENT |
|:---|:---|:---|
| `REPLACE` | Old code | New code |
| `INSERT_AFTER` | Code before insertion (kept) | New code |
| `INSERT_BEFORE` | Code after insertion (kept) | New code |
| `DELETE` | Code to delete | Omit |
| `CREATE` | Omit | Full file content |

### v3.0 Format

```
```fiup                    ← Code block wrapper (preserves indentation)
<<<FIUP>>>                 ← Patch start
[FILE]: path/to/file.py    ← File path
[OP]: REPLACE              ← Operation type
[ANCHOR]                   ← Anchor section
def old_func():
    pass                   ← Copy as-is, keep indentation
[CONTENT]                  ← Content section
def new_func():
    return True
<<<END>>>                  ← Patch end
```                        ← Code block end
```

### Project Structure

```
FIUP/
├── fiup.py           # CLI entrypoint
├── fiup_core/        # Core implementation (parser / matcher / applier / cli)
├── FIUP.md           # Protocol spec for AI context
├── tests/            # unittest regression suite
└── site/
    ├── index.html    # Web tool shell
    ├── app.jsx       # Frontend app logic
    └── styles.css    # Frontend styles
```

### Developer Check

```bash
python -m unittest discover -s tests -v
```

---

## Changelog

### v3.0 (2025)
- 🆕 Use ` ```fiup ` code block to preserve indentation
- 🆕 `CREATE` operation for new files
- 🆕 Simplified syntax: `<<<FIUP>>>`, `[FILE]:`, `[OP]:`
- 🆕 Online web tool
- ✅ LLM just copies code as-is, no format conversion needed
- ⚠️ Breaking change: Not compatible with v2.0 format

### v2.0
- Anchor-based positioning
- REPLACE, INSERT_AFTER, INSERT_BEFORE, DELETE operations
- Backup and undo support

### v1.x
- Initial prototype

---

## License

[MIT](LICENSE) - Use freely, keep the copyright notice.

## Contributing

Issues and PRs welcome!

## Credits

Inspired by the pain of AI-assisted coding. 🤖💔➡️😊

Made by [猹Cheems](https://github.com/Thankyou-Cheems)
