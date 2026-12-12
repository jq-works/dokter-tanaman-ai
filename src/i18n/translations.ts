import type {
  AchievementId,
  AppLanguage,
  GardenLocation,
  PlantDifficulty,
  PlantStatus,
  ProgressStatus,
  ThemeMode,
} from "../types/plant.ts";

export interface KitchenRecipeTranslated {
  id: string;
  emoji: string;
  title: string;
  target: string;
  ingredients: string[];
  dosage: string;
  steps: string[];
  usage: string;
  safetyNote: string;
}

export interface CommonProblemTranslated {
  id: string;
  emoji: string;
  title: string;
  subtitle?: string;
}

export interface TranslationDictionary {
  brandName: string;
  nav: {
    beranda: string;
    kebunku: string;
    pelajari: string;
    lainnya: string;
    scan: string;
    scanDesktopCta: string;
    shortcutsHint: string;
  };
  greetings: {
    morning: string;
    afternoon: string;
    evening: string;
    night: string;
  };
  pwa: {
    bannerTitle: string;
    bannerDesc: string;
    installBtn: string;
    iosGuide: string;
    dismissLabel: string;
  };
  weather: {
    requestBtn: string;
    manualCityLink: string;
    cityPrompt: string;
    cityPlaceholder: string;
    checkBtn: string;
    useMyLocation: string;
    changeLocation: string;
    rainLabel: string;
    humidityLabel: string;
    uvLabel: string;
    myLocationName: string;
    geoUnsupported: string;
    geoDenied: string;
    fetchError: string;
    adviceRain: string;
    adviceHumidity: string;
    adviceHeat: string;
    adviceGood: string;
    rainSkipBadge: string;
    codes: {
      clear: string;
      cloudy: string;
      fog: string;
      rain: string;
      lightRain: string;
      thunder: string;
      partlyCloudy: string;
    };
  };
  home: {
    tasksHeading: string;
    tasksDoneCount: (done: number, total: number) => string;
    emptyGardenPrompt: string;
    emptyGardenCta: string;
    allTasksDoneTitle: string;
    allTasksDoneDesc: string;
    overdueDays: (days: number) => string;
    taskWater: string;
    taskFertilize: string;
    taskRecheck: string;
    streakHeading: string;
    streakDaysText: (days: number) => string;
    streakDotActive: string;
    streakDotPending: string;
    weekdaysShort: [string, string, string, string, string, string, string];
    attentionHeading: string;
    attentionFallbackProblem: string;
    recheckBtn: string;
    historyHeading: string;
    clearHistoryBtn: string;
    emptyStepsTitle: string;
    emptyStep1: string;
    emptyStep2: string;
    emptyStep3: string;
  };
  scan: {
    back: string;
    recheckingPrefix: string;
    guideTitle: string;
    guideSubtitle: string;
    tipClose: string;
    tipBright: string;
    tipSingle: string;
    exampleLink: string;
    exampleModalTitle: string;
    exampleGoodTitle: string;
    exampleGoodDesc: string;
    exampleBadTitle: string;
    exampleBadDesc: string;
    exampleCloseBtn: string;
    takePhotoBtn: string;
    galleryBtn: string;
    dropzoneText: string;
    dropzoneSubtext: string;
    webcamBtn: string;
    webcamCaptureBtn: string;
    webcamCancelBtn: string;
    webcamError: string;
    reviewTitle: string;
    darkWarning: string;
    complaintPlaceholder: string;
    startAnalyzeBtn: string;
    changePhotoBtn: string;
  };
  analyzing: {
    step1: string;
    step2: string;
    step3: string;
    retryMessage: string;
    slowMessage: string;
    subtext: string;
  };
  error: {
    title: string;
    quota: string;
    timeout: string;
    server: string;
    offline: string;
    fileTooLarge: string;
    unreadableImage: string;
    retryBtn: string;
    pickOtherBtn: string;
    backHomeBtn: string;
  };
  result: {
    backHome: string;
    notPlantMsg: string;
    tryAgainBtn: string;
    photoTipPrefix: string;
    retakeBtn: string;
    statusLabels: Record<PlantStatus, string>;
    confidenceHigh: string;
    confidenceMedium: string;
    confidenceLow: string;
    wrongPlantLink: string;
    wrongPlantPlaceholder: string;
    wrongPlantSubmit: string;
    whatIsWrongTitle: string;
    stepsTitleProblem: string;
    stepsTitleHealthy: string;
    allStepsCelebration: string;
    materialsTitle: string;
    materialsEmpty: string;
    contagiousBanner: string;
    recheckTitle: (days: number) => string;
    recheckSub: (time: string) => string;
    reminderDownloaded: string;
    remindMeBtn: string;
    preventionTitle: string;
    readAloudBtn: string;
    stopReadingBtn: string;
    speechUnsupported: string;
    chatTitle: string;
    chatLoading: string;
    chatPlaceholder: string;
    chatSendLabel: string;
    quickProblemChips: string[];
    quickHealthyChips: string[];
    shareBtn: string;
    shareCardBtn: string;
    shareCardGenerating: string;
    shareCardDone: string;
    printBtn: string;
    saveToGardenBtn: string;
    viewInGardenBtn: string;
    recheckPlantBtn: string;
    scanAnotherBtn: string;
    shareCopied: string;
    shareCopyFailed: string;
    progressCardTitle: string;
    progressBefore: string;
    progressAfter: string;
    progressBadges: Record<ProgressStatus, string>;
    shareCardUrlPrefix: string;
  };
  garden: {
    title: string;
    countLabel: (count: number) => string;
    summaryLine: (s: number, p: number, d: number) => string;
    emptyMsg: string;
    emptyCta: string;
    statusShort: Record<PlantStatus, string>;
    nextSummary: {
      recheckToday: string;
      recheckOverdue: (d: number) => string;
      waterOverdue: (d: number) => string;
      waterToday: string;
      waterTomorrow: string;
      waterInDays: (d: number) => string;
    };
    wishlistTitle: string;
    wishlistCount: (n: number) => string;
    removeWishlistBtn: string;
    difficultyLabels: Record<PlantDifficulty, string>;
    locations: Record<GardenLocation, string>;
    saveSheetTitle: string;
    nicknameLabel: string;
    nicknamePlaceholder: string;
    locationLabel: string;
    saveBtn: string;
    savingBtn: string;
  };
  detail: {
    backToGarden: string;
    scheduleTitle: string;
    waterEvery: (days: number, nextDate: string) => string;
    fertilizeEvery: (days: number, nextDate: string) => string;
    wateredToast: string;
    fertilizedToast: string;
    markWateredBtn: string;
    markFertilizedBtn: string;
    recheckBtn: string;
    notesTitle: string;
    notePlaceholder: string;
    addNoteBtn: string;
    noteAddedToast: string;
    timelineTitle: string;
    timelineInitial: string;
    timelineImproved: string;
    timelineStable: string;
    timelineWorsened: string;
    timelineNoteLabel: string;
    deleteBtn: string;
    deleteConfirmTitle: (name: string) => string;
    deleteConfirmDesc: string;
    cancelBtn: string;
    confirmDeleteBtn: string;
    todayLabel: string;
    tomorrowLabel: string;
    overdueLabel: (days: number) => string;
    printBtn: string;
  };
  learn: {
    title: string;
    subtitle: string;
    chatTitle: string;
    quickChips: string[];
    chatPlaceholder: string;
    voiceStartLabel: string;
    voiceStopLabel: string;
    problemsTitle: string;
    problems: CommonProblemTranslated[];
    recipesTitle: string;
    ingredientsLabel: string;
    dosageLabel: string;
    stepsLabel: string;
    usageLabel: string;
    recipes: KitchenRecipeTranslated[];
    recommendTitle: string;
    recommendSubtitle: string;
    q1Label: string;
    q1Options: Array<{ value: string; label: string }>;
    q2Label: string;
    q2Options: Array<{ value: string; label: string }>;
    q3Label: string;
    q3Options: Array<{ value: string; label: string }>;
    recommendBtn: string;
    recommendLoading: string;
    savePlanBtn: string;
    savedPlanBtn: string;
    detailSigns: string;
    detailCauses: string;
    detailSolutions: string;
    detailPrevention: string;
    checkMyPlantBtn: string;
    reloadBtn: string;
  };
  settings: {
    title: string;
    accessibilityHeading: string;
    languageLabel: string;
    languageOptions: Array<{ value: AppLanguage; label: string; short: string }>;
    themeLabel: string;
    themeOptions: Array<{ value: ThemeMode; label: string }>;
    speechSpeedLabel: string;
    speechSpeedOptions: Array<{ value: "slow" | "normal"; label: string }>;
    reminderTimeLabel: string;
    dataHeading: string;
    downloadBackupBtn: string;
    restoreBackupBtn: string;
    deleteAllBtn: string;
    backupDownloaded: string;
    restoreSuccess: (plants: number, history: number) => string;
    restoreInvalid: string;
    deleteAllConfirmTitle: string;
    deleteAllConfirmDesc: string;
    deleteAllConfirmBtn: string;
    deleteAllSuccess: string;
    achievementsHeading: string;
    achievementsUnlockedCount: (done: number, total: number) => string;
    unlockedText: string;
    lockedText: string;
    newAchievementToast: string;
    achievements: Record<AchievementId, { title: string; description: string }>;
    aboutHeading: string;
    aboutDesc: string;
    aboutPrivacy: string;
    aboutDisclaimer: string;
    aboutCredit: string;
  };
  time: {
    justNow: string;
    minutesAgo: (m: number) => string;
    hoursAgo: (h: number) => string;
    daysAgo: (d: number) => string;
    monthsAgo: (m: number) => string;
  };
}

