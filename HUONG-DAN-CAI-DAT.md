# Hướng dẫn Cài đặt Medical Knowledge MCP Server

Hướng dẫn từng bước, đơn giản và dễ làm theo.

---

## Bước 1: Cài đặt Node.js

Node.js là công cụ cần thiết để chạy MCP server.

### 1.1. Tải Node.js

- Truy cập: https://nodejs.org/
- Tải phiên bản **LTS** (Long Term Support)
- Chọn file cài đặt cho Windows (`.msi`)

### 1.2. Cài đặt Node.js

- Double-click file `.msi` vừa tải
- Nhấn **Next** > **Next** > **Install**
- Chấp nhận các tùy chọn mặc định
- Nhấn **Finish** khi hoàn tất

### 1.3. Kiểm tra cài đặt

Mở **Command Prompt** (Win + R, gõ `cmd`, Enter) và chạy:

```bash
node --version
npm --version
```

Nếu hiển thị số phiên bản → Thành công ✅

---

## Bước 2: Cài đặt Git

Git giúp tải code từ GitHub về máy.

### 2.1. Tải Git

- Truy cập: https://git-scm.com/download/win
- Tải file cài đặt Git

### 2.2. Cài đặt Git

- Double-click file `.exe` vừa tải
- Chấp nhận tất cả các tùy chọn mặc định
- Nhấn **Next** nhiều lần cho đến khi cài xong
- Nhấn **Finish**

### 2.3. Kiểm tra cài đặt

**Restart Command Prompt** (đóng và mở lại), sau đó chạy:

```bash
git --version
```

Nếu hiển thị số phiên bản → Thành công ✅

---

## Bước 3: Chạy setup-simple.bat

### 3.1. Tải file setup

- Tải file `setup-simple.bat` từ repository
- Hoặc tải toàn bộ repository về máy

### 3.2. Chạy setup script

**Cách 1: Double-click**
- Double-click vào file `setup-simple.bat`

**Cách 2: Chạy từ Command Prompt**
```bash
cd "đường\dẫn\đến\folder\chứa\setup-simple.bat"
setup-simple.bat
```

### 3.3. Đợi script hoàn tất

Script sẽ tự động:
- ✅ Clone 2 repositories (Knowledge Base + MCP Server)
- ✅ Cài đặt dependencies (`npm install`)
- ✅ Build MCP server (`npm run build`)
- ✅ Tạo file config `claude_desktop_config.json`

Quá trình này mất khoảng **2-5 phút** tùy tốc độ internet.

### 3.4. Kết quả

Khi thấy dòng:
```
==================================================
  Setup Complete!
==================================================
```

→ Thành công ✅

---

## Bước 4: Copy config vào Claude Desktop

### 4.1. Tìm file config

Sau khi setup xong, file `claude_desktop_config.json` sẽ nằm trong folder:
```
%USERPROFILE%\MD Knowledge Base\medical-knowledge-mcp\
```

### 4.2. Copy config

**Cách 1: Tự động (Khuyến nghị)**

Mở Command Prompt trong folder `medical-knowledge-mcp` và chạy:

```bash
copy claude_desktop_config.json "%APPDATA%\Claude\claude_desktop_config.json"
```

**Cách 2: Thủ công**

1. Mở file `claude_desktop_config.json` (trong folder `medical-knowledge-mcp`)
2. Copy toàn bộ nội dung
3. Mở file config của Claude Desktop tại:
   ```
   C:\Users\<TênBạn>\AppData\Roaming\Claude\claude_desktop_config.json
   ```
4. Paste nội dung vào (ghi đè nội dung cũ nếu có)
5. Save file

---

## Bước 5: Restart Claude Desktop

### 5.1. Đóng hoàn toàn Claude Desktop

- **KHÔNG** chỉ tắt cửa sổ
- Phải **Quit** hoàn toàn:
  - Right-click vào Claude Desktop icon trên taskbar
  - Chọn **Quit** hoặc **Exit**

### 5.2. Mở lại Claude Desktop

- Mở Claude Desktop như bình thường

---

## Bước 6: Bật MCP và Sử dụng

### 6.1. Kiểm tra MCP đã kết nối

Sau khi mở Claude Desktop:

1. Nhìn xuống góc **dưới bên phải**
2. Tìm icon **🔌** (MCP icon)
3. Nếu thấy icon → MCP đã kết nối ✅

### 6.2. Bật MCP tools

1. Click vào icon 🔌
2. Toggle **ON** cho `medical-knowledge` server
3. Sẽ thấy danh sách 9 tools

### 6.3. Test hoạt động

Hỏi Claude Desktop:

```
How many files in knowledge base?
```

Hoặc:

```
List all files in the knowledge base
```

Nếu Claude trả lời với thông tin về 99 files → **Thành công hoàn toàn!** 🎉

---

## Sử dụng MCP Server

### Các câu hỏi ví dụ:

**Tìm file:**
```
Show me all files about cardiovascular system
```

**Đọc nội dung:**
```
Read the health scoring framework file
```

**Tìm kiếm:**
```
Search for "blood pressure" in knowledge base
```

**Tính điểm sức khỏe:**
```
Calculate health score with these parameters: ...
```

**Lấy SMART cards:**
```
Recommend SMART cards for high cholesterol
```

