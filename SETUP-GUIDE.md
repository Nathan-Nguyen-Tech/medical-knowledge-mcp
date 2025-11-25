# Hướng dẫn Setup chi tiết

## Vấn đề: setup.bat chỉ nháy lên rồi tắt

Nếu bạn gặp vấn đề này, hãy làm theo các bước sau:

### Bước 1: Chạy setup-test.bat để kiểm tra

1. Double-click file `setup-test.bat`
2. Xem kết quả để biết thiếu gì

### Bước 2: Chọn phương án phù hợp

#### Phương án A: Cài Git trước (KHUYẾN NGHỊ - Dễ nhất)

1. **Cài Git:**
   - Tải Git từ: https://git-scm.com/download/win
   - Cài đặt với các options mặc định
   - Restart Command Prompt (nếu đang mở)

2. **Chạy setup-simple.bat:**
   ```bash
   setup-simple.bat
   ```

3. **Làm theo hướng dẫn hiện ra**

#### Phương án B: Tải repositories thủ công (Không cần Git)

1. **Tải Knowledge Base:**
   - Vào: https://github.com/Nathan-Nguyen-Tech/MD-Knowledge-Base
   - Click "Code" > "Download ZIP"
   - Giải nén vào: `C:\Users\<YourName>\MD Knowledge Base\MD-Knowledge-Base`

2. **Tải MCP Server:**
   - Vào: https://github.com/Nathan-Nguyen-Tech/medical-knowledge-mcp
   - Click "Code" > "Download ZIP"
   - Giải nén vào: `C:\Users\<YourName>\MD Knowledge Base\medical-knowledge-mcp`

3. **Cài đặt thủ công:**

   Mở Command Prompt trong folder `medical-knowledge-mcp`:

   ```bash
   cd "C:\Users\<YourName>\MD Knowledge Base\medical-knowledge-mcp"

   npm install

   npm run build
   ```

4. **Tạo config file:**

   Tạo file `claude_desktop_config.json` với nội dung:

   ```json
   {
     "mcpServers": {
       "medical-knowledge": {
         "command": "node",
         "args": [
           "C:\\Users\\<YourName>\\MD Knowledge Base\\medical-knowledge-mcp\\build\\index.js"
         ],
         "env": {
           "KNOWLEDGE_BASE_PATH": "C:\\Users\\<YourName>\\MD Knowledge Base\\MD-Knowledge-Base"
         }
       }
     }
   }
   ```

   **Lưu ý:** Thay `<YourName>` bằng tên user thật của bạn

5. **Copy config vào Claude Desktop:**

   ```bash
   copy claude_desktop_config.json "%APPDATA%\Claude\claude_desktop_config.json"
   ```

6. **Restart Claude Desktop**

#### Phương án C: Debug setup.bat

1. **Chạy từ Command Prompt:**

   ```bash
   # Mở Command Prompt (Win + R, gõ cmd)
   cd "path\to\folder\chứa\setup.bat"
   setup.bat
   ```

   Bạn sẽ thấy được lỗi gì.

2. **Các lỗi thường gặp:**

   **Lỗi: "PowerShell execution policy" hoặc "running scripts is disabled"**

   Setup.bat đã được cải tiến để tránh lỗi này (dùng bitsadmin thay vì PowerShell).

   Nhưng nếu vẫn gặp lỗi, có 3 cách fix:

   **Cách 1: Fix nhanh (Không cần Admin)**
   ```powershell
   # Mở PowerShell (không cần Admin)
   Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force
   ```

   **Cách 2: Fix tạm thời**
   ```powershell
   # Mở PowerShell as Administrator
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   ```
   Sau đó chạy setup.bat từ cửa sổ PowerShell đó.

   **Cách 3: Dùng setup-simple.bat**
   - Cài Git thủ công từ https://git-scm.com/download/win
   - Chạy setup-simple.bat (không cần PowerShell download)

   **Lỗi: "Node.js not found"**
   - Cài Node.js từ: https://nodejs.org/
   - Chọn LTS version
   - Restart Command Prompt

   **Lỗi: "Cannot download Git"**
   - Kiểm tra internet connection
   - Dùng Phương án A hoặc B thay thế

### Bước 3: Verify Setup

Sau khi setup xong:

1. Mở Claude Desktop
2. Tìm icon MCP (🔌) ở góc dưới phải
3. Thử hỏi: "How many files in knowledge base?"
4. Nếu thấy câu trả lời → SUCCESS! ✅

### Troubleshooting

**Q: Setup xong nhưng không thấy MCP icon?**
- Kiểm tra file config đã copy đúng chưa: `%APPDATA%\Claude\claude_desktop_config.json`
- Restart Claude Desktop (quit hoàn toàn, không chỉ tắt cửa sổ)

**Q: Có MCP icon nhưng không có tools?**
- Kiểm tra đường dẫn trong config file có đúng không
- Kiểm tra file `build/index.js` có tồn tại không
- Chạy lại `npm run build` trong folder MCP server

**Q: Muốn update knowledge base sau này?**
- Trong Claude Desktop, hỏi: "Pull latest updates"
- Hoặc "Sync repositories"

## Liên hệ

Nếu vẫn gặp vấn đề, vui lòng:
- Chạy `setup-test.bat` và gửi kết quả
- Hoặc chạy `setup.bat` từ Command Prompt và gửi error message
