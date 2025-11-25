# Build Windows Installer

Hướng dẫn build installer cho Medical Knowledge MCP Server.

---

## Yêu cầu

### 1. Inno Setup

Tải và cài đặt Inno Setup:
- Website: https://jrsoftware.org/isinfo.php
- Version: 6.x trở lên
- File: `innosetup-6.x.x.exe`

**Cài đặt:**
1. Tải file installer từ website
2. Chạy installer
3. Chấp nhận tất cả options mặc định
4. Hoàn tất cài đặt

### 2. Icon File (Optional)

Nếu muốn custom icon:
1. Tạo file icon (.ico) 256x256 pixels
2. Đặt vào: `installer/resources/icon.ico`

Nếu không có, installer sẽ dùng icon mặc định.

---

## Build Installer

### Cách 1: Dùng Inno Setup GUI (Dễ nhất)

1. **Mở Inno Setup Compiler**
   - Start Menu → Inno Setup → Inno Setup Compiler

2. **Mở script file**
   - File → Open → Chọn `installer/installer-script.iss`

3. **Build**
   - Build → Compile (hoặc nhấn Ctrl+F9)

4. **Đợi build hoàn tất**
   - Quá trình build mất khoảng 30-60 giây

5. **Kết quả**
   - File installer: `output/MedicalKnowledgeMCP-Setup-1.2.0.exe`

### Cách 2: Dùng Command Line

Mở Command Prompt và chạy:

```bash
cd "d:\Compass_Coding\MD Knowledge Base\medical-knowledge-mcp"

"C:\Program Files (x86)\Inno Setup 6\ISCC.exe" installer\installer-script.iss
```

Hoặc nếu đã add Inno Setup vào PATH:

```bash
cd "d:\Compass_Coding\MD Knowledge Base\medical-knowledge-mcp"
iscc installer\installer-script.iss
```

### Cách 3: Dùng PowerShell script

Chạy:

```powershell
cd "d:\Compass_Coding\MD Knowledge Base\medical-knowledge-mcp"
.\installer\build-installer.ps1
```

---

## Kết quả

Sau khi build xong:

```
output/
└── MedicalKnowledgeMCP-Setup-1.2.0.exe  (~60MB)
```

Installer này:
- ✅ Tự động cài Node.js (nếu chưa có)
- ✅ Tự động cài Git (nếu chưa có)
- ✅ Clone 2 repositories
- ✅ npm install + build
- ✅ Cấu hình Claude Desktop
- ✅ Tạo shortcuts
- ✅ Có uninstaller

---

## Test Installer

### Test trên máy clean:

1. **Tạo Windows VM** (hoặc dùng máy test)
   - Windows 10/11
   - Không cài Node.js
   - Không cài Git

2. **Copy installer** vào VM

3. **Chạy installer**
   ```
   MedicalKnowledgeMCP-Setup-1.2.0.exe
   ```

4. **Verify installation:**
   - Check Node.js: `node --version`
   - Check Git: `git --version`
   - Check folders: `%APPDATA%\MD Knowledge Base`
   - Check Claude config: `%APPDATA%\Claude\claude_desktop_config.json`

5. **Test với Claude Desktop:**
   - Restart Claude Desktop
   - Tìm MCP icon (🔌)
   - Hỏi: "How many files in knowledge base?"

---

## Troubleshooting Build

### Lỗi: "Cannot find compiler"

**Nguyên nhân:** Inno Setup chưa cài đặt

**Giải pháp:**
- Cài Inno Setup từ https://jrsoftware.org/isinfo.php

### Lỗi: "Cannot find icon.ico"

**Nguyên nhân:** Thiếu icon file

**Giải pháp:**

**Option 1:** Tạo icon file
```
installer/resources/icon.ico
```

**Option 2:** Comment dòng này trong `installer-script.iss`:
```iss
;SetupIconFile=resources\icon.ico
```

### Lỗi: "Cannot find license.txt"

**Nguyên nhân:** Thiếu license file

**Giải pháp:** License file đã được tạo tại:
```
installer/resources/license.txt
```

Verify file tồn tại.

### Build thành công nhưng installer fail

**Tin tốt:** Installer v1.2.0 có detailed error messages!

**Khi installer chạy, nó sẽ hiển thị:**
- Console windows cho git clone, npm install, npm build
- Error messages cụ thể với exit codes
- Possible causes cho mỗi lỗi

**Các lỗi phổ biến:**

