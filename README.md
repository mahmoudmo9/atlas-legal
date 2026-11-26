# اطلس مدارک حقوق و وکالت بین‌المللی

وب‌اپ تک‌صفحه‌ای (React + Vite + Tailwind)، فارسی و راست‌به‌چپ. ۱۵ حوزه و ۲۹ مدرک یا مسیر:
صلاحیت وکالت (SQE انگلستان، نیویورک، NCA کانادا، هنگ‌کنگ، ایرلند)، داوری و میانجی‌گری، قرارداد و تجارت بین‌الملل،
حاکمیت شرکتی، مالیات بین‌الملل، مالکیت فکری، حریم خصوصی، تحریم، حقوق کیفری بین‌المللی و زبان حقوقی —
با هزینه، سایت نهاد، منابع مطالعه و وضعیت دسترسی از ایران.

انتخاب‌های شما در مرورگر (`localStorage`) ذخیره می‌شود و جایی ارسال نمی‌شود.

## اجرا

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # خروجی در dist
npm run preview
```

نیازمند Node.js 18 به بالا.

## استقرار روی GitHub Pages

1. پروژه را روی شاخه `main` یک مخزن GitHub بگذارید.
2. Settings → Pages → Source: **GitHub Actions**.
3. با هر push به `main`، workflow در `.github/workflows/deploy.yml` می‌سازد و منتشر می‌کند.

مسیرها نسبی‌اند (`base: "./"`)، پس نام مخزن مهم نیست. Netlify و Vercel: Build command برابر `npm run build` و Publish directory برابر `dist`.

## ساختار

```
src/
  main.jsx
  App.jsx
  storage.js              window.storage روی localStorage
  atlases/LegalAtlas.jsx  داده‌ها (D، STUDY، SRC) بالای فایل و قابل ویرایش
```

## هشدار

هزینه‌ها و وضعیت دسترسی از ایران ✓ یا ⚠ علامت خورده‌اند: ✓ یعنی از صفحه رسمی خوانده شده، ⚠ یعنی تخمینی.
از ۸ سپتامبر ۲۰۲۶ Pearson VUE آزمون برای ساکنان ایران را متوقف کرده است. پیش از هر پرداخت، سایت رسمی نهاد را ببینید.
