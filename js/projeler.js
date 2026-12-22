/* Proje verisi. Yeni proje eklemek için buraya bir kayıt eklemek yeterli:
   girişteki soy ağacı ve detay kartları bu listeden çizilir.

   pafta : kartın basılacağı bölüm ("sistemler" | "projeler"); boşsa kart çizilmez
   agac  : girişteki kutu; boşsa ağaçta görünmez
           uses → index.html'deki hammadde kutularının data-id'leri
           git  → tıklanınca açılacak paftanın id'si
   surec : [ad, durum]  durum: 1 bitti, "now" üzerinde çalışılıyor, 0 sırada */
window.PROJELER = [
  {
    kod: 'A', ad: 'Medikal Üretim ERP', durum: 'Tamamlandı', bitti: true, pafta: 'sistemler',
    agac: { ozet: 'Lot izlenebilirliği, kalite, muhasebe', uses: 'py pg cr nx ts rn dk', git: 'sistemler' },
    meta: 'Serbest proje · ortopedik implant üreticisi için lot bazlı üretim, kalite ve ön muhasebe',
    aciklama: 'Mal kabulden sevkiyata her partinin izini sürüyor. <b>Bir ürünün hangi hammadde lotlarından çıktığı</b> tüketim kayıtlarından türetiliyor; kalite formları sistem verisiyle doldurulup resmi şablona basılıyor. Cari, fatura, çek-senet ve dövizli kasa aynı çatı altında; sahada QR\'la çalışan mobil uygulaması var.',
    malzeme: 'Django, DRF, PostgreSQL, Celery, Next.js, React Native, Docker',
    surecAdi: 'Süreç',
    surec: [['Mal kabul', 1], ['Karantina', 1], ['Kalite onayı', 1], ['Üretim', 1], ['Kalite formları', 1], ['Sterilizasyon: spesifikasyon bekliyor', 0], ['Muhasebe', 1]]
  },
  {
    kod: 'B', ad: 'Filo Yönetim', durum: 'Canlıda · pilot', bitti: true, pafta: 'sistemler',
    agac: { ad: 'Filo Yönetim ve saha', ozet: 'Oto servis yönetimi, pilot müşteride canlıda', uses: 'dn nx ts rn', git: 'sistemler' },
    meta: 'Ekip projesi · oto servislerin talep, iş emri ve tahsilat süreçleri için web uygulaması',
    aciklama: 'Pilot müşteride canlıda kullanılıyor. <b>Frontend\'in temelini kurdum ve geliştirmesini yürütüyorum</b>: ortak form ve tablo altyapısı, SignalR ile anlık bildirimler. Gerektiğinde backend\'e de katkı veriyorum; test ve canlı ortama yayın GitHub Actions ile otomatik.',
    malzeme: 'Next.js 16, React 19, TypeScript, TanStack, Zod, SignalR; backend ASP.NET Core 8',
    surecAdi: 'Süreç',
    surec: [['Talep', 1], ['İş emri', 1], ['Fatura', 1], ['Tahsilat', 1], ['Kasa', 1]]
  },
  {
    kod: 'B′', ad: 'Saha uygulaması', durum: 'Geliştiriliyor', pafta: 'sistemler',
    meta: 'Filo sisteminin mobil istemcisi, rol bazlı ve QR ile iş emri',
    aciklama: 'Aynı backend\'in telefondaki yüzü. Uygulama girişte <b>role göre iki ayrı uygulamaya dönüşüyor</b>: usta QR okutup iş emrinin maddelerini onaylıyor, müdür özet, talep ve araç ekranlarını görüyor.',
    malzeme: 'React Native, Expo, React Query, expo-camera, SecureStore',
    surecAdi: 'Usta akışı',
    surec: [['Giriş', 1], ['Rol seçimi', 1], ['QR okutma', 1], ['Madde kontrolü', 1], ['Onay: servis bekliyor', 'now']]
  },
  {
    /* Kartı yok: Açık kaynak paftasında kendi bölümü var. */
    kod: 'C', ad: 'image-turbo',
    agac: { ozet: 'Açık kaynak npm paketi', uses: 'nx ts cv', git: 'acik-kaynak' }
  },
  {
    kod: 'D', ad: 'Project Manager', durum: 'Yayında · v1.4.2', bitti: true, pafta: 'projeler',
    agac: { ozet: 'Microsoft Store\'da masaüstü uygulaması', uses: 'nx el', git: 'projeler' },
    meta: 'Kişisel proje · Windows için, yerel projeleri tek yerden açan masaüstü uygulaması',
    aciklama: 'Bilgisayardaki projeyi <b>birkaç tuşla bulup editörde açıyor</b>, git durumunu ve yapılacakları kartında gösteriyor. Birbirine bağlı frontend ve backend tek komutla birlikte başlıyor. Dil ve framework\'ü klasörden kendisi tanıyor; veriler bilgisayardan çıkmıyor.',
    malzeme: 'Electron, React, Zustand, Tailwind CSS, Vite, Vitest',
    gorsel: { src: 'assets/project-manager.png', w: 1603, h: 1003, alt: 'Project Manager ana ekranı: son açılan projeler, etiketler ve git durumu', not: 'Ana ekran, örnek verilerle' },
    linkler: [['Microsoft Store', 'https://apps.microsoft.com/detail/9P4T86KQRBVK'], ['GitHub', 'https://github.com/vdnp/proje-yoneticisi']]
  },
  {
    kod: 'E', ad: 'Exception Handler', durum: 'Geliştiriliyor', pafta: 'projeler',
    agac: { ozet: 'Hata toplama ve gruplama servisi', uses: 'py', git: 'projeler' },
    meta: 'Kişisel proje · uygulamalardan gelen hataları tek merkezde toplayan servis',
    aciklama: 'Aynı hatanın yüzlerce tekrarını <b>tek kayıtta birleştiriyor</b>: hata türü ve uygulamaya ait kod satırlarından bir parmak izi çıkarıp sayacı artırıyor. Çözüldü denen bir hata yeniden gelirse kaydı kendiliğinden tekrar açıyor.',
    malzeme: 'Python, Django, Django REST Framework',
    surecAdi: 'Yol haritası',
    surec: [['Olay alma API\'si', 1], ['Gruplama', 1], ['Yönetim ekranı', 1], ['Python SDK: üzerinde', 'now'], ['Web paneli: sırada', 0]],
    linkler: [['GitHub', 'https://github.com/vdnp/exception-handler']]
  }
];
