# FIUP - File Incremental Update Protocol v4.0

## 概述

FIUP (File Incremental Update Protocol) 是一种专为 LLM 代码修改设计的文本补丁格式。它使用**唯一文本锚点**替代行号定位，并将补丁包裹在 **` ```fiup ` 代码块**中以保留格式。

v4.0 版本新增：**正则锚点**、**条件应用**、**补丁合并**、**逆向生成**、**冲突检测**、**断点预览**等高级功能。

### 2026 状态说明

在可直接访问代码仓库的 Agent 场景（例如 Claude Code / Codex）下，推荐优先使用 Agent 直接读写文件并运行验证命令；这类流程通常比 chatbox 内传递文本补丁更可靠。  
FIUP 主要用于**无仓库访问能力**的对话场景，作为兼容协议保留。

## 核心原则

1. **锚点定位**：使用唯一代码片段（3-6 行）定位修改点
2. **代码块包裹**：用 ` ```fiup ` 块包裹补丁以保留缩进
3. **原始缩进**：保持原始空格/制表符不变
4. **扁平结构**：补丁内部不嵌套代码块
5. **单一操作**：每个 `<<<FIUP>>>...<<<END>>>` 包含一个操作

---

## 语法规范

### 补丁块结构

````
```fiup
<<<FIUP>>>
[FILE]: <文件路径>
[OP]: <操作类型>
[REGEX]: <true|false>        # 可选，启用正则匹配
[CONDITION]: <条件表达式>     # 可选，条件应用
[ANCHOR]
原始代码行 1
    缩进行 2
        更深缩进行 3
[CONTENT]
新代码行 1
    缩进行 2
        更深缩进行 3
<<<END>>>
```
````

### 段落标记

| 标记 | 必需 | 描述 |
|------|------|------|
| `[FILE]:` | ✅ | 目标文件路径（相对项目根目录） |
| `[OP]:` | ✅ | 操作类型 |
| `[REGEX]:` | ❌ | 是否启用正则匹配（默认 false） |
| `[CONDITION]:` | ❌ | 条件表达式，满足时才应用补丁 |
| `[ANCHOR]` | 条件 | 锚点代码段（CREATE 操作时省略） |
| `[CONTENT]` | 条件 | 新代码内容（DELETE 操作时省略） |

### 操作类型

| 操作 | 描述 | ANCHOR | CONTENT |
|------|------|--------|---------|
| `REPLACE` | 替换锚点为新内容 | 要替换的代码 | 新代码 |
| `INSERT_AFTER` | 在锚点后插入 | 定位代码（保留） | 新插入代码 |
| `INSERT_BEFORE` | 在锚点前插入 | 定位代码（保留） | 新插入代码 |
| `DELETE` | 删除锚点代码 | 要删除的代码 | 省略 |
| `CREATE` | 创建新文件 | 省略 | 完整文件内容 |

---

## 基础示例

### 示例 1：REPLACE（替换）

````
```fiup
<<<FIUP>>>
[FILE]: src/utils.py
[OP]: REPLACE
[ANCHOR]
def calculate_sum(a, b):
    result = a + b
    return result
[CONTENT]
def calculate_sum(numbers: list[int]) -> int:
    """Calculate sum of a list of numbers."""
    if not numbers:
        return 0
    return sum(numbers)
<<<END>>>
```
````

### 示例 2：INSERT_AFTER（后插入）

````
```fiup
<<<FIUP>>>
[FILE]: src/user.py
[OP]: INSERT_AFTER
[ANCHOR]
    def get_name(self):
        return self.name
[CONTENT]

    def get_email(self):
        """Return user email."""
        return self.email
<<<END>>>
```
````

### 示例 3：INSERT_BEFORE（前插入）

````
```fiup
<<<FIUP>>>
[FILE]: main.py
[OP]: INSERT_BEFORE
[ANCHOR]
class Application:
    def __init__(self):
[CONTENT]
from typing import Optional
from dataclasses import dataclass

<<<END>>>
```
````

### 示例 4：DELETE（删除）

````
```fiup
<<<FIUP>>>
[FILE]: legacy.py
[OP]: DELETE
[ANCHOR]
def deprecated_function():
    """This function is no longer needed."""
    pass
<<<END>>>
```
````

### 示例 5：CREATE（创建）

````
```fiup
<<<FIUP>>>
[FILE]: src/new_module.py
[OP]: CREATE
[CONTENT]
"""New module for handling data processing."""

from typing import List


class DataProcessor:
    def __init__(self, data: List[str]):
        self.data = data

    def process(self) -> List[str]:
        return [item.strip() for item in self.data]
<<<END>>>
```
````

