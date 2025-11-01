// التحقق من تسجيل دخول المشرف
function checkAdminAuth() {
    const loggedInUser = JSON.parse(sessionStorage.getItem('loggedInUser') || '{}');
    if (!loggedInUser.username || loggedInUser.type !== 'admin' || 
        Date.now() - loggedInUser.timestamp > 3600000) { // تسجيل الخروج بعد ساعة
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// التحقق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    if (!checkAdminAuth()) return;
});

// إدارة المجلات
let journals = [];

// عرض رسالة للمستخدم
function showMessage(text, type = 'success') {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

// جمع البيانات من النموذج
function collectFormData() {
    const titleAr = document.getElementById('title_ar').value.trim();
    if (!titleAr) {
        throw new Error('عنوان المجلة بالعربية مطلوب');
    }

    // إنشاء معرف فريد من العنوان العربي
    const id = titleAr
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]/g, '')
        .substring(0, 50);

    return {
        id,
        title_ar: titleAr,
        title_en: document.getElementById('title_en').value.trim(),
        faculty: document.getElementById('faculty').value.trim(),
        issn: document.getElementById('issn').value.trim(),
        description: document.getElementById('description').value.trim(),
        external_link: document.getElementById('external').value.trim(),
        logo: previewLogo.style.display !== 'none' ? previewLogo.src : ''
    };
}

// تحميل المجلات الحالية
async function loadJournals() {
    try {
        const response = await fetch('data/journals.json');
        if (!response.ok) {
            throw new Error('فشل تحميل البيانات');
        }
        journals = await response.json();
    } catch (error) {
        console.error('Error loading journals:', error);
        journals = [];
    }
}

// حفظ المجلات
async function saveJournals(updatedJournals) {
    try {
        // في بيئة حقيقية، هنا سيتم إرسال البيانات إلى الخادم
        // لأغراض العرض، سنقوم بمحاكاة عملية الحفظ
        journals = updatedJournals;
        localStorage.setItem('journals', JSON.stringify(journals));
        return true;
    } catch (error) {
        console.error('Error saving journals:', error);
        return false;
    }
}

// إضافة مجلة جديدة
async function saveJournal(event) {
    event.preventDefault();
    
    try {
        // جمع البيانات من النموذج
        const journalData = collectFormData();
        
        // تحميل المجلات الحالية
        await loadJournals();
        
        // التحقق من عدم تكرار المعرف
        if (journals.some(j => j.id === journalData.id)) {
            throw new Error('هذه المجلة موجودة بالفعل');
        }
        
        // إضافة المجلة الجديدة
        journals.push(journalData);
        
        // حفظ التغييرات
        await saveJournals(journals);
        
        // عرض رسالة نجاح
        showMessage('تم حفظ المجلة بنجاح!');
        
        // مسح النموذج
        form.reset();
        previewLogo.style.display = 'none';
        preview.style.display = 'none';
        
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// تهيئة الصفحة
document.addEventListener('DOMContentLoaded', () => {
    // إضافة معالج حدث الحفظ
    document.getElementById('saveBtn').addEventListener('click', saveJournal);
    
    // تحميل المجلات الحالية
    loadJournals();
});