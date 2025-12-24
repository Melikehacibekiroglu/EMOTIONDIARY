# EmotionDiary

EmotionDiary, kullanıcıların ruh hallerini takip etmelerine, duyguları üzerine düşünmelerine ve yapay zeka destekli empatik geri bildirimler almalarına yardımcı olmak için tasarlanmış web tabanlı bir duygusal günlük uygulamasıdır.

## Durum

🚧 **Geliştirilme Aşamasında** - Bu proje şu anda aktif olarak geliştirilmektedir ve henüz yayında değildir.

## Özellikler

- **Duygu Takibi**: Günlük ruh hallerini emojiler ve detaylı açıklamalarla kaydetme.
- **Yapay Zeka Desteği**: Gemini destekli yapay zeka arkadaşından empatik ve duruma uygun geri bildirimler alma.
- **İstatistikler**: Etkileşimli grafiklerle zaman içindeki duygu değişimlerini görselleştirme.
- **Güvenli**: Kullanıcı verileri JWT kimlik doğrulaması ile korunur.

## Kurulum Talimatları

### Gereksinimler

- .NET 8.0 SDK
- SQL Server (LocalDB veya Docker instance)
- Node.js (Gelecekteki frontend araçları için, şu an için vanilla JS yeterli)

### Konfigürasyon

Bu proje, güvenlik nedeniyle kaynak koduna dahil edilmeyen hassas yapılandırmalar (API anahtarları, Veritabanı bağlantı dizeleri) gerektirir.

1.  **Backend Konfigürasyonu**:
    - `src/EmotionDiary.API` dizinine gidin.
    - Genel yapılandırma şablonu `appsettings.Example.json` dosyasında mevcuttur.
    - `appsettings.json` (veya yerel geliştirme için `appsettings.Development.json`) adında yeni bir dosya oluşturun.
    - `appsettings.Example.json` içeriğini bu yeni dosyaya kopyalayın.
    - Aşağıdaki alanları kendi gerçek değerlerinizle doldurun:
        - `ConnectionStrings:DefaultConnection`
        - `JwtSettings:SecretKey`
        - `Gemini:ApiKey`

2.  **Ortam Değişkenleri (Opsiyonel)**:
    - Konteyner ortamında çalıştırılacaksa referans olması amacıyla ana dizinde bir `.env.example` dosyası bulunmaktadır.

### Uygulamayı Çalıştırma

1.  Terminali `src/EmotionDiary.API` dizininde açın.
2.  Uygulamayı çalıştırın:
    ```bash
    dotnet run
    ```
3.  API başlayacaktır (genellikle http://localhost:5032 veya benzeri bir adreste).
4.  Uygulamayı kullanmak için tarayıcınızda `frontend/index.html` (veya giriş yaptıktan sonra `dashboard.html`) sayfasını açın.

## Proje Yapısı

- `src/EmotionDiary.API`: .NET Core Backend API.
- `frontend`: Vanilla HTML/CSS/JS Frontend.

## Gizlilik Notu

Bu depo gerçek API anahtarları veya sırlar (secrets) içermez. Tüm gizli anahtar yönetimi, git tarafından yoksayılan (.gitignore) yerel yapılandırma dosyaları üzerinden yapılır.
