# Git Commands trong MCP - Quick Reference

Danh sách các câu lệnh để quản lý updates trong Claude Desktop.

---

## 📋 Các câu hỏi thường dùng

### 1️⃣ Kiểm tra có updates mới không

```
Check git status
```

```
Kiểm tra xem có updates mới không?
```

```
Check git status for both repositories
```

**Kết quả:**
- Repository nào có updates
- Bao nhiêu commits behind
- Files nào thay đổi
- Commit mới nhất

---

### 2️⃣ Pull updates (Cập nhật)

#### Pull cả 2 repositories:

```
Pull latest updates
```

```
Sync repositories
```

```
Cập nhật knowledge base mới nhất
```

#### Pull từng repository:

**Chỉ Knowledge Base:**
```
Pull knowledge base updates
```

**Chỉ MCP Server:**
```
Pull MCP server updates
```

---

### 3️⃣ Check-only mode (Xem trước không pull)

```
Sync repositories in check-only mode
```

```
Show me what would change if I pull
```

**Kết quả:**
- Báo cáo những gì sẽ thay đổi
- Không thực sự pull
- Giúp bạn quyết định có nên pull hay không

---

## 🔧 Advanced Commands

### Xem chi tiết status của 1 repo:

```
Check git status for knowledge-base
```

```
Check git status for mcp-server
```

### Pull với auto-refresh off:

```
Pull knowledge base updates without auto refresh
```

### Xem changed files:

```
What files changed in the latest commits?
```

---

## 📊 Hiểu kết quả

### Git Status Output:

```
✓ Repository: MD-Knowledge-Base
  Branch: main
  Status: Up to date / Behind by 3 commits
  Uncommitted changes: 0 files
  Last commit: Added new cardiovascular guidelines (2 hours ago)
```

**Giải thích:**
- **Up to date:** Không có updates mới
- **Behind by X commits:** Có X commits mới trên remote
- **Uncommitted changes:** Files bạn đã sửa nhưng chưa commit
- **Last commit:** Commit mới nhất

### Pull Update Output:

```
✓ Pulled knowledge-base successfully
  Updated: main (abc123..def456)
  Changes: +5 files, -2 files, ~3 files
  New commits: 3

  Knowledge base auto-refreshed
  Found 102 files (was 99)
```

**Giải thích:**
- **+5 files:** 5 files mới thêm
- **-2 files:** 2 files bị xóa
- **~3 files:** 3 files bị sửa
- **Auto-refreshed:** Tự động cập nhật knowledge map

---

## ⚠️ Lưu ý quan trọng

### Khi nào cần restart Claude Desktop?

**KHÔNG cần restart:**
- ✅ Pull Knowledge Base updates → Tự động refresh
- ✅ Thêm/sửa/xóa markdown files

**CẦN restart:**
- ⚠️ Pull MCP Server code changes
- ⚠️ Update config file
- ⚠️ Thay đổi tools hoặc prompts

Claude sẽ thông báo nếu cần restart.

### Safety (An toàn):

- Pull dùng **fast-forward only** mode
- Không tự động merge
- Nếu có conflicts, sẽ báo lỗi và không pull
- Local changes được bảo vệ

### Auto-refresh:

- Knowledge Base tự động refresh sau pull
- Không cần chạy refresh thủ công
- Claude Desktop cập nhật ngay lập tức

---

## 🎯 Best Practices

### Workflow khuyến nghị:

1. **Check status trước:**
   ```
   Check git status
   ```

2. **Xem có gì mới:**
   ```
   Sync repositories in check-only mode
   ```

3. **Pull nếu OK:**
   ```
   Pull latest updates
   ```

4. **Verify:**
   ```
   How many files in knowledge base?
   ```

### Tần suất check updates:

- **Hàng ngày:** Nếu knowledge base thay đổi nhiều
- **Hàng tuần:** Cho usage thông thường
- **Khi cần:** Khi biết có updates mới

---

## ❓ Troubleshooting

### Lỗi: "Cannot pull - uncommitted changes"

**Nguyên nhân:** Bạn đã sửa files local

**Giải pháp:**
1. Commit changes của bạn
2. Hoặc stash changes
3. Hoặc reset về clean state

```bash
# Thủ công fix
cd "%USERPROFILE%\MD Knowledge Base\MD-Knowledge-Base"
git status
git stash  # Hoặc git reset --hard
```

### Lỗi: "Not a git repository"

**Nguyên nhân:** Folder không phải git repo

**Giải pháp:** Chạy lại setup script

### Pull không có gì mới

**Kiểm tra:**
```
Check git status
```

Nếu "Up to date" → Không có updates mới

---

## 📚 Tài liệu thêm

- **Setup Guide:** [HUONG-DAN-CAI-DAT.md](HUONG-DAN-CAI-DAT.md)
- **Troubleshooting:** [SETUP-GUIDE.md](SETUP-GUIDE.md)
- **Quick Start:** [QUICK-START.md](QUICK-START.md)

---

**Tip:** Bạn có thể hỏi Claude bằng tiếng Việt hoặc tiếng Anh, cả hai đều hoạt động! 🇻🇳 🇬🇧
