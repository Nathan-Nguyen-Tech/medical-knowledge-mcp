# Quick Start Guide

## 🚀 Cài đặt nhanh (1 phút)

### Cách 1: Tự động (Khuyến nghị)

1. **Download và chạy:**
   ```bash
   setup.bat
   ```

2. **Nếu có lỗi PowerShell:**
   ```bash
   fix-powershell.bat
   ```
   Sau đó chạy lại `setup.bat`

3. **Copy config:**
   ```bash
   cd medical-knowledge-mcp
   copy claude_desktop_config.json "%APPDATA%\Claude\claude_desktop_config.json"
   ```

4. **Restart Claude Desktop**

### Cách 2: Đơn giản (nếu đã có Git)

1. **Cài Git nếu chưa có:**
   https://git-scm.com/download/win

2. **Chạy:**
   ```bash
   setup-simple.bat
   ```

3. **Copy config và restart Claude Desktop** (giống Cách 1)

---

## 🔧 Troubleshooting

### Script chỉ nháy lên rồi tắt?

1. Chạy để kiểm tra:
   ```bash
   setup-test.bat
   ```

2. Xem thiếu gì và cài đặt:
   - **Git**: https://git-scm.com/download/win
   - **Node.js**: https://nodejs.org/

### PowerShell execution policy error?

```bash
fix-powershell.bat
```

Hoặc thủ công:
```powershell
# Mở PowerShell (không cần Admin)
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force
```

### Vẫn không được?

Xem hướng dẫn chi tiết: [SETUP-GUIDE.md](SETUP-GUIDE.md)

---

## ✅ Verify

Sau khi setup xong:

1. Mở Claude Desktop
2. Tìm icon 🔌 (MCP) góc dưới phải
3. Hỏi: **"How many files in knowledge base?"**
4. Thấy câu trả lời → **SUCCESS!** ✅

---

## 📚 Các files hỗ trợ

- `setup.bat` - Setup tự động với Git download
- `setup-simple.bat` - Setup nhanh (cần Git đã cài)
- `setup-test.bat` - Kiểm tra môi trường
- `fix-powershell.bat` - Fix PowerShell execution policy
- `SETUP-GUIDE.md` - Hướng dẫn chi tiết đầy đủ

---

## 🔄 Update sau này

Trong Claude Desktop, hỏi:
```
Pull latest updates
```

Hoặc:
```
Sync repositories
```
