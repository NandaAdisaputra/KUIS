document.addEventListener('DOMContentLoaded', function () {

    // --- KONFIGURASI UTAMA ---
    const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyghy6297AYj3Rmrl6Eosq6VjPKz79v9ZrR4VCQo8-LqyxwmjId2xMZX87Slxq1A7HD/exec";

    const TIME_LIMIT_MINUTES = 15;
    const QUESTIONS_TO_DISPLAY = 30;
    const MAX_VIOLATIONS = 3; // Batas maksimal nyontek (pindah tab)

    // --- STATE ---
    let studentName = "";
    let timeRemaining = TIME_LIMIT_MINUTES * 60;
    let timerInterval;
    let isQuizActive = false;
    let selectedQuestions = [];
    let violationCount = 0; // Hitungan pelanggaran

    // --- DATABASE SOAL (CONTOH) ---
    const questionBank = [
        {
            id: "q1",
            question: "Pada rapat dewan guru, Kepala Sekolah meminta 3 orang guru untuk mengikuti pelatihan. Kegiatan pelatihan ini sesuai dengan salah satu dari kode etik guru yaitu Melaksanakan tugas mengajar dengan penuh tanggung jawab dan profesionalisme. Namun ada salah seorang guru yang ditunjuk untuk mengikuti pelatihan menolak secara keras kegiatan tersebut dengan alasan pribadi dan cenderung kurang tepat. Tindakan Anda sebagai sesama rekan guru adalah ...",
            options: {
                A: "memaklumi alasan guru tersebut mengingat karaktemya yang keras dan tidak mau mengikuti perintah",
                B: "melakukan pendekatan dan komunikasi pribadi kepada guru yang menolak pelatihan dengan mengingatkan akan profesinya sebagai guru dan kode etik yang harus diikuti",
                C: "memberikan waktu kepada guru tersebut untuk bisa menerima tugas pelatihan yang diberikan dan menyelesaikan tugas-tugas yang terpenting dahulu",
                D: "meminta kepala sekolah untuk memberikan alternatif kegiatan lain yang bisa diterima oleh guru tersebut",
                E: "memberikan alternatif alasan yang diajukan agar relevan dengan profesinya sebagai guru"
            },
            correctAnswer: "B",
            explanation: "Jawaban yang paling tepat adalah B. Sebagai rekan sejawat, kita memiliki peran untuk saling mengingatkan dalam kebaikan dan profesionalisme (Kompetensi Sosial & Kepribadian). \n\n1. Opsi B menunjukkan sikap asertif dan kepedulian. Pendekatan pribadi (komunikasi persuasif) dilakukan agar rekan tersebut tidak merasa digurui di depan umum, namun tetap disadarkan akan kewajibannya untuk mengembangkan diri sesuai Kode Etik Guru.\n2. Opsi A dan C merupakan tindakan pembiaran (pasif) yang tidak menyelesaikan masalah pelanggaran etika.\n3. Opsi D melangkahi wewenang kepala sekolah dan membenarkan penolakan tanpa dasar yang kuat.\n4. Opsi E mengajarkan ketidakjujuran/manipulasi.\n\nInti dari soal ini adalah bagaimana Anda mempengaruhi rekan kerja untuk kembali ke jalur profesional tanpa menimbulkan konflik."
        },
        {
            id: "q2",
            question: "Seorang guru memberikan tugas kepada mahasiswa untuk membuat modul pembelajaran tentang sistem operasi yang mencakup penjadwalan CPU dan manajemen memori. Modul tersebut harus dapat digunakan oleh siswa dengan berbagai tingkat pemahaman teknologi. Langkah mana yang paling tepat dalam mendesain modul tersebut?",
            options: {
                A: "Menyertakan latihan soal interaktif yang mencakup skenario penjadwalan CPU",
                B: "Menambahkan teori penjadwalan CPU tanpa contoh nyata",
                C: "Menggunakan studi kasus untuk menunjukkan manajemen memori dalam sistem operasi populer",
                D: "Menghindari penggunaan ilustrasi untuk menjaga kesederhanaan materi",
                E: "Menyediakan panduan langkah-demi-langkah untuk konfigurasi manajemen memori di berbagai sistem operasi"
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C. Materi Sistem Operasi (seperti manajemen memori dan CPU) bersifat abstrak dan sulit dibayangkan oleh pemula.\n\n1. Menggunakan **Studi Kasus (Opsi C)** pada OS populer (seperti Android atau Windows) adalah pendekatan Kontekstual (Contextual Teaching and Learning). Ini memungkinkan siswa dengan pemahaman rendah untuk melihat relevansi ('oh, ini alasan HP saya lemot'), sementara siswa tingkat lanjut bisa menganalisis teknisnya.\n2. Opsi A baik sebagai evaluasi, namun bukan langkah desain utama untuk pemahaman konsep awal.\n3. Opsi B dan D sangat tidak disarankan karena materi abstrak wajib dibantu dengan contoh konkret dan visualisasi.\n4. Opsi E terlalu teknis (prosedural) dan mungkin terlalu sulit bagi siswa dengan pemahaman dasar."
        },
        {
            id: "q3",
            question: "Pada pembelajaran di kelas dengan menerapkan metode Case-Based Learning, Anda sebagai guru memberikan contoh kasus yang terjadi di lapangan yang berkaitan dengan materi tersebut. Pembelajaran dilanjutkan dengan diskusi kelompok yang membahas mengenai kasus yang disampaikan. Saat pemaparan hasil diskusi, ada dua kelompok yang berbeda pendapat mengenai penyebab dan cara menyelesaikan kasus tersebut. Kedua kelompok mempunyai argumen yang menurut mereka kuat sehingga kelompok lainnya dianggap salah. Sebagai guru, tindakan yang dapat dilakukan adalah ...",
            options: {
                A: "memilih bersikap netral terhadap kedua kelompok karena ada unsur kebenaran dari argumen yang disampaikan oleh kedua kelompok tersebut",
                B: "membiarkan kedua kelompok saling berargumen mempertahankan pendapatnya masing-masing karena kedua kelompok memiliki alasan yang kuat dan sebagai bentuk kebebasan berpendapat",
                C: "meminta salah satu kelompok mengalah karena argumen yang disampaikan oleh kelompok lainnya dirasa lebih rasional karena didasarkan pada informasi yang jelas dan terpercaya",
                D: "menyampaikan kepada kedua kelompok kekurangan dan kelebihan argumen yang disampaikan oleh masing-masing kelompok sehingga kedua kelompok dapat menerima pendapat dari kelompok lainnya",
                E: "meminta kedua kelompok untuk menyampaikan alasannya dengan jelas menggunakan referensi yang dapat dipercaya sehingga kedua kelompok dapat menerima kebenaran dari kelompok lainnya"
            },
            correctAnswer: "D",
            explanation: "Jawaban yang paling tepat adalah D. Dalam model Case-Based Learning (CBL) atau Problem-Based Learning (PBL), peran guru adalah sebagai fasilitator dan moderator.\n\n1. **Analisis Opsi D (Benar):** Guru bertindak menjembatani perbedaan dengan menyoroti sisi positif (kelebihan) dan celah (kekurangan) dari argumen kedua belah pihak. Ini adalah proses *sintesis*. Tujuannya agar siswa tidak hanya merasa 'benar sendiri', tetapi memahami perspektif lain dan belajar berpikir kritis secara objektif.\n2. **Analisis Opsi A & B (Salah):** Sikap netral pasif atau membiarkan debat tanpa arah tidak memberikan konklusi pembelajaran (learning outcome) yang jelas. Siswa bisa pulang dengan kebingungan.\n3. **Analisis Opsi C (Salah):** Meminta siswa mengalah mematikan motivasi dan nalar kritis. Guru tidak boleh memihak secara subjektif tanpa bedah argumen.\n4. **Analisis Opsi E (Pengecoh):** Meminta referensi itu bagus, tetapi dalam situasi *deadlock* (jalan buntu) di mana kedua tim sudah merasa kuat, guru harus turun tangan untuk meluruskan dan memadukan pandangan, bukan sekadar meminta siswa bicara lagi."
        },
        {
            id: "q4",
            question: "Pada saat guru mengajar di kelas, diperoleh sikap siswa yang kurang fokus terhadap materi yang dijelaskan oleh guru di depan kelas. Untuk mengatasi permasalahan tersebut, guru tersebut harus mampu menerapkan keterampilan memberi penguatan dalam proses pembelajaran. Bentuk keterampilan memberi penguatan yang dapat dilakukan oleh guru adalah berupa ...",
            options: {
                A: "ungkapan verbal, mendekati, sentuhan, kegiatan yang menyenangkan, dan simbol",
                B: "pemberian acuan, pemusatan, pemindahan giliran, penyebaran, pemberian waktu berpikir dan tuntunan",
                C: "kesenyapan, suara, mimik dan gerak, kontak pandang, dan perubahan posisi",
                D: "kejelasan, penggunaan contoh, pengorganisasian, penekanan, balikan, ajukan pertanyaan, dan ketepatan maksud",
                E: "mengulangi jawaban siswa, menjawab pertanyaan sendiri, dan menentukan siswa menjawab"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang benar adalah A. Dalam teori Microteaching, keterampilan memberi penguatan (Reinforcement Skills) bertujuan untuk meningkatkan perhatian dan memotivasi siswa.\n\nKomponen penguatan meliputi:\n1. **Verbal:** Pujian ('Bagus', 'Tepat sekali').\n2. **Gestural/Mimik:** Acungan jempol, senyuman.\n3. **Mendekati (Proximity):** Guru berjalan mendekati siswa yang kurang fokus atau yang berprestasi.\n4. **Sentuhan (Contact):** Menepuk pundak (secara wajar dan etis).\n5. **Kegiatan Menyenangkan:** Memberi games atau ice breaking.\n6. **Simbol:** Memberi bintang atau nilai tambahan.\n\nAnalisis Opsi lain:\n- B adalah komponen Keterampilan Bertanya.\n- C adalah komponen Keterampilan Mengadakan Variasi.\n- D adalah komponen Keterampilan Menjelaskan."
        },
        {
            id: "q5",
            question: "Seorang guru menjelaskan tentang traffic shaping dalam manajemen bandwidth. Teknik ini digunakan untuk mengoptimalkan penggunaan bandwidth di jaringan. Manakah dari pernyataan berikut yang paling tepat menggambarkan traffic shaping?",
            options: {
                A: "Bagaimana traffic shaping membatasi kecepatan transfer data untuk aplikasi tertentu?",
                B: "Apa tujuan dari traffic shaping dalam jaringan komputer?",
                C: "Bagaimana traffic shaping dapat meningkatkan kinerja jaringan?",
                D: "Apa perbedaan antara traffic shaping dan bandwidth throttling?",
                E: "Mengapa traffic shaping penting untuk manajemen bandwidth di jaringan sekolah?"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang paling tepat adalah A. \n\nPenjelasan: Traffic Shaping (pembentukan lalu lintas) adalah teknik manajemen bandwidth yang bekerja dengan cara **membatasi** (limiting) atau menahan (buffering) paket data yang keluar agar sesuai dengan kecepatan yang diinginkan. \n\n1. Opsi A secara spesifik menyoroti mekanisme kerja Traffic Shaping yaitu 'membatasi kecepatan transfer data' untuk aplikasi/layanan tertentu agar bandwidth tidak habis oleh satu pengguna saja.\n2. Opsi B, C, dan E lebih berbicara tentang tujuan dan dampak, bukan deskripsi teknis cara kerjanya.\n3. Opsi D membahas perbandingan, bukan definisi langsung."
        },
        {
            id: "q6",
            question: "Untuk mengajarkan siswa tentang penggunaan query dalam RDBMS, guru memberikan tugas untuk mencari data dalam sebuah tabel yang merefleksikan latar belakang ekonomi siswa. Contohnya, tabel berisi informasi siswa dan beasiswa yang mereka terima. Langkah mana yang paling tepat untuk membantu siswa memahami cara menulis query untuk menampilkan siswa yang menerima beasiswa?",
            options: {
                A: "Menyuruh siswa membaca dokumentasi SQL",
                B: "Memberikan contoh query yang mencari data secara umum tanpa kaitan dengan tabel siswa",
                C: "Meminta siswa menulis query untuk SELECT * FROM tabel_beasiswa WHERE Jumlah_Beasiswa > 0",
                D: "Menyuruh siswa membuat presentasi tentang manfaat beasiswa",
                E: "Menjelaskan teori SQL dengan konsep dasar tanpa menggunakan contoh konkret untuk memberikan pemahaman fundamental"
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C. \n\nPenjelasan Pedagogik & Teknis:\n1. **Contextual Teaching and Learning (CTL):** Pembelajaran coding/SQL paling efektif jika langsung dipraktikkan pada studi kasus yang relevan (data beasiswa siswa).\n2. **Direct Instruction (Opsi C):** Guru membimbing siswa menulis sintaks spesifik (`WHERE`) yang memecahkan masalah nyata (filter data > 0). Ini langsung menyasar kompetensi teknis yang diinginkan.\n3. **Analisis Pengecoh:**\n   - Opsi A & E (Teoritis) terlalu abstrak dan pasif untuk materi keterampilan praktis seperti SQL.\n   - Opsi B (Contoh umum) kurang efektif karena siswa harus menerjemahkan lagi konteksnya, seringkali membingungkan pemula.\n   - Opsi D (Presentasi) tidak mengajarkan keterampilan teknis menulis query, melainkan soft skill."
        },
        {
            id: "q7",
            question: "Suatu rancangan pembelajaran memperlihatkan bahwa langkah-langkah pembelajaran yang tersusun tidak menggambarkan sintaks model pembelajaran yang sudah dituliskan di dalam rancangan pembelajaran tersebut. Sebagai guru yang diharuskan menggunakan rancangan tersebut, tindakan yang perlu dilakukan adalah ...",
            options: {
                A: "menggunakan rancangan pembelajaran tersebut sebagai acuan melaksanakan pembelajaran agar pelaksanaan tahapan pembelajarannya lebih terarah",
                B: "bertanya kepada guru yang membuat rancangan pembelajaran tersebut terkait rincian sintaks model pembelajaran yang digunakan",
                C: "memperbaiki tahapan pembelajaran di rancangan pembelajaran sesuai dengan sintaks model pembelajaran dan melaksanakannya dalam kelas",
                D: "menyesuaikan sintaks pembelajaran dalam rancangan pembelajaran sesuai model pembelajarannya agar tahapan pembelajaran lebih jelas",
                E: "pelaksanaan pembelajaran di kelas menggunakan sintaks model yang digunakan meskipun di rancangan pembelajaran tidak dilakukan perbaikan"
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C. \n\nPenjelasan: Guru profesional memiliki kewenangan dan kewajiban untuk memastikan perencanaan pembelajaran (RPP/Modul Ajar) valid secara pedagogis sebelum dieksekusi.\n\n1. **Analisis Masalah:** Terjadi inkonsistensi antara 'Label Model' (misal: ditulis PBL) dengan 'Isi Langkah' (misal: isinya malah ceramah biasa).\n2. **Solusi (Opsi C):** Guru harus melakukan revisi (perbaikan) pada dokumen rancangan terlebih dahulu agar sinkron, baru kemudian melaksanakannya. Ini menunjukkan guru paham sintaks yang benar dan tertib administrasi.\n3. **Mengapa bukan E?** Opsi E melakukan tindakan benar di kelas tapi administrasinya salah (tidak diperbaiki). Guru profesional harus tertib administrasi (perencanaan) dan pelaksanaan.\n4. **Mengapa bukan A?** Mengikuti panduan yang salah akan menyebabkan pembelajaran tidak efektif dan tujuan model tidak tercapai."
        },
        {
            id: "q8",
            question: "Seorang guru ingin merancang proyek akhir untuk kelas pemrograman web yang memungkinkan siswa untuk membangun literasi dan numerasi secara efektif. Proyek mana yang paling tepat untuk tujuan ini?",
            options: {
                A: "Menyuruh siswa menulis esai tentang pentingnya pemrograman web agar siswa dapat mengeksplorasi dampak dan manfaat pemrograman web dalam mewujudkan aplikasi, situs web, dan layanan online yang inovatif, efisien, dan mudah diakses oleh pengguna di seluruh dunia.",
                B: "Membuat siswa membuat halaman web statis sederhana tanpa fungsi interaktif agar siswa dapat mempraktikkan keterampilan dasar dalam merancang tata letak, mengatur konten, dan memformat elemen-elemen HTML dan CSS untuk membuat halaman web yang responsif dan estetis.",
                C: "Mengembangkan aplikasi web interaktif yang menggunakan data numerik dari API publik (misalnya, data cuaca atau keuangan) untuk memvisualisasikan informasi dalam bentuk grafik dan tabel, serta menyediakan analisis berbasis teks yang menjelaskan tren data.",
                D: "Menugaskan siswa untuk membaca buku tentang sejarah internet untuk membantu siswa memahami evolusi, perkembangan, dan dampak revolusi digital yang telah mengubah cara kita berkomunikasi, bekerja, dan hidup sehari-hari.",
                E: "Mengadakan ujian teori tentang dasar-dasar HTML dan CSS yang memungkinkan untuk menguji pemahaman siswa tentang konsep, sintaksis, dan prinsip dasar yang terkait dengan pembuatan halaman web menggunakan kedua bahasa pemrograman tersebut."
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C. \n\nPenjelasan Integrasi Literasi & Numerasi:\n1. **Numerasi (Data & Grafik):** Dalam opsi C, siswa harus mengolah data angka (cuaca/keuangan) dari API dan mengubahnya menjadi visualisasi (grafik/tabel). Ini membutuhkan pemahaman logika matematika dan statistik.\n2. **Literasi (Analisis & Interpretasi):** Siswa diminta menulis analisis tren data. Ini melatih kemampuan membaca data dan menuangkannya ke dalam narasi yang logis.\n3. **Keterampilan Kejuruan:** Secara teknis, ini adalah proyek tingkat tinggi (mengambil data API) yang sesuai dengan standar SMK/Vokasi.\n\nAnalisis Opsi Lain:\n- A & D hanya fokus pada Literasi (membaca/menulis) tanpa aspek teknis coding yang mendalam.\n- B hanya fokus pada keterampilan teknis dasar (tampilan) tanpa analisis data (Numerasi).\n- E adalah evaluasi sumatif (ujian), bukan pembelajaran berbasis proyek (PjBL)."
        },
        {
            id: "q9",
            question: "Seorang guru ingin mengajarkan siswa tentang keamanan jaringan nirkabel dengan studi kasus tentang serangan peretasan WiFi. Bagaimana cara yang paling efektif bagi guru untuk menyampaikan konsep ini kepada siswa?",
            options: {
                A: "Menyebarkan daftar sandi WiFi dari jaringan terdekat dan meminta siswa untuk mencoba masuk",
                B: "Menyajikan materi tentang jenis-jenis serangan WiFi dengan contoh-contoh kasus",
                C: "Menugaskan siswa untuk membuat perangkat peretas WiFi dan mencoba serangan di jaringan sendiri",
                D: "Menyajikan materi tentang keamanan jaringan WiFi tanpa contoh nyata",
                E: "Mengundang seorang peretas profesional untuk melakukan demonstrasi serangan WiFi"
            },
            correctAnswer: "B",
            explanation: "Jawaban yang paling tepat dan etis adalah B. \n\nPenjelasan Pedagogik & Etika:\n1. **Case-Based Learning (Opsi B):** Cara terbaik mempelajari keamanan adalah menganalisis 'post-mortem' atau bedah kasus serangan yang pernah terjadi. Siswa belajar *pola* serangan untuk membangun *pertahanan*, tanpa harus melakukan tindakan ilegal.\n2. **Etika Digital (Why not A & C?):** \n   - Opsi A mengajak siswa melakukan tindakan ilegal (akses tanpa izin).\n   - Opsi C berisiko tinggi jika tidak dilakukan dalam lingkungan isolasi total (Sandbox/Lab Khusus). Jika siswa belum matang secara emosional, mereka bisa menyalahgunakan alat tersebut di luar sekolah.\n3. **Efektivitas (Why not D?):** Tanpa contoh kasus, materi keamanan jaringan akan sangat sulit dibayangkan (abstrak)."
        },
        {
            id: "q10",
            question: "Metode yang dilakukan guru saat mengajar informatika dalam menerapkan model belajar kolaboratif secara daring bisa dengan memberi tugas tentang suatu pokok bahasan yang berbeda-beda pada anggota suatu kelompok. Setelah itu, setiap kelompok akan mendapatkan tes menyangkut keseluruhan materi. Hal ini bertujuan agar guru bisa melihat kelompok mana yang memahami topik secara baik dan mendalam. Metode yang digunakan guru tersebut adalah ...",
            options: {
                A: "Jigsaw procedure (JP)",
                B: "Bercerita melalui aplikasi video konferensi",
                C: "Learning together (LT)",
                D: "Teams - games - tournament (TGT)",
                E: "Brainwriting"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang benar adalah A (Jigsaw). \n\nPenjelasan:\n1. **Ciri Utama Jigsaw:** Materi pelajaran dipecah menjadi bagian-bagian kecil (sub-topik). Setiap anggota kelompok bertanggung jawab atas satu bagian tersebut (menjadi 'ahli'), lalu mengajarkannya kepada teman sekelompoknya.\n2. **Konteks Soal:** Disebutkan 'pokok bahasan yang berbeda-beda pada anggota', ini sesuai dengan konsep kepingan puzzle (Jigsaw). Agar bisa mengerjakan 'tes keseluruhan', siswa WAJIB saling mengajar satu sama lain.\n3. **Analisis Opsi Lain:**\n   - TGT (Opsi D) fokus pada kompetisi/lomba antar tim.\n   - Learning Together (Opsi C) biasanya satu kelompok mengerjakan satu lembar kerja yang sama bersama-sama, tidak dipecah sub-topiknya.\n   - Brainwriting (Opsi E) adalah metode curah pendapat (ide), bukan pendalaman materi."
        },
        {
            id: "q11",
            question: "Guru informatika kelas X SMK akan merancang desain pembelajaran mata pelajaran multimedia dengan menerapkan model Project Based Learning (PjBL). Luaran produk yang dihasilkan adalah animasi video tutorial berbasis animaker. Dalam mendesain pembelajaran guru tersebut menentukan tahapan-tahapan (syntax) yang harus dilakukan. Tahapan awal model PjBL yang ditetapkan oleh guru tersebut adalah ...",
            options: {
                A: "membahas kelayakan proyek yang telah dibuat dan membuat laporan untuk dipaparkan kepada orang lain",
                B: "peserta didik berdiskusi menyusun rencana pembuatan proyek pemecahan masalah yang meliputi pembagian tugas, persiapan alat, bahan, media, dan sumber yang dibutuhkan",
                C: "peserta didik melakukan pembuatan proyek sesuai jadwal, mencatat setiap tahapan, mendiskusikan masalah yang muncul selama penyelesaian proyek dengan guru",
                D: "peserta didik menyusun jadwal penyelesaian proyek dengan memperhatikan batas waktu yang telah ditentukan",
                E: "peserta didik melakukan pembuatan proyek sesuai jadwal, mencatat setiap tahapan, mendiskusikan masalah yang muncul selama penyelesaian proyek secara kolaboratif dengan orang lain"
            },
            correctAnswer: "B",
            explanation: "Jawaban yang benar adalah B. \n\nPenjelasan Sintaks PjBL:\nUrutan logis PjBL adalah: Pertanyaan Mendasar -> **Perencanaan (Opsi B)** -> Penjadwalan (Opsi D) -> Pelaksanaan & Monitoring (Opsi C/E) -> Penilaian & Evaluasi (Opsi A).\n\nDi antara pilihan yang ada, Opsi B (Mendesain Perencanaan Proyek) adalah langkah paling awal. Di tahap ini, siswa mulai mengorganisir tim, membagi tugas, dan menyiapkan alat/bahan sebelum masuk ke tahap penjadwalan atau eksekusi."
        },
        {
            id: "q12",
            question: "Seorang guru ingin memastikan bahwa siswa memahami cara menginstal dan mengkonfigurasi perangkat keras komputer dengan benar. Langkah mana yang harus dilakukan guru untuk mengorganisasi pembelajaran ini agar memudahkan pemahaman siswa?",
            options: {
                A: "Memberikan ceramah detail tentang langkah-langkah instalasi perangkat keras, mulai dari persiapan perangkat dan perangkat lunak, serta proses pemasangan fisik.",
                B: "Menyediakan video tutorial yang menunjukkan proses instalasi perangkat keras, disertai dengan latihan praktis di laboratorium komputer.",
                C: "Menyuruh siswa membaca manual instalasi perangkat keras tanpa bimbingan, dengan tujuan memberikan mereka kesempatan untuk mengembangkan keterampilan mandiri.",
                D: "Memberikan soal tes tertulis yang mencakup langkah-langkah instalasi perangkat keras, termasuk persiapan, pemasangan fisik, konfigurasi, dan pengujian.",
                E: "Menyuruh siswa menulis esai tentang pentingnya perangkat keras komputer."
            },
            correctAnswer: "B",
            explanation: "Jawaban yang paling tepat adalah B. \n\nPenjelasan Pedagogik:\n1. **Kombinasi Audiovisual & Kinestetik:** Merakit komputer adalah keterampilan fisik (psikomotorik). Siswa SMK butuh melihat contoh nyata (Video Tutorial) dan mempraktikkannya langsung (Latihan Praktis).\n2. **Scaffolding:** Opsi B memberikan bantuan bertahap (nonton dulu, baru coba). \n3. **Analisis Pengecoh:**\n   - Opsi A (Ceramah) kurang efektif untuk keterampilan fisik karena siswa hanya mendengar tanpa melihat/menyentuh.\n   - Opsi C (Baca manual sendiri) terlalu berisiko kerusakan alat jika tanpa bimbingan awal.\n   - Opsi D & E adalah metode evaluasi (tes), bukan metode pengajaran."
        },
        {
            id: "q13",
            question: "Guru menjelaskan kepada siswa tentang proses editing video menggunakan perangkat lunak Adobe Premiere Pro. Bagaimana guru dapat memastikan bahwa siswa memahami tahapan dasar dalam proses editing video?",
            options: {
                A: "Apa langkah pertama yang harus dilakukan saat memulai proyek baru di Adobe Premiere Pro?",
                B: "Bagaimana cara menambah transisi antara dua klip video?",
                C: "Mengapa penting untuk memahami timeline dalam proses editing video?",
                D: "Apa perbedaan antara trimming dan splitting dalam editing video?",
                E: "Bagaimana cara mengatur kecepatan video di Adobe Premiere Pro?"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang paling tepat adalah A. \n\nPenjelasan Pedagogik:\n1. **Fokus pada 'Tahapan Dasar':** Pertanyaan meminta guru mengecek pemahaman tentang *tahapan* (alur/workflow). Alur paling krusial dalam editing adalah inisialisasi proyek (New Project, Setting Sequence, Import Media). Jika siswa gagal di langkah pertama ini, tahapan selanjutnya tidak bisa dilakukan.\n2. **Diagnostic Assessment:** Opsi A berfungsi sebagai pertanyaan diagnostik untuk memastikan siswa siap masuk ke tahap editing teknis.\n3. **Analisis Opsi Lain:**\n   - Opsi B, D, dan E adalah pertanyaan tentang *teknik spesifik* (fitur), bukan tahapan dasar alur kerja secara umum.\n   - Opsi C adalah pertanyaan *konseptual* tentang antarmuka, bukan tentang prosedur kerja."
        },
        {
            id: "q14",
            question: "Pak Agus adalah seorang guru informatika yang akan menyusun desain pembelajaran pada mata pelajaran desain perencanaan produk. Melalui model Project based learning, guru tersebut menerapkan teori konstruktivistik dalam desain pembelajarannya. Tahap pertama yang perlu diperhatikan oleh guru dalam merancang pembelajaran tersebut adalah ...",
            options: {
                A: "guru meminta peserta didik untuk mencari solusi atau menyelidiki konsep yang telah dipaparkan. Kegiatan tersebut bisa diisi dengan membaca buku, mencari referensi dari berbagai sumber, atau mengorganisasi ilmu-ilmu yang relevan.",
                B: "peserta didik diminta untuk memberikan pemaparan tentang konsep yang dirumuskan berdasarkan pengetahuan yang telah diperolehnya. Selain itu juga bisa memberikan penguatan berdasarkan keilmuan yang guru miliki",
                C: "mengondisikan suasana belajar di kelas menjadi lebih hangat, santun, dan penuh wibawa. Dengan demikian, guru bisa mendorong peserta didik untuk bisa menerapkan pemahaman konseptual yang telah diperolehnya di kehidupan sehari-hari",
                D: "guru harus bisa memancing peserta didik tentang suatu pokok bahasan atau konsep, misalnya dengan memberikan sejumlah pertanyaan yang bersifat clickbait di kehidupan sehari-hari. Lalu, guru bisa mulai membangun komunikasi dua arah agar mereka bersedia memberikan gambaran umumnya.",
                E: "guru membentuk pemikiran peserta didik bahwa bekerja secara mandiri akan menghasilkan kegiatan belajar yang lebih bermakna."
            },
            correctAnswer: "D",
            explanation: "Jawaban yang paling tepat adalah D. \n\nPenjelasan Teori Konstruktivistik & PjBL:\n1. **Fase Orientasi/Apersepsi (Opsi D):** Dalam teori konstruktivisme (Jean Piaget/Vygotsky), siswa membangun pengetahuan baru di atas pengetahuan lama. Oleh karena itu, langkah pertama guru WAJIB memancing (*triggering*) skema berpikir siswa dengan pertanyaan pemantik yang relevan dengan kehidupan sehari-hari (kontekstual).\n2. **Kesesuaian dengan PjBL:** Ini selaras dengan Sintaks 1 PjBL: *Penentuan Pertanyaan Mendasar*.\n3. **Analisis Opsi Lain:**\n   - Opsi A adalah tahap Eksplorasi (tahap selanjutnya).\n   - Opsi B adalah tahap Komunikasi/Evaluasi.\n   - Opsi E bertentangan dengan PjBL yang biasanya mengutamakan kolaborasi (Social Constructivism)."
        },
        {
            id: "q15",
            question: "Sebagai seorang guru baru di sebuah Sekolah Menengah Kejuruan, Anda memperhatikan bahwa beberapa siswa di kelas Anda tampak kurang termotivasi dan pasif dalam aktivitas pembelajaran. Beberapa siswa sering terlambat masuk kelas, menunjukkan tanda-tanda bosan, dan ada beberapa insiden kecil dimana siswa terlibat dalam pertengkaran ringan. Anda ingin menciptakan suasana belajar mengajar yang sehat, positif, dan menyenangkan sehingga siswa merasa lebih termotivasi untuk belajar. Tindakan yang dapat dilakukan Anda adalah ...",
            options: {
                A: "menggunakan teknik pengajaran yang lebih interaktif dan menyenangkan",
                B: "meminta siswa memberikan umpan balik pada akhir pembelajaran",
                C: "menetapkan tata tertib selama proses pembelajaran dengan ketat",
                D: "mengatur waktu untuk kegiatan relaksasi melalui ice breaking",
                E: "mengadakan kegiatan khusus untuk mendekati siswa secara emosional secara berkala"
            },
            correctAnswer: "E",
            explanation: "Jawaban yang paling tepat adalah E. \n\nPenjelasan Psikologi Pendidikan:\n1. **Faktor 'Guru Baru':** Sebagai pendatang baru, tantangan utama adalah belum terbangunnya *Chemistry* atau ikatan emosional (Rapport) dengan siswa. Masalah seperti terlambat dan pertengkaran seringkali adalah bentuk 'uji coba' siswa terhadap otoritas guru atau cari perhatian.\n2. **Pendekatan Humanis (Opsi E):** Sebelum memperbaiki metode mengajar (Opsi A) atau mendisiplinkan (Opsi C), guru harus memenangkan hati siswa terlebih dahulu. Dengan pendekatan emosional personal, siswa merasa dihargai dan dimengerti, sehingga motivasi internal tumbuh dan perilaku negatif (bertengkar) berkurang.\n3. **Analisis Opsi Lain:** \n   - Opsi A dan D bagus untuk mengatasi bosan, tapi tidak menyelesaikan akar masalah konflik/pertengkaran antar siswa.\n   - Opsi C cenderung membuat siswa SMK semakin resisten/membangkang."
        },
        {
            id: "q16",
            question: "Kebutuhan peserta didik dalam belajar selalu berbeda-beda selama pembelajaran berlangsung di kelas. Perbedaan tersebut mencakup beberapa aspek, seperti misalnya kesiapan belajar, minat, potensi, atau gaya belajarnya. Bila Anda sebagai guru informatika hendak mengajar di kelas tersebut, maka strategi yang tepat yang bisa diterapkan oleh guru tersebut adalah ...",
            options: {
                A: "Discovery learning",
                B: "Inkuiry learning",
                C: "Diferensiasi",
                D: "Problem based learning",
                E: "Project based learning"
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C (Diferensiasi). \n\nPenjelasan:\n1. **Kata Kunci Soal:** 'Perbedaan kebutuhan peserta didik', 'kesiapan belajar', 'minat', 'gaya belajar'. Ini adalah definisi operasional dari Pembelajaran Berdiferensiasi.\n2. **Konsep Dasar:** Diferensiasi bukan sekadar model, melainkan filosofi/strategi pengajaran di mana guru menyesuaikan materi (Konten), cara mengajar (Proses), atau tagihan tugas (Produk) agar sesuai dengan kebutuhan siswa yang beragam.\n3. **Analisis Opsi Lain:** \n   - Opsi A, B, D, dan E adalah **Model Pembelajaran** (sintaks/langkah-langkah). Meskipun model-model tersebut bagus, mereka adalah 'kendaraan'-nya, sedangkan cara guru melayani perbedaan di dalam kendaraan tersebut adalah strategi Diferensiasi."
        },
        {
            id: "q17",
            question: "Saat Anda sebagai wali kelas bersama rekan-rekan guru rapat untuk menentukan nilai hasil belajar siswa, guru Matematika menyatakan ketidaksetujuan atas nilai yang diberikan oleh Bahasa Indonesia untuk seorang murid. Menurutnya, murid tersebut tidak berhak mendapatkan nilai yang tinggi karena saat pelajaran Matematika sering tidak mengumpulkan tugas dan nilai-nilai yang diperolehnya di bawah rata-rata kelas. Namun guru Bahasa Indonesia tetap bersikeras untuk memberikan nilai yang tinggi. Tindakan yang akan Anda lakukan adalah ...",
            options: {
                A: "meminta murid tersebut untuk mengulang ujian tengah semester dan akhir semester serta memberikan tambahan tugas",
                B: "meminta pendapat yang dominan dari hasil musyawarah dewan guru saat rapat penentuan nilai akhir",
                C: "meminta kedua guru secara bersama mengecek kembali tugas dan nilai murid tersebut untuk mendapatkan nilai yang tepat",
                D: "meminta guru Matematika untuk mempertimbangkan kembali penilaiannya, mengingat perilaku baik murid tersebut",
                E: "meminta murid tersebut untuk melakukan remedial pada setiap kuis yang dilakukan dan mengumpulkan tugas"
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling bijaksana dan profesional adalah C. \n\nPenjelasan Pedagogik:\n1. **Prinsip Objektivitas & Akuntabilitas:** Penilaian harus berbasis data/bukti. Siswa bisa saja lemah di Logika (Matematika) tapi sangat unggul di Linguistik (Bahasa Indonesia) — ini sesuai teori *Multiple Intelligences*.\n2. **Peran Wali Kelas:** Sebagai mediator, Anda tidak boleh memihak. Solusi terbaik adalah 'Buka Data'. Dengan mengecek tugas dan nilai bersama (Cross-check), guru Matematika akan melihat bukti fisik mengapa siswa tersebut layak dapat nilai tinggi di Bahasa Indonesia, dan guru Bahasa Indonesia juga bisa melihat realita siswa di pelajaran lain.\n3. **Analisis Opsi Lain:**\n   - Opsi A & E memberatkan siswa yang mungkin tidak bersalah.\n   - Opsi B (Voting) tidak valid untuk menentukan kompetensi siswa.\n   - Opsi D mencampuradukkan nilai akademik dengan perilaku secara tidak proporsional."
        },
        {
            id: "q18",
            question: "Seorang guru informatika harus mampu menggunakan sumber belajar sesuai tujuan pembelajaran. Sumber belajar yang akan diberikan kepada peserta didik juga harus sesuai dengan beberapa perbedaan yang ada. Dalam buku panduan kreatif membuat bahan ajar inovatif, terdapat kriteria di mana guru menyeleksi sumber belajar yang sesuai pada jenjang pendidikan. Berikut ini adalah termasuk kriteria umum guru dalam menyeleksi sumber belajar yang sesuai pada jenjang pendidikan adalah ...",
            options: {
                A: "semua kalangan bisa mendapatkan sumber belajar tersebut dan dengan isi yang berkualitas serta sesuai dengan kebutuhan peserta didik",
                B: "sumber belajar yang diberikan mampu memotivasi peserta didik dalam meningkatkan proses belajar mengajar",
                C: "sumber belajar yang diberikan dapat mendukung kegiatan belajar mengajar",
                D: "sumber belajar yang diberikan mampu membantu dalam memecahkan masalah",
                E: "sumber belajar yang diberikan mampu meningkatkan prestasi peserta didik"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang paling tepat adalah A. \n\nPenjelasan Kriteria Pemilihan Sumber Belajar:\nMenurut prinsip umum pedagogi (biasanya merujuk pada kriteria pemilihan media/sumber belajar oleh Sudjana atau Dick & Carey), ada dua kriteria utama: Kriteria Umum dan Kriteria Khusus.\n\n1. **Kriteria Umum (Opsi A):** Menekankan pada aspek **Aksesibilitas** ('semua kalangan bisa mendapatkan/mudah didapat'), **Kualitas** ('isi berkualitas'), dan **Relevansi** ('sesuai kebutuhan'). Sumber belajar yang bagus tidak berguna jika sulit diakses atau isinya tidak valid.\n2. **Analisis Opsi Lain:**\n   - Opsi B, C, D, dan E lebih merujuk pada **Fungsi/Manfaat** sumber belajar setelah digunakan, bukan kriteria awal saat guru melakukan *seleksi* (pemilihan)."
        },
        {
            id: "q19",
            question: "Salah satu organisasi masa mendatangi sekolah dengan beberapa tuntutan berkaitan dengan pendanaan. Ormas tersebut menuntut sekolah agar dapat memberikan sumbangan yang nilainya cukup besar, sementara sekolah tidak memiliki anggaran yang sifatnya tidak terprogram. Sebagai salah satu warga sekolah yang memiliki komitmen tinggi, yang dapat dilakukan adalah ...",
            options: {
                A: "melakukan komunikasi dengan baik, sopan, dan dengan nada rendah dengan pihak ormas sehingga terjadi interaksi yang sejuk saat menyampaikan kondisi yang ada",
                B: "melakukan pendekatan secara baik dengan pembicaraan yang tenang antara pihak sekolah dan ormas saat menyampaikan keadaan dan keterbatasan sekolah",
                C: "berusaha melakukan pendekatan yang baik dengan pihak ormas dan menyampaikan keadaan pembelajaran di sekolah yang juga membutuhkan dana",
                D: "menyampaikan kondisi pembelajaran yang dilaksanakan setiap hari di sekolah yang berjalan apa adanya dengan keterbatasan kemampuan anggaran yang ada",
                E: "berusaha tidak memberikan tanggapan dan komunikasi dengan pihak ormas karena secara khusus memang sekolah tidak dapat mengeluarkan anggaran tersebut"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang paling tepat adalah A. \n\nPenjelasan Kompetensi Sosial:\n1. **De-eskalasi Konflik:** Dalam menghadapi tekanan dari pihak luar (ormas), prioritas utama adalah menjaga situasi tetap kondusif dan mencegah kekerasan/keributan. Opsi A menekankan pada **Cara Penyampaian** (sopan, nada rendah) yang bertujuan menciptakan 'interaksi yang sejuk'.\n2. **Komunikasi Asertif:** Menolak permintaan sumbangan bukan karena pelit, tapi karena aturan anggaran (fakta). Hal ini harus disampaikan dengan etika yang tinggi agar pihak ormas tidak tersinggung.\n3. **Analisis Opsi Lain:**\n   - Opsi E (Menghindar) sangat berbahaya karena bisa memancing kemarahan ormas.\n   - Opsi B mirip dengan A, namun A lebih detail pada pengaturan intonasi ('nada rendah') yang merupakan teknik psikologis penting dalam meredam emosi lawan bicara.\n   - Opsi C dan D berfokus pada 'curhat' kondisi sekolah, yang mungkin kurang efektif jika lawan bicaranya sedang emosi."
        },
        {
            id: "q20",
            question: "Berikut ini adalah hal yang harus ditinggalkan guru saat mengolah seluruh data formatif dan sumatif, untuk dijadikan nilai laporan capaian pembelajaran yaitu ...",
            options: {
                A: "mengolah seluruh data formatif dan sumatif, untuk dijadikan nilai rapor",
                B: "data berupa narasi (kualitatif) digunakan sebagai pertimbangan deskripsi capaian kompetensi dalam rapor",
                C: "asesmen didasarkan pada data yang lengkap dari formatif dan sumatif sehingga pendidik memiliki informasi yang lebih banyak untuk menentukan nilai akhir",
                D: "penilaian tujuan pembelajaran berupa angka, pendidik tidak melakukan asesmen kualitatif karena bukan menjadi komponen penyusun nilai rapor",
                E: "melibatkan orangtua peserta didik sebagai partner untuk menghasilkan penilaian yang efektif"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang benar adalah A. \n\nPenjelasan Panduan Pembelajaran dan Asesmen (Kurikulum Merdeka):\nSalah satu kebiasaan lama yang **harus ditinggalkan** adalah memasukkan nilai Formatif (harian/proses) ke dalam perhitungan Nilai Rapor (Sumatif).\n\n1. **Asesmen Formatif:** Tujuannya adalah untuk *feedback* (umpan balik) perbaikan proses belajar. Nilainya tidak boleh dicampur menjadi penentu kenaikan kelas/nilai rapor.\n2. **Asesmen Sumatif:** Inilah yang menjadi dasar utama penentuan Nilai Rapor.\n3. **Analisis Opsi A:** Mengolah 'seluruh' data formatif untuk jadi nilai rapor akan mengaburkan tujuan formatif itu sendiri (siswa jadi takut salah saat latihan, padahal formatif adalah momen boleh salah untuk belajar)."
        },
        {
            id: "q21",
            question: "Anda berencana mengadakan praktikum dengan menggunakan 3 metode berbeda. Kelompok 1 menilai rasa, warna, dan aroma minuman tradisional dengan menggunakan pancaindera, Kelompok 2 menilai sifat minuman tradisional dengan menggunakan pH meter atau kertas pH, serta larutan asam dan basa, dan Kelompok 3 menyelidiki kualitas minuman tradisional dengan uji laboratorium. Hal yang harus Anda lakukan sebelum pelaksanaan praktikum tersebut adalah ...",
            options: {
                A: "mengelompokkan siswa sesuai dengan keinginan siswa, kemudian menyediakan bahan dan alat yang sesuai",
                B: "mengelompokkan siswa dengan menggunakan aplikasi spm kemudian menyediakan berbagai alat dan bahan yang sesuai",
                C: "mengelompokkan siswa berdasarkan kemampuan akademiknya, kemudian menyediakan berbagai alat dan bahan yang sesuai",
                D: "mengelompokkan siswa berdasarkan minatnya, kemudian menyediakan berbagai alat dan bahan yang sesuai",
                E: "mengelompokkan siswa berdasarkan tingkat keterampilannya, kemudian memberikan bahan dan alat yang sesuai"
            },
            correctAnswer: "D",
            explanation: "Jawaban yang paling tepat adalah D. \n\nPenjelasan Pembelajaran Berdiferensiasi:\nDalam merancang kegiatan belajar yang bervariasi, guru perlu memetakan kebutuhan belajar siswa. Tiga kelompok aktivitas di atas (Sensory/Indera, Teknis/Kimia, Analisis/Lab) menawarkan pendekatan yang berbeda untuk satu materi yang sama.\n\n1. **Diferensiasi Minat (Opsi D):** Aktivitas di atas memfasilitasi minat siswa. Ada siswa yang lebih suka hal konkret/artistik (rasa/warna), ada yang suka utak-atik alat (pH meter), dan ada yang suka investigasi mendalam (uji lab). Mengelompokkan berdasarkan minat akan meningkatkan motivasi intrinsik siswa secara signifikan.\n2. **Mengapa bukan C atau E?** Kemampuan akademik atau keterampilan merujuk pada *Kesiapan Belajar (Readiness)*. Dalam kasus ini, ketiga kegiatan tersebut tidak menunjukkan tingkatan kesulitan berjenjang (tier), melainkan variasi gaya/minat."
        },
        {
            id: "q22",
            question: "Seorang guru ingin merancang modul pembelajaran yang menggabungkan komunikasi sinkron dan asinkron untuk siswa penyandang disabilitas. Bagaimana guru dapat memastikan bahwa konten tersebut mudah diakses dan sesuai dengan kebutuhan semua siswa?",
            options: {
                A: "Menyediakan materi dalam format teks saja dapat mengabaikan preferensi pembelajar visual dan auditori yang membutuhkan pendekatan pembelajaran yang lebih interaktif dan multisensori.",
                B: "Menggunakan video konferensi untuk semua sesi pembelajaran yang memungkinkan interaksi real-time, kolaborasi antar siswa, dan pengajaran yang terstruktur secara efektif secara virtual.",
                C: "Menyediakan materi pembelajaran dalam berbagai format, seperti video dengan teks tertutup, transkrip teks, serta sesi tanya jawab langsung (sinkron) dan forum diskusi (asinkron) yang dapat diakses sesuai kebutuhan siswa.",
                D: "Menyediakan buku cetak yang mengupas tuntas tentang komunikasi sinkron dan asinkron, meliputi definisi, karakteristik, kelebihan, kekurangan, dan contoh penerapannya dalam berbagai konteks.",
                E: "Mengadakan ujian tertulis komprehensif tentang komunikasi sinkron dan asinkron yang mencakup berbagai aspek penting seperti definisi, karakteristik, kelebihan, kekurangan, dan contoh penerapannya dalam berbagai konteks."
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C. \n\nPenjelasan Pendidikan Inklusif & UDL (Universal Design for Learning):\nPrinsip utama dalam merancang pembelajaran untuk siswa berkebutuhan khusus (disabilitas) adalah **Fleksibilitas** dan **Aksesibilitas**.\n\n1. **Multimodal (Opsi C):** \n   - *Video dengan Teks Tertutup (Closed Captions):* Membantu siswa tunarungu.\n   - *Transkrip:* Membantu siswa tunanetra (via screen reader) atau siswa dengan kesulitan pemrosesan auditori.\n   - *Kombinasi Sinkron & Asinkron:* Memberikan opsi bagi siswa yang butuh interaksi langsung maupun mereka yang butuh waktu lebih lama untuk memproses informasi (slow learner/anxiety).\n2. **Analisis Opsi Lain:** Opsi A, B, dan D cenderung menggunakan pendekatan 'satu ukuran untuk semua' (One size fits all), yang justru bertentangan dengan prinsip pendidikan inklusif."
        },
        {
            id: "q23",
            question: "Bila Anda adalah seorang guru informatika yang hendak mengajarkan konsep desain multimedia, maka dalam mengajarkan materi tersebut perlu dilakukan sebuah proses kegiatan dengan metodologi khusus, dimana dalam proses tersebut melibatkan berbagai faktor yang harus dipertimbangkan berkaitan dengan tema permasalahan untuk menemukan solusi secara komprehensif konsep desain multimedia tersebut. Untuk mengajar konsep dasar desain multimedia tersebut diperlukan ...",
            options: {
                A: "perancangan sistem proteksi dari software sistem media untuk basis data materi ajar yang telah dibuat",
                B: "alat untuk memproses (informasi) dan subyek yang diproses (masalah), serta pemroses (pendesain)",
                C: "pembuatan video yang berfungsi sebagai pendukung dan penjelas bagi bagian-bagian tertentu dari materi ajar",
                D: "menerapkan metode ATM (Amati, Tiru dan Modifikasi)",
                E: "menggabungkan berbagai bidang keilmuan: sains, teknologi, dan seni"
            },
            correctAnswer: "B",
            explanation: "Jawaban yang paling tepat secara teoritis adalah B. \n\nPenjelasan Konsep Desain:\nDalam teori Desain Komunikasi Visual dan Multimedia, 'Desain' didefinisikan sebagai proses pemecahan masalah yang sistematis. Untuk menjalankan proses ini, diperlukan 3 elemen fundamental:\n1. **Pendesain (Processor):** Manusia/Siswa yang berpikir kreatif.\n2. **Masalah/Subjek (Object):** Materi atau problem yang ingin diselesaikan.\n3. **Alat (Tools):** Sarana (software/hardware/metode) untuk memproses informasi tersebut.\n\nOpsi ini adalah definisi paling struktural mengenai apa yang 'diperlukan' agar proses desain bisa berjalan. Opsi D (ATM) hanyalah salah satu metode, bukan elemen dasar. Opsi E adalah karakteristik bidangnya, bukan elemen prosesnya."
        },
        {
            id: "q24",
            question: "Dalam rangka mengajarkan konsep pemulihan sistem kepada siswa yang memiliki minat berbeda, guru perlu mendesain aktivitas pembelajaran yang memanfaatkan keterampilan dan pengetahuan masing-masing siswa. Aktivitas mana yang paling tepat?",
            options: {
                A: "Meminta semua siswa untuk membaca artikel tentang pemulihan sistem secara saksama sehingga apabila di kemudian hari menemukan kasus yang sama, siswa mampu melakukan pemulihan sistem yang mengalami kegagalan dengan cepat.",
                B: "Mengadakan ujian teori untuk menguji pemahaman siswa tentang konsep dasar pemulihan sistem, meliputi teknik-teknik, strategi, dan prinsip-prinsip penting yang digunakan dalam proses pemulihan tersebut.",
                C: "Mengadakan diskusi kelas tentang keuntungan dan kerugian dari berbagai teknik pemulihan sistem dengan berbagai kasus riil yang dapat dicari di internet sehingga siswa mampu mengantisipasi kegagalan ataupun melakukan pemulihan sistem.",
                D: "Menyuruh siswa membuat presentasi tentang aplikasi pemulihan sistem di berbagai industri yang menggunakan aplikasi-aplikasi yang sensitif terhadap gangguan baik serangan maupun adanya input (masukkan) yang salah.",
                E: "Memberikan proyek kelompok di mana setiap siswa berkontribusi sesuai dengan minat dan keahlian siswa, seperti pemrograman, manajemen sistem, atau lainnya, untuk merancang dan mengimplementasikan strategi pemulihan sistem yang komprehensif."
            },
            correctAnswer: "E",
            explanation: "Jawaban yang paling tepat adalah E. \n\nPenjelasan Pedagogik (Diferensiasi & PjBL):\nSoal ini menekankan pada kata kunci 'minat berbeda' dan 'memanfaatkan keterampilan masing-masing'. \n\n1. **Pembelajaran Berdiferensiasi (Differentiated Instruction):** Opsi E adalah satu-satunya pilihan yang memfasilitasi perbedaan minat. Siswa yang jago coding bisa fokus di skrip *recovery*, siswa yang jago manajemen bisa fokus di SOP/Strategi, dan siswa yang visual bisa fokus di dokumentasi/topologi.\n2. **Kolaborasi:** Strategi ini memungkinkan siswa belajar bahwa dalam dunia IT nyata (Informatika), pemulihan sistem adalah kerja tim yang membutuhkan berbagai keahlian, bukan kerja individual (seperti Opsi A, B, D)."
        },
        {
            id: "q25",
            question: "Dalam rangka mengajarkan konsep IoT (Internet of Things) siswa yang memiliki minat berbeda, guru perlu mendesain aktivitas pembelajaran yang memanfaatkan keterampilan dan pengetahuan masing-masing siswa. Aktivitas mana yang paling tepat?",
            options: {
                A: "Meminta semua siswa untuk membaca artikel tentang IoT yang memungkinkan siswa untuk memperoleh pemahaman yang lebih baik tentang konsep Internet of Things, aplikasi potensialnya dalam berbagai bidang.",
                B: "Memberikan proyek kelompok di mana setiap siswa berkontribusi sesuai dengan minat dan keahlian mereka, seperti pemrograman, desain perangkat keras, atau analisis data, untuk membangun sistem IoT yang lengkap.",
                C: "Mengadakan diskusi kelas tentang keuntungan dan kerugian IoT memungkinkan siswa untuk memperoleh pemahaman yang lebih dalam tentang manfaat dan tantangan yang terkait dengan adopsi teknologi IoT dalam berbagai konteks.",
                D: "Menyuruh siswa membuat presentasi tentang aplikasi IoT di berbagai industri yang memungkinkan mereka untuk mengeksplorasi bagaimana teknologi IoT digunakan dalam bidang seperti kesehatan, manufaktur, transportasi, pertanian, dan lainnya.",
                E: "Mengadakan ujian teori tentang konsep dasar IoT yang memungkinkan untuk menguji pemahaman siswa tentang prinsip, teknologi, IoT dalam konteks koneksi perangkat, sensor, dan pengolahan data."
            },
            correctAnswer: "B",
            explanation: "Jawaban yang paling tepat adalah B. \n\nPenjelasan Pedagogik (Diferensiasi dalam PjBL):\nIoT adalah materi yang kompleks karena menggabungkan **Hardware** (Sensor/Mikrokontroler), **Software** (Coding), dan **Data Analysis**.\n\n1. **Akomodasi Minat & Bakat (Opsi B):** Strategi ini menerapkan Diferensiasi di mana siswa tidak dipaksa menguasai semua aspek secara mendalam sekaligus, tetapi bisa berkontribusi sesuai kekuatan mereka. Si 'Anak Hardware' merakit sensor, si 'Anak Coding' membuat logika program, dan si 'Anak Data' menganalisis outputnya. Ini menciptakan kolaborasi tim yang nyata seperti di industri.\n2. **Analisis Opsi Lain:** Opsi A, C, D, dan E cenderung memberlakukan satu metode standar untuk semua siswa (Uniform), sehingga tidak menjawab tantangan 'minat berbeda' yang diminta soal."
        },
        {
            id: "q26",
            question: "Salah satu pendekatan strategi pembelajaran yang digunakan guru informatika dalam mengembangkan kecakapan berpikir kritis peserta didik adalah memilih strategi ekspositori. Selama kegiatan inti pembelajaran, aktivitas guru adalah memberikan tugas atau memberikan tes yang sesuai dengan materi yang dipelajari kepada peserta didik guna mengetahui kemampuan peserta didik dalam menyimak penjelasan materi pelajaran yang telah disampaikan oleh guru. Strategi ekspositori yang tepat dalam menyusun desain pembelajaran tersebut adalah ...",
            options: {
                A: "Guru melakukan persiapan pembelajaran yang akan disampaikan",
                B: "Guru memberikan pemantik permasalahan kepada peserta didiknya",
                C: "Guru melakukan korelasi pembelajaran dengan kondisi lingkungan secara riil dengan strategi kolaborasi aktif",
                D: "Guru memerintahkan kepada peserta didik untuk membentuk kelompok diskusi",
                E: "Guru menyampaikan materi secara verbal kepada sekelompok siswa dengan maksud agar siswa dapat menguasai materi pelajaran secara optimal"
            },
            correctAnswer: "E",
            explanation: "Jawaban yang benar adalah E. \n\nPenjelasan Strategi Ekspositori:\n1. **Definisi:** Strategi ekspositori adalah strategi pembelajaran yang menekankan pada proses penyampaian materi secara verbal dari seorang guru kepada sekelompok siswa dengan maksud agar siswa dapat menguasai materi pelajaran secara optimal. Dalam strategi ini, guru adalah sumber utama informasi (Teacher Centered).\n2. **Analisis Soal:** Soal menyebutkan aktivitas 'mengetahui kemampuan siswa dalam menyimak penjelasan guru'. Ini adalah ciri khas ekspositori.\n3. **Analisis Pengecoh:**\n   - Opsi B (Pemantik masalah) adalah ciri *Problem Based Learning*.\n   - Opsi C (Lingkungan riil) adalah ciri *Contextual Teaching and Learning*.\n   - Opsi D (Diskusi kelompok) adalah ciri *Cooperative Learning*."
        },
        {
            id: "q27",
            question: "Pak Efendi adalah seorang guru informatika yang akan melakukan kegiatan pembelajaran yang melibatkan secara maksimal seluruh kemampuan peserta didik untuk mencari dan menyelidiki sesuatu secara sistematis, kritis, dan logis, sehingga mereka dapat merumuskan sendiri temuannya. Model yang tepat digunakan pak Efendi dalam pembelajaran tersebut untuk membangun kemampuan berpikir kritis (critical thinking skill) adalah ...",
            options: {
                A: "Inquiry learning",
                B: "Discovery learning",
                C: "Problem based learning",
                D: "Project based learning",
                E: "Contextual teaching and learning"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang paling tepat adalah A. \n\nPenjelasan Model Pembelajaran:\n1. **Inquiry Learning (Opsi A):** Kata kuncinya adalah **'Menyelidiki' (Investigate)** secara sistematis. Fokus utamanya adalah pada proses berpikir kritis dan analitis untuk mencari jawaban sendiri atas keingintahuan.\n2. **Perbedaan dengan Discovery (Opsi B):** Meskipun mirip, *Discovery Learning* lebih berfokus pada 'penemuan' konsep dasar melalui pengamatan/percobaan (misal: menemukan rumus luas lingkaran). Sedangkan *Inquiry* lebih kompleks dan mendalam pada proses investigasinya (seperti peneliti/ilmuwan).\n3. **Problem Based Learning (Opsi C):** Selalu diawali dengan adanya 'Masalah Nyata' yang harus dipecahkan.\n4. **Project Based Learning (Opsi D):** Selalu berorientasi pada hasil akhir berupa 'Produk/Proyek'."
        },
        {
            id: "q28",
            question: "Salah satu Capaian Pembelajaran (CP) yang tertuang dalam kurikulum termasuk dalam materi dengan tuntutan level kognitifnya adalah C4 (analisis). Data yang terkait hasil belajar peserta pada semester yang lalu, rombongan belajar yang akan mempelajari materi tersebut adalah peserta didik yang kemampuan berpikirnya 'rendah' dibanding rombongan belajar lainnya. Sebagai guru, tindakan yang perlu dilakukan dalam merancang pembelajaran sesuai dengan kondisi tersebut adalah ...",
            options: {
                A: "menyusun alat untuk mengukur hasil belajar peserta didik setelah pembelajaran sesuai tingkat kognitif pada capaian pembelajaran yang tertuang di dalam kurikulum",
                B: "memberikan perlakuan yang sama terhadap semua rombongan belajar dalam rancangan pembelajaran",
                C: "memfasilitasi pembelajaran di kelas maupun di laboratorium sesuai kebutuhan peserta didik melalui rancangan tahapan pembelajaran dan strategi yang sesuai karena target capaian pembelajaran tetap harus dicapai",
                D: "mengurutkan materi dari yang mudah sampai sulit dan sistematis dalam rancangan pembelajaran dengan pendekatan, model, dan metode yang sesuai",
                E: "menerapkan model dan metode pembelajaran yang sesuai karakteristik peserta didik dalam rancangan pembelajaran sehingga kompetensi dapat tercapai"
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C. \n\nPenjelasan Pedagogik (Scaffolding):\n1. **Prinsip Kurikulum:** Capaian Pembelajaran (CP) adalah standar minimal yang ditetapkan negara. Guru TIDAK BOLEH menurunkan standar tersebut meskipun kemampuan siswa rendah.\n2. **Solusi (Scaffolding):** Jika siswa belum mampu mencapai level C4 (Analisis), guru harus memfasilitasi dengan strategi bertahap (Scaffolding). Mulai dari C1, C2, C3, perlahan naik ke C4.\n3. **Analisis Opsi C:** Kalimat 'target capaian pembelajaran tetap harus dicapai' menunjukkan profesionalisme guru menjaga standar, sementara 'sesuai kebutuhan peserta didik' menunjukkan guru peduli pada kondisi siswa (Diferensiasi Proses).\n4. **Mengapa bukan D atau E?** Opsi D dan E adalah *bagian* dari strategi, namun Opsi C adalah jawaban yang paling lengkap karena menegaskan komitmen pada hasil akhir (CP) sekaligus prosesnya."
        },
        {
            id: "q29",
            question: "Untuk mengajarkan konsep animasi 2D dan 3D pada peserta didiknya, peserta didik harus mampu menentukan letak perbedaan yang paling mencolok antara animasi 2D dan 3D pada saat membuatnya. Untuk mencapai tujuan pembelajaran tersebut, maka desain pembelajaran yang dianggap paling lengkap dilakukan oleh guru dalam mengajarkan konsep animasi 2D dan 3D tersebut adalah memperhatikan ...",
            options: {
                A: "objek dan karakter untuk memiliki volume sehingga memberikan kesan yang lebih nyata dan mendalam",
                B: "penggambaran dilakukan dengan membuat gambar berurutan yang disebut frame untuk menciptakan ilusi gerakan",
                C: "dimensi, teknik pembuatan, estetika visual, pengalaman interaktif, proses produksi dan biaya",
                D: "pembuatan objek virtual, pencahayaan, tekstur, dan animasi gerak yang lebih kompleks",
                E: "nuansa dan tekstur yang lebih kompleks sehingga membuatnya terlihat lebih hidup"
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C. \n\nPenjelasan Pedagogik:\nSoal meminta desain pembelajaran yang **'paling lengkap'** dalam membandingkan kedua konsep.\n\n1. **Analisis Opsi C (Komprehensif):** Opsi ini mencakup seluruh aspek pembeda utama:\n   - *Dimensi:* Sumbu X-Y (2D) vs X-Y-Z (3D).\n   - *Teknik:* Menggambar/Vector (2D) vs Modeling/Rigging (3D).\n   - *Proses & Biaya:* Biasanya 3D membutuhkan resource hardware dan biaya lebih tinggi.\n   Ini memberikan gambaran utuh (holistik) kepada siswa.\n\n2. **Analisis Opsi Lain:**\n   - Opsi A, D, dan E hanya mendeskripsikan karakteristik khusus **Animasi 3D** saja.\n   - Opsi B hanya mendeskripsikan prinsip dasar **Animasi 2D** (Frame by frame).\n   Jika guru hanya memilih A/B/D/E, pembelajaran menjadi berat sebelah (tidak membandingkan)."
        },
        {
            id: "q30",
            question: "Saat melakukan pembelajaran di kelas dengan menerapkan metode case-based learning yang dilanjutkan dengan diskusi dan pemaparan kelompok terkait kasus yang disampaikan, ada dua kelompok yang berbeda pendapat mengenai penyebab dan cara menyelesaikan kasus tersebut. Masing-masing merasa argumennya yang paling kuat dan tidak dapat menerima argumen lain. Tindakan yang akan Anda lakukan adalah ...",
            options: {
                A: "membiarkan kedua kelompok saling berargumen mempertahankan pendapatnya masing-masing karena kedua kelompok memiliki alasan yang kuat dan sebagai bentuk kebebasan berpendapat",
                B: "meminta salah satu kelompok mengalah karena argumen yang disampaikan oleh kelompok lainnya dirasa lebih rasional karena didasarkan pada informasi yang jelas dan terpercaya",
                C: "menunjukkan sikap netral terhadap kedua kelompok karena ada unsur kebenaran dari argumen-argumen yang disampaikan oleh kedua kelompok tersebut",
                D: "meminta kedua kelompok untuk menyampaikan alasannya dengan jelas menggunakan referensi yang dapat dipercaya sehingga kedua kelompok dapat menerima kebenaran dari kelompok lainnya",
                E: "menyampaikan kepada kedua kelompok kekurangan dan kelebihan argumen yang disampaikan oleh masing-masing kelompok sehingga kedua kelompok dapat menerima pendapat dari kelompok lainnya"
            },
            correctAnswer: "E",
            explanation: "Jawaban yang paling tepat adalah E. \n\nPenjelasan Pedagogik (Manajemen Konflik Diskusi):\nDalam metode *Case-Based Learning*, perbedaan pendapat adalah hal wajar. Namun saat terjadi *deadlock* (jalan buntu) karena ego kelompok:\n1. **Peran Guru (Sintesis):** Guru harus masuk menengahi dengan menunjukkan bahwa setiap solusi punya sisi positif (kelebihan) dan sisi negatif (kekurangan). Tidak ada solusi kasus yang 100% sempurna.\n2. **Tujuan:** Agar siswa memiliki *Open Mindset* (Pikiran Terbuka) dan bisa menerima perspektif lawan, bukan sekadar mencari pembenaran referensi (seperti opsi D) atau debat kusir tanpa ujung (seperti opsi A)."
        },
        {
            id: "q31",
            question: "Anda ditugasi membimbing guru muda dalam menyusun alat penilaian hasil belajar, yang kemudian harus Anda periksa hasilnya. Hasil pemeriksaan menunjukkan bahwa ada beberapa rumusan tujuan pembelajaran di dalam rancangan pembelajaran yang tidak terwakili oleh soal pada alat penilaian. Sebagai pembina guru muda yang harus memegang teguh proses evaluasi yang komprehensif, yang harus Anda lakukan adalah ...",
            options: {
                A: "mengumpulkan referensi instrumen penilaian hasil belajarnya untuk materi yang sama, menyusun ulang instrumen penilaian berdasar referensi, mengecek dan memperbaiki instrumen penilaiannya",
                B: "menyarankan ke guru muda untuk mengoreksi instrumen penilaian hasil belajar siswa, menyusun ulang instrumen penilaian, mengecek kesesuaian instrumen, dan memperbaiki instrumen penilaiannya",
                C: "memberikan koreksi kepada guru muda terhadap instrumen penilaian hasil belajarnya, menyusun ulang instrumen penilaian, mengecek kesesuaian instrumen, dan memperbaiki instrumen penilaiannya",
                D: "menjelaskan konsep menilai hasil belajar siswa, penyusunan alat penilaian hasil belajar, pengecekan kesesuaian instrumen dengan materi pembelajaran, dan cara perbaikan instrumen penilaian",
                E: "menjelaskan prinsip penilaian hasil belajar, penyusunan instrumen penilaian, pengecekan kesesuaian instrumen dengan tujuan, dan meminta guru muda untuk memperbaiki instrumennya"
            },
            correctAnswer: "E",
            explanation: "Jawaban yang paling tepat adalah E. \n\nPenjelasan Pedagogik & Supervisi Akademik:\n1. **Prinsip Validitas:** Masalah utama dalam soal ini adalah soal tes tidak mengukur apa yang seharusnya diukur (Tujuan Pembelajaran). Ini adalah masalah Validitas Isi.\n2. **Peran Mentor/Pembina:** Tugas mentor adalah melakukan transfer knowledge (pemahaman) dan memberdayakan (*empowerment*), bukan memperbaiki pekerjaan mentee secara langsung (seperti Opsi A dan C).\n3. **Analisis Opsi E:** Langkah ini paling sistematis:\n   - Jelaskan Prinsipnya (agar guru paham 'mengapa' itu salah).\n   - Cek kesesuaian dengan TUJUAN (karena masalahnya di situ, bukan sekadar 'materi' seperti di Opsi D).\n   - Minta perbaiki sendiri (agar guru muda menjadi mandiri dan terampil)."
        },
        {
            id: "q32",
            question: "Komponen-komponen yang harus diperhatikan oleh guru saat menyusun Kompetensi Dasar (KD) adalah penjabaran indikator harus mengacu pada KD yang berpusat pada peserta didik. Rumusan indikator harus memuat kata kerja operasional yang bisa diukur dan diamati. Adapun kata operasional yang bisa digunakan harus sesuai dengan tingkat levelnya. Berikut ini adalah kata operasional yang bisa digunakan dalam level afektif adalah ...",
            options: {
                A: "pengamatan, contoh mengamati proses, memberi perhatian pada sesuatu, dan sebagainya",
                B: "meniru, contoh mengubah, membangun kembali, melatih, dan sebagainya",
                C: "pembiasaan, contoh membiasakan sikap positif dan mempertahankannya",
                D: "penyesuaian, contoh menyesuaikan, mengembangkan, dan menerapkan model",
                E: "merespon, contoh mengonfirmasi, menjawab, membaca, dan sebagainya"
            },
            correctAnswer: "E",
            explanation: "Jawaban yang paling tepat adalah E. \n\nPenjelasan Taksonomi Afektif (Krathwohl):\nRanah Afektif berkaitan dengan sikap, emosi, dan nilai. Tingkatannya adalah:\n1. **A1 (Menerima/Receiving):** Mendengar, menyimak.\n2. **A2 (Merespon/Responding):** Turut berpartisipasi aktif. Contoh KKO: *Menjawab, Mengonfirmasi, Melaporkan, Membaca (puisi/kitab)*. Ini sesuai dengan **Opsi E**.\n3. **A3 (Menghargai/Valuing):** Mengajak, memilih.\n4. **A4 (Mengorganisasi):** Mengatur, menyusun.\n5. **A5 (Karakterisasi):** Membiasakan (menjadi pola hidup).\n\nAnalisis Opsi Lain:\n- Opsi B (Meniru) dan D (Penyesuaian) adalah ranah **Psikomotorik**.\n- Opsi A (Pengamatan) cenderung ke ranah Kognitif atau Afektif tingkat awal (A1), namun Opsi E lebih spesifik menyebutkan level A2 dengan contoh KKO yang tepat."
        },
        {
            id: "q33",
            question: "Seorang guru meminta siswa untuk mengevaluasi antarmuka pengguna (UI) dari sebuah aplikasi pendidikan. Manakah dari pertanyaan berikut yang paling tepat digunakan untuk menentukan indikator asesmen pembelajaran?",
            options: {
                A: "Apakah warna dan kontras dalam antarmuka membantu meningkatkan keterbacaan dan kenyamanan mata pengguna?",
                B: "Berapa banyak elemen gratis yang ada dalam antarmuka tersebut?",
                C: "Apakah desain antarmuka mengikuti tren desain terbaru?",
                D: "Bagaimana tata letak antarmuka memengaruhi navigasi dan alur kerja pengguna?",
                E: "Seberapa menarik komponen visual antarmuka bagi pengguna pertama kali?"
            },
            correctAnswer: "D",
            explanation: "Jawaban yang paling tepat adalah D. \n\nPenjelasan Evaluasi UI/UX:\nIndikator asesmen yang paling krusial dalam mengevaluasi antarmuka (UI) adalah **Usability (Kebergunaan)**. \n\n1. **Navigasi & Alur Kerja (Opsi D):** Ini adalah inti dari UI yang baik. Jika tata letak membingungkan dan alur kerja terhambat, aplikasi gagal memenuhi fungsinya meskipun warnanya bagus. Siswa harus bisa menganalisis hubungan antara *Layout* dengan kemudahan penggunaan (*User Experience*).\n2. **Analisis Opsi Lain:**\n   - Opsi A (Warna/Kontras) adalah aspek *Accessibility* (penting, tapi D lebih mencakup struktur menyeluruh).\n   - Opsi C (Tren) dan E (Menarik) adalah aspek subjektif/estetika, bukan indikator utama keberhasilan fungsional aplikasi."
        },
        {
            id: "q34",
            question: "Diberikan kasus di mana mahasiswa harus mengajarkan konsep Inheritance dalam OOP kepada siswa. Pilih pernyataan yang benar yang dapat digunakan dalam materi ajar untuk meningkatkan motivasi belajar siswa!",
            options: {
                A: "Inheritance memungkinkan kelas anak (child class) mewarisi atribut dan metode dari kelas induk (parent class).",
                B: "Inheritance tidak mendukung penambahan fitur baru ke dalam kelas anak.",
                C: "Inheritance membantu dalam mengorganisasi kode yang berulang menjadi lebih efisien dan mudah dipelihara.",
                D: "Inheritance memungkinkan modifikasi kode kelas induk tanpa mempengaruhi kelas anak.",
                E: "Inheritance adalah konsep di mana sebuah objek dapat berubah bentuk menjadi objek lain."
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat untuk motivasi adalah C. \n\nPenjelasan Pedagogik & Teknis:\n1. **Faktor Motivasi:** Siswa akan lebih termotivasi belajar coding jika mereka tahu bahwa konsep tersebut akan **memudahkan pekerjaan mereka**. \n2. **Prinsip DRY (Don't Repeat Yourself):** Opsi C menekankan manfaat efisiensi ('tidak perlu nulis kode ulang'). Ini adalah 'selling point' utama Inheritance yang menarik bagi programmer pemula.\n3. **Analisis Opsi Lain:**\n   - Opsi A adalah definisi teknis (benar, tapi kurang menggugah semangat/motivasi).\n   - Opsi B dan D adalah pernyataan teknis yang **salah**.\n   - Opsi E adalah definisi dari **Polymorphism**, bukan Inheritance."
        },
        {
            id: "q35",
            question: "Berdasarkan hasil evaluasi di akhir pembelajaran, diketahui bahwa minat peserta didik terhadap pembelajaran kurang dan kemampuan nalar kritis kurang tercapai. Berdasarkan kondisi tersebut, maka beberapa aspek kompetensi pedagogik guru yang kurang optimal dan harus ditingkatkan dalam pembelajaran adalah ...",
            options: {
                A: "penggunaan TIK untuk meningkatkan minat dan nalar kritis peserta didik",
                B: "instruksi pembelajaran yang mencakup strategi dan komunikasi untuk menumbuhkan minat dan nalar kritis peserta didik",
                C: "pelaksanaan pembelajaran terkait strategi yang sesuai untuk menumbuhkan minat dan nalar kritis peserta didik",
                D: "komunikasi selama pelaksanaan pembelajaran di dalam kelas untuk menumbuhkan minat dan nalar kritis peserta didik",
                E: "penggunaan media pembelajaran yang memvisualisasikan materi untuk menumbuhkan minat dan nalar kritis peserta didik"
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C. \n\nPenjelasan Diagnosis Pedagogik:\n1. **Akar Masalah:** Masalahnya ada dua, yaitu Afektif (Minat) dan Kognitif (Nalar Kritis). Ini menunjukkan bahwa proses pembelajaran tidak menarik dan tidak menantang.\n2. **Kompetensi Inti (Opsi C):** Aspek 'Pelaksanaan Pembelajaran' adalah inti dari interaksi di kelas. Jika strategi yang dieksekusi tepat (misal: PjBL atau Inquiry), otomatis minat akan naik (karena aktif) dan nalar kritis akan terasah (karena memecahkan masalah).\n3. **Analisis Opsi Lain:**\n   - Opsi A dan E (TIK/Media) hanyalah *alat bantu*. Alat canggih tidak menjamin nalar kritis jika strateginya tetap ceramah.\n   - Opsi D (Komunikasi) hanya satu aspek kecil.\n   - Opsi C lebih komprehensif karena mencakup pemilihan dan eksekusi 'Strategi' yang menjadi kunci keberhasilan PBM."
        },
        {
            id: "q36",
            question: "Guru ingin menilai kemampuan siswa dalam memahami jenis-jenis grafik yang paling sesuai untuk berbagai jenis data. Konten pembelajaran apa yang paling tepat untuk indikator asesmen ini?",
            options: {
                A: "Penggunaan tabel dalam penyajian data memungkinkan untuk menyusun dan menyajikan informasi secara terstruktur.",
                B: "Proses menulis laporan penelitian melibatkan langkah-langkah terstruktur seperti merumuskan masalah, mengumpulkan data, dan menganalisis temuan.",
                C: "Pemilihan jenis grafik seperti bar chart, line chart, pie chart, dan scatter plot untuk data kuantitatif dan kualitatif.",
                D: "Sejarah perkembangan grafik komputer meliputi evolusi teknologi, aplikasi, dan kontribusi inovatif dalam industri kreatif dan teknologi informasi.",
                E: "Dasar-dasar pemrograman visual mencakup penggunaan antarmuka grafis untuk membuat dan mengelola program dengan efisien dan intuitif."
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C. \n\nPenjelasan Literasi Data:\nIndikator 'memahami jenis grafik yang paling sesuai' menuntut siswa untuk tahu fungsi spesifik setiap chart.\n\n1. **Kesesuaian Data & Grafik (Opsi C):** Konten ini langsung mengajarkan inti kompetensi:\n   - *Bar Chart:* Untuk perbandingan kategori.\n   - *Line Chart:* Untuk tren waktu (time series).\n   - *Pie Chart:* Untuk komposisi/proporsi.\n   - *Scatter Plot:* Untuk korelasi antar variabel.\n2. **Analisis Opsi Lain:**\n   - Opsi A (Tabel) adalah penyajian data mentah, bukan visualisasi grafik.\n   - Opsi D (Sejarah) dan E (Pemrograman) tidak relevan dengan kompetensi analisis data."
        },
        {
            id: "q37",
            question: "Guru menjelaskan konsep layanan komputasi awan kepada siswa dan meminta mereka mengevaluasi manfaat dan kekurangannya. Bagaimana guru dapat memastikan bahwa siswa dapat mengevaluasi penggunaan layanan komputasi awan dalam konteks bisnis?",
            options: {
                A: "Apa keuntungan utama menggunakan layanan komputasi awan bagi perusahaan kecil?",
                B: "Bagaimana komputasi awan dapat meningkatkan efisiensi operasional perusahaan?",
                C: "Apa saja risiko keamanan yang terkait dengan penggunaan komputasi awan?",
                D: "Bagaimana biaya penggunaan layanan komputasi awan dibandingkan dengan infrastruktur tradisional?",
                E: "Mengapa beberapa perusahaan masih ragu untuk mengadopsi komputasi awan meskipun ada banyak keuntungan?"
            },
            correctAnswer: "E",
            explanation: "Jawaban yang paling tepat adalah E. \n\nPenjelasan HOTs (Higher Order Thinking Skills):\nIndikator soal adalah 'Mengevaluasi manfaat dan kekurangan'.\n\n1. **Analisis Opsi E (Evaluasi Kritis):** Pertanyaan ini memaksa siswa untuk berpikir dialektis (dua arah). Untuk bisa menjawab 'Mengapa ragu padahal untung?', siswa harus:\n   - Memahami manfaatnya (Pro).\n   - Menganalisis risikonya/kekurangannya (Kontra).\n   - Menimbang (Mengevaluasi) mengapa bagi sebagian bisnis, risiko tersebut lebih berat daripada manfaatnya. Ini adalah inti dari kompetensi mengevaluasi keputusan bisnis.\n2. **Analisis Opsi Lain:**\n   - Opsi A dan B hanya fokus pada sisi positif (Manfaat).\n   - Opsi C hanya fokus pada sisi negatif (Risiko).\n   - Opsi D hanya membandingkan satu variabel (Biaya), belum menyeluruh."
        },
        {
            id: "q38",
            question: "Seorang guru informatika melaksanakan asesmen yang dilakukan untuk mengidentifikasi kebutuhan belajar peserta didik, hambatan atau kesulitan yang mereka hadapi, dan juga untuk mendapatkan informasi perkembangan peserta didik. Asesmen yang dilakukan oleh guru tersebut dalam pembelajaran disebut ...",
            options: {
                A: "Asesmen diagnostik",
                B: "Asesmen diagnostik non kognitif",
                C: "Asesmen formatif",
                D: "Asesmen diagnosis kognitif",
                E: "Asesmen sumatif"
            },
            correctAnswer: "C",
            explanation: "Jawaban yang benar adalah C. \n\nPenjelasan Asesmen (Panduan Pembelajaran dan Asesmen Kurikulum Merdeka):\nKalimat dalam soal adalah definisi operasional dari **Asesmen Formatif**.\n\n1. **Kata Kunci:** 'Dalam pembelajaran' (proses berlangsung) dan 'mendapatkan informasi perkembangan' (progress monitoring).\n2. **Fungsi Formatif:** Berbeda dengan Sumatif (penentuan nilai akhir), Formatif bertujuan untuk *memperbaiki proses*. Guru mencari tahu 'Siswa butuh apa? (Kebutuhan)', 'Siswa macet di mana? (Hambatan)', agar bisa memberikan intervensi/bantuan segera.\n3. **Analisis Pengecoh:**\n   - Asesmen Diagnostik (A/B/D) memang mencari kelemahan, tetapi biasanya dilakukan di **Awal** pembelajaran (sebelum dimulai). Jika dilakukan 'selama' proses untuk memantau progres, itu masuk fungsi Formatif."
        },
        {
            id: "q39",
            question: "Seorang guru ingin mengajarkan konsep dasar struktur data seperti linked list dan stack dengan cara yang menarik dan memotivasi siswa. Bagaimana guru dapat mengorganisasi konten pembelajaran ini?",
            options: {
                A: "Menyuruh siswa membaca buku teks dan membuat ringkasan membantu mereka memperoleh pemahaman yang mendalam tentang materi serta mengembangkan keterampilan sintesis dan analisis.",
                B: "Memberikan ceramah yang interaktif dengan siswa sehingga dapat menghasilkan pengalaman belajar yang menarik dan efektif yang memungkinkan siswa untuk berpartisipasi aktif, bertanya, atau berdiskusi.",
                C: "Mengadakan tes tertulis tentang definisi linked list dan stack membantu menguji pemahaman siswa tentang struktur data tersebut, serta kemampuan mereka dalam menjelaskan konsep, operasi, dan aplikasi dari kedua struktur data tersebut.",
                D: "Menggunakan simulasi visual dan animasi untuk menunjukkan bagaimana linked list dan stack bekerja, serta memberikan tugas praktis untuk mengimplementasikan struktur data tersebut dalam bahasa pemrograman.",
                E: "Menyuruh siswa menulis esai tentang pentingnya struktur data dalam ilmu komputer yang memungkinkan mereka untuk mengeksplorasi konsep, aplikasi, dan dampak pentingnya struktur data dalam pengembangan perangkat lunak."
            },
            correctAnswer: "D",
            explanation: "Jawaban yang paling tepat adalah D. \n\nPenjelasan PCK (Pedagogical Content Knowledge) Informatika:\nStruktur data (Linked List, Stack, Queue) adalah materi abstrak yang melibatkan manajemen memori dan pointer.\n\n1. **Visualisasi (Konkret):** Siswa pemula sangat sulit membayangkan 'node' yang saling menunjuk hanya dengan membaca buku (Opsi A) atau mendengar ceramah (Opsi B). Simulasi visual/animasi menjembatani abstrak ke konkret.\n2. **Praktik Langsung (Hands-on):** Informatika adalah ilmu terapan. Motivasi tumbuh ketika siswa berhasil membuat kode yang 'jalan'. Opsi D menggabungkan pemahaman visual dengan pembuktian praktis (coding).\n3. **Analisis Opsi Lain:** Opsi A, B, C, dan E cenderung pasif atau hanya bersifat evaluasi teoritis, yang seringkali membosankan untuk materi teknis."
        },
        {
            id: "q40",
            question: "Hal yang harus dilakukan ketika terjadi miskonsepsi murid terkait materi yang diberikan adalah ...",
            options: {
                A: "mengungkap miskonsepsi yang terjadi, menemukan penyebab utamanya, dan menentukan tindakan yang perlu dilakukan untuk mengatasinya",
                B: "menentukan penyebab utama terjadinya miskonsepsi pada peserta didik, dan menentukan tindakan yang tepat untuk mengatasi miskonsepsi tersebut",
                C: "mengidentifikasi faktor-faktor penyebab utama miskonsepsi pada peserta didik, dan menentukan apakah miskonsepsi ini terjadi pada semua peserta didik",
                D: "menindaklanjuti miskonsepsi dengan tindakan-tindakan preventif selama berlangsungnya proses pembelajaran di dalam kelas maupun laboratorium",
                E: "melaksanakan pembelajaran sesuai dengan rancangan pembelajaran dengan struktur materi yang jelas sesuai dengan tujuan pembelajaran"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang paling tepat dan lengkap adalah A. \n\nPenjelasan Penanganan Miskonsepsi:\nMenangani miskonsepsi membutuhkan langkah sistematis (Diagnostic Cycle):\n1. **Mengungkap (Identifikasi):** Guru harus tahu dulu *di bagian mana* siswa salah paham. (Langkah ini ada di Opsi A, tapi hilang di Opsi B).\n2. **Menemukan Penyebab (Analisis):** Apakah karena cara mengajar guru? Bahan ajar yang ambigu? Atau prakonsepsi siswa yang salah?\n3. **Menentukan Tindakan (Remediasi):** Setelah tahu apa dan kenapa, baru guru merancang pembelajaran remedial (scaffolding/re-teaching).\n\nAnalisis Opsi Lain:\n- Opsi D (Preventif) dilakukan *sebelum* terjadi, padahal soal bertanya 'ketika terjadi'.\n- Opsi E (Lanjut terus) justru akan memperburuk pemahaman siswa."
        },
        {
            id: "q41",
            question: "Seorang guru ingin mengajarkan konsep berbagai topologi jaringan komputer kepada siswa dengan kebutuhan pembelajaran yang beragam, termasuk siswa penyandang disabilitas. Bagaimana guru dapat mengorganisasi konten pembelajaran agar semua siswa dapat memahami materi dengan baik?",
            options: {
                A: "Menyediakan materi pembelajaran hanya dalam bentuk teks tertulis, tanpa menyertakan media tambahan seperti video, audio, atau gambar, yang dapat membantu memperjelas dan memperkaya pemahaman siswa terhadap konten yang diajarkan.",
                B: "Menggunakan presentasi visual yang menarik dengan gambar, grafik, dan diagram tanpa menyertakan teks tambahan, agar siswa dapat fokus pada elemen visual untuk memahami konsep yang diajarkan melalui visualisasi yang jelas dan efektif.",
                C: "Menyediakan materi dalam berbagai format, seperti video dengan teks tertutup, gambar dengan deskripsi audio, dan diagram interaktif yang dapat diakses oleh semua siswa sesuai kebutuhan mereka.",
                D: "Mengadakan ujian tertulis yang komprehensif tentang topologi jaringan, mencakup berbagai tipe seperti bus, star, ring, dan mesh, untuk mengevaluasi pemahaman siswa terhadap konsep, kelebihan, dan kelemahan masing-masing topologi secara mendalam.",
                E: "Menyuruh siswa membaca buku teks tentang topologi jaringan komputer."
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C. \n\nPenjelasan Pendidikan Inklusif & UDL:\nTopologi jaringan adalah materi yang sangat visual (gambar struktur kabel). \n\n1. **Aksesibilitas (Opsi C):** \n   - *Video dengan Teks Tertutup (Closed Caption):* Membantu siswa tunarungu memahami narasi.\n   - *Gambar dengan Deskripsi Audio (Alt Text):* Membantu siswa tunanetra 'melihat' gambar topologi melalui suara (screen reader).\n   - *Diagram Interaktif:* Membantu siswa kinestetik.\n2. **Analisis Pengecoh:**\n   - Opsi A (Teks saja) menyulitkan siswa disleksia atau tunanetra (jika tidak digital).\n   - Opsi B (Visual saja) menyulitkan siswa tunanetra.\n   - Opsi D adalah asesmen, bukan cara penyajian materi."
        },
        {
            id: "q42",
            question: "Bagian modul ajar tentang jaringan fiber optic juga mencakup materi tentang jenis-jenis konektor yang digunakan dalam menyambungkan serat optik. Guru ingin mengajukan pertanyaan evaluasi untuk memastikan pemahaman siswa tentang topik ini. Mana dari pernyataan berikut yang merupakan pertanyaan evaluasi yang paling tepat?",
            options: {
                A: "Apakah Anda dapat menyebutkan nama-nama beberapa merek konektor serat optik yang populer?",
                B: "Mengapa penting untuk menggunakan konektor yang benar dalam jaringan fiber optic?",
                C: "Apakah Anda dapat menunjukkan teknik yang tepat untuk memotong serat optik saat memasang konektor?",
                D: "Bagaimana Anda akan menguji koneksi serat optik setelah memasang konektor?",
                E: "Apakah Anda dapat menunjukkan cara memasang konektor SC ke ujung serat optik?"
            },
            correctAnswer: "B",
            explanation: "Jawaban yang paling tepat adalah B. \n\nPenjelasan Pedagogik:\n1. **Pertanyaan Evaluasi (Evaluation):** Bertujuan untuk menilai kemampuan siswa dalam memberikan alasan, pertimbangan nilai, atau urgensi dari suatu konsep. Pertanyaan 'Mengapa penting...' (Opsi B) memaksa siswa untuk menganalisis dampak jika salah memilih konektor (misal: redaman tinggi, sinyal putus) dan mengevaluasi pentingnya standarisasi.\n2. **Analisis Opsi Lain:**\n   - Opsi A adalah pertanyaan **Ingatan (C1)** atau hafalan merek.\n   - Opsi C dan E adalah pertanyaan untuk ranah **Psikomotorik** (Keterampilan Praktik/Demonstrasi), bukan evaluasi pemahaman konsep.\n   - Opsi D adalah pertanyaan tentang **Prosedur Pengujian**, bukan evaluasi tentang jenis konektor itu sendiri."
        },
        {
            id: "q43",
            question: "Anda adalah seorang guru yang telah mendapatkan sertifikasi sebagai guru profesional. Hari ini, Anda dihadapkan dengan tiga tugas mendesak. Anda harus menyusun modul ajar untuk minggu depan, yang harus diserahkan ke kepala sekolah hari ini. Rencana ini memerlukan waktu dan perhatian penuh karena ada penyesuaian untuk mendukung kebutuhan peserta didik yang berbeda-beda. Tugas lainnya adalah menyelesaikan penilaian akhir semester peserta didik yang sudah dikumpulkan minggu lalu. Hasil penilaian ini penting karena akan dibagikan kepada orang tua dalam pertemuan yang dijadwalkan dua hari kedepan. Anda juga diminta membuat laporan pelatihan di industri yang telah diikuti selama 2 (dua) minggu dengan catatan sertifikat pelatihan tidak bisa diberikan sebelum laporan diserahkan. Sebagai guru profesional tindakan yang Anda lakukan adalah...",
            options: {
                A: "mengerjakan penilaian peserta didik terlebih dahulu, kemudian menyusun modul ajar beserta perangkat pembelajaran lainnya dan meminta teman sesama peserta pelatihan untuk membuat laporan pelatihan",
                B: "membuat modul ajar beserta perangkat pembelajaran yang lainnya untuk segera dikumpulkan minggu ini, meminta teman sesama pelatihan untuk membuat laporan, dan memundurkan pertemuan dengan orangtua dari peserta didik pada minggu berikutnya",
                C: "meminta bantuan sesama rekan guru untuk membantu membuatkan modul ajar beserta perangkat pembelajaran yang lainnya karena harus mengerjakan laporan pelatihan dan memundurkan pertemuan dengan orangtua dari peserta didik pada minggu berikutnya",
                D: "mengerjakan penilaian peserta didik terlebih dahulu, kemudian menyusun modul ajar beserta perangkat pembelajaran lainnya dan dilanjutkan dengan menyusun laporan pelatihan serta perangkat",
                E: "mengerjakan penilaian peserta didik terlebih dahulu, kemudian menyusun modul ajar beserta perangkat pembelajaran lainnya dan meminta teman sesama peserta pelatihan untuk membuat laporan pelatihan"
            },
            correctAnswer: "D",
            explanation: "Jawaban yang paling tepat dan bermoral adalah D. \n\nPenjelasan Integritas Profesi Guru:\nSoal ini menjebak Anda dengan situasi 'waktu mepet'. Namun, kuncinya ada pada **Integritas**.\n\n1. **Analisis Etika:** \n   - Opsi A, B, dan E mengandung kalimat 'meminta teman membuat laporan'. Ini adalah tindakan **ketidakjujuran akademik/plagiarisme** dan melanggar kode etik.\n   - Opsi C mengandung kalimat 'meminta rekan membuatkan modul ajar'. Ini adalah bentuk **melalaikan tugas utama** guru.\n   - Opsi B dan C juga menyarankan 'memundurkan pertemuan', yang menunjukkan ketidakprofesionalan dalam manajemen waktu.\n\n2. **Solusi Terbaik (Opsi D):** Satu-satunya opsi di mana guru mengerjakan **SEMUA** tugasnya sendiri secara bertanggung jawab, meskipun urutan prioritasnya berat. Ini menunjukkan ciri Guru Profesional yang mandiri dan berintegritas."
        },
        {
            id: "q44",
            question: "Situasi di sebuah sekolah terasa tidak kondusif. Salah satu faktor utama penyebabnya adalah jumlah kelas yang sedikit dibanding jumlah guru sehingga jam mengajar guru hanya sedikit. Sebagian guru saling berebut untuk mendapat jam mengajar yang banyak. Sebagai guru profesional, tindakan yang dapat dilakukan adalah ...",
            options: {
                A: "melibatkan guru-guru yang ada di sekolah untuk saling bekerjasama dalam pekerjaan terkait pembelajaran untuk keberhasilan semua peserta didik",
                B: "mengusulkan adanya kolaborasi antar guru dalam melaksanakan pekerjaan-pekerjaan di sekolah dan berkompetisi dalam menghasilkan pekerjaan yang tuntas",
                C: "melaksanakan pekerjaan yang diembannya dengan baik yang berorientasi pada keberhasilan pembelajaran dengan indikator hasil belajar siswa yang baik",
                D: "memberikan saran kepada pengelola sekolah agar adil penjadwalan, apresiatif, membangun kerjasama dan membangun suasana kompetitif yang sehat",
                E: "membangun adanya kompetisi yang sehat antar guru sehingga terjadi kerjasama yang baik sehingga guru yang memiliki kinerja yang baik dapat diapresiasi"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang paling tepat adalah A. \n\nPenjelasan Kompetensi Sosial & Profesional:\n1. **Analisis Masalah:** Akar masalahnya adalah 'kelangkaan sumber daya' (jam mengajar) yang memicu 'kompetisi negatif' (saling berebut/tidak kondusif).\n2. **Solusi Kolaboratif (Opsi A):** Sebagai guru profesional, Anda harus menjadi agen perubahan yang menggeser fokus dari 'Kepentingan Pribadi' (dapat jam banyak) menjadi 'Kepentingan Bersama' (keberhasilan siswa). Dengan mengajak bekerjasama (misalnya melalui *Team Teaching* atau proyek kolaboratif), beban dan peran bisa dibagi, sehingga suasana menjadi lebih kondusif.\n3. **Analisis Opsi Lain:**\n   - Opsi B dan E masih menekankan kata 'kompetisi', yang dalam situasi 'kekurangan jatah' justru bisa memperburuk konflik.\n   - Opsi C bersifat individualis (masa bodoh dengan lingkungan).\n   - Opsi D bersifat pasif (hanya memberi saran ke atasan), padahal guru profesional dituntut proaktif."
        },
        {
            id: "q45",
            question: "Dalam strategi pembelajaran desain pengembangan multimedia, seorang guru harus memperhatikan kondisi di sekitar lingkungan sekolah yang relevan dengan melibatkan peserta didik dalam pembelajarannya. Untuk mengadaptasi kebutuhan dalam pembelajaran tersebut, maka tindakan guru yang tepat dalam melakukan strategi pembelajarannya adalah ...",
            options: {
                A: "menyenangkan, tetapi juga membantu anak memahami sesuatu yang bersifat abstrak",
                B: "membekali diri dengan pengetahuan tentang media pembelajaran karena banyak guru yang belum mengerti tentang media pembelajaran",
                C: "merangsang pikiran, perasaan, perhatian, dan kemampuan atau keterampilan belajar sehingga dapat mendorong terjadinya proses pembelajaran",
                D: "meningkatkan semangat dan motivasi siswa dalam belajar, selain itu siswa juga akan dengan mudah memahami suatu materi",
                E: "mengatur, mengarahkan, dan menciptakan suasana kondusif yang mendorong siswa untuk melaksanakan kegiatan pembelajaran"
            },
            correctAnswer: "E",
            explanation: "Jawaban yang paling tepat adalah E. \n\nPenjelasan Strategi Pembelajaran:\n1. **Peran Guru sebagai Fasilitator:** Soal menekankan pada 'melibatkan peserta didik' dan 'memperhatikan lingkungan'. Dalam konteks ini, guru tidak hanya mengajar (transfer ilmu), tetapi bertindak sebagai manajer yang **Mengatur** sumber daya lingkungan, **Mengarahkan** fokus siswa, dan **Menciptakan Suasana** agar siswa mau berinteraksi aktif dengan lingkungannya.\n2. **Analisis Opsi Lain:**\n   - Opsi C adalah definisi dari **Fungsi Media Pembelajaran**, bukan strategi guru.\n   - Opsi A dan D adalah **Dampak/Tujuan** pembelajaran, bukan tindakan strategisnya.\n   - Opsi B fokus pada kompetensi guru internal, bukan pada interaksi dengan siswa/lingkungan."
        },
        {
            id: "q46",
            question: "Anda dan beberapa rekan guru melakukan diskusi terkait kemampuan beradaptasi. Rekan-rekan tersebut tampak tidak memiliki solusi terkait cara memasukkan kemampuan interpersonal yang merupakan bagian dari kemampuan beradaptasi. Hal yang dapat Anda lakukan adalah ...",
            options: {
                A: "merekomendasikan kepada guru-guru, beberapa aspek yang dapat dimasukkan dalam kegiatan inti pada rancangan pembelajaran untuk penguatan kemampuan interpersonal yang mencakup penguatan di kemampuan komunikasi verbal dan nonverbal, mendengarkan, empati dan kerjasama",
                B: "menyarankan untuk memasukkan aspek-aspek penting yang mendukung kemampuan interpersonal peserta didik dalam rancangan pembelajaran yang harus dibuat agar selama pembelajaran peserta didik terlatih dalam mengembangkan kemampuan interpersonalnya",
                C: "memberikan saran ke guru-guru agar memberikan rincian kegiatan yang jelas dalam pendekatan pembelajaran (saintifik) di RPP khususnya pada tahapan 'M' yang kelima (mengkomunikasikan), sehingga kemampuan interpersonal peserta didik dapat ditingkatkan sesuai dengan tujuan pembelajaran",
                D: "memilih model pembelajaran discovery learning yang dituangkan dalam rancangan pembelajaran, serta merinci sintaks model pembelajaran tersebut dalam aktivitas belajar yang jelas agar saat pelaksanaan pembelajaran, semua kegiatan belajar tidak ada yang terlewat",
                E: "melakukan evaluasi secara komprehensif semua aspek yang mendasari kemampuan interpersonal peserta didik sehingga akan terukur dengan baik semua kemampuan interpersonal peserta didik setelah melaksanakan pembelajaran"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang paling tepat dan operasional adalah A. \n\nPenjelasan Pedagogik:\n1. **Operasionalisasi Konsep:** Masalah rekan guru adalah 'tidak punya solusi/bingung caranya'. Maka, saran Anda harus konkret. Opsi A merinci 'Interpersonal' menjadi: Komunikasi (Verbal/Non-Verbal), Mendengarkan, Empati, dan Kerjasama. Ini adalah indikator yang jelas untuk dimasukkan ke Kegiatan Inti.\n2. **Analisis Opsi Lain:**\n   - Opsi B terlalu umum (hanya menyarankan 'masukkan aspek penting' tanpa menyebut apa aspeknya).\n   - Opsi C membatasi interpersonal hanya pada tahap 'Mengomunikasikan' (Presentasi), padahal interpersonal (kerjasama/empati) justru terjadi saat diskusi/proses kerja.\n   - Opsi E fokus pada evaluasi, padahal masalahnya ada pada perencanaan aktivitas."
        },
        {
            id: "q47",
            question: "Untuk memaksimalkan potensi dan minat siswa, guru ingin mereka merancang sesi pembelajaran menggunakan perangkat lunak kolaboratif daring yang mencakup berbagai aktivitas interaktif. Bagaimana guru dapat membimbing siswa dalam mendesain sesi ini?",
            options: {
                A: "Menyediakan daftar perintah untuk perangkat lunak tanpa panduan aktivitas dapat membingungkan pengguna dan menghambat pemahaman mereka tentang cara menggunakan perangkat lunak tersebut secara efektif.",
                B: "Menjelaskan secara mendalam teori di balik pembelajaran kolaboratif daring, dengan menyoroti konsep-konsep seperti interaksi sosial, konstruktivisme, dan penggunaan teknologi untuk meningkatkan partisipasi dan keterlibatan siswa.",
                C: "Membimbing siswa untuk merancang sesi pembelajaran yang mencakup aktivitas seperti diskusi kelompok, kuis interaktif, dan tugas berbasis proyek, dengan menggunakan fitur-fitur perangkat lunak yang mendukung kolaborasi efektif dan sesuai dengan cara belajar mereka.",
                D: "Memberikan siswa modul pembelajaran yang sudah disusun secara rapi dan lengkap, mencakup materi, latihan, dan sumber daya tambahan untuk mendukung pemahaman konsep yang diajarkan di kelas.",
                E: "Menyuruh siswa membuat laporan yang mendetail tentang berbagai manfaat dari pembelajaran kolaboratif daring, termasuk peningkatan keterampilan komunikasi, kolaborasi, dan penggunaan teknologi."
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C. \n\nPenjelasan Pedagogik & TPACK:\n1. **Student-Centered Learning (SCL):** Tujuan utamanya adalah 'memaksimalkan potensi dan minat'. Hal ini hanya bisa dicapai jika siswa diberi ruang untuk **merancang (designing)** pengalaman belajar mereka sendiri, bukan sekadar menerima materi jadi (seperti Opsi D).\n2. **Penerapan Konkret:** Opsi C adalah satu-satunya pilihan yang bersifat praktis dan membimbing (scaffolding). Guru tidak melepas total (seperti Opsi A) dan tidak hanya berteori (seperti Opsi B), melainkan membimbing siswa memadukan **Aktivitas** (Diskusi/Kuis/Proyek) dengan **Fitur Teknologi** yang relevan.\n3. **Analisis Opsi Lain:** Opsi A (Tanpa panduan) menyebabkan kognitif overload. Opsi E (Laporan) hanya bersifat administratif dan tidak melatih kreativitas desain."
        },
        {
            id: "q48",
            question: "Anda adalah guru Seni Budaya. Untuk asesmen proyek akhir, siswa diminta membuat karya seni bertema 'Ekspresi Budaya Lokal'. Ada kelompok yang terdiri dari Rani (siswa yang berasal dari suku yang sangat menjunjung tinggi tradisi tertentu dan ingin merepresentasikannya secara murni) dan Kevin (siswa yang gemar seni kontemporer dan ingin menginterpretasikan budaya lokal dengan sentuhan modern dan kadang cenderung provokatif). Saat perancangan proyek, terjadi perdebatan. Rani merasa karya Kevin tidak menghargai 'kesakralan' atau 'kemurnian' budaya mereka, sementara Kevin berpendapat bahwa seni adalah kebebasan berekspresi dan interpretasi adalah hal yang wajar. Sebagai guru, Anda merasa hambatan ini dapat mempengaruhi jadwal proyek secara keseluruhan. Tindakan manakah yang paling tepat Anda lakukan?",
            options: {
                A: "Menilai kedua karya berdasarkan kriteria seni rupa teknis saja (komposisi, warna, dll), dan mengabaikan perbedaan interpretasi budaya untuk menghindari konflik.",
                B: "Memanggil Rani dan Kevin secara terpisah untuk menjelaskan akar permasalahan, kemudian menasihati untuk saling menghargai dan meminta saling menerima ide untuk rencana proyeknya.",
                C: "Mengumpulkan Rani dan Kevin, menjelaskan bahwa interpretasi seni itu beragam namun harus tetap menjaga etika dan batas-batas kebebasan berekspresi dalam konteks budaya.",
                D: "Menjelaskan kepada mereka bahwa setiap interpretasi seni adalah valid. Anda akan meminta Rani dan Kevin untuk saling menghargai pilihan artistik masing-masing.",
                E: "Menguatkan di kelas bahwa seni adalah wadah berekspresi yang juga harus mengedepankan nilai persatuan, selanjutnya akan membimbing Rani dan Kevin untuk tetap menghargai budaya dalam proyeknya."
            },
            correctAnswer: "E",
            explanation: "Jawaban yang paling tepat adalah E.\n\nPenjelasan Pedagogik (Manajemen Konflik & Nilai):\n1. **Pendekatan Nilai (Values):** Konflik ini bukan sekadar teknis seni, tapi benturan nilai. Opsi E menyentuh akar masalah dengan menanamkan nilai 'Persatuan' di atas 'Ekspresi Pribadi'.\n2. **Strategi Kelas & Individu:** Guru melakukan intervensi di dua level: \n   - Level Kelas: Mengingatkan filosofi dasar seni (ekspresi + persatuan).\n   - Level Individu: Membimbing (coaching) Rani dan Kevin untuk mencari jalan tengah (win-win solution), bukan sekadar memisahkan atau membiarkan (seperti opsi A atau D)."
        },
        {
            id: "q49",
            question: "Anda adalah guru Seni Budaya kelas X. Salah satu proyek akhir semester adalah 'Kreasi Seni Berbasis Budaya Lokal'. Seorang siswa bernama Rendra, yang sangat kreatif dan memiliki latar belakang keluarga yang memegang teguh tradisi tertentu, membuat sebuah karya seni instalasi yang secara visual sangat kuat dan artistik. Namun, instalasi tersebut menggunakan simbol-simbol atau motif yang, bagi sebagian besar masyarakat umum (termasuk beberapa guru dan siswa lain di sekolah), dianggap tabu, tidak sopan, atau bahkan bisa memicu kesalahpahaman karena interpretasi yang berbeda. Anda khawatir karya ini dapat menimbulkan kontroversi atau bahkan merusak citra sekolah jika dipamerkan, di satu sisi Anda menyadari bahwa hal ini adalah bagian dari kebebasan berekspresi melalui seni. Bagaimanakah tindakan Anda?",
            options: {
                A: "Memberikan nilai yang baik berdasarkan kreativitas dan usaha Rendra, dan tetap menampilkan karya tersebut di pameran sekolah sebagai bentuk kebebasan ekspresi apresiasi seni",
                B: "Meminta Rendra mengganti simbol-simbol kontroversial dengan yang lebih umum dan diterima demi kebaikan bersama, apabila tidak dipenuhi karya Rendra tidak bisa ditampilkan pada pameran",
                C: "Memuji kreativitas dan kedalaman makna karya Rendra, dengan mendiskusikan potensi interpretasi norma negatif masyarakat dan tetap pameran di ruang terbatas.",
                D: "Menjelaskan kepada Rendra bahwa karya seninya unik, namun sekolah memiliki tanggung jawab untuk menjaga etika dan norma publik sehingga meminta Rendra merevisi bagian sensitif karyanya.",
                E: "Menjelaskan karya seni Rendra unik, namun sekolah memiliki tanggung jawab untuk menjaga etika dan norma sehingga meminta Rendra untuk membuat presentasi lisan menjelaskan makna karya di depan anda."
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C.\n\nPenjelasan Pedagogik (Apresiasi & Etika):\n1. **Win-Win Solution:** Guru harus menyeimbangkan antara menghargai kreativitas siswa (yang sudah bekerja keras) dengan menjaga norma sosial sekolah.\n2. **Ruang Terbatas (Limited Access):** Opsi C adalah solusi cerdas. Karya tetap dipamerkan (menghargai siswa) tetapi di ruang terbatas/khusus dengan pendampingan diskusi, sehingga konteksnya bisa dijelaskan dan tidak menimbulkan kegaduhan publik (menjaga norma). Opsi B dan D cenderung membatasi kreativitas (sensor)."
        },
        {
            id: "q50",
            question: "Seorang guru ingin membantu siswa memahami pentingnya tanggung jawab dalam kehidupan mereka, baik dalam lingkungan sekolah maupun di luar sekolah. Guru ingin memastikan bahwa siswa tidak hanya memahami konsep ini secara teori, tetapi juga dapat merefleksikan dan menerapkannya dalam kehidupan sehari-hari. Apa yang sebaiknya dilakukan guru terkait hal tersebut?",
            options: {
                A: "Menyelenggarakan proyek kelompok di mana setiap siswa memiliki peran dan tanggung jawab tertentu, lalu meminta mereka merefleksikan bagaimana mereka menjalankan tugas tersebut dan dampaknya terhadap kelompok",
                B: "Meminta siswa membuat jurnal refleksi tentang situasi di mana mereka harus mengambil tanggung jawab, bagaimana mereka menghadapinya, serta apa yang bisa mereka lakukan untuk meningkatkan sikap tersebut",
                C: "Mengulang kembali materi dengan ceramah tambahan dan ujian tanpa memberi kesempatan bagi siswa untuk merefleksikan bagaimana mereka menerapkan nilai tanggung jawab dalam kehidupan mereka",
                D: "Mengadakan diskusi terbuka di mana siswa berbagi pengalaman tentang kapan mereka merasa bertanggung jawab dalam kehidupan mereka serta bagaimana sikap tersebut mempengaruhi orang lain",
                E: "Memberikan tugas membaca tentang tanggung jawab dan meminta siswa menjawab pertanyaan pemahaman tanpa menghubungkannya dengan pengalaman pribadi mereka"
            },
            correctAnswer: "B",
            explanation: "Jawaban yang paling tepat adalah B.\n\nPenjelasan Pedagogik (Refleksi Diri):\nUntuk menginternalisasi nilai karakter (seperti tanggung jawab) agar menjadi kebiasaan hidup:\n1. **Jurnal Refleksi:** Adalah alat asesmen diri yang paling efektif untuk menghubungkan konsep abstrak dengan pengalaman pribadi yang nyata (Kontekstual). Siswa diajak berpikir mendalam (*deep thinking*) tentang tindakan mereka sendiri.\n2. **Analisis Opsi Lain:** Opsi A (Proyek) dan D (Diskusi) bagus, tetapi Jurnal (Opsi B) memberikan ruang privat yang lebih aman dan mendalam bagi siswa untuk jujur pada diri sendiri dibandingkan diskusi terbuka."
        },
        {
            id: "q51",
            question: "Bu Reni adalah guru Matematika kelas 8 yang sedang mengadakan permainan edukatif tentang berhitung. Siswa diminta untuk menghitung jumlah benda yang ditunjukkan dan menuliskan jawabannya. Saat permainan berlangsung, seorang siswa, Andi, dengan sengaja memberikan jawaban yang salah tetapi tetap bersikeras bahwa jawaban tersebut benar. Teman-temannya ragu namun tidak berani membantah karena Andi adalah siswa yang cukup dominan di kelas. Sebagai seorang guru yang ingin menanamkan nilai kejujuran, bagaimana sebaiknya Bu Reni menangani situasi ini?",
            options: {
                A: "Mengajak Andi menghitung ulang bersama di depan kelas, menunjukkan cara mendapatkan jawaban yang benar, lalu menjelaskan kepada seluruh siswa bahwa kejujuran dalam belajar akan membantu memahami konsep.",
                B: "Mengabaikan jawaban yang salah dan tetap melanjutkan permainan sesuai rencana tanpa mengoreksi Andi. Kemudian, meminta para siswa lain menunjukkan hasil yang benar tanpa menyalahkan Andi secara langsung.",
                C: "Menggunakan kasus ini sebagai kesempatan untuk menyampaikan tentang pentingnya kejujuran dalam belajar, lalu meminta beberapa siswa lain untuk menghitung bersama-sama tanpa menyalahkan Andi secara langsung.",
                D: "Menegur Andi dengan keras di depan kelas dan mengatakan bahwa ia telah berbohong kepada teman-temannya, lalu meminta siswa lain untuk menghitung ulang untuk menunjukkan kesalahan Andi agar dia paham.",
                E: "Menegur Andi secara pribadi setelah permainan dan memberikan penjelasan bahwa mengatakan hal yang tidak benar dalam kerja atau permainan kelompok bisa mempengaruhi pola pemikiran teman-teman kelompoknya."
            },
            correctAnswer: "A",
            explanation: "Jawaban yang paling tepat adalah A.\n\nPenjelasan Pedagogik (Penanaman Karakter & Manajemen Kelas):\n1. **Pembuktian Objektif:** Menghadapi siswa dominan yang menyebarkan kebohongan/kesalahan tidak bisa dilawan dengan emosi (Opsi D) atau dibiarkan (Opsi B). Cara terbaik adalah 'Pembuktian Data' (menghitung ulang bersama).\n2. **Momen Belajar:** Opsi A mengubah situasi konflik menjadi momen belajar (*teachable moment*) bagi seluruh kelas bahwa dalam Matematika (dan hidup), kebenaran fakta harus diutamakan di atas dominasi/ego. Teguran dilakukan secara edukatif, bukan hukuman."
        },
        {
            id: "q52",
            question: "Bu Nia adalah guru Biologi kelas XI yang selalu berusaha menciptakan suasana kelas yang positif dan inklusif. Suatu hari, ia mengamati Riko, seorang siswa sering terlihat ragu untuk berbicara dalam diskusi kelas dan tampak cemas setiap kali harus menyampaikan pendapatnya. Ketika diberi kesempatan berbicara, Riko sering menunduk dan memberikan jawaban pendek tanpa ekspresi. Teman-temannya mulai kehilangan kesabaran dan terkadang mengabaikan keberadaannya dalam aktivitas kelompok. Sebagai seorang guru, bagaimana sebaiknya Bu Nia menangani situasi ini?",
            options: {
                A: "Mendekati Riko secara pribadi dan mengajaknya berbicara tentang apa yang membuatnya merasa cemas, selanjutnya secara perlahan memberinya kesempatan berbicara dengan cara yang lebih nyaman.",
                B: "Mengadakan kegiatan kelas yang mendorong seluruh siswa untuk mendengarkan pendapat setiap teman dengan permainan interaktif atau diskusi santai agar semua siswa merasa lebih nyaman",
                C: "Mendukung Riko dengan cara memujinya setiap kali ia mencoba berbicara, tetapi tidak memberikan solusi tentang bagaimana ia bisa merasa lebih nyaman dalam berinteraksi sosial.",
                D: "Meminta Riko untuk lebih berani berbicara tanpa harus memberikan dukungan untuk membantunya merasa lebih nyaman sebagai bentuk pendewasaan kemandirian Riko",
                E: "Mengabaikan perilaku Riko dan tetap melanjutkan kelas seperti rencana yang telah dibuat sebelumnya tanpa memberikan intervensi supaya kelas terbentuk secara alami"
            },
            correctAnswer: "A",
            explanation: "Jawaban yang paling tepat adalah A.\n\nPenjelasan Pedagogik (Kebutuhan Khusus/Emosional):\n1. **Pendekatan Personal:** Siswa dengan kecemasan sosial (*anxiety*) membutuhkan rasa aman terlebih dahulu. Pendekatan pribadi (Opsi A) membangun kepercayaan diri tanpa tekanan publik.\n2. **Scaffolding:** Memberi kesempatan bicara 'dengan cara yang lebih nyaman' adalah bentuk *scaffolding* (bantuan bertahap). Memaksa berani (Opsi D) justru akan memperparah kecemasan."
        },
        {
            id: "q53",
            question: "Anda adalah guru Bahasa Indonesia. Hari ini Anda merasa sangat lelah dan sedikit kesal karena semalam terjadi perselisihan kecil dengan anggota keluarga di rumah. Saat pelajaran berlangsung, dua siswa di barisan belakang mulai berbisik-bisik dan tertawa cekikikan hingga mengganggu konsentrasi siswa lain yang sedang mengerjakan latihan menulis esai. Tindakan manakah yang paling tepat Anda lakukan untuk merespons situasi ini?",
            options: {
                A: "Secara tegas meminta siswa keluar kelas untuk menenangkan diri dan tetap akan mengurangi nilai keaktifan mereka.",
                B: "Mengabaikan kedua siswa tersebut supaya dapat berhenti sendiri, dan jika tetap mengganggu akan dicatat untuk dibahas di akhir pelajaran.",
                C: "Menenangkan diri sejenak, dan meminta kedua siswa dengan isyarat mata agar tetap terlibat pembelajaran, dan akan menegurnya jika masih abai",
                D: "Menghentikan seluruh aktivitas kelas, dan meminta kedua siswa tersebut untuk saling mengingatkan jika ada yang berbuat gaduh.",
                E: "Menenangkan diri sejenak, berbicara kepada kedua siswa tentang kendala pelajaran dan mengingatkannya agar menjaga kelas tenang"
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C.\n\nPenjelasan Pedagogik (Kompetensi Kepribadian & Manajemen Kelas):\n1. **Regulasi Emosi (Self-Regulation):** Soal secara spesifik menyebutkan kondisi guru sedang 'lelah dan kesal'. Langkah profesional pertama adalah **Menenangkan diri sejenak** agar respons tidak dipengaruhi emosi negatif pribadi. Ini membedakan guru profesional dengan yang reaktif.\n2. **Prinsip Intervensi Minimal:** Dalam manajemen kelas, gangguan kecil sebaiknya ditangani dengan gangguan seminimal mungkin terhadap alur pelajaran. **Isyarat mata (Non-verbal)** adalah teguran paling halus namun efektif tanpa perlu menghentikan kelas atau mempermalukan siswa. Jika tidak mempan, baru eskalasi ke teguran lisan."
        },
        {
            id: "q54",
            question: "Anda adalah guru Kimia kelas X. Setelah siswa mempelajari konsep-konsep dasar tentang 'Laju Reaksi', kini Anda ingin mereka menerapkan pemahaman tersebut dalam sebuah eksperimen baru. Anda menugaskan kelompok siswa untuk merancang sendiri percobaan sederhana untuk menguji pengaruh suhu terhadap laju reaksi. Namun, saat proses perancangan, beberapa kelompok terlihat bingung tentang bagaimana memulai, variabel apa yang harus dikontrol, dan langkah-langkah praktis apa yang harus diambil. Di sisi lain, Anda menginginkan agar pembelajaran mencapai tujuan sesuai alokasi waktu. Bagaimanakah tindakan Anda?",
            options: {
                A: "Memberikan mereka panduan lengkap berupa lembar kerja praktikum yang sudah berisi semua langkah-langkah, alat, dan bahan yang diperlukan agar mereka mengikuti panduan tersebut.",
                B: "Membiarkan mereka terus mencoba dan melakukan 'trial and error' tanpa intervensi, karena kesalahan adalah bagian dari pembelajaran dalam eksperimentasi.",
                C: "Mengadakan sesi singkat di awal kelas untuk mereview kembali konsep-konsep kunci tentang variabel dan kontrol dalam eksperimen, kemudian memberikan contoh desain eksperimen.",
                D: "Meminta setiap kelompok untuk mempresentasikan ide awal desain percobaan mereka di depan kelas, berdiskusi, dan memberikan umpan balik konstruktif serta pertanyaan pancingan kepada setiap kelompok untuk membantu mereka menyempurnakan desain.",
                E: "Membagi siswa ke dalam kelompok yang lebih kecil dan meminta setiap kelompok untuk mencari referensi desain percobaan tentang laju reaksi dari buku atau internet, lalu meniru desain tersebut."
            },
            correctAnswer: "D",
            explanation: "Jawaban yang paling tepat adalah D.\n\nPenjelasan Pedagogik (Scaffolding dalam Inquiry):\n1. **Diagnosa Masalah:** Siswa bingung 'memulai' dan 'aplikasi teori', tapi waktu terbatas.\n2. **Solusi Scaffolding:** Opsi D memberikan bantuan terarah (*scaffolding*) melalui umpan balik. Dengan mempresentasikan ide awal, guru bisa meluruskan miskonsepsi secara kolektif (efisiensi waktu) dan memancing nalar kritis siswa lewat pertanyaan (pertanyaan pemantik), bukan menyuapi jawaban (seperti Opsi A) atau membiarkan tersesat (seperti Opsi B)."
        },
        {
            id: "q55",
            question: "Pak Rendi adalah guru Bahasa Inggris di kelas 8. Ia melihat ada beberapa siswa yang selalu ragu untuk berbicara dalam bahasa Inggris di kelas karena takut salah. Mereka sering diam dan tidak berani mencoba, meskipun mereka sebenarnya memiliki kemampuan yang cukup baik. Sebagai seorang guru yang ingin memfasilitasi para siswa belajar agar mencapai proses dan hasil optimal yaitu ....",
            options: {
                A: "Menciptakan suasana belajar yang aman dengan mengapresiasi usaha siswa, bukan hanya hasilnya, serta mengajarkan bahwa kesalahan adalah bagian dari proses belajar.",
                B: "Menegur siswa yang tidak berbicara dalam bahasa Inggris tanpa harus memberikan dukungan tambahan untuk meningkatkan kepercayaan diri mereka untuk berbicara.",
                C: "Mengadakan aktivitas berbicara dalam kelompok kecil sebelum berbicara di depan kelas agar siswa lebih percaya diri dan terbiasa berkomunikasi dalam bahasa Inggris.",
                D: "Memotivasi siswa dengan memberikan dorongan tetapi tanpa mengubah metode pembelajaran agar mereka berani untuk berbicara dalam bahasa Inggris.",
                E: "Mengabaikan rasa takut siswa untuk berbicara dalam bahasa Inggris dan tetap melanjutkan pembelajaran seperti rencana semula tanpa harus memberikan solusi."
            },
            correctAnswer: "A",
            explanation: "Jawaban yang paling tepat adalah A.\n\nPenjelasan Pedagogik (Teori Belajar Humanistik & Affective Filter):\n1. **Affective Filter Hypothesis (Krashen):** Dalam pembelajaran bahasa, rasa takut/cemas (anxiety) adalah penghambat utama. Siswa tidak akan bisa bicara lancar jika 'filter' emosinya tinggi.\n2. **Psychological Safety:** Tugas utama guru adalah menurunkan filter tersebut dengan menciptakan **Suasana Aman**. Menekankan bahwa 'salah itu wajar' (Growth Mindset) membuat siswa berani mengambil risiko untuk bicara. Opsi C (kelompok kecil) juga bagus, tapi Opsi A lebih mendasar karena menyentuh *mindset* dan atmosfer kelas secara keseluruhan."
        },
        {
            id: "q56",
            question: "Sejumlah siswa merasa bingung dalam menentukan pilihan karier yang sesuai dengan minat dan kemampuan mereka. Guru ingin memilih asesmen non-tes yang tepat untuk membantu mereka. Bagaimana cara terbaik bagi guru untuk membantu siswa memahami pilihan karier mereka melalui asesmen non-tes?",
            options: {
                A: "Memotivasi siswa untuk mengembangkan minat dan menghadapi kesulitannya sendiri sesuai kehidupan dia.",
                B: "Memberikan referensi bacaan dan informasi tentang berbagai pilihan karier dan bidang studi lanjut.",
                C: "Menggunakan asesmen minat dan bakat untuk membantu siswa mengenali potensi dan preferensi karier mereka.",
                D: "Mengadakan sesi konseling karier untuk membahas prospek pekerjaan sesuai dengan kepribadian dan keterampilan siswa.",
                E: "Mengajak alumni berbagi pengalaman mengenai pilihan karier mereka untuk memberi inspirasi kepada siswa."
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C.\n\nPenjelasan Pedagogik (Bimbingan Konseling/BK):\n1. **Asesmen Non-Tes:** Dalam BK, alat ukur seperti Angket, Skala Minat, atau Inventori Bakat dikategorikan sebagai instrumen non-tes (karena tidak ada benar/salah, melainkan gambaran diri).\n2. **Self-Knowledge:** Langkah pertama dalam perencanaan karier adalah 'Mengenal Diri Sendiri'. Menggunakan asesmen minat dan bakat membantu memetakan potensi siswa secara objektif sebelum melangkah ke tahap informasi karier (Opsi B) atau konseling (Opsi D)."
        },
        {
            id: "q57",
            question: "Guru telah melakukan asesmen sosiometri untuk memahami pola interaksi sosial dalam kelas. Data menunjukkan bahwa beberapa siswa tidak memiliki hubungan sosial yang kuat dengan teman-temannya. Bagaimana guru dapat menganalisis hasil asesmen ini untuk memberikan layanan bimbingan dan konseling yang sesuai?",
            options: {
                A: "Mengabaikan data, tidak memberikan intervensi karena menganggap masalah sosial sebagai bagian dari kehidupan remaja",
                B: "Mengidentifikasi pola hubungan sosial antar siswa dan menyusun strategi intervensi untuk mendukung keterlibatan mereka",
                C: "Membandingkan data dengan masukan dari guru lain dan orang tua untuk mendapatkan gambaran yang lebih lengkap",
                D: "Membuat kesimpulan umum tanpa harus melihat faktor individual dan memilih untuk memberi rekomendasi secara kolektif",
                E: "Menghubungkan hasil asesmen dengan observasi perilaku sosial siswa-siswa dalam berbagai macam kegiatan di luar kelas"
            },
            correctAnswer: "B",
            explanation: "Jawaban yang paling tepat adalah B.\n\nPenjelasan Pedagogik (Asesmen Diagnostik Non-Kognitif):\n1. **Fungsi Sosiometri:** Alat untuk memetakan struktur sosial kelas (siapa yang populer, siapa yang terisolasi/rejected). \n2. **Tindak Lanjut (Intervensi):** Data asesmen tidak berguna jika hanya disimpan. Guru harus menggunakan data tersebut untuk merancang strategi, misalnya mengatur denah duduk agar siswa yang terisolasi bisa berbaur, atau membuat kelompok belajar campuran untuk meningkatkan kohesi sosial kelas."
        },
        {
            id: "q58",
            question: "Anda adalah guru Matematika kelas X. Anda menyadari bahwa banyak siswa di kelas Anda menunjukkan tingkat kecemasan yang tinggi setiap kali menghadapi soal-soal berbasis Higher Order Thinking Skills (HOTS), meskipun mereka cukup menguasai konsep dasar. Mereka seringkali langsung menyerah atau panik, sehingga nilai rata-rata kelas untuk soal HOTS selalu rendah. Anda ingin memberikan bimbingan klasikal untuk mengatasi masalah ini, namun Anda bingung bagaimana mengidentifikasi secara spesifik akar masalah kecemasan tersebut agar bimbingan yang diberikan tepat sasaran. Tindakan manakah yang paling efektif Anda lakukan?",
            options: {
                A: "Langsung merancang sesi bimbingan tentang strategi pengerjaan soal HOTS dan teknik relaksasi, berasumsi bahwa kecemasan mereka berasal dari ketidakmampuan mengerjakan soal.",
                B: "Membagikan kuesioner singkat kepada siswa yang berisi pertanyaan-pertanyaan terbuka tentang perasaan mereka saat menghadapi soal HOTS, kesulitan yang dialami, dan apa yang mereka harapkan dari guru.",
                C: "Berdiskusi secara personal dengan beberapa siswa yang paling sering menunjukkan kecemasan dan bertanya langsung tentang apa yang mereka rasakan saat mengerjakan soal HOTS.",
                D: "Mengadakan survei cepat melalui polling singkat di kelas untuk mengetahui apakah sebagian besar siswa setuju bahwa mereka cemas terhadap soal HOTS, tanpa menggali alasannya.",
                E: "Meminta bantuan guru Bimbingan Konseling (BK) untuk melakukan asesmen psikologis terhadap siswa yang menunjukkan kecemasan tinggi."
            },
            correctAnswer: "B",
            explanation: "Jawaban yang paling tepat adalah B.\n\nPenjelasan Pedagogik (Asesmen Diagnostik Non-Kognitif):\n1. **Diagnosis Sebelum Intervensi:** Sebelum memberikan obat (bimbingan), guru harus tahu penyakitnya (akar kecemasan). Asumsi (Opsi A) bisa salah.\n2. **Efektivitas Data:** \n   - Opsi B (Kuesioner Terbuka) paling efektif untuk satu kelas (klasikal) karena bisa menjaring data kualitatif mendalam dari seluruh siswa secara efisien.\n   - Opsi C (Wawancara) bagus tapi memakan waktu lama jika untuk satu kelas.\n   - Opsi D (Polling) hanya menghasilkan data 'Ya/Tidak' tanpa alasan mendalam."
        },
        {
            id: "q59",
            question: "Anda adalah guru Bahasa Inggris kelas XII. Anda telah mencoba mendekati seorang siswa bernama Tomi yang sering bolos dan menunjukkan sikap cuek terhadap pelajaran, meskipun Anda tahu ia memiliki potensi. Anda telah menawarkan bantuan dan mencoba mendengarkan, tetapi Tomi selalu menolak tawaran Anda dengan mengatakan 'tidak perlu' atau 'saya bisa urus sendiri'. Anda merasa frustrasi karena upaya Anda tampaknya tidak membuahkan hasil. Bagaimanakah sikap Anda terhadap Tomi yang paling tepat?",
            options: {
                A: "Menghentikan sementara semua upaya pendekatan terhadap Tomi, karena ia jelas tidak mau dibantu dan Anda tidak bisa memaksanya.",
                B: "Memberikan konsekuensi akademis yang lebih berat agar Tomi menyadari bahwa ia harus berubah.",
                C: "Menunjukkan sikap sabar, konsisten dan terbuka untuk mendengarkan tanpa memaksa Tomi untuk berbicara tentang masalahnya.",
                D: "Menceritakan kepada Tomi pengalaman Anda sendiri yang pernah mengalami masa sulit dan bagaimana Anda berhasil mengatasinya, dengan harapan ia akan terinspirasi.",
                E: "Menyarankan Tomi untuk menemui guru BK, karena masalahnya mungkin lebih kompleks dari sekadar pelajaran."
            },
            correctAnswer: "C",
            explanation: "Jawaban yang paling tepat adalah C.\n\nPenjelasan Pedagogik (Kompetensi Kepribadian & Sosial):\n1. **Trust Building (Membangun Kepercayaan):** Siswa yang resisten ('cuek/menolak bantuan') seringkali memiliki masalah kepercayaan (trust issue). Jika dipaksa (diberi sanksi/ceramah), mereka akan semakin menjauh.\n2. **Konsistensi:** Kunci menghadapi siswa 'keras' adalah kesabaran dan konsistensi. Sikap guru yang tetap terbuka dan tidak menghakimi (non-judgmental) meskipun ditolak berkali-kali, perlahan akan meruntuhkan tembok pertahanan siswa. Ini adalah bentuk **Pedagogi Hati**."
        },
        {
            id: "q60",
            question: "Dalam proses penyusunan perencanaan individual dengan siswa bernama Budi, Anda menemukan Budi masih ragu-ragu dan belum yakin tentang apa saja minat atau kekuatannya. Ia cenderung menjawab 'tidak tahu' saat ditanya. Tindakan prosedural manakah yang paling efektif untuk membantu Budi?",
            options: {
                A: "Menunjukkan nilai-nilai Budi pada rapor dan menyimpulkan bahwa pelajaran dengan nilai tinggi adalah kekuatannya, lalu menyarankan minat berdasarkan nilai tersebut.",
                B: "Meminta Budi untuk mengisi lembar kerja sederhana yang berisi daftar kegiatan atau mata pelajaran dan meminta dia menandai mana yang paling ia nikmati atau merasa paling mudah dilakukan.",
                C: "Menceritakan pengalaman Anda sendiri atau pengalaman alumni lain yang sukses untuk menginspirasi Budi, agar Budi dapat menemukan pilihan karir yang selaras dengan dirinya.",
                D: "Meminta Budi untuk bertanya kepada orang tua atau teman-temannya tentang kekuatan atau minatnya dari sudut pandang orang lain.",
                E: "Meminta Budi untuk mempelajari nilai rapor untuk menemukan kekuatannya pada mata pelajaran tertentu, serta mempelajari portofolio hasil kegiatan dan lomba Budi untuk memperoleh data tambahan."
            },
            correctAnswer: "B",
            explanation: "Jawaban yang paling tepat adalah B.\n\nPenjelasan Pedagogik (Bimbingan Konseling):\n1. **Scaffolding Refleksi:** Ketika siswa 'buntu' (menjawab tidak tahu), guru tidak boleh langsung menyimpulkan (Opsi A) atau hanya bercerita (Opsi C). Siswa butuh alat bantu.\n2. **Instrumen Sederhana:** Memberikan lembar kerja (*worksheet*) berisi daftar ceklis adalah cara konkret untuk membantu siswa memetakan perasaannya sendiri secara bertahap. Ini membantu memvisualisasikan minat yang mungkin sulit diungkapkan dengan kata-kata."
        },
        {
            id: "q61",
            question: "Sejumlah siswa mengalami motivasi belajar rendah dan tidak menunjukkan minat terhadap pelajaran. Guru ingin merancang sistem dukungan untuk meningkatkan motivasi akademik mereka dalam mata pelajarannya. Apa langkah terbaik yang bisa diterapkan dalam merancang strategi dukungan bagi siswa dengan motivasi belajar rendah?",
            options: {
                A: "Menyediakan program bimbingan motivasi yang mencakup refleksi diri, eksplorasi tujuan akademik, dan teknik peningkatan motivasi",
                B: "Membiarkan siswa menentukan dan menumbuhkan motivasi belajar mereka sendiri tanpa adanya intervensi dari guru atau sekolah",
                C: "Menciptakan lingkungan belajar yang lebih interaktif dan menarik untuk meningkatkan keterlibatan siswa dalam aktivitas pembelajaran",
                D: "Membuat sistem asesmen motivasi akademik dan menyusun intervensi berbasis personal bagi siswa dalam aktivitas pembelajaran",
                E: "Memberikan ceramah motivasi tanpa harus membangun program dukungan yang berkelanjutan bagi siswa dalam aktivitas pembelajaran"
            },
            correctAnswer: "D",
            explanation: "Jawaban yang paling tepat adalah D.\n\nPenjelasan Pedagogik (Motivasi & Intervensi):\n1. **Diagnosis (Asesmen):** Masalah motivasi sangat personal dan unik bagi setiap siswa. Langkah pertama yang ilmiah adalah melakukan **Asesmen Motivasi** untuk mengetahui *mengapa* motivasinya rendah (apakah karena tidak paham materi, masalah eksternal, atau rasa tidak mampu/self-efficacy rendah).\n2. **Intervensi Personal:** Setelah tahu penyebabnya, guru harus menyusun intervensi yang disesuaikan (*tailored intervention*). Program umum (Opsi A) atau sekadar lingkungan menarik (Opsi C) mungkin membantu, tapi tidak menyentuh akar masalah spesifik individu seefektif pendekatan personal berbasis data asesmen."
        }
    ];
    // --- ELEMEN DOM ---
    const btnStart = document.getElementById('btnStart');
    const startScreen = document.getElementById('startScreen');
    const quizInterface = document.getElementById('quizInterface');
    const inputNama = document.getElementById('inputNama');

    // ==========================================
    // 🔥 FITUR ANTI-CHEAT (ANTI NYONTEK) 🔥
    // ==========================================

    // 1. Mencegah Klik Kanan (Context Menu)
    document.addEventListener('contextmenu', event => event.preventDefault());

    // 2. Mencegah Copy, Cut, Paste, dan Select
    document.addEventListener('copy', event => event.preventDefault());
    document.addEventListener('cut', event => event.preventDefault());
    document.addEventListener('paste', event => event.preventDefault());
    document.addEventListener('dragstart', event => event.preventDefault());

    // Mencegah select text (CSS style injection lewat JS)
    const style = document.createElement('style');
    style.innerHTML = `
        body { -webkit-user-select: none; -moz-user-select: none; -ms-user-select: none; user-select: none; }
        input { -webkit-user-select: auto; -moz-user-select: auto; -ms-user-select: auto; user-select: auto; }
    `;
    document.head.appendChild(style);

    // 3. Deteksi Pindah Tab / Minimize Browser
    document.addEventListener("visibilitychange", function () {
        if (document.hidden && isQuizActive) {
            handleViolation("Membuka tab lain atau minimize browser.");
        }
    });

    // 4. Deteksi Kehilangan Fokus (Klik aplikasi lain di split screen)
    window.addEventListener("blur", function () {
        if (isQuizActive) {
            // Kita beri sedikit delay agar tidak terlalu sensitif pada klik tidak sengaja
            setTimeout(() => {
                if (document.activeElement.tagName === "IFRAME") return; // Abaikan jika klik iframe
                // handleViolation("Keluar dari area kuis."); // Opsional: aktifkan jika ingin super ketat
            }, 500);
        }
    });

    function handleViolation(reason) {
        if (!isQuizActive) return;

        violationCount++;
        const sisa = MAX_VIOLATIONS - violationCount;

        if (sisa > 0) {
            alert(`⚠️ PERINGATAN PELANGGARAN! ⚠️\n\nAnda terdeteksi: ${reason}\n\nJangan coba-coba membuka Google, Tab Baru, atau Aplikasi lain.\nSisa toleransi: ${sisa} kali lagi sebelum didiskualifikasi!`);
        } else {
            alert(`⛔ DISKUALIFIKASI ⛔\n\nAnda telah melanggar aturan berulang kali.\nJawaban Anda akan otomatis dikunci dan dikirim.`);
            finishQuiz(true, "Diskualifikasi (Curang)");
        }
    }

    // ==========================================
    // END FITUR ANTI-CHEAT
    // ==========================================

    btnStart.addEventListener('click', function () {
        const namaValue = inputNama.value.trim();

        if (namaValue === "") {
            alert("⚠️ Harap isi NAMA LENGKAP sebelum memulai!");
            inputNama.focus();
            return;
        }

        studentName = namaValue;

        // Reset Pelanggaran
        violationCount = 0;

        startScreen.style.display = 'none';
        quizInterface.style.display = 'block';
        isQuizActive = true;

        // Masuk Fullscreen (Opsional - agar lebih fokus)
        openFullscreen();

        initQuizData();
        renderQuiz();
        checkCompletion();
        startTimer();
    });

    /* Helper Fullscreen */
    function openFullscreen() {
        const elem = document.documentElement;
        if (elem.requestFullscreen) { elem.requestFullscreen().catch(err => { }); }
        else if (elem.webkitRequestFullscreen) { elem.webkitRequestFullscreen(); }
        else if (elem.msRequestFullscreen) { elem.msRequestFullscreen(); }
    }

    // --- ANTI REFRESH ---
    window.addEventListener('beforeunload', function (e) {
        if (isQuizActive) {
            e.preventDefault();
            e.returnValue = '';
        }
    });

    // --- FUNGSI QUIZ ENGINE ---
    function initQuizData() {
        if (questionBank.length < QUESTIONS_TO_DISPLAY) {
            selectedQuestions = [...questionBank];
        } else {
            let shuffled = [...questionBank];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            selectedQuestions = shuffled.slice(0, QUESTIONS_TO_DISPLAY);
        }
    }

    function renderQuiz() {
        const quizContainer = document.getElementById('quiz-container');
        let htmlOutput = '';
        selectedQuestions.forEach((data, index) => {
            const questionNumber = (index + 1).toString().padStart(2, '0');
            const uniqueName = `q_${data.id}`;

            htmlOutput += `
                <div class="question-card" id="${data.id}">
                    <div class="question-title">
                        <span class="q-number">#${questionNumber}</span>
                        <h3>${data.question}</h3>
                    </div>
                    <div class="options-group">`;
            for (const [key, value] of Object.entries(data.options)) {
                htmlOutput += `
                    <label class="option">
                        <input type="radio" name="${uniqueName}" value="${key}" onchange="checkCompletion()">
                        <span class="checkmark"></span>
                        <span class="text">${value}</span>
                    </label>`;
            }
            htmlOutput += `
                    </div>
                    <div class="feedback"></div>
                    <div class="explanation-box">
                        <div style="font-weight:600; margin-bottom:5px; color:#4f46e5;">💡 PEMBAHASAN</div>
                        ${data.explanation}
                    </div>
                </div>`;
        });
        quizContainer.innerHTML = htmlOutput;
    }

    window.checkCompletion = function () {
        const totalQuestions = selectedQuestions.length;
        const answeredCount = document.querySelectorAll('#quizForm input[type="radio"]:checked').length;
        const submitBtn = document.getElementById('submitBtn');

        const percentage = Math.round((answeredCount / totalQuestions) * 100);
        document.getElementById('progressBar').style.width = percentage + '%';
        document.getElementById('progress-text').innerText = percentage + '%';

        if (answeredCount === totalQuestions) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<span>Kirim Jawaban</span><svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>`;
        } else {
            submitBtn.disabled = true;
            submitBtn.innerText = `Selesaikan ${totalQuestions - answeredCount} soal lagi...`;
        }
    };

    function startTimer() {
        const timeDisplay = document.getElementById('timeDisplay');
        const timerPill = document.getElementById('timerPill');

        timerInterval = setInterval(() => {
            if (!isQuizActive) { clearInterval(timerInterval); return; }

            const minutes = Math.floor(timeRemaining / 60);
            const seconds = timeRemaining % 60;
            timeDisplay.innerText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

            if (timeRemaining <= 60) timerPill.classList.add('timer-critical');
            if (timeRemaining <= 0) {
                clearInterval(timerInterval);
                finishQuiz(true, "Waktu Habis");
            }
            timeRemaining--;
        }, 1000);
    }

    // --- FUNGSI KIRIM KE GOOGLE SHEET ---
    function sendDataToGoogleSheet(finalScore, statusNote = "") {
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) submitBtn.innerText = "Menyimpan Nilai...";

        // Menambahkan status pelanggaran jika ada
        let statusKirim = statusNote;
        if (violationCount > 0) {
            statusKirim += ` (Terdeteksi pindah tab ${violationCount}x)`;
        }

        const payload = {
            nama: studentName,
            nilai: finalScore,
            status: statusKirim // Pastikan di Google Script kolomnya ditangani atau digabung
        };

        // Note: Google Script Anda mungkin perlu disesuaikan untuk menerima parameter tambahan jika mau, 
        // tapi jika tidak, kirim 'nama' dan 'nilai' saja sudah cukup.

        fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        }).then(() => {
            console.log("Data terkirim ke server.");
        }).catch(error => {
            console.error('Gagal kirim:', error);
        });
    }

    // --- SELESAI & HITUNG SKOR ---
    const submitBtn = document.getElementById('submitBtn');
    const modal = document.getElementById('resultModal');

    // Menambahkan parameter 'reason' untuk mengetahui kenapa kuis selesai (Waktu habis / Curang / Selesai normal)
    function finishQuiz(forceStop = false, reason = "Selesai") {
        isQuizActive = false;
        clearInterval(timerInterval);

        let score = 0;
        const form = document.getElementById('quizForm');

        selectedQuestions.forEach(data => {
            const uniqueName = `q_${data.id}`;
            const userAnswer = form.elements[uniqueName]?.value;
            const card = document.getElementById(data.id);
            const feedbackDiv = card.querySelector('.feedback');
            const explanationBox = card.querySelector('.explanation-box');

            const inputs = card.querySelectorAll('input');
            inputs.forEach(inp => { inp.disabled = true; inp.parentElement.classList.add('disabled'); });

            if (userAnswer === data.correctAnswer) {
                score++;
                if (userAnswer) card.querySelector(`input[value="${userAnswer}"]`).parentElement.classList.add('correct-highlight');
                feedbackDiv.innerHTML = '<span style="color: var(--success);">✓ Benar</span>';
            } else {
                if (userAnswer) card.querySelector(`input[value="${userAnswer}"]`).parentElement.classList.add('wrong-highlight');
                const correct = card.querySelector(`input[value="${data.correctAnswer}"]`);
                if (correct) correct.parentElement.classList.add('correct-highlight');
                feedbackDiv.innerHTML = `<span style="color: var(--error);">✗ Salah. (Jwb: ${data.correctAnswer})</span>`;
            }
            explanationBox.style.display = 'block';
        });

        const finalScore = Math.round((score / selectedQuestions.length) * 100);

        sendDataToGoogleSheet(finalScore, reason);
        showResultModal(finalScore, score, selectedQuestions.length, reason);

        if (submitBtn) submitBtn.style.display = 'none';

        const restartBtn = document.getElementById('restartBtn');
        if (restartBtn) restartBtn.style.display = 'flex';

        const timerContainer = document.getElementById('timerContainer');
        if (timerContainer) timerContainer.style.display = 'none';

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            const answered = document.querySelectorAll('#quizForm input[type="radio"]:checked').length;
            if (answered < selectedQuestions.length) return;

            if (confirm("Yakin ingin mengumpulkan jawaban?")) {
                finishQuiz(false, "Selesai Normal");
            }
        });
    }

    function showResultModal(finalScore, correct, total, reason) {
        document.getElementById('scoreText').innerText = finalScore;

        let statusBadge = "";
        if (reason.includes("Curang")) {
            statusBadge = `<br><span style="color:red; font-size:0.8em; font-weight:bold;">(DISKUALIFIKASI)</span>`;
        }

        document.getElementById('scoreDetail').innerHTML = `
            <div style="margin-bottom:5px; color:#6366f1;">${studentName}</div>
            Benar <b>${correct}</b> dari <b>${total}</b> soal.${statusBadge}
        `;
        const badge = document.getElementById('scoreBadge');

        if (finalScore >= 80) { badge.style.backgroundColor = "#d1fae5"; badge.style.color = "#065f46"; }
        else if (finalScore >= 60) { badge.style.backgroundColor = "#ffedd5"; badge.style.color = "#c2410c"; }
        else { badge.style.backgroundColor = "#fee2e2"; badge.style.color = "#b91c1c"; }

        modal.style.display = "block";
    }

    const closeBtn = document.querySelector('.close-btn');
    if (closeBtn) closeBtn.onclick = () => modal.style.display = "none";

    const reviewBtn = document.getElementById('reviewBtn');
    if (reviewBtn) reviewBtn.onclick = () => { modal.style.display = "none"; window.scrollTo(0, 0); };

    const restartBtn = document.getElementById('restartBtn');
    if (restartBtn) restartBtn.onclick = () => location.reload();
});