---

## 高级功能 (v4.0 新增)

### 1. 正则锚点 `[REGEX]`

使用正则表达式匹配锚点，适用于动态或模式化的代码定位。

**语法**：
```
[REGEX]: true
```

**示例**：匹配任意以 `def test_` 开头的函数

````
```fiup
<<<FIUP>>>
[FILE]: tests/test_utils.py
[OP]: REPLACE
[REGEX]: true
[ANCHOR]
def test_\w+\(\):
    pass
[CONTENT]
def test_example():
    assert True
<<<END>>>
```
````

**示例**：匹配版本号并更新

````
```fiup
<<<FIUP>>>
[FILE]: setup.py
[OP]: REPLACE
[REGEX]: true
[ANCHOR]
version\s*=\s*["']\d+\.\d+\.\d+["']
[CONTENT]
version = "2.0.0"
<<<END>>>
```
````

**正则语法说明**：
- 使用 JavaScript 正则表达式语法
- 默认启用多行模式 (`m` 标志)
- 常用模式：
  - `\w+` - 一个或多个单词字符
  - `\s*` - 零个或多个空白字符
  - `.*?` - 非贪婪匹配任意字符
  - `\d+` - 一个或多个数字
  - `^` / `$` - 行首/行尾

---

### 2. 条件应用 `[CONDITION]`

仅当文件内容满足指定条件时才应用补丁，用于兼容性处理和安全检查。

**语法**：
```
[CONDITION]: <条件表达式>
```

**支持的条件类型**：

| 条件格式 | 描述 | 示例 |
|----------|------|------|
| `contains: <文本>` | 文件包含指定文本 | `contains: import os` |
| `not_contains: <文本>` | 文件不包含指定文本 | `not_contains: deprecated` |
| `regex: <正则>` | 正则匹配成功 | `regex: class\s+MyClass` |
| `line_count > N` | 行数大于 N | `line_count > 100` |
| `line_count < N` | 行数小于 N | `line_count < 50` |
| `line_count >= N` | 行数大于等于 N | `line_count >= 10` |
| `line_count <= N` | 行数小于等于 N | `line_count <= 200` |
| `line_count == N` | 行数等于 N | `line_count == 42` |

**示例**：仅当文件包含旧函数时才替换

````
```fiup
<<<FIUP>>>
[FILE]: src/api.py
[OP]: REPLACE
[CONDITION]: contains: def old_handler
[ANCHOR]
def old_handler(request):
    return legacy_process(request)
[CONTENT]
def old_handler(request):
    """Deprecated: Use new_handler instead."""
    return new_handler(request)
<<<END>>>
```
````

**示例**：仅当文件没有新导入时才添加

````
```fiup
<<<FIUP>>>
[FILE]: main.py
[OP]: INSERT_BEFORE
[CONDITION]: not_contains: from utils import helper
[ANCHOR]
def main():
[CONTENT]
from utils import helper

<<<END>>>
```
````

**示例**：组合正则条件

````
```fiup
<<<FIUP>>>
[FILE]: config.py
[OP]: REPLACE
[CONDITION]: regex: DEBUG\s*=\s*True
[ANCHOR]
DEBUG = True
[CONTENT]
DEBUG = False
<<<END>>>
```
````

---

### 3. 多补丁文件

在同一代码块中包含多个补丁：

````
```fiup
<<<FIUP>>>
[FILE]: config.py
[OP]: REPLACE
[ANCHOR]
DEBUG = True
[CONTENT]
DEBUG = False
<<<END>>>

<<<FIUP>>>
[FILE]: config.py
[OP]: INSERT_AFTER
[ANCHOR]
DEBUG = False
[CONTENT]
LOG_LEVEL = "INFO"
ENABLE_CACHE = True
<<<END>>>

<<<FIUP>>>
[FILE]: src/main.py
[OP]: INSERT_BEFORE
[CONDITION]: not_contains: import logging
[ANCHOR]
def main():
[CONTENT]
import logging

<<<END>>>
```
````

---

## 工具功能说明

### 冲突检测

FIUP Tool v4.0 自动检测同一文件中修改区域重叠的补丁：

- **检测原理**：分析每个补丁的锚点在文件中的位置范围
- **冲突类型**：
  - 同一区域被多个补丁修改
  - DELETE 操作与其他操作重叠
- **视觉提示**：冲突补丁显示红色脉冲边框

**最佳实践**：
- 避免在同一文件中创建修改区域重叠的补丁
- 使用增量模式确保补丁按顺序正确应用
- 解决冲突后再执行应用操作

---

### 补丁合并

自动合并连续的、可组合的补丁以简化补丁链：

