# Quick Setup Guide - Medical Knowledge MCP Server

## Hướng dẫn Cài đặt Nhanh

### Bước 1: Cài đặt Dependencies

```bash
cd medical-knowledge-mcp
npm install
```

### Bước 2: Build Project

```bash
npm run build
```

Kiểm tra build thành công:
```bash
# Windows
dir build\index.js

# macOS/Linux
ls -la build/index.js
```

### Bước 3: Cấu hình Claude Desktop

#### Windows

1. Mở File Explorer, paste vào address bar:
```
%APPDATA%\Claude
```

2. Tạo/edit file `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "medical-knowledge": {
      "command": "node",
      "args": [
        "d:\\Compass_Coding\\MD Knowledge Base\\medical-knowledge-mcp\\build\\index.js"
      ],
      "env": {
        "KNOWLEDGE_BASE_PATH": "d:\\Compass_Coding\\MD Knowledge Base\\MD-Knowledge-Base"
      }
    }
  }
}
```

⚠️ **Quan trọng:** Thay `d:\\Compass_Coding\\MD Knowledge Base` bằng đường dẫn thực tế trên máy bạn!

#### macOS

1. Mở Terminal:
```bash
cd ~/Library/Application\ Support/Claude
```

2. Tạo/edit file `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "medical-knowledge": {
      "command": "node",
      "args": [
        "/Users/YOUR_USERNAME/path/to/medical-knowledge-mcp/build/index.js"
      ],
      "env": {
        "KNOWLEDGE_BASE_PATH": "/Users/YOUR_USERNAME/path/to/MD-Knowledge-Base"
      }
    }
  }
}
```

#### Linux

1. Mở Terminal:
```bash
cd ~/.config/Claude
```

2. Tạo/edit file `claude_desktop_config.json` (tương tự macOS)

### Bước 4: Restart Claude Desktop

**Quan trọng:** Phải thoát hoàn toàn, không chỉ đóng cửa sổ!

**Windows:**
1. Right-click Claude icon trong system tray
2. Chọn "Quit"
3. Khởi động lại Claude Desktop

**macOS:**
1. Cmd+Q để quit
2. Khởi động lại

### Bước 5: Verify Connection

1. Mở Claude Desktop
2. Bắt đầu conversation mới
3. Nhìn góc dưới bên phải - phải có icon 🔨 (MCP servers)
4. Click icon để xem "medical-knowledge" server

### Bước 6: Test

Hỏi Claude:

```
"Có bao nhiêu files trong medical knowledge base?"
```

Claude sẽ trả lời với số lượng files (khoảng 99 files).

---

## Troubleshooting

### Problem: Icon MCP không hiện

**Solution:**
1. Check file config có đúng format JSON không
2. Check đường dẫn có đúng không (không có space, escape backslash)
3. Restart Claude Desktop lại

### Problem: Server không start

**Test manually:**
```bash
node build/index.js
```

Nếu có error, fix và rebuild:
```bash
npm run build
```

### Problem: Knowledge base không load

**Check paths:**
```bash
# Windows
dir "d:\Compass_Coding\MD Knowledge Base\MD-Knowledge-Base"

# macOS/Linux
ls -la /path/to/MD-Knowledge-Base
```

Phải thấy 3 folders:
- CMO - HEALTH OVERVIEW
- CMO - PERFORMANCE MEDICINE
- CMO - SMART SYSTEM

---

## Next Steps

Sau khi setup thành công:

1. Đọc [README.md](README.md) để hiểu full features
2. Test các tools:
   - Calculate health score
   - Search files
   - Recommend SMART cards
3. Thử add file mới để test file watching

---

## Example Configuration (Full)

```json
{
  "mcpServers": {
    "medical-knowledge": {
      "command": "node",
      "args": [
        "FULL_PATH_TO/medical-knowledge-mcp/build/index.js"
      ],
      "env": {
        "KNOWLEDGE_BASE_PATH": "FULL_PATH_TO/MD-Knowledge-Base",
        "NODE_ENV": "production"
      }
    }
  }
}
```

**Thay thế:**
- `FULL_PATH_TO` → Đường dẫn thực tế
- Windows: Use `\\` (double backslash)
- macOS/Linux: Use `/` (forward slash)

---

## Support

- **README:** [README.md](README.md) - Full documentation
- **MCP Docs:** https://modelcontextprotocol.io/
- **Claude Help:** https://support.anthropic.com/

---

**Happy Coding! 🎉**
