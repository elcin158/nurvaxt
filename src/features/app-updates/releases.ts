export type ReleaseItem = {
  icon: 'notifications-outline' | 'time-outline' | 'checkmark-circle-outline' | 'sparkles-outline';
  title: string;
  description: string;
};

export type ReleaseNotes = {
  versionCode: number;
  version: string;
  date: string;
  important: boolean;
  items: readonly ReleaseItem[];
};

// Add each published build here, using its exact Android versionCode. Only important
// releases introduce themselves after installation; small fixes stay in the history.
// Never substitute these installed-release notes for an unknown future Play update.
export const releases: readonly ReleaseNotes[] = [
  {
    versionCode: 31,
    version: '1.0.26',
    date: '2026-12-15',
    important: true,
    items: [
      {
        icon: 'time-outline',
        title: '2027-ci il üçün namaz vaxtları',
        description:
          'Azərbaycanın 74 şəhər və rayonu üçün QMİ-nin 2027-ci il namaz təqvimi əlavə edildi. İmsak və namaz vaxtlarına il boyu internet olmadan baxa bilərsiniz.',
      },
    ],
  },
  {
    versionCode: 30,
    version: '1.0.25',
    date: '2026-11-25',
    important: false,
    items: [
      {
        icon: 'time-outline',
        title: 'Ana ekran vidjetləri',
        description:
          'Namaz vaxtlarını və növbəti namaza nə qədər qaldığını ana ekranda görə bilərsiniz. NurVaxt-ın yeddi vidjetindən istədiyinizi seçib ana ekranınıza əlavə edin.',
      },
    ],
  },
  {
    versionCode: 29,
    version: '1.0.24',
    date: '2026-11-25',
    important: true,
    items: [
      {
        icon: 'sparkles-outline',
        title: 'Ana ekran vidcetləri',
        description:
          'Yeddi vidcetin açıq və tünd görünüşü yeniləndi. Tünd rejimdə künclərdə görünən mavi haşiyə götürüldü.',
      },
      {
        icon: 'time-outline',
        title: 'Yeni 1×1 ölçü',
        description:
          'Kiçik vidcet növbəti namazın adını və vaxtını göstərir. Vidceti böyüdəndə şəhəri, geri sayımı və irəliləyiş xəttini də görə bilərsiniz.',
      },
    ],
  },
  {
    versionCode: 28,
    version: '1.0.23',
    date: '2026-11-24',
    important: false,
    items: [
      {
        icon: 'checkmark-circle-outline',
        title: 'Test buraxılışı',
        description: 'Google Play test kanalı üçün yeni versiya hazırlanıb.',
      },
    ],
  },
  {
    versionCode: 27,
    version: '1.0.22',
    date: '2026-11-20',
    important: false,
    items: [
      {
        icon: 'sparkles-outline',
        title: 'Vidcet görünüşü',
        description: 'Tünd rejimdə ana ekran vidcetlərinin haşiyəsi künclərdə bütöv görünür.',
      },
    ],
  },
  {
    versionCode: 26,
    version: '1.0.21',
    date: '2026-11-20',
    important: true,
    items: [
      {
        icon: 'sparkles-outline',
        title: 'Ana ekran vidcetləri',
        description:
          'Namaz vaxtları və geri sayım üçün 7 dizayn telefonun açıq və tünd mövzusuna avtomatik uyğunlaşır. Vidcetləri ana ekrandakı NurVaxt vidcet siyahısından əlavə edə bilərsiniz.',
      },
      {
        icon: 'notifications-outline',
        title: 'Canlı geri sayım',
        description: 'Sistem mövzusu dəyişəndə canlı bildirişin rəngləri dərhal yenilənir.',
      },
      {
        icon: 'checkmark-circle-outline',
        title: 'Cihaz uyğunluğu',
        description: 'Google Play-də şaquli ekran dəstəyi quraşdırma üçün seçimlidir.',
      },
    ],
  },
  {
    versionCode: 24,
    version: '1.0.20',
    date: '2026-11-12',
    important: true,
    items: [
      {
        icon: 'sparkles-outline',
        title: 'Ana ekran widget-ləri',
        description:
          'Namaz vaxtları və geri sayım üçün 7 dizayn sistemin açıq və tünd mövzusuna uyğunlaşır. Ana ekranda Widget-lər → NurVaxt bölməsindən əlavə edin.',
      },
      {
        icon: 'checkmark-circle-outline',
        title: 'Sahəyə uyğun görünüş',
        description:
          'Widget-lər ayrılan sahəni tam doldurur, yuxarı və aşağı artıq boşluqlar çıxarılıb.',
      },
      {
        icon: 'time-outline',
        title: 'Daha sadə vaxt siyahısı',
        description:
          'Namaz adlarının qarşısındakı ikonlar çıxarılıb, seçilmiş namaz aydın çərçivə ilə göstərilir.',
      },
    ],
  },
  {
    versionCode: 23,
    version: '1.0.19',
    date: '2026-11-04',
    important: false,
    items: [
      {
        icon: 'checkmark-circle-outline',
        title: 'Əsas ekranda başlıq düzəlişi',
        description:
          '“Yenilə” düyməsi görünəndə şəhər seçimi və paylaşma düyməsi eyni sətirdə qalır. Yer çatmadıqda şəhər adı qısaldılır.',
      },
    ],
  },
  {
    versionCode: 22,
    version: '1.0.18',
    date: '2026-11-03',
    important: false,
    items: [
      {
        icon: 'checkmark-circle-outline',
        title: 'Yenilik mətnləri vaxtında göstərilir',
        description:
          'Yeni versiyanın dəyişiklikləri əvvəlki keşdən asılı olmadan yüklənir. Müvəqqəti əlçatmaz olduqda yenidən yoxlanılır.',
      },
      {
        icon: 'sparkles-outline',
        title: 'Daha yığcam yeniləmə paneli',
        description:
          'Dəyişiklik məlumatı olmadıqda əlavə mağaza keçidi çıxarılıb, məlumat mesajı saxlanılıb.',
      },
    ],
  },
  {
    versionCode: 21,
    version: '1.0.17',
    date: '2026-11-03',
    important: false,
    items: [
      {
        icon: 'checkmark-circle-outline',
        title: 'Daha sadə yeniləmə paneli',
        description:
          'Yeniləmə paneli sadələşdirildi. Cari versiyanın dəyişikliklərinə Ayarlar → Yeniliklər bölməsindən baxmaq olar.',
      },
    ],
  },
  {
    versionCode: 20,
    version: '1.0.16',
    date: '2026-11-03',
    important: true,
    items: [
      {
        icon: 'sparkles-outline',
        title: 'Yeniliklər yeniləmədən əvvəl',
        description: 'Yeni versiyadakı əlavələr və düzəlişlər birbaşa tətbiqdə göstərilir.',
      },
      {
        icon: 'checkmark-circle-outline',
        title: 'Daha rahat yeniləmə',
        description:
          'Yenilik mətninin yüklənməsi tətbiqin yenilənməsini ləngitmir. Saxlanmış yeniliklər internetsiz də oxunur.',
      },
    ],
  },
  {
    versionCode: 19,
    version: '1.0.15',
    date: '2026-11-02',
    important: false,
    items: [
      {
        icon: 'sparkles-outline',
        title: 'Cari versiyanın yenilikləri',
        description:
          '“Yeniliklər” bölməsi yalnız quraşdırılmış versiyada nələrin dəyişdiyini göstərir.',
      },
      {
        icon: 'checkmark-circle-outline',
        title: 'Daha aydın xatırlatma ayarları',
        description: 'Android-də iPhone-a aid vibrasiya qeydi çıxarılıb.',
      },
    ],
  },
  {
    versionCode: 18,
    version: '1.0.14',
    date: '2026-10-31',
    important: true,
    items: [
      {
        icon: 'sparkles-outline',
        title: 'Vahid yeniləmə paneli',
        description: 'Yeniliklər, yüklənmə gedişi və yenidən başlatma eyni paneldə göstərilir.',
      },
      {
        icon: 'checkmark-circle-outline',
        title: 'Daimi “Yenilə” nişanı',
        description: '“Sonra” seçildikdə nişan qalır və yeniləmə panelini yenidən açır.',
      },
      {
        icon: 'time-outline',
        title: 'Yeniliklər tarixçəsi',
        description:
          'Ayarlar → Yeniliklər bölməsi əlavə olundu. Vacib yeniliklər bir dəfə göstərilir.',
      },
    ],
  },
  {
    versionCode: 16,
    version: '1.0.13',
    date: '2026-10-22',
    important: false,
    items: [
      {
        icon: 'notifications-outline',
        title: 'Daha sadə canlı bildiriş',
        description:
          'Vaxt zolağının və cari mövqe göstəricisinin xarici kölgəsi silinib. Namaza qalan vaxt və kərahət intervalları saxlanılır.',
      },
    ],
  },
  {
    versionCode: 15,
    version: '1.0.12',
    date: '2026-10-22',
    important: false,
    items: [
      {
        icon: 'time-outline',
        title: 'Əsas ekranda daha yığcam geri sayım',
        description:
          '“Son 15 dəqiqə” və “Son 30 dəqiqə” yazıları çıxarılıb. Namaza qalan vaxt geri sayımda göstərilir.',
      },
    ],
  },
  {
    versionCode: 14,
    version: '1.0.11',
    date: '2026-10-22',
    important: true,
    items: [
      {
        icon: 'notifications-outline',
        title: 'Daha aydın canlı bildiriş',
        description: 'Parlaq vaxt zolağı, daha oxunaqlı namaz adı və geri sayım.',
      },
      {
        icon: 'time-outline',
        title: 'Kərahət intervalları bir baxışda',
        description: 'Kərahət vaxtları canlı bildirişdə qırmızı zolaqla göstərilir.',
      },
      {
        icon: 'checkmark-circle-outline',
        title: 'Kiçik ekranlarda daha rahat görünüş',
        description: 'Böyük şriftlərdə bildiriş mətnlərinin yerləşməsi yaxşılaşdırılıb.',
      },
    ],
  },
];

export function releaseNotesText(release: ReleaseNotes) {
  return release.items.map((item) => `${item.title}\n${item.description}`).join('\n\n') + '\n';
}

export function findRelease(versionCode: number, catalog = releases) {
  return catalog.find((release) => release.versionCode === versionCode);
}

export function releaseHistory(installedVersionCode: number, catalog = releases) {
  return catalog
    .filter((release) => release.versionCode <= installedVersionCode)
    .sort((a, b) => b.versionCode - a.versionCode);
}