const ID_DICT: TranslationDictionary = {
  brandName: "Dokter Tanaman",
  nav: {
    beranda: "Beranda",
    kebunku: "Kebunku",
    pelajari: "Pelajari",
    lainnya: "Lainnya",
    scan: "Scan",
    scanDesktopCta: "📷 Periksa Tanaman",
    shortcutsHint: "Pintasan: N periksa · / tanya · Esc tutup",
  },
  greetings: {
    morning: "Selamat pagi 🌤️",
    afternoon: "Selamat siang ☀️",
    evening: "Selamat sore 🌇",
    night: "Selamat malam 🌙",
  },
  pwa: {
    bannerTitle: "Pasang Dokter Tanaman di HP-mu",
    bannerDesc: "Akses cepat langsung dari layar utama seperti aplikasi.",
    installBtn: "Pasang",
    iosGuide: "Di Safari iPhone: ketuk tombol Bagikan lalu pilih Tambah ke Layar Utama.",
    dismissLabel: "Tutup ajakan pasang aplikasi",
  },
  weather: {
    requestBtn: "📍 Tampilkan cuaca di lokasiku",
    manualCityLink: "Atau ketik nama kota",
    cityPrompt: "Masukkan nama kota untuk cek cuaca & saran siram:",
    cityPlaceholder: "Mis. Surabaya, Bandung, Medan",
    checkBtn: "Cek",
    useMyLocation: "Pakai lokasiku",
    changeLocation: "Ganti",
    rainLabel: "Hujan",
    humidityLabel: "Lembap",
    uvLabel: "UV",
    myLocationName: "Lokasiku",
    geoUnsupported: "Browser belum mendukung lokasi otomatis. Ketik nama kotamu saja ya.",
    geoDenied: "Izin lokasi tidak aktif. Masukkan nama kotamu di bawah ya.",
    fetchError: "Gagal mengambil data cuaca. Coba lagi atau ketik nama kota.",
    adviceRain: "🌧️ Kemungkinan hujan. Tanaman di teras/halaman tidak perlu disiram.",
    adviceHumidity: "🍄 Udara sangat lembap, rawan jamur. Jangan siram daun, cek bercak.",
    adviceHeat: "🔥 Panas terik. Siram pagi/sore, pindahkan tanaman sensitif ke tempat teduh.",
    adviceGood: "🌤️ Cuaca bersahabat untuk merawat tanaman.",
    rainSkipBadge: "Bisa dilewati, akan hujan",
    codes: {
      clear: "Cerah",
      cloudy: "Berawan",
      fog: "Berkabut",
      rain: "Hujan",
      lightRain: "Hujan Ringan",
      thunder: "Hujan Petir",
      partlyCloudy: "Cerah Berawan",
    },
  },
  home: {
    tasksHeading: "Tugas Hari Ini",
    tasksDoneCount: (done, total) => `${done}/${total} selesai`,
    emptyGardenPrompt: "Scan tanaman pertamamu lalu simpan ke Kebunku untuk jadwal siram & pupuk otomatis.",
    emptyGardenCta: "📷 Scan tanaman pertamamu",
    allTasksDoneTitle: "Semua tanaman sudah dirawat hari ini 🎉",
    allTasksDoneDesc: "Kerja bagus! Cek lagi besok sesuai jadwal Kebunku.",
    overdueDays: (days) => `Terlewat ${days} hari`,
    taskWater: "Siram tanaman",
    taskFertilize: "Beri pupuk",
    taskRecheck: "Cek ulang kondisi",
    streakHeading: "Streak Merawat",
    streakDaysText: (days) => `🔥 ${days} hari berturut-turut merawat tanaman`,
    streakDotActive: "merawat",
    streakDotPending: "belum",
    weekdaysShort: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"],
    attentionHeading: "Butuh Perhatian",
    attentionFallbackProblem: "Perlu dicek",
    recheckBtn: "Periksa Ulang",
    historyHeading: "Pemeriksaan Terakhir",
    clearHistoryBtn: "Hapus riwayat",
    emptyStepsTitle: "Cara pakainya gampang banget:",
    emptyStep1: "1. Foto tanaman",
    emptyStep2: "2. Lihat masalahnya",
    emptyStep3: "3. Ikuti langkah hari ini",
  },
  scan: {
    back: "Kembali",
    recheckingPrefix: "📸 Memeriksa ulang perkembangan:",
    guideTitle: "Panduan Foto Tanaman",
    guideSubtitle: "Ikuti 3 tips singkat ini agar diagnosis lebih tepat:",
    tipClose: "🔍 Foto dari dekat",
    tipBright: "☀️ Tempat terang",
    tipSingle: "🌿 Satu tanaman saja",
    exampleLink: "Lihat contoh foto yang baik",
    exampleModalTitle: "Contoh Foto yang Baik vs Kurang Jelas",
    exampleGoodTitle: "✅ Dekat, jelas, gejala terlihat",
    exampleGoodDesc: "Fokuskan kamera ke daun atau batang yang bermasalah di cahaya terang.",
    exampleBadTitle: "❌ Jauh, gelap, buram",
    exampleBadDesc: "Foto terlalu jauh, bayangan gelap, atau goyang membuat gejala sulit dibaca.",
    exampleCloseBtn: "Mengerti",
    takePhotoBtn: "📷 Foto Tanaman",
    galleryBtn: "🖼️ Pilih dari Galeri",
    dropzoneText: "Seret & lepas foto tanaman ke sini, atau klik untuk memilih file",
    dropzoneSubtext: "Bisa juga tempel gambar dari clipboard (Ctrl+V / Cmd+V)",
    webcamBtn: "🎥 Pakai Webcam",
    webcamCaptureBtn: "📸 Ambil Foto",
    webcamCancelBtn: "Tutup Kamera",
    webcamError: "Kamera tidak dapat diakses. Pastikan izin kamera aktif atau pilih file foto.",
    reviewTitle: "Tinjau Foto",
    darkWarning: "Foto agak gelap, hasil bisa kurang akurat",
    complaintPlaceholder: "Ceritakan keluhannya (opsional), mis. daun menguning sejak seminggu",
    startAnalyzeBtn: "✅ Periksa Sekarang",
    changePhotoBtn: "🔄 Ganti Foto",
  },
  analyzing: {
    step1: "Mengenali tanaman...",
    step2: "Memeriksa daun dan batang...",
    step3: "Menyiapkan saran...",
    retryMessage: "Masih memeriksa, sebentar lagi...",
    slowMessage: "Koneksi agak lambat, tetap ditunggu ya",
    subtext: "Sebentar ya, dokter sedang melihat kondisi tanamanmu.",
  },
  error: {
    title: "Ups, belum berhasil",
    quota: "Dokter sedang ramai. Coba lagi dalam 1 menit.",
    timeout: "Koneksi lambat. Coba lagi ya.",
    server: "Ada gangguan sebentar. Coba lagi ya.",
    offline: "Kamu sedang offline. Periksa internetmu.",
    fileTooLarge: "Fotonya terlalu besar, coba foto lagi.",
    unreadableImage: "Foto tidak bisa dibaca, coba pilih foto lain ya.",
    retryBtn: "Coba Lagi",
    pickOtherBtn: "Pilih Foto Lain",
    backHomeBtn: "Kembali ke Beranda",
  },
  result: {
    backHome: "Beranda",
    notPlantMsg: "Sepertinya ini bukan tanaman 🌱 Coba foto daun atau batangnya dari dekat.",
    tryAgainBtn: "Coba Lagi",
    photoTipPrefix: "📸 Untuk hasil lebih akurat:",
    retakeBtn: "Foto Ulang",
    statusLabels: {
      sehat: "Sehat 👍",
      perhatian: "Perlu Perhatian",
      darurat: "Butuh Tindakan Segera",
    },
    confidenceHigh: "Keyakinan tinggi",
    confidenceMedium: "Keyakinan sedang",
    confidenceLow: "Keyakinan rendah — coba foto lebih dekat",
    wrongPlantLink: "Bukan tanaman ini?",
    wrongPlantPlaceholder: "Tulis nama tanaman yang benar",
    wrongPlantSubmit: "Periksa Ulang",
    whatIsWrongTitle: "Masalahnya apa?",
    stepsTitleProblem: "Lakukan Hari Ini ✅",
    stepsTitleHealthy: "Perawatan Rutin 🌿",
    allStepsCelebration: "Mantap! Semua langkah hari ini selesai 🎉",
    materialsTitle: "Bahan yang dibutuhkan",
    materialsEmpty: "Tidak perlu bahan tambahan khusus.",
    contagiousBanner: "⚠️ Bisa menular, jauhkan dari tanaman lain",
    recheckTitle: (days) => `Cek lagi dalam ${days} hari`,
    recheckSub: (time) => `Simpan pengingat di kalender HP pukul ${time}.`,
    reminderDownloaded: "Pengingat kalender berhasil diunduh!",
    remindMeBtn: "🔔 Ingatkan Saya",
    preventionTitle: "Supaya tidak terulang",
    readAloudBtn: "🔊 Bacakan",
    stopReadingBtn: "⏹️ Berhenti",
    speechUnsupported: "Maaf, fitur suara belum didukung di browser ini.",
    chatTitle: "💬 Tanya Dokter Tanaman",
    chatLoading: "Dokter sedang menulis jawaban...",
    chatPlaceholder: "Tulis pertanyaan lain...",
    chatSendLabel: "Kirim pertanyaan",
    quickProblemChips: [
      "Kalau bahannya tidak ada?",
      "Berapa lama sembuhnya?",
      "Perlu dipindah pot?",
    ],
    quickHealthyChips: [
      "Seberapa sering disiram?",
      "Perlu dipupuk?",
      "Cocok di dalam ruangan?",
    ],
    shareBtn: "📤 Bagikan",
    shareCardBtn: "🖼️ Bagikan Kartu",
    shareCardGenerating: "Membuat kartu...",
    shareCardDone: "Kartu hasil siap dibagikan / diunduh!",
    printBtn: "🖨️ Cetak",
    saveToGardenBtn: "➕ Simpan ke Kebunku",
    viewInGardenBtn: "🪴 Lihat di Kebunku",
    recheckPlantBtn: "📸 Periksa Ulang Tanaman Ini",
    scanAnotherBtn: "🌱 Periksa Lagi",
    shareCopied: "Ringkasan disalin! Siap ditempel ke WhatsApp.",
    shareCopyFailed: "Tidak dapat menyalin teks di browser ini.",
    progressCardTitle: "Perkembangan",
    progressBefore: "Sebelumnya",
    progressAfter: "Sekarang",
    progressBadges: {
      membaik: "⬆️ Membaik",
      sama: "➡️ Sama",
      memburuk: "⬇️ Memburuk",
      pertama: "Pemeriksaan awal",
    },
    shareCardUrlPrefix: "Cek tanamanmu di",
  },
  garden: {
    title: "Kebunku",
    countLabel: (count) => `${count} tanaman`,
    summaryLine: (s, p, d) => `🟢 Sehat ${s} · 🟡 Perhatian ${p} · 🔴 Darurat ${d}`,
    emptyMsg: "Belum ada tanaman. Scan tanamanmu lalu simpan ke Kebunku",
    emptyCta: "📷 Scan Tanaman",
    statusShort: {
      sehat: "Sehat",
      perhatian: "Perhatian",
      darurat: "Darurat",
    },
    nextSummary: {
      recheckToday: "Cek ulang hari ini",
      recheckOverdue: (d) => `Cek ulang terlewat ${d} hr`,
      waterOverdue: (d) => `Telat siram ${d} hr`,
      waterToday: "Siram hari ini",
      waterTomorrow: "Siram besok",
      waterInDays: (d) => `Siram ${d} hr lagi`,
    },
    wishlistTitle: "🌱 Ingin Ditanam",
    wishlistCount: (n) => `${n} rencana`,
    removeWishlistBtn: "Hapus rencana",
    difficultyLabels: {
      Mudah: "Mudah",
      Sedang: "Sedang",
      Sulit: "Sulit",
    },
    locations: {
      "Dalam ruangan": "Dalam ruangan",
      Teras: "Teras",
      Halaman: "Halaman",
      Balkon: "Balkon",
    },
    saveSheetTitle: "Simpan ke Kebunku",
    nicknameLabel: "Nama panggilan tanaman",
    nicknamePlaceholder: "Mis. Cabai Teras",
    locationLabel: "Lokasi tanaman",
    saveBtn: "Simpan",
    savingBtn: "Menyiapkan jadwal perawatan...",
  },
  detail: {
    backToGarden: "Kebunku",
    scheduleTitle: "Jadwal Perawatan",
    waterEvery: (days, nextDate) => `💧 Siram tiap ${days} hari — berikutnya: ${nextDate}`,
    fertilizeEvery: (days, nextDate) => `🌱 Pupuk tiap ${days} hari — berikutnya: ${nextDate}`,
    wateredToast: "Jadwal siram dicatat! 💧",
    fertilizedToast: "Jadwal pupuk dicatat! 🌱",
    markWateredBtn: "💧 Sudah Disiram",
    markFertilizedBtn: "🌱 Sudah Dipupuk",
    recheckBtn: "📸 Periksa Ulang Tanaman Ini",
    notesTitle: "📝 Catatan",
    notePlaceholder: "Mis. ganti pot, mulai berbunga, tambah kompos...",
    addNoteBtn: "Simpan Catatan",
    noteAddedToast: "Catatan ditambahkan!",
    timelineTitle: "Riwayat Kesehatan",
    timelineInitial: "Pemeriksaan awal",
    timelineImproved: "Membaik 📈",
    timelineStable: "Stabil",
    timelineWorsened: "Perlu perhatian lebih",
    timelineNoteLabel: "📝 Catatan",
    deleteBtn: "Hapus dari Kebunku",
    deleteConfirmTitle: (name) => `Hapus ${name}?`,
    deleteConfirmDesc: "Jadwal perawatan dan riwayat kesehatan tanaman ini di Kebunku akan dihapus.",
    cancelBtn: "Batal",
    confirmDeleteBtn: "Ya, Hapus",
    todayLabel: "Hari ini",
    tomorrowLabel: "Besok",
    overdueLabel: (days) => `Terlewat ${days} hari`,
    printBtn: "🖨️ Cetak",
  },
  learn: {
    title: "Pelajari",
    subtitle: "Tanya dokter, kenali masalah daun, resep dapur, dan cari tanaman baru.",
    chatTitle: "💬 Tanya Dokter Tanaman",
    quickChips: [
      "Kenapa daun cabai keriting?",
      "Cara menanam tomat di pot",
      "Tanaman yang tahan panas",
    ],
    chatPlaceholder: "Tulis pertanyaan apa saja...",
    voiceStartLabel: "Tanya dengan suara",
    voiceStopLabel: "Berhenti rekam suara",
    problemsTitle: "🩺 Masalah Umum Tanaman",
    problems: [
      { id: "daun-menguning", emoji: "🍂", title: "Daun Menguning" },
      { id: "kutu-daun", emoji: "🐛", title: "Kutu Daun" },
      { id: "daun-keriting", emoji: "🌀", title: "Daun Keriting" },
      { id: "busuk-akar", emoji: "🪴", title: "Busuk Akar" },
      { id: "bercak-daun", emoji: "🔴", title: "Bercak Daun" },
      { id: "ulat", emoji: "🐛", title: "Ulat" },
      { id: "embun-tepung", emoji: "❄️", title: "Embun Tepung", subtitle: "putih di daun" },
      { id: "tanaman-layu", emoji: "🥀", title: "Tanaman Layu" },
    ],
    recipesTitle: "🧪 Resep Alami dari Dapur",
    ingredientsLabel: "Bahan:",
    dosageLabel: "Takaran:",
    stepsLabel: "Cara buat:",
    usageLabel: "Cara pakai:",
    recipes: [
      {
        id: "bawang-putih",
        emoji: "🧄",
        title: "Semprotan bawang putih",
        target: "Usir kutu daun, ulat kecil, dan serangga pengganggu",
        ingredients: ["5 siung bawang putih", "500 ml air bersih", "2 tetes sabun cuci piring cair"],
        dosage: "5 siung bawang putih per 500 ml air",
        steps: [
          "Haluskan atau geprek bawang putih, rendam dalam air semalaman.",
          "Saring air rendaman agar ampas tidak menyumbat semprotan.",
          "Campur dengan 2 tetes sabun cuci piring, aduk rata.",
        ],
        usage: "Semprotkan tipis ke balik daun dan batang di sore hari.",
        safetyNote: "Coba dulu di 1-2 daun, tunggu 24 jam sebelum disemprot ke seluruh tanaman.",
      },
      {
        id: "air-sabun",
        emoji: "🫧",
        title: "Air sabun encer",
        target: "Basmi kutu putih (mealybug) dan kutu daun",
        ingredients: ["1 liter air bersih", "1/2 sendok teh sabun cuci piring cair lembut"],
        dosage: "1/2 sendok teh sabun per 1 liter air",
        steps: [
          "Masukkan air bersih ke botol semprot atau ember.",
          "Tambahkan setengah sendok teh sabun cair, kocok perlahan agar tidak terlalu berbusa.",
        ],
        usage: "Semprot langsung mengenai hama di pagi atau sore hari, bilas air bersih keesokan paginya.",
        safetyNote: "Coba dulu di 1-2 daun, tunggu 24 jam sebelum disemprot ke seluruh tanaman.",
      },
      {
        id: "air-beras",
        emoji: "🍚",
        title: "Air cucian beras",
        target: "Pupuk cair alami untuk menyegarkan akar dan daun",
        ingredients: ["Air bilasan pertama atau kedua saat mencuci beras"],
        dosage: "1 gelas (200 ml) untuk tanaman pot sedang",
        steps: [
          "Tampung air cucian beras putih ke dalam wadah bersih.",
          "Pakai langsung di hari yang sama agar tidak berbau asam.",
        ],
        usage: "Siramkan ke tanah di sekitar pangkal tanaman 1 kali seminggu.",
        safetyNote: "Coba dulu di 1-2 daun, tunggu 24 jam sebelum disemprot ke seluruh tanaman.",
      },
      {
        id: "kulit-pisang",
        emoji: "🍌",
        title: "Kulit pisang rendam",
        target: "Nutrisi kalium alami agar bunga dan buah lebih kuat",
        ingredients: ["2 buah kulit pisang matang", "1 liter air bersih"],
        dosage: "1 gelas air rendaman dicampur 1 gelas air biasa",
        steps: [
          "Potong kecil-kecil kulit pisang lalu masukkan ke botol berisi air.",
          "Rendam selama 2 hari di tempat teduh, lalu saring airnya.",
        ],
        usage: "Siram ke media tanam 1-2 minggu sekali saat tanaman mulai berbunga.",
        safetyNote: "Coba dulu di 1-2 daun, tunggu 24 jam sebelum disemprot ke seluruh tanaman.",
      },
      {
        id: "cangkang-telur",
        emoji: "🥚",
        title: "Cangkang telur halus",
        target: "Sumber kalsium pencegah busuk ujung buah & penghalang siput",
        ingredients: ["3-4 butir cangkang telur bersih"],
        dosage: "1-2 sendok makan bubuk per pot",
        steps: [
          "Cuci bersih cangkang telur lalu jemur hingga benar-benar kering.",
          "Tumbuk atau blender sampai menjadi butiran halus seperti pasir.",
        ],
        usage: "Taburkan merata di permukaan tanah sekitar batang sebulan sekali.",
        safetyNote: "Coba dulu di 1-2 daun, tunggu 24 jam sebelum disemprot ke seluruh tanaman.",
      },
      {
        id: "ampas-kopi",
        emoji: "☕",
        title: "Ampas kopi",
        target: "Menyuburkan tanah dan menambah nitrogen untuk daun hijau",
        ingredients: ["Ampas kopi hitam murni (tanpa gula atau susu)"],
        dosage: "1 sendok makan ampas kering per pot",
        steps: [
          "Keringkan ampas kopi di atas tisu atau piring agar tidak berjamur.",
          "Pastikan tidak ada sisa gula atau krimer di dalamnya.",
        ],
        usage: "Campur tipis ke lapisan atas tanah pot 2 minggu sekali.",
        safetyNote: "Coba dulu di 1-2 daun, tunggu 24 jam sebelum disemprot ke seluruh tanaman.",
      },
    ],
    recommendTitle: "🌿 Cari Tanaman yang Cocok untukku",
    recommendSubtitle: "Pilih kondisi rumahmu, dapatkan 4 rekomendasi tanaman yang pas.",
    q1Label: "1. Tempat menanam",
    q1Options: [
      { value: "Kamar minim cahaya", label: "Kamar minim cahaya" },
      { value: "Teras", label: "Teras" },
      { value: "Balkon panas", label: "Balkon panas" },
      { value: "Halaman", label: "Halaman" },
    ],
    q2Label: "2. Waktu merawat",
    q2Options: [
      { value: "Jarang", label: "Jarang" },
      { value: "Sedang", label: "Sedang" },
      { value: "Rajin", label: "Rajin" },
    ],
    q3Label: "3. Tujuan",
    q3Options: [
      { value: "Hiasan", label: "Hiasan" },
      { value: "Bisa dimakan", label: "Bisa dimakan" },
      { value: "Pembersih udara", label: "Pembersih udara" },
      { value: "Obat herbal", label: "Obat herbal" },
    ],
    recommendBtn: "Cari Rekomendasi Tanaman",
    recommendLoading: "Mencari tanaman yang cocok...",
    savePlanBtn: "Simpan sebagai rencana",
    savedPlanBtn: "✓ Tersimpan di Ingin Ditanam",
    detailSigns: "Ciri-ciri",
    detailCauses: "Penyebab",
    detailSolutions: "Cara Mengatasi",
    detailPrevention: "Pencegahan",
    checkMyPlantBtn: "📷 Cek tanamanku",
    reloadBtn: "Coba Lagi",
  },
  settings: {
    title: "Lainnya",
    accessibilityHeading: "Aksesibilitas",
    languageLabel: "Bahasa",
    languageOptions: [
      { value: "id", label: "Indonesia", short: "ID" },
      { value: "en", label: "English", short: "EN" },
      { value: "jv", label: "Jawa", short: "JW" },
    ],
    themeLabel: "Tema tampilan",
    themeOptions: [
      { value: "system", label: "Ikuti Sistem" },
      { value: "light", label: "Terang" },
      { value: "dark", label: "Gelap" },
    ],
    speechSpeedLabel: "Kecepatan suara bacakan",
    speechSpeedOptions: [
      { value: "slow", label: "Lambat" },
      { value: "normal", label: "Normal" },
    ],
    reminderTimeLabel: "Jam pengingat default (.ics)",
    dataHeading: "Data",
    downloadBackupBtn: "Unduh Cadangan Data",
    restoreBackupBtn: "Pulihkan dari Cadangan",
    deleteAllBtn: "Hapus Semua Data",
    backupDownloaded: "File cadangan berhasil diunduh!",
    restoreSuccess: (plants, history) =>
      `Berhasil memulihkan ${plants} tanaman & ${history} riwayat.`,
    restoreInvalid: "File cadangan tidak valid atau rusak.",
    deleteAllConfirmTitle: "Hapus Semua Data?",
    deleteAllConfirmDesc:
      "Semua tanaman di Kebunku, riwayat pemeriksaan, streak, dan pencapaian di perangkat ini akan dihapus permanen.",
    deleteAllConfirmBtn: "Ya, Hapus Semua",
    deleteAllSuccess: "Semua data berhasil dihapus.",
    achievementsHeading: "Pencapaian",
    achievementsUnlockedCount: (done, total) => `${done}/${total} terbuka`,
    unlockedText: "Terbuka",
    lockedText: "Terkunci",
    newAchievementToast: "Pencapaian Baru!",
    achievements: {
      first_scan: {
        title: "Langkah Pertama",
        description: "Lakukan scan tanaman pertama",
      },
      three_plants: {
        title: "Punya Kebun",
        description: "Simpan 3 tanaman ke Kebunku",
      },
      water_seven: {
        title: "Rajin Menyiram",
        description: "Centang siram sebanyak 7 kali",
      },
      streak_seven: {
        title: "Seminggu Setia",
        description: "Capai streak merawat 7 hari",
      },
      plant_healer: {
        title: "Penyelamat Tanaman",
        description: "Tanaman berstatus membaik",
      },
    },
    aboutHeading: "Tentang",
    aboutDesc:
      "Dokter Tanaman membantu siapa saja memeriksa kesehatan tanaman dan merawatnya setiap hari dengan bahasa sederhana dan bahan yang ada di rumah.",
    aboutPrivacy: "Foto tidak disimpan di server. Riwayat hanya tersimpan di perangkatmu.",
    aboutDisclaimer: "Saran AI bukan pengganti ahli pertanian.",
    aboutCredit: "Dibuat dengan Google AI Studio & Gemini untuk DevFest Surabaya 2026.",
  },
  time: {
    justNow: "Baru saja",
    minutesAgo: (m) => `${m} menit lalu`,
    hoursAgo: (h) => `${h} jam lalu`,
    daysAgo: (d) => `${d} hari lalu`,
    monthsAgo: (m) => `${m} bulan lalu`,
  },
};

