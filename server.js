const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise'); // <-- Import mysql2

const app = express();
const PORT = 3000;

// --- Database Connection ---
// TODO: Replace these with your actual database credentials.
// For better security, use environment variables in a real application.
const dbConfig = {
  host: 'localhost',
  user: 'hichem780',       // <-- Replace with your DB user
  password: 'hichem4320', // <-- Replace with your DB password
  database: 'sys'      // <-- Changed to use the 'sys' database as requested
};

const pool = mysql.createPool(dbConfig);

// Middleware
app.use(cors()); // للسماح بالطلبات من الواجهة الأمامية
app.use(express.json({ limit: '10mb' })); // زيادة الحد الأقصى للسماح بالصور المضمنة

// --- API Endpoints ---

// GET /api/journals - لجلب كل المجلات من قاعدة البيانات
app.get('/api/journals', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM journals ORDER BY created_at DESC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching journals from database:', error);
    res.status(500).json({ message: 'Server error while fetching journals.' });
  }
});

// POST /api/journals - لحفظ مجلة جديدة في قاعدة البيانات
app.post('/api/journals', async (req, res) => {
  try {
    const newJournal = req.body;

    // تحقق بسيط من البيانات
    if (!newJournal || !newJournal.id || !newJournal.title_ar) {
      return res.status(400).json({ message: 'بيانات المجلة غير مكتملة. معرف المجلة والعنوان العربي حقول إلزامية.' });
    }
    
    // استخدام استعلام معلم (parameterized query) للحماية من SQL Injection
    const query = 'INSERT INTO journals (id, title_ar, title_en, faculty, issn, description, external_link, logo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    const values = [newJournal.id, newJournal.title_ar, newJournal.title_en, newJournal.faculty, newJournal.issn, newJournal.description, newJournal.external_link, newJournal.logo];
    
    await pool.query(query, values);

    res.status(201).json({ message: 'تم حفظ المجلة بنجاح!', journal: newJournal });
  } catch (error) {
    console.error('Error saving journal:', error);
    // Handle duplicate entry error for primary key
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'هذا المعرف (ID) للمجلة مستخدم بالفعل.' });
    }
    res.status(500).json({ message: 'حدث خطأ في الخادم أثناء حفظ المجلة.' });
  }
});

// DELETE /api/journals/:id - لحذف مجلة
app.delete('/api/journals/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ message: 'معرف المجلة مطلوب.' });
    }

    const query = 'DELETE FROM journals WHERE id = ?';
    const [result] = await pool.query(query, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'المجلة غير موجودة.' });
    }

    res.json({ message: 'تم حذف المجلة بنجاح!' });
  } catch (error) {
    console.error('Error deleting journal:', error);
    res.status(500).json({ message: 'حدث خطأ في الخادم أثناء حذف المجلة.' });
  }
});

// تشغيل الخادم
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log('API endpoints:');
  console.log(`  GET http://localhost:${PORT}/api/journals`);
  console.log(`  POST http://localhost:${PORT}/api/journals`);
  console.log(`  DELETE http://localhost:${PORT}/api/journals/:id`);
});