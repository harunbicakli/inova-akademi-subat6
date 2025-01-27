# Sınıf Ödevleri - Öğrenci Modülü

## Genel Bakış
Bu modül, öğrencilerin sınıf ödevlerini görüntülemesi, cevaplaması ve dosya/link ekleyebilmesi için gerekli fonksiyonları içerir.

## Veritabanı Tabloları
- `classroom_homework_answers`
- `classroom_homework_answer_attachments`

## Frontend Komponentleri
1. `StudentHomeworksTab.jsx`
   - Ödev listesi
   - Teslim tarihi ve durum göstergeleri
   - Filtreleme ve arama

2. `HomeworkAnswerForm.jsx`
   - Cevap yazma alanı
   - Dosya/link ekleme
   - Teslim etme işlemi

3. `StudentHomeworkShow.jsx`
   - Ödev detayları
   - Varsa önceki cevap
   - Değerlendirme ve puan

## API Endpoints
```php
Route::prefix('student/homeworks')
    ->name('student.homeworks.')
    ->middleware(['auth', 'role:student'])
    ->group(function () {
        Route::get('/', 'index');
        Route::get('/{homework}', 'show');
        Route::post('/{homework}/answer', 'submitAnswer');
        Route::put('/{homework}/answer/{answer}', 'updateAnswer');
        Route::delete('/answer/attachments/{attachment}', 'deleteAnswerAttachment');
    });
```

## Dosya İşlemleri
- Maksimum dosya boyutu: 10MB
- Desteklenen formatlar:
  - Resimler (jpeg, png, gif)
  - PDF
  - Word (doc, docx)
  - Excel (xls, xlsx)
  - PowerPoint (ppt, pptx)
  - Zip/Rar arşivleri

## Güvenlik
- Sadece kendi sınıfındaki ödevlere erişim
- Teslim tarihi kontrolü
- Dosya güvenliği kontrolleri 