const EN_DICT: TranslationDictionary = {
  brandName: "Plant Doctor",
  nav: {
    beranda: "Home",
    kebunku: "My Garden",
    pelajari: "Learn",
    lainnya: "More",
    scan: "Scan",
    scanDesktopCta: "📷 Check Plant",
    shortcutsHint: "Shortcuts: N check · / ask · Esc close",
  },
  greetings: {
    morning: "Good morning 🌤️",
    afternoon: "Good afternoon ☀️",
    evening: "Good evening 🌇",
    night: "Good night 🌙",
  },
  pwa: {
    bannerTitle: "Install Plant Doctor on your phone",
    bannerDesc: "Quick access from your home screen just like a native app.",
    installBtn: "Install",
    iosGuide: "On iPhone Safari: tap Share, then select Add to Home Screen.",
    dismissLabel: "Dismiss install prompt",
  },
  weather: {
    requestBtn: "📍 Show weather at my location",
    manualCityLink: "Or type a city name",
    cityPrompt: "Enter your city name for weather & watering tips:",
    cityPlaceholder: "e.g. Surabaya, Jakarta, Singapore",
    checkBtn: "Check",
    useMyLocation: "Use my location",
    changeLocation: "Change",
    rainLabel: "Rain",
    humidityLabel: "Humidity",
    uvLabel: "UV",
    myLocationName: "My Location",
    geoUnsupported: "Automatic location is not supported. Type your city name instead.",
    geoDenied: "Location permission is off. Enter your city below.",
    fetchError: "Could not load weather data. Try again or type a city name.",
    adviceRain: "🌧️ Rain is likely. Outdoor plants on the patio or yard can skip watering.",
    adviceHumidity: "🍄 Very humid air increases fungus risk. Avoid wetting leaves and check for spots.",
    adviceHeat: "🔥 Hot sun ahead. Water morning or evening and move sensitive plants to shade.",
    adviceGood: "🌤️ Friendly weather for caring for your plants today.",
    rainSkipBadge: "Can skip, rain expected",
    codes: {
      clear: "Clear",
      cloudy: "Cloudy",
      fog: "Foggy",
      rain: "Rainy",
      lightRain: "Light Rain",
      thunder: "Thunderstorm",
      partlyCloudy: "Partly Cloudy",
    },
  },
  home: {
    tasksHeading: "Today's Tasks",
    tasksDoneCount: (done, total) => `${done}/${total} done`,
    emptyGardenPrompt: "Scan your first plant and save it to My Garden for automatic watering & feeding reminders.",
    emptyGardenCta: "📷 Scan your first plant",
    allTasksDoneTitle: "All plants cared for today 🎉",
    allTasksDoneDesc: "Great job! Check back tomorrow for your garden schedule.",
    overdueDays: (days) => `Overdue ${days}d`,
    taskWater: "Water plant",
    taskFertilize: "Fertilize",
    taskRecheck: "Recheck condition",
    streakHeading: "Care Streak",
    streakDaysText: (days) => `🔥 ${days}-day plant care streak`,
    streakDotActive: "cared",
    streakDotPending: "not yet",
    weekdaysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    attentionHeading: "Needs Attention",
    attentionFallbackProblem: "Needs a check",
    recheckBtn: "Recheck",
    historyHeading: "Recent Checks",
    clearHistoryBtn: "Clear history",
    emptyStepsTitle: "Quick 3-step check:",
    emptyStep1: "1. Snap a plant photo",
    emptyStep2: "2. See what's wrong",
    emptyStep3: "3. Follow today's steps",
  },
  scan: {
    back: "Back",
    recheckingPrefix: "📸 Checking progress for:",
    guideTitle: "Plant Photo Guide",
    guideSubtitle: "Follow these 3 quick tips for the clearest diagnosis:",
    tipClose: "🔍 Shoot up close",
    tipBright: "☀️ Bright natural light",
    tipSingle: "🌿 One plant only",
    exampleLink: "See good photo examples",
    exampleModalTitle: "Good vs Unclear Photo Examples",
    exampleGoodTitle: "✅ Close, sharp, symptoms visible",
    exampleGoodDesc: "Focus closely on the affected leaf or stem in bright indirect light.",
    exampleBadTitle: "❌ Too far, dark, blurry",
    exampleBadDesc: "Distant, dim, or shaky photos make leaf symptoms hard to read.",
    exampleCloseBtn: "Got it",
    takePhotoBtn: "📷 Take Plant Photo",
    galleryBtn: "🖼️ Choose from Gallery",
    dropzoneText: "Drag & drop a plant photo here, or click to pick a file",
    dropzoneSubtext: "You can also paste an image from clipboard (Ctrl+V / Cmd+V)",
    webcamBtn: "🎥 Use Webcam",
    webcamCaptureBtn: "📸 Capture Photo",
    webcamCancelBtn: "Close Camera",
    webcamError: "Could not access camera. Check permissions or choose an image file.",
    reviewTitle: "Review Photo",
    darkWarning: "Photo looks a bit dark, accuracy may be lower",
    complaintPlaceholder: "Describe symptoms (optional), e.g. yellow leaves for a week",
    startAnalyzeBtn: "✅ Check Now",
    changePhotoBtn: "🔄 Change Photo",
  },
  analyzing: {
    step1: "Identifying your plant...",
    step2: "Inspecting leaves and stems...",
    step3: "Preparing care advice...",
    retryMessage: "Still checking, just a moment...",
    slowMessage: "Connection is slow, hang tight...",
    subtext: "Hold on, the doctor is examining your plant.",
  },
  error: {
    title: "Oops, didn't work yet",
    quota: "Doctor is busy right now. Please try again in 1 minute.",
    timeout: "Slow connection. Please try again.",
    server: "Brief server hiccup. Please try again.",
    offline: "You are offline. Check your internet connection.",
    fileTooLarge: "Photo is too large, please take another one.",
    unreadableImage: "Could not read that photo, please pick another one.",
    retryBtn: "Try Again",
    pickOtherBtn: "Pick Another Photo",
    backHomeBtn: "Back to Home",
  },
  result: {
    backHome: "Home",
    notPlantMsg: "This doesn't look like a plant 🌱 Try taking a closer photo of the leaves or stem.",
    tryAgainBtn: "Try Again",
    photoTipPrefix: "📸 For a clearer result:",
    retakeBtn: "Retake Photo",
    statusLabels: {
      sehat: "Healthy 👍",
      perhatian: "Needs Attention",
      darurat: "Needs Urgent Care",
    },
    confidenceHigh: "High confidence",
    confidenceMedium: "Medium confidence",
    confidenceLow: "Low confidence — try shooting closer",
    wrongPlantLink: "Not this plant?",
    wrongPlantPlaceholder: "Type the correct plant name",
    wrongPlantSubmit: "Recheck",
    whatIsWrongTitle: "What's happening?",
    stepsTitleProblem: "Do Today ✅",
    stepsTitleHealthy: "Routine Care 🌿",
    allStepsCelebration: "Awesome! All steps done for today 🎉",
    materialsTitle: "What you'll need",
    materialsEmpty: "No special materials needed.",
    contagiousBanner: "⚠️ May spread — keep away from other plants",
    recheckTitle: (days) => `Recheck in ${days} days`,
    recheckSub: (time) => `Save a calendar reminder at ${time}.`,
    reminderDownloaded: "Calendar reminder downloaded!",
    remindMeBtn: "🔔 Remind Me",
    preventionTitle: "How to prevent it",
    readAloudBtn: "🔊 Read Aloud",
    stopReadingBtn: "⏹️ Stop",
    speechUnsupported: "Sorry, text-to-speech is not supported in this browser.",
    chatTitle: "💬 Ask Plant Doctor",
    chatLoading: "Doctor is typing a reply...",
    chatPlaceholder: "Ask another question...",
    chatSendLabel: "Send question",
    quickProblemChips: [
      "What if I don't have the ingredients?",
      "How long to recover?",
      "Should I repot it?",
    ],
    quickHealthyChips: [
      "How often should I water?",
      "Does it need fertilizer?",
      "Good for indoors?",
    ],
    shareBtn: "📤 Share",
    shareCardBtn: "🖼️ Share Card",
    shareCardGenerating: "Creating card...",
    shareCardDone: "Result card ready to share or saved!",
    printBtn: "🖨️ Print",
    saveToGardenBtn: "➕ Save to My Garden",
    viewInGardenBtn: "🪴 View in My Garden",
    recheckPlantBtn: "📸 Recheck This Plant",
    scanAnotherBtn: "🌱 Check Another",
    shareCopied: "Summary copied! Ready to paste anywhere.",
    shareCopyFailed: "Could not copy text in this browser.",
    progressCardTitle: "Progress",
    progressBefore: "Before",
    progressAfter: "Now",
    progressBadges: {
      membaik: "⬆️ Improving",
      sama: "➡️ Same",
      memburuk: "⬇️ Worsening",
      pertama: "First check",
    },
    shareCardUrlPrefix: "Check your plant at",
  },
  garden: {
    title: "My Garden",
    countLabel: (count) => `${count} plants`,
    summaryLine: (s, p, d) => `🟢 Healthy ${s} · 🟡 Attention ${p} · 🔴 Urgent ${d}`,
    emptyMsg: "No plants yet. Scan your plant and save it to My Garden",
    emptyCta: "📷 Scan Plant",
    statusShort: {
      sehat: "Healthy",
      perhatian: "Attention",
      darurat: "Urgent",
    },
    nextSummary: {
      recheckToday: "Recheck today",
      recheckOverdue: (d) => `Recheck overdue ${d}d`,
      waterOverdue: (d) => `Water overdue ${d}d`,
      waterToday: "Water today",
      waterTomorrow: "Water tomorrow",
      waterInDays: (d) => `Water in ${d}d`,
    },
    wishlistTitle: "🌱 Want to Grow",
    wishlistCount: (n) => `${n} saved`,
    removeWishlistBtn: "Remove plan",
    difficultyLabels: {
      Mudah: "Easy",
      Sedang: "Medium",
      Sulit: "Hard",
    },
    locations: {
      "Dalam ruangan": "Indoors",
      Teras: "Patio",
      Halaman: "Yard",
      Balkon: "Balcony",
    },
    saveSheetTitle: "Save to My Garden",
    nicknameLabel: "Plant nickname",
    nicknamePlaceholder: "e.g. Patio Chili",
    locationLabel: "Plant location",
    saveBtn: "Save",
    savingBtn: "Creating care schedule...",
  },
  detail: {
    backToGarden: "My Garden",
    scheduleTitle: "Care Schedule",
    waterEvery: (days, nextDate) => `💧 Water every ${days} days — next: ${nextDate}`,
    fertilizeEvery: (days, nextDate) => `🌱 Fertilize every ${days} days — next: ${nextDate}`,
    wateredToast: "Watering logged! 💧",
    fertilizedToast: "Feeding logged! 🌱",
    markWateredBtn: "💧 Mark Watered",
    markFertilizedBtn: "🌱 Mark Fertilized",
    recheckBtn: "📸 Recheck This Plant",
    notesTitle: "📝 Notes",
    notePlaceholder: "e.g. repotted today, started flowering...",
    addNoteBtn: "Add Note",
    noteAddedToast: "Note added!",
    timelineTitle: "Health Timeline",
    timelineInitial: "Initial check",
    timelineImproved: "Improving 📈",
    timelineStable: "Stable",
    timelineWorsened: "Needs more care",
    timelineNoteLabel: "📝 Note",
    deleteBtn: "Remove from My Garden",
    deleteConfirmTitle: (name) => `Remove ${name}?`,
    deleteConfirmDesc: "This plant's schedule and health history will be removed from My Garden.",
    cancelBtn: "Cancel",
    confirmDeleteBtn: "Yes, Remove",
    todayLabel: "Today",
    tomorrowLabel: "Tomorrow",
    overdueLabel: (days) => `Overdue ${days}d`,
    printBtn: "🖨️ Print",
  },
  learn: {
    title: "Learn",
    subtitle: "Ask the doctor, explore leaf problems, kitchen remedies, and find new plants.",
    chatTitle: "💬 Ask Plant Doctor",
    quickChips: [
      "Why are chili leaves curling?",
      "How to grow tomatoes in pots",
      "Heat-tolerant plants",
    ],
    chatPlaceholder: "Ask any plant question...",
    voiceStartLabel: "Ask by voice",
    voiceStopLabel: "Stop recording",
    problemsTitle: "🩺 Common Plant Problems",
    problems: [
      { id: "daun-menguning", emoji: "🍂", title: "Yellowing Leaves" },
      { id: "kutu-daun", emoji: "🐛", title: "Aphids" },
      { id: "daun-keriting", emoji: "🌀", title: "Curling Leaves" },
      { id: "busuk-akar", emoji: "🪴", title: "Root Rot" },
      { id: "bercak-daun", emoji: "🔴", title: "Leaf Spot" },
      { id: "ulat", emoji: "🐛", title: "Caterpillars" },
      { id: "embun-tepung", emoji: "❄️", title: "Powdery Mildew", subtitle: "white powder on leaves" },
      { id: "tanaman-layu", emoji: "🥀", title: "Wilting Plant" },
    ],
    recipesTitle: "🧪 Natural Kitchen Remedies",
    ingredientsLabel: "Ingredients:",
    dosageLabel: "Dosage:",
    stepsLabel: "Preparation:",
    usageLabel: "How to use:",
    recipes: [
      {
        id: "bawang-putih",
        emoji: "🧄",
        title: "Garlic spray",
        target: "Repels aphids, small caterpillars, and garden pests",
        ingredients: ["5 garlic cloves", "500 ml clean water", "2 drops liquid dish soap"],
        dosage: "5 garlic cloves per 500 ml water",
        steps: [
          "Crush the garlic cloves and soak in water overnight.",
          "Strain well so bits don't clog the sprayer.",
          "Mix in 2 drops of dish soap and stir gently.",
        ],
        usage: "Spray lightly under leaves and stems in the late afternoon.",
        safetyNote: "Test on 1-2 leaves first and wait 24 hours before spraying the whole plant.",
      },
      {
        id: "air-sabun",
        emoji: "🫧",
        title: "Diluted soapy water",
        target: "Controls mealybugs and aphids",
        ingredients: ["1 liter clean water", "1/2 tsp mild liquid dish soap"],
        dosage: "1/2 tsp dish soap per 1 liter water",
        steps: [
          "Pour clean water into a spray bottle or bucket.",
          "Add half a teaspoon of dish soap and mix gently without excessive foam.",
        ],
        usage: "Spray directly onto pests in morning or evening; rinse next morning.",
        safetyNote: "Test on 1-2 leaves first and wait 24 hours before spraying the whole plant.",
      },
      {
        id: "air-beras",
        emoji: "🍚",
        title: "Rice wash water",
        target: "Gentle liquid boost for roots and lush foliage",
        ingredients: ["First or second rinse water from washing rice"],
        dosage: "1 glass (200 ml) for a medium pot",
        steps: [
          "Collect clean white rice rinse water in a container.",
          "Use the same day so it stays fresh and odor-free.",
        ],
        usage: "Pour onto soil around the plant base once a week.",
        safetyNote: "Test on 1-2 leaves first and wait 24 hours before spraying the whole plant.",
      },
      {
        id: "kulit-pisang",
        emoji: "🍌",
        title: "Banana peel soak",
        target: "Natural potassium boost for stronger blooms and fruit",
        ingredients: ["2 ripe banana peels", "1 liter clean water"],
        dosage: "Mix 1 part soak water with 1 part plain water",
        steps: [
          "Chop banana peels and place them in a bottle of water.",
          "Soak for 2 days in shade, then strain the liquid.",
        ],
        usage: "Water onto soil every 1-2 weeks during flowering.",
        safetyNote: "Test on 1-2 leaves first and wait 24 hours before spraying the whole plant.",
      },
      {
        id: "cangkang-telur",
        emoji: "🥚",
        title: "Crushed eggshells",
        target: "Calcium supplement and natural barrier against slugs",
        ingredients: ["3-4 clean eggshells"],
        dosage: "1-2 tablespoons fine powder per pot",
        steps: [
          "Wash eggshells and dry completely in the sun.",
          "Crush or grind into fine sand-like granules.",
        ],
        usage: "Sprinkle evenly around the topsoil once a month.",
        safetyNote: "Test on 1-2 leaves first and wait 24 hours before spraying the whole plant.",
      },
      {
        id: "ampas-kopi",
        emoji: "☕",
        title: "Coffee grounds",
        target: "Enriches soil and adds nitrogen for green leaves",
        ingredients: ["Plain black coffee grounds (no sugar or milk)"],
        dosage: "1 tablespoon dried grounds per pot",
        steps: [
          "Spread used grounds on a plate or towel to dry completely.",
          "Ensure no sugar or creamer residue remains.",
        ],
        usage: "Mix lightly into topsoil once every 2 weeks.",
        safetyNote: "Test on 1-2 leaves first and wait 24 hours before spraying the whole plant.",
      },
    ],
    recommendTitle: "🌿 Find the Right Plant for Me",
    recommendSubtitle: "Pick your home conditions and get 4 tailored plant ideas.",
    q1Label: "1. Growing spot",
    q1Options: [
      { value: "Kamar minim cahaya", label: "Low-light room" },
      { value: "Teras", label: "Patio" },
      { value: "Balkon panas", label: "Sunny balcony" },
      { value: "Halaman", label: "Yard" },
    ],
    q2Label: "2. Care time",
    q2Options: [
      { value: "Jarang", label: "Rarely" },
      { value: "Sedang", label: "Moderate" },
      { value: "Rajin", label: "Daily" },
    ],
    q3Label: "3. Purpose",
    q3Options: [
      { value: "Hiasan", label: "Decorative" },
      { value: "Bisa dimakan", label: "Edible" },
      { value: "Pembersih udara", label: "Air purifier" },
      { value: "Obat herbal", label: "Herbal medicine" },
    ],
    recommendBtn: "Find Plant Recommendations",
    recommendLoading: "Finding matching plants...",
    savePlanBtn: "Save as plan",
    savedPlanBtn: "✓ Saved in Want to Grow",
    detailSigns: "Signs",
    detailCauses: "Causes",
    detailSolutions: "How to Fix",
    detailPrevention: "Prevention",
    checkMyPlantBtn: "📷 Check my plant",
    reloadBtn: "Try Again",
  },
  settings: {
    title: "More",
    accessibilityHeading: "Accessibility",
    languageLabel: "Language",
    languageOptions: [
      { value: "id", label: "Indonesia", short: "ID" },
      { value: "en", label: "English", short: "EN" },
      { value: "jv", label: "Jawa", short: "JW" },
    ],
    themeLabel: "Appearance theme",
    themeOptions: [
      { value: "system", label: "Follow System" },
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
    ],
    speechSpeedLabel: "Read-aloud voice speed",
    speechSpeedOptions: [
      { value: "slow", label: "Slow" },
      { value: "normal", label: "Normal" },
    ],
    reminderTimeLabel: "Default reminder hour (.ics)",
    dataHeading: "Data",
    downloadBackupBtn: "Download Data Backup",
    restoreBackupBtn: "Restore from Backup",
    deleteAllBtn: "Delete All Data",
    backupDownloaded: "Backup file downloaded!",
    restoreSuccess: (plants, history) =>
      `Restored ${plants} plants & ${history} check records.`,
    restoreInvalid: "Backup file is invalid or corrupted.",
    deleteAllConfirmTitle: "Delete All Data?",
    deleteAllConfirmDesc:
      "All plants in My Garden, check history, care streaks, and achievements on this device will be permanently deleted.",
    deleteAllConfirmBtn: "Yes, Delete All",
    deleteAllSuccess: "All data deleted.",
    achievementsHeading: "Achievements",
    achievementsUnlockedCount: (done, total) => `${done}/${total} unlocked`,
    unlockedText: "Unlocked",
    lockedText: "Locked",
    newAchievementToast: "New Achievement!",
    achievements: {
      first_scan: {
        title: "First Step",
        description: "Complete your first plant scan",
      },
      three_plants: {
        title: "Garden Keeper",
        description: "Save 3 plants to My Garden",
      },
      water_seven: {
        title: "Watering Pro",
        description: "Check off watering 7 times",
      },
      streak_seven: {
        title: "7-Day Streak",
        description: "Reach a 7-day plant care streak",
      },
      plant_healer: {
        title: "Plant Healer",
        description: "Help a plant improve on recheck",
      },
    },
    aboutHeading: "About",
    aboutDesc:
      "Plant Doctor helps anyone inspect plant health and care for plants daily in plain language using everyday household items.",
    aboutPrivacy: "Photos are never stored on the server. History stays only on your device.",
    aboutDisclaimer: "AI advice does not replace a professional agronomist.",
    aboutCredit: "Built with Google AI Studio & Gemini for DevFest Surabaya 2026.",
  },
  time: {
    justNow: "Just now",
    minutesAgo: (m) => `${m}m ago`,
    hoursAgo: (h) => `${h}h ago`,
    daysAgo: (d) => `${d}d ago`,
    monthsAgo: (m) => `${m}mo ago`,
  },
};

