# FMT (Format) Dosya Yapısı ve Analizi

## 1. FMT Dosya Yapısı

### 1.1 Genel Format
FMT dosyası, optik formun yapısını tanımlayan bir şablon dosyasıdır. Her satır aşağıdaki formatta olur:
```
y_baslangic=y_bitis=x_baslangic=x_bitis=Konum=Yon=Karakterler=Format=alan_adi=
```

### 1.2 Örnek FMT ve Detaylı Analiz
```
62=47=04=D=*= =                                         # Kağıt boyutu tanımı
11=20=34=44=K=D=0123456789=X2=tc_no=                   # TC Kimlik (11 karakter)
23=23=15=19=K=Y=ABCDE=X2=kitapcik=                     # Kitapçık (1 karakter)
23=62=22=26=K=Y=ABCDE=X2=ders=                         # 1. Ders (40 karakter)
23=62=28=32=K=Y=ABCDE=X2=ders=                         # 2. Ders (40 karakter)
23=62=34=38=K=Y=ABCDE=X2=ders=                         # 3. Ders (40 karakter)
23=62=40=44=K=Y=ABCDE=X2=ders=                         # 4. Ders (40 karakter)
34=62=02=19=K=D=ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ=X2=ad_soyad= # Ad Soyad (18 karakter)
```

### 1.3 Level (D/Y) Analizi

#### D (Dikey) Level:
- X koordinatları karakter sayısını belirler
- Karakter sayısı = x_bitis - x_baslangic + 1
- Y koordinatları veri seti uzunluğunu belirler
- Örnekler:
  * TC No: 44 - 34 + 1 = 11 karakter
  * Ad Soyad: 19 - 02 + 1 = 18 karakter

#### Y (Yatay) Level:
- Her zaman tek karakter işaretlenir
- X koordinatları önemsizdir
- Y koordinatları alan yüksekliğini belirler
- Örnekler:
  * Kitapçık: Y olduğu için 1 karakter
  * Ders Cevapları: Her ders için 40 karakter (y_bitis - y_baslangic + 1)

## 2. TXT Dosya Yapısı

### 2.1 Genel Format
```
[TC NO][KİTAPÇIK][DERS1][DERS2][DERS3][DERS4][AD SOYAD]
```

### 2.2 Alan Uzunlukları
- TC NO: 11 karakter (1-11)
- KİTAPÇIK: 1 karakter (12)
- DERS1: 40 karakter (13-52)
- DERS2: 40 karakter (53-92)
- DERS3: 40 karakter (93-132)
- DERS4: 40 karakter (133-172)
- AD SOYAD: 18 karakter (173-190)

### 2.3 Örnek TXT Satırı (Boşluklar noktalar ile gösterilmiştir)
```
10123456789AEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAEDCBAFURKAN.MECLİS.....
|--TC NO--||K||----------------DERS1----------------||----------------DERS2----------------||----------------DERS3----------------||----------------DERS4----------------||------AD SOYAD------|
1         11|12|13                                 52|53                                 92|93                                132|133                               172|173                190|
```

## 3. Önemli Noktalar

### 3.1 Level Özellikleri
1. **D (Dikey) Level**
   - Karakter sayısı X koordinatlarına göre hesaplanır
   - Formül: x_bitis - x_baslangic + 1
   - Örnek: TC No için 44 - 34 + 1 = 11 karakter

2. **Y (Yatay) Level**
   - Her zaman tek karakter işaretlenir
   - Alan yüksekliği Y koordinatlarına göre hesaplanır
   - Formül: y_bitis - y_baslangic + 1
   - Örnek: Ders alanları için 62 - 23 + 1 = 40 satır

### 3.2 TXT Dosya Özellikleri
1. **Format Kuralları**
   - Her satır aynı uzunlukta olmalı (190 karakter)
   - Boşluklar karakter olarak sayılır
   - Her satır bir öğrencinin tüm verilerini içerir
   - Veriler sıralı ve sabit pozisyonlarda olmalı

2. **Karakter Tipleri**
   - Sayısal: TC No için (0-9)
   - Alfabetik: Ad Soyad için (Türkçe karakterler dahil)
   - Seçenek: Kitapçık ve dersler için (A-E)

### 3.3 Programlama Notları
```php
// D Level için karakter sayısı
$karakterSayisi = $x_bitis - $x_baslangic + 1;

// Y Level için
$karakterSayisi = 1; // Her zaman tek karakter

// Alan yüksekliği hesaplama
$alanYuksekligi = $y_bitis - $y_baslangic + 1;
``` 