**1. Git clone fails:**
- Check internet connection
- Test: `git clone https://github.com/Nathan-Nguyen-Tech/medical-knowledge-mcp.git`
- Check firewall blocking git
- Check GitHub access

**2. npm install fails:**
- Test: `npm --version` (check npm is in PATH)
- Test: `npm install` trong project directory
- Check internet connection
- Check npm registry: `npm config get registry`

**3. npm run build fails:**
- Check npm install đã thành công chưa
- Test: `npm run build` manually
- Check for TypeScript errors
- Check console output in installer

**4. "Failed to setup MCP Server":**
- Xem console output (installer hiện windows)
- Check error message boxes với detailed info
- Verify all paths exist
- Check disk space

---

## Customize Installer

### Thay đổi version:

Edit `installer/installer-script.iss`:

```iss
#define MyAppVersion "1.2.0"  ; <-- Thay đổi ở đây
```

### Thay đổi repository URLs:

Edit các dòng clone trong `installer-script.iss`:

```pascal
Exec('git', 'clone https://github.com/YOUR-USERNAME/MD-Knowledge-Base.git ...', ...)
Exec('git', 'clone https://github.com/YOUR-USERNAME/medical-knowledge-mcp.git ...', ...)
```

### Thay đổi Node.js version:

Edit function `InstallNodeJS` trong `installer-script.iss`:

```pascal
'-Uri ''https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi'' '
                            ^^^^^^^^^^^  ; <-- Thay đổi version
```

### Thay đổi Git version:

Edit function `InstallGit` trong `installer-script.iss`:

```pascal
'-Uri ''https://github.com/git-for-windows/git/releases/download/v2.47.1.windows.1/Git-2.47.1-64-bit.exe'' '
                                                                    ^^^^^^^^^^^  ; <-- Thay đổi version
```

---

## Distribution

### Tên file khuyến nghị:

```
MedicalKnowledgeMCP-Setup-1.2.0.exe
```

### Upload lên GitHub Release:

1. Tag version:
   ```bash
   git tag v1.2.0
   git push origin v1.2.0
   ```

2. Tạo GitHub Release:
   - Vào GitHub → Releases → New Release
   - Tag: v1.2.0
   - Title: Medical Knowledge MCP Server v1.2.0
   - Upload file: `MedicalKnowledgeMCP-Setup-1.2.0.exe`

3. Add release notes:
   ```markdown
   ## What's New in v1.2.0

   - 🚀 One-click installer for Windows
   - ✅ Auto-installs Node.js and Git
   - 📦 Includes all dependencies
   - 🔧 Auto-configures Claude Desktop

   ## Download

   **Windows Installer:**
   [MedicalKnowledgeMCP-Setup-1.2.0.exe](link)

   ## Requirements

   - Windows 10/11
   - Internet connection
   - Claude Desktop

   ## Installation

   1. Download the installer
   2. Run MedicalKnowledgeMCP-Setup-1.2.0.exe
   3. Follow the wizard
   4. Restart Claude Desktop

   That's it! 🎉
   ```

### Checksum (Optional):

Tạo SHA256 checksum:

```powershell
Get-FileHash MedicalKnowledgeMCP-Setup-1.2.0.exe -Algorithm SHA256
```

Add vào release notes:

```
SHA256: abc123def456...
```

---

## Advanced: Sign the Installer (Optional)

Để installer không bị Windows Defender cảnh báo:

### Yêu cầu:
- Code Signing Certificate (từ DigiCert, Sectigo, etc.)
- Cost: ~$200-400/year

### Sign installer:

```bash
signtool sign /f "certificate.pfx" /p "password" /tr http://timestamp.digicert.com /td SHA256 /fd SHA256 "MedicalKnowledgeMCP-Setup-1.2.0.exe"
```

---

## CI/CD Auto-build (Advanced)

### GitHub Actions:

Tạo `.github/workflows/build-installer.yml`:

```yaml
name: Build Installer

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: windows-latest

    steps:
    - uses: actions/checkout@v3

    - name: Install Inno Setup
      run: choco install innosetup -y

    - name: Build Installer
      run: iscc installer\installer-script.iss

    - name: Upload Release
      uses: softprops/action-gh-release@v1
      with:
        files: output/MedicalKnowledgeMCP-Setup-*.exe
```

---

## Support

Nếu gặp vấn đề khi build:

1. Check Inno Setup đã cài đúng chưa
2. Check tất cả files cần thiết có đủ không
3. Test build với một script đơn giản trước
4. Check Inno Setup logs

---

**Happy Building!** 🚀
