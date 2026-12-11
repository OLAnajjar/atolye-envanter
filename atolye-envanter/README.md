# Atölye Parça ve Vida Envanter Takip Uygulaması

## 1. Proje Açıklaması
Bu proje, elektronik parçaları ve farklı boyutlardaki vidaları (M2, M3, M4 vb.) düzenli şekilde sınıflandırmak, adet takibi yapmak ve hangi parçanın o an hangi projede kullanıldığını yönetmek için geliştirilmiş bir web uygulamasıdır.

### Temel Özellikler
- **Parça ve Vida Ekleme:** Elektronik bileşenler ve vida boyutları kategori, adet ve saklama yeri bilgisiyle eklenebilir.
- **Çift Liste Yönetimi:** Parçalar **Kullanıma Müsait** ve **Projede Kullanılan** olmak üzere iki ayrı listede takip edilir.
- **"İşim Bitti" Akışı:** Projede kullanılan bir parçanın işi bittiğinde tek tıkla tekrar kullanıma müsait listesine geri döndürülür.
- **Kalıcı Veri (`LocalStorage`):** Girilen veriler tarayıcı hafızasında saklanır, sayfa yenilendiğinde kaybolmaz.
- **Proje Parça Karşılama Yüzdesi:** Planlanan yeni bir proje için gereken parça listesi girildiğinde, mevcut müsait envanterin bu ihtiyacın yüzde kaçını karşıladığı hesaplanır.

## 2. Kullanılan Teknolojiler
- **React (Vite)** – Bileşen tabanlı kullanıcı arayüzü ve durum (state) yönetimi
- **Tailwind CSS** – Hızlı ve duyarlı (responsive) arayüz tasarımı
- **JavaScript (ES6+)** – Filtreleme, envanter hesaplama ve listeler arası geçiş mantığı
- **LocalStorage API** – Tarayıcı tabanlı kalıcı veri saklama
- **Vercel / Netlify** – Canlı yayınlama (Deployment)

## 3. Kurulum ve Çalıştırma Adımları
Projeyi yerel bilgisayarınızda çalıştırmak için:

```bash
git clone https://github.com/OLAnajjar/atolye-envanter.git
cd atolye-envanter
npm install
npm run dev
```

## 4. Yapay Zeka Kullanım Süreci
Geliştirme sürecinde yapay zeka asistanından (Gemini) planlama, veri modeli, React bileşenleri, LocalStorage kaydı ve dokümantasyon aşamalarında yararlanılmıştır.

## 5. Ekran Görüntüsü
![Uygulama Ekran Görüntüsü](./screenshot.png)

## 6. Canlı Demo
- Canlı Uygulama Linki: https://atolye-envanter.vercel.app/