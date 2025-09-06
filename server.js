// server.js (ESM version)
import express from "express";
import multer from "multer";
import fs from "fs";
import fsp from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8000;

const PUBLIC_DIR = path.join(__dirname, "public");
const UPLOAD_DIR = path.join(__dirname, "uploads");
const TMP_DIR = path.join(__dirname, "tmp");

await fsp.mkdir(UPLOAD_DIR, { recursive: true });
await fsp.mkdir(TMP_DIR, { recursive: true });

// เสิร์ฟไฟล์หน้าเว็บและไฟล์อัปโหลด
app.use(express.static(PUBLIC_DIR));
app.use("/uploads", express.static(UPLOAD_DIR));

// เก็บไฟล์ชั่วคราวก่อนค่อยย้ายเป็น Book1.xlsx
const upload = multer({ dest: TMP_DIR });

app.post("/upload", upload.single("xlsx"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ ok: false, message: "ไม่พบไฟล์อัปโหลด" });
    }

    // ลบไฟล์ .xlsx เก่าใน /uploads
    const files = await fsp.readdir(UPLOAD_DIR);
    await Promise.all(
      files
        .filter((f) => f.toLowerCase().endsWith(".xlsx"))
        .map((f) => fsp.unlink(path.join(UPLOAD_DIR, f)))
    );

    // ย้ายไฟล์ใหม่มาเป็น Book1.xlsx
    const target = path.join(UPLOAD_DIR, "Book1.xlsx");
    await fsp.rename(req.file.path, target);

    return res.json({
      ok: true,
      message: "อัปโหลดสำเร็จและแทนที่ไฟล์เดิมแล้ว",
      path: "/uploads/Book1.xlsx",
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ ok: false, message: "อัปโหลดล้มเหลว" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