const JV_DICT: TranslationDictionary = {
  brandName: "Dokter Tanduran",
  nav: {
    beranda: "Ngarep",
    kebunku: "Kebonku",
    pelajari: "Sinau",
    lainnya: "Liyane",
    scan: "Scan",
    scanDesktopCta: "📷 Priksa Tanduran",
    shortcutsHint: "Pintasan: N priksa · / takon · Esc tutup",
  },
  greetings: {
    morning: "Sugeng enjang 🌤️",
    afternoon: "Sugeng siyang ☀️",
    evening: "Sugeng sonten 🌇",
    night: "Sugeng dalu 🌙",
  },
  pwa: {
    bannerTitle: "Pasang Dokter Tanduran ing HP",
    bannerDesc: "Bisa dibukak cepet saka layar ngarep kaya aplikasi.",
    installBtn: "Pasang",
    iosGuide: "Ing Safari iPhone: pencet tombol Bagikan banjur Tambah ke Layar Utama.",
    dismissLabel: "Tutup pangajak pasang aplikasi",
  },
  weather: {
    requestBtn: "📍 Tuduhake cuaca ing panggonanku",
    manualCityLink: "Utawa ketik jeneng kutha",
    cityPrompt: "Lebokake jeneng kutha kanggo deleng cuaca & saran nyiram:",
    cityPlaceholder: "Conto: Surabaya, Solo, Malang",
    checkBtn: "Priksa",
    useMyLocation: "Nganggo lokasiku",
    changeLocation: "Ganti",
    rainLabel: "Udan",
    humidityLabel: "Lembap",
    uvLabel: "UV",
    myLocationName: "Panggonanku",
    geoUnsupported: "Browser durung ndhukung lokasi otomatis. Ketik jeneng kuthane wae.",
    geoDenied: "Izin lokasi durung aktif. Ketik jeneng kuthane ing ngisor.",
    fetchError: "Gagal njupuk data cuaca. Coba maneh utawa ketik jeneng kutha.",
    adviceRain: "🌧️ Kemungkinan udan. Tanduran ing teras/latar ora perlu disiram.",
    adviceHumidity: "🍄 Hawane lembap banget, gampang jamuren. Aja nyiram godhong, priksa bercak.",
    adviceHeat: "🔥 Panas sumelet. Siram esuk/sore, pindhahake tanduran menyang panggonan iyup.",
    adviceGood: "🌤️ Cuacane kepenak kanggo ngopeni tanduran dina iki.",
    rainSkipBadge: "Bisa diliwati, arep udan",
    codes: {
      clear: "Padhang",
      cloudy: "Mendhung",
      fog: "Pedhut",
      rain: "Udan",
      lightRain: "Grimis",
      thunder: "Udan Bledheg",
      partlyCloudy: "Padhang Mendhung",
    },
  },
  home: {
    tasksHeading: "Pakaryan Dina Iki",
    tasksDoneCount: (done, total) => `${done}/${total} rampung`,
    emptyGardenPrompt: "Foto tanduran pisananmu banjur simpen ing Kebonku kanggo jadwal nyiram & rabuk otomatis.",
    emptyGardenCta: "📷 Foto tanduran pisanan",
    allTasksDoneTitle: "Kabeh tanduran wis diopeni dina iki 🎉",
    allTasksDoneDesc: "Apik banget! Priksa maneh sesuk miturut jadwal Kebonku.",
    overdueDays: (days) => `Kelewat ${days} dina`,
    taskWater: "Siram tanduran",
    taskFertilize: "Wenehi rabuk",
    taskRecheck: "Priksa maneh",
    streakHeading: "Ajeg Ngopeni",
    streakDaysText: (days) => `🔥 ${days} dina urut ngopeni tanduran`,
    streakDotActive: "wis",
    streakDotPending: "durung",
    weekdaysShort: ["Ahad", "Sen", "Sel", "Reb", "Kem", "Jum", "Sab"],
    attentionHeading: "Butuh Kawigaten",
    attentionFallbackProblem: "Perlu dipriksa",
    recheckBtn: "Priksa Maneh",
    historyHeading: "Priksa Pungkasan",
    clearHistoryBtn: "Busak riwayat",
    emptyStepsTitle: "Carane gampang banget:",
    emptyStep1: "1. Foto tanduran",
    emptyStep2: "2. Deleng masalahe",
    emptyStep3: "3. Tindakna langkah dina iki",
  },
  scan: {
    back: "Bali",
    recheckingPrefix: "📸 Mriksa perkembangan maneh:",
    guideTitle: "Pandhuan Foto Tanduran",
    guideSubtitle: "Tindakna 3 tips cekak iki supaya hasile luwih tepat:",
    tipClose: "🔍 Foto saka cedhak",
    tipBright: "☀️ Panggonan padhang",
    tipSingle: "🌿 Siji tanduran wae",
    exampleLink: "Deleng conto foto sing apik",
    exampleModalTitle: "Conto Foto Apik vs Kurang Cetha",
    exampleGoodTitle: "✅ Cedhak, cetha, tandha katon",
    exampleGoodDesc: "Arahake kamera cedhak menyang godhong utawa wit sing lara ing panggonan padhang.",
    exampleBadTitle: "❌ Adoh, peteng, burem",
    exampleBadDesc: "Foto kadohan, peteng, utawa goyang nggawe tandha angel diwaca.",
    exampleCloseBtn: "Ngerti",
    takePhotoBtn: "📷 Foto Tanduran",
    galleryBtn: "🖼️ Pilih saka Galeri",
    dropzoneText: "Seret & seleh foto tanduran ing kene, utawa klik kanggo milih file",
    dropzoneSubtext: "Bisa uga tempel gambar saka clipboard (Ctrl+V / Cmd+V)",
    webcamBtn: "🎥 Nganggo Webcam",
    webcamCaptureBtn: "📸 Jupuk Foto",
    webcamCancelBtn: "Tutup Kamera",
    webcamError: "Kamera ora bisa dibukak. Priksa izin kamera utawa pilih file foto.",
    reviewTitle: "Tinjau Foto",
    darkWarning: "Fotone rada peteng, hasile bisa kurang pas",
    complaintPlaceholder: "Critakna keluhane (opsional), contone godhong kuning wis seminggu",
    startAnalyzeBtn: "✅ Priksa Saiki",
    changePhotoBtn: "🔄 Ganti Foto",
  },
  analyzing: {
    step1: "Ngenali tandurane...",
    step2: "Mriksa godhong lan wit...",
    step3: "Nyiapake saran...",
    retryMessage: "Isih mriksa, sedhela maneh...",
    slowMessage: "Koneksine rada alon, ditunggu sekedhap ya",
    subtext: "Sedhela ya, dokter lagi mriksa kahanane tanduranmu.",
  },
  error: {
    title: "Wah, durung kasil",
    quota: "Dokter lagi rame. Coba maneh 1 menit maneh ya.",
    timeout: "Koneksi alon. Coba maneh ya.",
    server: "Ana gangguan sedhela. Coba maneh ya.",
    offline: "Sampeyan lagi offline. Priksa internete.",
    fileTooLarge: "Fotone kegedhen, coba foto maneh.",
    unreadableImage: "Fotone ora bisa diwaca, coba pilih foto liyane ya.",
    retryBtn: "Coba Maneh",
    pickOtherBtn: "Pilih Foto Liyane",
    backHomeBtn: "Bali menyang Ngarep",
  },
  result: {
    backHome: "Ngarep",
    notPlantMsg: "Kayane iki dudu tanduran 🌱 Coba foto godhong utawa wite saka cedhak.",
    tryAgainBtn: "Coba Maneh",
    photoTipPrefix: "📸 Supaya hasil luwih tepat:",
    retakeBtn: "Foto Maneh",
    statusLabels: {
      sehat: "Sehat 👍",
      perhatian: "Perlu Kawigaten",
      darurat: "Butuh Tumindak Cepet",
    },
    confidenceHigh: "Yakin banget",
    confidenceMedium: "Cukup yakin",
    confidenceLow: "Kurang yakin — coba foto luwih cedhak",
    wrongPlantLink: "Dudu tanduran iki?",
    wrongPlantPlaceholder: "Tulis jeneng tanduran sing bener",
    wrongPlantSubmit: "Priksa Maneh",
    whatIsWrongTitle: "Masalahe apa?",
    stepsTitleProblem: "Tindakna Dina Iki ✅",
    stepsTitleHealthy: "Perawatan Ajeg 🌿",
    allStepsCelebration: "Mantap! Kabeh langkah dina iki wis rampung 🎉",
    materialsTitle: "Bahan sing dibutuhake",
    materialsEmpty: "Ora perlu bahan tambahan mirunggan.",
    contagiousBanner: "⚠️ Bisa nular, adohna saka tanduran liyane",
    recheckTitle: (days) => `Priksa maneh ${days} dina maneh`,
    recheckSub: (time) => `Simpen pangeling ing kalender HP jam ${time}.`,
    reminderDownloaded: "Pangeling kalender kasil diundhuh!",
    remindMeBtn: "🔔 Elingna Aku",
    preventionTitle: "Supaya ora kedadeyan maneh",
    readAloudBtn: "🔊 Wacakna",
    stopReadingBtn: "⏹️ Mandheg",
    speechUnsupported: "Nyuwun pangapunten, fitur swara durung didhukung ing browser iki.",
    chatTitle: "💬 Takon Dokter Tanduran",
    chatLoading: "Dokter lagi nulis wangsulan...",
    chatPlaceholder: "Tulis pitakonan liyane...",
    chatSendLabel: "Kirim pitakonan",
    quickProblemChips: [
      "Yen bahane ora ana piye?",
      "Pira suwene mari?",
      "Perlu dipindhah pot?",
    ],
    quickHealthyChips: [
      "Kerepe disiram pira dina pisan?",
      "Perlu dirabuk?",
      "Cocok ing njero omah?",
    ],
    shareBtn: "📤 Bagikna",
    shareCardBtn: "🖼️ Bagikna Kertu",
    shareCardGenerating: "Nggawe kertu...",
    shareCardDone: "Kertu hasil wis siap dibagikake / diundhuh!",
    printBtn: "🖨️ Cetak",
    saveToGardenBtn: "➕ Simpen ing Kebonku",
    viewInGardenBtn: "🪴 Deleng ing Kebonku",
    recheckPlantBtn: "📸 Priksa Maneh Tanduran Iki",
    scanAnotherBtn: "🌱 Priksa Liyane",
    shareCopied: "Ringkesan wis disalin! Siap dikirim menyang WhatsApp.",
    shareCopyFailed: "Ora bisa nyalin teks ing browser iki.",
    progressCardTitle: "Perkembangan",
    progressBefore: "Sadurunge",
    progressAfter: "Saiki",
    progressBadges: {
      membaik: "⬆️ Luwih Apik",
      sama: "➡️ Podo",
      memburuk: "⬇️ Tambah Parah",
      pertama: "Priksa sepisanan",
    },
    shareCardUrlPrefix: "Priksa tanduranmu ing",
  },
  garden: {
    title: "Kebonku",
    countLabel: (count) => `${count} tanduran`,
    summaryLine: (s, p, d) => `🟢 Sehat ${s} · 🟡 Kawigaten ${p} · 🔴 Cepet ${d}`,
    emptyMsg: "Durung ana tanduran. Foto tanduranmu banjur simpen ing Kebonku",
    emptyCta: "📷 Foto Tanduran",
    statusShort: {
      sehat: "Sehat",
      perhatian: "Kawigaten",
      darurat: "Cepet",
    },
    nextSummary: {
      recheckToday: "Priksa maneh dina iki",
      recheckOverdue: (d) => `Priksa kelewat ${d} dn`,
      waterOverdue: (d) => `Telat siram ${d} dn`,
      waterToday: "Siram dina iki",
      waterTomorrow: "Siram sesuk",
      waterInDays: (d) => `Siram ${d} dn maneh`,
    },
    wishlistTitle: "🌱 Pengin Ditandur",
    wishlistCount: (n) => `${n} rencana`,
    removeWishlistBtn: "Busak rencana",
    difficultyLabels: {
      Mudah: "Gampang",
      Sedang: "Sedhengan",
      Sulit: "Angel",
    },
    locations: {
      "Dalam ruangan": "Njero omah",
      Teras: "Teras",
      Halaman: "Latar",
      Balkon: "Balkon",
    },
    saveSheetTitle: "Simpen ing Kebonku",
    nicknameLabel: "Jeneng celukan tanduran",
    nicknamePlaceholder: "Conto: Lombok Teras",
    locationLabel: "Panggonan tanduran",
    saveBtn: "Simpen",
    savingBtn: "Nyiapake jadwal perawatan...",
  },
  detail: {
    backToGarden: "Kebonku",
    scheduleTitle: "Jadwal Perawatan",
    waterEvery: (days, nextDate) => `💧 Siram saben ${days} dina — sabanjure: ${nextDate}`,
    fertilizeEvery: (days, nextDate) => `🌱 Rabuk saben ${days} dina — sabanjure: ${nextDate}`,
    wateredToast: "Jadwal siram wis dicathet! 💧",
    fertilizedToast: "Jadwal rabuk wis dicathet! 🌱",
    markWateredBtn: "💧 Wis Disiram",
    markFertilizedBtn: "🌱 Wis Dirabuk",
    recheckBtn: "📸 Priksa Maneh Tanduran Iki",
    notesTitle: "📝 Cathetan",
    notePlaceholder: "Conto: ganti pot, wiwit kembang, tambah kompos...",
    addNoteBtn: "Simpen Cathetan",
    noteAddedToast: "Cathetan wis disimpen!",
    timelineTitle: "Riwayat Kesehatan",
    timelineInitial: "Priksa sepisanan",
    timelineImproved: "Luwih Apik 📈",
    timelineStable: "Stabil",
    timelineWorsened: "Perlu kawigaten luwih",
    timelineNoteLabel: "📝 Cathetan",
    deleteBtn: "Busak saka Kebonku",
    deleteConfirmTitle: (name) => `Busak ${name}?`,
    deleteConfirmDesc: "Jadwal perawatan lan riwayat kesehatan tanduran iki ing Kebonku bakal dibusak.",
    cancelBtn: "Batal",
    confirmDeleteBtn: "Ya, Busak",
    todayLabel: "Dina iki",
    tomorrowLabel: "Sesuk",
    overdueLabel: (days) => `Kelewat ${days} dina`,
    printBtn: "🖨️ Cetak",
  },
  learn: {
    title: "Sinau",
    subtitle: "Takon dokter, kenali masalah godhong, resep pawon, lan golek tanduran anyar.",
    chatTitle: "💬 Takon Dokter Tanduran",
    quickChips: [
      "Kenapa godhong lombok keriting?",
      "Carane nandur tomat ing pot",
      "Tanduran sing tahan panas",
    ],
    chatPlaceholder: "Tulis pitakonan apa wae...",
    voiceStartLabel: "Takon nganggo swara",
    voiceStopLabel: "Mandheg rekam swara",
    problemsTitle: "🩺 Masalah Umum Tanduran",
    problems: [
      { id: "daun-menguning", emoji: "🍂", title: "Godhong Kuning" },
      { id: "kutu-daun", emoji: "🐛", title: "Kutu Godhong" },
      { id: "daun-keriting", emoji: "🌀", title: "Godhong Keriting" },
      { id: "busuk-akar", emoji: "🪴", title: "Bosok Oyot" },
      { id: "bercak-daun", emoji: "🔴", title: "Bercak Godhong" },
      { id: "ulat", emoji: "🐛", title: "Uler" },
      { id: "embun-tepung", emoji: "❄️", title: "Embun Glepung", subtitle: "putih ing godhong" },
      { id: "tanaman-layu", emoji: "🥀", title: "Tanduran Alom" },
    ],
    recipesTitle: "🧪 Resep Alami saka Pawon",
    ingredientsLabel: "Bahan:",
    dosageLabel: "Takaran:",
    stepsLabel: "Cara gawe:",
    usageLabel: "Cara nganggo:",
    recipes: [
      {
        id: "bawang-putih",
        emoji: "🧄",
        title: "Semprotan bawang putih",
        target: "Nggusah kutu godhong, uler cilik, lan ama",
        ingredients: ["5 siung bawang putih", "500 ml banyu resik", "2 tetes sabun cuci piring cair"],
        dosage: "5 siung bawang putih saben 500 ml banyu",
        steps: [
          "Geprek bawang putih, rendhem ing banyu sewengi.",
          "Saring banyune supaya ampas ora nyumbat semprotan.",
          "Campur 2 tetes sabun cuci piring, udhak rata.",
        ],
        usage: "Semprotake tipis ing ngisor godhong lan wit ing wayah sore.",
        safetyNote: "Coba dhisik ing 1-2 godhong, enteni 24 jam sadurunge disemprot menyang kabeh tanduran.",
      },
      {
        id: "air-sabun",
        emoji: "🫧",
        title: "Banyu sabun encer",
        target: "Mbasmi kutu putih lan kutu godhong",
        ingredients: ["1 liter banyu resik", "1/2 sendhok teh sabun cuci piring cair"],
        dosage: "1/2 sendhok teh sabun saben 1 liter banyu",
        steps: [
          "Lebokake banyu resik menyang botol semprot.",
          "Tambahi setengah sendhok teh sabun cair, kocok alon supaya ora akeh busane.",
        ],
        usage: "Semprot langsung menyang ama esuk utawa sore, bilas banyu resik sesuk esuke.",
        safetyNote: "Coba dhisik ing 1-2 godhong, enteni 24 jam sadurunge disemprot menyang kabeh tanduran.",
      },
      {
        id: "air-beras",
        emoji: "🍚",
        title: "Banyu leri (cucian beras)",
        target: "Rabuk cair alami supaya oyot lan godhong seger",
        ingredients: ["Banyu kumbahan beras sepisanan utawa kapindho"],
        dosage: "1 gelas (200 ml) kanggo pot ukuran sedheng",
        steps: [
          "Tadhahi banyu kumbahan beras putih ing wadah resik.",
          "Anggo langsung dina iku uga supaya ora mambu kecut.",
        ],
        usage: "Siramake ing lemah sakiwa tengene bonggol seminggu sepisan.",
        safetyNote: "Coba dhisik ing 1-2 godhong, enteni 24 jam sadurunge disemprot menyang kabeh tanduran.",
      },
      {
        id: "kulit-pisang",
        emoji: "🍌",
        title: "Rendheman kulit gedhang",
        target: "Nutrisi kalium alami supaya kembang lan woh luwih kuwat",
        ingredients: ["2 kulit gedhang mateng", "1 liter banyu resik"],
        dosage: "1 gelas banyu rendheman dicampur 1 gelas banyu biasa",
        steps: [
          "Iris cilik-cilik kulit gedhang banjur lebokake botol isi banyu.",
          "Rendhem 2 dina ing panggonan iyup, banjur saring banyune.",
        ],
        usage: "Siram menyang lemah 1-2 minggu sepisan nalika wiwit kembang.",
        safetyNote: "Coba dhisik ing 1-2 godhong, enteni 24 jam sadurunge disemprot menyang kabeh tanduran.",
      },
      {
        id: "cangkang-telur",
        emoji: "🥚",
        title: "Kulit endhog alus",
        target: "Sumber kalsium lan ngalangi siput/keong",
        ingredients: ["3-4 kulit endhog resik"],
        dosage: "1-2 sendhok pangan bubuk saben pot",
        steps: [
          "Kumbah resik kulit endhog banjur pepe nganti garing.",
          "Dheplok nganti alus kaya wedhi.",
        ],
        usage: "Sebarake rata ing ndhuwur lemah sesasi sepisan.",
        safetyNote: "Coba dhisik ing 1-2 godhong, enteni 24 jam sadurunge disemprot menyang kabeh tanduran.",
      },
      {
        id: "ampas-kopi",
        emoji: "☕",
        title: "Ampas kopi",
        target: "Nyuburake lemah lan nambah nitrogen kanggo godhong ijo",
        ingredients: ["Ampas kopi ireng murni (tanpa gula utawa susu)"],
        dosage: "1 sendhok pangan ampas garing saben pot",
        steps: [
          "Garingake ampas kopi ing piring supaya ora jamuren.",
          "Pastekake ora ana sisa gula utawa susu.",
        ],
        usage: "Campur tipis ing lapisan ndhuwur lemah 2 minggu sepisan.",
        safetyNote: "Coba dhisik ing 1-2 godhong, enteni 24 jam sadurunge disemprot menyang kabeh tanduran.",
      },
    ],
    recommendTitle: "🌿 Golek Tanduran sing Cocok",
    recommendSubtitle: "Pilih kahanane omahmu, entuk 4 saran tanduran sing pas.",
    q1Label: "1. Panggonan nandur",
    q1Options: [
      { value: "Kamar minim cahaya", label: "Kamar kurang srengenge" },
      { value: "Teras", label: "Teras" },
      { value: "Balkon panas", label: "Balkon panas" },
      { value: "Halaman", label: "Latar omah" },
    ],
    q2Label: "2. Wektu ngopeni",
    q2Options: [
      { value: "Jarang", label: "Arang" },
      { value: "Sedang", label: "Sedhengan" },
      { value: "Rajin", label: "Sregep" },
    ],
    q3Label: "3. Tujuan",
    q3Options: [
      { value: "Hiasan", label: "Hiasan" },
      { value: "Bisa dimakan", label: "Bisa dipangan" },
      { value: "Pembersih udara", label: "Resik hawa" },
      { value: "Obat herbal", label: "Jamu / herbal" },
    ],
    recommendBtn: "Golek Rekomendasi Tanduran",
    recommendLoading: "Nggolekake tanduran sing cocok...",
    savePlanBtn: "Simpen dadi rencana",
    savedPlanBtn: "✓ Kesimpen ing Pengin Ditandur",
    detailSigns: "Tandha-tandha",
    detailCauses: "Penyebab",
    detailSolutions: "Cara Ngatasi",
    detailPrevention: "Pencegahan",
    checkMyPlantBtn: "📷 Priksa tanduranku",
    reloadBtn: "Coba Maneh",
  },
  settings: {
    title: "Liyane",
    accessibilityHeading: "Aksesibilitas",
    languageLabel: "Basa",
    languageOptions: [
      { value: "id", label: "Indonesia", short: "ID" },
      { value: "en", label: "English", short: "EN" },
      { value: "jv", label: "Jawa", short: "JW" },
    ],
    themeLabel: "Tema tampilan",
    themeOptions: [
      { value: "system", label: "Melu Sistem" },
      { value: "light", label: "Padhang" },
      { value: "dark", label: "Peteng" },
    ],
    speechSpeedLabel: "Kecepatan swara wacakna",
    speechSpeedOptions: [
      { value: "slow", label: "Alon" },
      { value: "normal", label: "Biasa" },
    ],
    reminderTimeLabel: "Jam pangeling default (.ics)",
    dataHeading: "Data",
    downloadBackupBtn: "Undhuh Cadhangan Data",
    restoreBackupBtn: "Pulihake saka Cadhangan",
    deleteAllBtn: "Busak Kabeh Data",
    backupDownloaded: "File cadhangan kasil diundhuh!",
    restoreSuccess: (plants, history) =>
      `Kasil mulihake ${plants} tanduran & ${history} riwayat.`,
    restoreInvalid: "File cadhangan ora sah utawa rusak.",
    deleteAllConfirmTitle: "Busak Kabeh Data?",
    deleteAllConfirmDesc:
      "Kabeh tanduran ing Kebonku, riwayat priksa, streak, lan pencapaian ing HP iki bakal dibusak permanen.",
    deleteAllConfirmBtn: "Ya, Busak Kabeh",
    deleteAllSuccess: "Kabeh data wis dibusak.",
    achievementsHeading: "Pencapaian",
    achievementsUnlockedCount: (done, total) => `${done}/${total} kebukak`,
    unlockedText: "Kebukak",
    lockedText: "Kekunci",
    newAchievementToast: "Pencapaian Anyar!",
    achievements: {
      first_scan: {
        title: "Langkah Sepisanan",
        description: "Nindakake scan tanduran sepisanan",
      },
      three_plants: {
        title: "Duwe Kebon",
        description: "Simpen 3 tanduran ing Kebonku",
      },
      water_seven: {
        title: "Sregep Nyiram",
        description: "Centhang nyiram kaping 7",
      },
      streak_seven: {
        title: "Seminggu Setia",
        description: "Gegayuhan ajeg ngopeni 7 dina",
      },
      plant_healer: {
        title: "Juru Slamet Tanduran",
        description: "Tanduran statuse luwih apik",
      },
    },
    aboutHeading: "Babagan",
    aboutDesc:
      "Dokter Tanduran ngewangi sapa wae mriksa kesehatan tanduran lan ngopeni saben dina nganggo basa prasaja lan bahan pawon.",
    aboutPrivacy: "Foto ora disimpen ing server. Riwayat mung kesimpen ing perangkatmu.",
    aboutDisclaimer: "Saran AI dudu pengganti ahli tetanen.",
    aboutCredit: "Digawe nganggo Google AI Studio & Gemini kanggo DevFest Surabaya 2026.",
  },
  time: {
    justNow: "Nembe wae",
    minutesAgo: (m) => `${m} menit kepungkur`,
    hoursAgo: (h) => `${h} jam kepungkur`,
    daysAgo: (d) => `${d} dina kepungkur`,
    monthsAgo: (m) => `${m} sasi kepungkur`,
  },
};

const DICTIONARIES: Record<AppLanguage, TranslationDictionary> = {
  id: ID_DICT,
  en: EN_DICT,
  jv: JV_DICT,
};

export function getTranslations(lang: AppLanguage = "id"): TranslationDictionary {
  return DICTIONARIES[lang] ?? ID_DICT;
}

export function getSpeechLocale(lang: AppLanguage = "id"): string {
  return lang === "en" ? "en-US" : "id-ID";
}