**可合并条件**：
- 同一文件的连续补丁
- 相同操作类型
- 后一个补丁的锚点出现在前一个补丁的内容中

**合并示例**：

原始（2个补丁）：
```
REPLACE: A → B
REPLACE: B中的x → y
```

合并后（1个补丁）：
```
REPLACE: A → B（其中x已替换为y）
```

---

### 逆向生成

从两个文件版本自动生成 FIUP 补丁：

**使用方式**：
1. 点击工具栏「逆向生成」按钮
2. 选择原始文件和修改后文件
3. 或直接粘贴两个版本的内容
4. 自动生成对应的 FIUP 补丁

**生成算法**：
- 基于 LCS（最长公共子序列）差异算法
- 自动识别添加、删除、替换操作
- 智能选择上下文作为锚点

---

### 断点预览

选择「应用到第 N 个补丁为止」预览中间状态：

**使用场景**：
- 调试复杂的补丁链
- 验证增量应用的正确性
- 定位问题补丁

**操作方式**：
1. 拖动侧边栏的断点滑块
2. 点击「预览」查看该状态下的文件内容
3. 对比原始文件与中间状态的差异

---

## 锚点选择指南

### 优质锚点特征

1. **唯一性**：在目标文件中只出现一次
2. **长度**：推荐 3-6 行
3. **特征性**：包含独特元素（函数签名、特定注释、变量名）
4. **稳定性**：不易被其他修改影响

### 好的锚点示例

```
[ANCHOR]
def process_user_data(user_id: str, options: dict):
    """Process user data with given options."""
    logger.info(f"Processing user {user_id}")
```

```
[ANCHOR]
    # SECTION: Database Configuration
    DB_HOST = "localhost"
    DB_PORT = 5432
```

### 避免的锚点

```
[ANCHOR]
    return result
```
❌ 太通用，可能多次出现

```
[ANCHOR]
import os
```
❌ 常见导入，可能不唯一

```
[ANCHOR]
}
```
❌ 无特征，必然多次出现

---

## 匹配模式

### 精确匹配（默认）

完全匹配锚点内容，包括空白字符。

### 宽松匹配

忽略行尾空白和连续空格差异：
- 行尾空格被忽略
- 多个连续空格视为单个空格
- 制表符与空格混合时进行标准化

**启用方式**：在工具中开启「宽松匹配」开关

### 正则匹配

使用正则表达式进行模式匹配：
- 支持完整的 JavaScript 正则语法
- 适用于动态内容匹配
- 需要显式启用 `[REGEX]: true`

---

## 完整示例：综合应用

以下示例展示了 v4.0 的多种新功能：

````
```fiup
# 补丁 1：条件性添加类型导入
<<<FIUP>>>
[FILE]: src/models.py
[OP]: INSERT_BEFORE
[CONDITION]: not_contains: from typing import
[ANCHOR]
class User:
[CONTENT]
from typing import Optional, List

<<<END>>>

# 补丁 2：使用正则替换所有 print 为 logging
<<<FIUP>>>
[FILE]: src/utils.py
[OP]: REPLACE
[REGEX]: true
[ANCHOR]
print\(["'](.+?)["']\)
[CONTENT]
logger.info("$1")
<<<END>>>

# 补丁 3：仅当行数超过 50 时添加分页
<<<FIUP>>>
[FILE]: src/api.py
[OP]: INSERT_AFTER
[CONDITION]: line_count > 50
[ANCHOR]
def list_items(request):
    items = get_all_items()
[CONTENT]
    # Add pagination for large datasets
    page = request.get("page", 1)
    items = paginate(items, page, per_page=20)
<<<END>>>

# 补丁 4：创建新的配置文件
<<<FIUP>>>
[FILE]: config/production.py
[OP]: CREATE
[CONTENT]
"""Production configuration."""

DEBUG = False
LOG_LEVEL = "WARNING"
DATABASE_URL = "postgresql://prod-server/app"
CACHE_ENABLED = True
<<<END>>>
```
````

---

## LLM 快速参考

1. **包裹格式**：使用 ` ```fiup ` 代码块
2. **起止标记**：`<<<FIUP>>>` 开始，`<<<END>>>` 结束
3. **必填字段**：`[FILE]:` 和 `[OP]:`
4. **可选字段**：`[REGEX]:` 和 `[CONDITION]:`
5. **锚点要求**：精确复制目标代码（含缩进）
6. **内容缩进**：按目标位置的正确缩进编写

**记住**：
- 始终用 ` ```fiup ` 包裹
- 复制代码时保留原始缩进
- 锚点选择唯一且有特征的代码段
- 合理使用条件应用提高兼容性
