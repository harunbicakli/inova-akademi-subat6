# Konu Import Süreci Todo List

## 1. Excel Başlık Alternatifleri
- **Ders Adı (Zorunlu Değil)**
  - Olası başlıklar: ders, ders adi, DERS, lesson, LessonName, name, vb.
- **Konu Adı (Zorunlu)**
  - Olası başlıklar: konu, konu adi, KONU, topic, TopicName, name, vb.
- **Konu Kodu (Zorunlu Değil)**
  - Olası başlıklar: kod, code, KONU KODU, topic_code, vb.
- **Sınıf (Zorunlu Değil)**
  - Olası başlıklar: sinif, sınıf, SINIF, grade, class, vb.

## 2. Import Sayfası Oluşturma
1. Route tanımı: `admin/topics/import`
2. Controller: `TopicController@importForm` ve `TopicController@import`
3. View: `resources/js/Pages/Admin/Topics/Import.jsx`
4. Excel yükleme formu
   - Sadece .xlsx, .xls uzantılı dosyalara izin ver
   - Drag & drop desteği
   - Örnek şablon indirme butonu

## 3. Excel Okuma ve Analiz Süreci
1. Excel dosyasını oku
2. Başlıkları analiz et ve eşleştir
   - Her sütun için olası başlık alternatiflerini kontrol et
   - Hangi sütunun hangi alana karşılık geldiğini belirle
3. Verileri geçici bir collection'da tut

## 4. Ders Eşleştirme Süreci
1. Ders adı sütunu varsa:
   - Exceldeki ders adlarını grupla (Türkçe, Matematik vb.)
   - Her grup için sistemdeki derslerle eşleştirme yap
   - Kullanıcıya her grup için ders seçtir
2. Ders adı sütunu yoksa:
   - Tüm satırlar için tek bir ders seçtir

## 5. Sınıf Belirleme Süreci
1. Sınıf sütunu varsa:
   - Değerleri kontrol et (9-12 arası)
   - Geçerli değerleri direkt kullan
2. Sınıf sütunu yoksa:
   - Tüm satırlar için tek bir sınıf seçtir

## 6. Konu Kodu İşlemleri
1. Konu kodu sütunu varsa:
   - Var olan kodları kullan
2. Konu kodu sütunu yoksa:
   - Her satır için 6 haneli unique random kod üret
   - Veritabanında var olan kodları kontrol et

## 7. Import İşlemi
1. Kullanıcıya son onay ekranı göster:
   - Kaç satır import edilecek
   - Hangi derse aktarılacak
   - Hangi sınıfa aktarılacak
2. Onay sonrası:
   - Topic::boot() metodundaki otomatik order numarası atamasını kullan
   - Batch insert yap
   - Hataları logla
   - Sonucu raporla

## 8. Validation Kuralları
1. Excel dosyası:
   - Sadece .xlsx, .xls uzantılı
   - Maximum boyut kontrolü
2. Zorunlu alanlar:
   - Konu adı her satırda olmalı
3. Sınıf değerleri:
   - Varsa 9-12 arası olmalı

## 9. Hata Yönetimi
1. Excel okuma hataları
2. Validation hataları
3. Import sırasındaki hatalar
4. Kullanıcı dostu hata mesajları

## 10. Güvenlik Önlemleri
1. Dosya uzantısı kontrolü
2. Dosya boyutu kontrolü
3. Zararlı içerik kontrolü
4. Yetkilendirme kontrolü

## 11. Performans Optimizasyonu
1. Batch insert kullan
2. Gereksiz DB sorgularını minimize et
3. Büyük dosyalar için queue kullan
4. Memory kullanımını optimize et 