**Tạo care plan:**
```
Generate care plan for a 45-year-old with hypertension
```

**Cập nhật knowledge base:**
```
Pull latest updates
```

Hoặc:
```
Sync repositories
```

---

## Troubleshooting

### Vấn đề 1: Không thấy MCP icon 🔌

**Nguyên nhân:**
- File config chưa copy đúng vị trí
- Claude Desktop chưa restart hoàn toàn

**Giải pháp:**
1. Kiểm tra file config tại: `%APPDATA%\Claude\claude_desktop_config.json`
2. Đảm bảo nội dung file đúng
3. **Quit hoàn toàn** Claude Desktop (không chỉ tắt cửa sổ)
4. Mở lại

### Vấn đề 2: Có icon 🔌 nhưng không có tools

**Nguyên nhân:**
- Đường dẫn trong config file không đúng
- Build chưa thành công

**Giải pháp:**
1. Mở file config: `%APPDATA%\Claude\claude_desktop_config.json`
2. Kiểm tra đường dẫn trong phần `args` và `KNOWLEDGE_BASE_PATH`
3. Đảm bảo file `build/index.js` tồn tại trong folder MCP server
4. Nếu không có, chạy lại:
   ```bash
   cd "%USERPROFILE%\MD Knowledge Base\medical-knowledge-mcp"
   npm run build
   ```

### Vấn đề 3: setup-simple.bat báo lỗi

**Lỗi: "git is not recognized"**
- Git chưa cài đặt → Quay lại Bước 2
- Hoặc chưa restart Command Prompt sau khi cài Git

**Lỗi: "npm is not recognized"**
- Node.js chưa cài đặt → Quay lại Bước 1
- Hoặc chưa restart Command Prompt sau khi cài Node.js

**Lỗi: "Failed to clone"**
- Kiểm tra internet connection
- Kiểm tra có thể truy cập GitHub không

### Vấn đề 4: Muốn cài lại từ đầu

1. Xóa folder:
   ```
   %USERPROFILE%\MD Knowledge Base
   ```

2. Chạy lại `setup-simple.bat`

---

## Cập nhật thông tin mới nhất (Pull Updates)

Khi có phiên bản mới của Knowledge Base hoặc MCP Server, bạn có thể cập nhật dễ dàng.

### Cách 1: Từ Claude Desktop (Dễ nhất - Khuyến nghị) ⭐

Chỉ cần hỏi Claude trong Claude Desktop:

#### Kiểm tra có update không:

```
Check git status
```

Hoặc:

```
Kiểm tra xem có updates mới không?
```

Claude sẽ cho biết:
- Repository nào có updates
- Bao nhiêu commits mới
- Files nào thay đổi

#### Pull updates cho cả 2 repos:

```
Pull latest updates
```

Hoặc:

```
Sync repositories
```

Hoặc:

```
Cập nhật knowledge base mới nhất
```

#### Pull updates cho 1 repo cụ thể:

**Chỉ pull Knowledge Base:**
```
Pull knowledge base updates
```

**Chỉ pull MCP Server:**
```
Pull MCP server updates
```

### Sau khi pull xong:

- **Knowledge Base:** Tự động refresh, không cần restart
- **MCP Server:** Nếu có thay đổi code, cần restart Claude Desktop

Claude sẽ thông báo nếu cần restart.

---

### Cách 2: Kiểm tra trước khi pull

Nếu muốn xem chi tiết trước khi pull:

```
Check git status for both repositories
```

Claude sẽ hiển thị:
- Branch hiện tại
- Số commits behind/ahead
- Files đã thay đổi (uncommitted changes)
- Commit cuối cùng

Sau đó bạn quyết định có pull hay không.

---

### Cách 3: Pull với check-only mode

Nếu chỉ muốn xem có gì mới mà chưa pull:

```
Sync repositories in check-only mode
```

Claude sẽ báo cáo những gì sẽ thay đổi nếu pull, nhưng KHÔNG thực sự pull.

---

### Cách 4: Thủ công (dùng Command Prompt)

Nếu muốn control hoàn toàn:

```bash
# Cập nhật Knowledge Base
cd "%USERPROFILE%\MD Knowledge Base\MD-Knowledge-Base"
git pull

# Cập nhật MCP Server
cd "%USERPROFILE%\MD Knowledge Base\medical-knowledge-mcp"
git pull
npm install
npm run build
```

Sau đó restart Claude Desktop.

---

### Lưu ý quan trọng:

⚠️ **An toàn:** Pull chỉ dùng fast-forward mode, không merge tự động. Nếu bạn đã sửa files, sẽ có cảnh báo.

✅ **Tự động refresh:** Knowledge base tự động refresh sau khi pull, không cần restart.

🔄 **Restart khi nào:** Chỉ cần restart Claude Desktop nếu pull MCP Server code (rất hiếm).

---

## Liên hệ hỗ trợ

Nếu gặp vấn đề không giải quyết được:

1. Chạy `setup-test.bat` để kiểm tra môi trường
2. Chụp màn hình lỗi
3. Gửi kèm thông tin:
   - Phiên bản Windows
   - Phiên bản Node.js (`node --version`)
   - Phiên bản Git (`git --version`)
   - Nội dung lỗi

---

**Chúc bạn cài đặt thành công!** 🎉
