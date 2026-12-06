# دليل التشغيل والتطوير على Windows (بلا مشاكل صلاحيات)

## 1. التنزيل الصحيح على Windows
لتجنب أي مشاكل في الصلاحيات أو طول المسارات على Windows، **لا تضع المشروع داخل `C:\Program Files` أو `OneDrive` أو `Desktop` المحمي**، بل نزّله في مجلد عادي مثل `C:\Projects`:

```powershell
git config --global core.longpaths true
mkdir C:\Projects
cd C:\Projects
git clone https://github.com/nawafhajibrahim-bit/new-api-arabic.git
cd new-api-arabic
```

> **إذا ظهر خطأ صلاحيات في مجلد نزلته سابقاً على Windows:**
> شغّل هذا الأمر في PowerShell داخل المجلد أو انسخه إلى `C:\Projects\new-api-arabic`:
> ```powershell
> attrib -R /S /D *.*
> ```

---

## 2. التشغيل بضغطة واحدة
1. تأكد من فتح **Docker Desktop** على Windows.
2. اضغط مرتين على ملف **`start-windows.bat`** (أو شغّل `docker compose up -d --build` لأول مرة).
3. سيفتح المتصفح تلقائياً على `http://localhost:3000`.

---

## 3. التعديل عبر أي وكيل ذكاء اصطناعي (Cursor / Claude Code / Antigravity / Codex)
* افتح مجلد `C:\Projects\new-api-arabic` مباشرة في المحرر أو الوكيل.
* تمت إزالة جميع قيود وبوابات المستودع الأصلي المعقدة (`AGENTS.md` الصارم و`.agents/` و`.github/workflows/`)، ووضع دليل واضح في `AGENTS.md` يتيح لأي وكيل التعديل بحرية وسلاسة.
* بعد أي تعديل في الكود (الواجهة `web/` أو الخادم Go)، اضغط مرتين على **`rebuild-windows.bat`** لتطبيق التعديلات فوراً.
