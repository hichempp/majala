// وظائف إدارة المجلات
let journals = [];

// تحميل البيانات الحالية
async function loadJournals() {
    try {
        const response = await fetch('../data/journals.json');
        journals = await response.json();
        return journals;
    } catch (error) {
        console.error('Error loading journals:', error);
        return [];
    }
}

// حفظ المجلات
async function saveJournals(data) {
    try {
        // في بيئة حقيقية، هنا سيتم إرسال البيانات إلى الخادم
        // نحن هنا نقوم فقط بتحديث المتغير المحلي
        journals = data;
        return true;
    } catch (error) {
        console.error('Error saving journals:', error);
        return false;
    }
}

// إضافة مجلة جديدة
async function addJournal(journalData) {
    const currentJournals = await loadJournals();
    
    // تأكد من عدم تكرار المعرف
    if (currentJournals.some(j => j.id === journalData.id)) {
        throw new Error('هذا المعرف مستخدم بالفعل');
    }
    
    // إضافة المجلة الجديدة
    currentJournals.push(journalData);
    
    // حفظ التغييرات
    await saveJournals(currentJournals);
    
    // تحديث الصفحة الرئيسية
    await updateMainPage();
    
    return true;
}

// تحديث الصفحة الرئيسية
async function updateMainPage() {
    try {
        const journals = await loadJournals();
        // تحديث عرض المجلات في الصفحة الرئيسية
        const journalsContainer = document.querySelector('.journals-grid');
        if (journalsContainer) {
            journalsContainer.innerHTML = journals.map(journal => `
                <article class="journal-card">
                    ${journal.logo ? `<img src="${journal.logo}" alt="${journal.title_ar}" class="journal-logo">` : ''}
                    <div class="journal-info">
                        <h3>${journal.title_ar}</h3>
                        <p class="journal-title-en">${journal.title_en}</p>
                        <p class="journal-faculty">${journal.faculty}</p>
                        ${journal.issn ? `<p class="journal-issn">${journal.issn}</p>` : ''}
                        <p class="journal-description">${journal.description}</p>
                        ${journal.external_link ? `<a href="${journal.external_link}" class="journal-link" target="_blank">زيارة موقع المجلة</a>` : ''}
                    </div>
                </article>
            `).join('');
        }
    } catch (error) {
        console.error('Error updating main page:', error);
    }
}