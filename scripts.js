document.addEventListener('DOMContentLoaded', function () {

    // --- 1. KONFIGURASI UTAMA ---
    // URL API Google Script (Sudah diperbarui)
    const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyghy6297AYj3Rmrl6Eosq6VjPKz79v9ZrR4VCQo8-LqyxwmjId2xMZX87Slxq1A7HD/exec";

    const TIME_LIMIT_MINUTES = 5;
    const QUESTIONS_FOR_QUIZ = 5; // Jumlah soal yang muncul saat ujian

    // --- 2. STATE (VARIABEL UBAH-UBAH) ---
    let studentName = "";
    let timeRemaining = TIME_LIMIT_MINUTES * 60;
    let timerInterval;
    let isQuizActive = false;
    let isStudyMode = false;
    let selectedQuestions = [];

    // --- DATABASE SOAL (DENGAN HIGHLIGHT KATA KUNCI) ---
    // --- DATABASE SOAL LENGKAP (FORMAT HTML) ---
    const questionBank = [
        {
            id: "q1",
            question: "Pada rapat dewan guru, Kepala Sekolah meminta 3 orang guru untuk mengikuti pelatihan. Kegiatan ini sesuai kode etik: <b>Melaksanakan tugas mengajar dengan penuh tanggung jawab</b>. Namun, salah seorang guru <b>menolak secara keras</b> dengan <b>alasan pribadi</b> yang kurang tepat. Tindakan Anda sebagai <b>sesama rekan guru</b> adalah ...",
            options: {
                A: "memaklumi alasan guru tersebut mengingat karaktemya yang keras dan tidak mau mengikuti perintah",
                B: "melakukan pendekatan dan komunikasi pribadi kepada guru yang menolak pelatihan dengan mengingatkan akan profesinya sebagai guru dan kode etik yang harus diikuti",
                C: "memberikan waktu kepada guru tersebut untuk bisa menerima tugas pelatihan yang diberikan dan menyelesaikan tugas-tugas yang terpenting dahulu",
                D: "meminta kepala sekolah untuk memberikan alternatif kegiatan lain yang bisa diterima oleh guru tersebut",
                E: "memberikan alternatif alasan yang diajukan agar relevan dengan profesinya sebagai guru"
            },
            correctAnswer: "B",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: B</b></p>
                    <p>Sebagai rekan sejawat, kita memiliki peran dalam <b>Kompetensi Sosial & Kepribadian</b> untuk saling mengingatkan dalam kebaikan. Pendekatan pribadi (komunikasi persuasif) dilakukan agar rekan tersebut tidak merasa digurui di depan umum, namun tetap disadarkan akan kewajiban profesionalnya.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A & C (Pasif):</b> Merupakan tindakan pembiaran. Memaklumi pelanggaran etika tidak menyelesaikan masalah.</li>
                        <li><b>Opsi D (Melangkahi):</b> Meminta kepala sekolah mengganti tugas adalah intervensi yang tidak tepat dan membenarkan penolakan tanpa dasar kuat.</li>
                        <li><b>Opsi E (Manipulatif):</b> Mengajarkan ketidakjujuran dengan memanipulasi alasan.</li>
                    </ul>
                </div>`
        },
        {
            id: "q2",
            question: "Seorang guru memberikan tugas membuat <b>modul pembelajaran Sistem Operasi</b> (penjadwalan CPU & manajemen memori). Modul tersebut harus dapat digunakan oleh siswa dengan <b>berbagai tingkat pemahaman</b>. Langkah mana yang <b>paling tepat dalam mendesain modul</b> tersebut?",
            options: {
                A: "Menyertakan latihan soal interaktif yang mencakup skenario penjadwalan CPU",
                B: "Menambahkan teori penjadwalan CPU tanpa contoh nyata",
                C: "Menggunakan studi kasus untuk menunjukkan manajemen memori dalam sistem operasi populer",
                D: "Menghindari penggunaan ilustrasi untuk menjaga kesederhanaan materi",
                E: "Menyediakan panduan langkah-demi-langkah untuk konfigurasi manajemen memori di berbagai sistem operasi"
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Materi Sistem Operasi bersifat abstrak. Menggunakan <b>Studi Kasus</b> pada OS populer (Android/Windows) adalah pendekatan <b>Contextual Teaching and Learning (CTL)</b>. Ini membantu siswa pemula melihat relevansi nyata (konkret), sementara siswa mahir bisa menganalisis teknisnya.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A:</b> Latihan soal adalah tahap <i>evaluasi</i>, bukan langkah awal desain materi untuk pemahaman.</li>
                        <li><b>Opsi B & D:</b> Materi abstrak tanpa contoh nyata atau ilustrasi akan sangat sulit dipahami siswa berkemampuan rendah.</li>
                        <li><b>Opsi E:</b> Terlalu teknis/prosedural, mungkin membingungkan bagi pemula yang belum paham konsep dasarnya.</li>
                    </ul>
                </div>`
        },
        {
            id: "q3",
            question: "Dalam metode <b>Case-Based Learning</b>, terjadi diskusi kelompok. Saat pemaparan, ada <b>dua kelompok berbeda pendapat</b> mengenai solusi kasus. Masing-masing merasa argumennya paling kuat dan <b>menganggap kelompok lain salah</b>. Sebagai guru, tindakan yang dilakukan adalah ...",
            options: {
                A: "memilih bersikap netral terhadap kedua kelompok karena ada unsur kebenaran dari argumen yang disampaikan oleh kedua kelompok tersebut",
                B: "membiarkan kedua kelompok saling berargumen mempertahankan pendapatnya masing-masing karena kedua kelompok memiliki alasan yang kuat dan sebagai bentuk kebebasan berpendapat",
                C: "meminta salah satu kelompok mengalah karena argumen yang disampaikan oleh kelompok lainnya dirasa lebih rasional karena didasarkan pada informasi yang jelas dan terpercaya",
                D: "menyampaikan kepada kedua kelompok kekurangan dan kelebihan argumen yang disampaikan oleh masing-masing kelompok sehingga kedua kelompok dapat menerima pendapat dari kelompok lainnya",
                E: "meminta kedua kelompok untuk menyampaikan alasannya dengan jelas menggunakan referensi yang dapat dipercaya sehingga kedua kelompok dapat menerima kebenaran dari kelompok lainnya"
            },
            correctAnswer: "D",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: D</b></p>
                    <p>Peran guru adalah <b>Fasilitator & Mediator</b>. Guru harus melakukan <b>Sintesis</b>: menjembatani perbedaan dengan membedah kelebihan (pro) dan kekurangan (kontra) dari kedua argumen. Tujuannya agar siswa belajar berpikir objektif dan terbuka (Open Minded).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A & B (Pasif):</b> Sikap netral atau membiarkan debat tanpa arah tidak memberikan konklusi pembelajaran (learning outcome) yang jelas.</li>
                        <li><b>Opsi C (Otoriter):</b> Meminta siswa mengalah mematikan nalar kritis dan motivasi.</li>
                        <li><b>Opsi E (Pengecoh):</b> Meminta referensi itu baik, tapi dalam kondisi <i>deadlock</i>, guru harus turun tangan meluruskan, bukan sekadar menyuruh siswa bicara lagi.</li>
                    </ul>
                </div>`
        },
        {
            id: "q4",
            question: "Siswa terlihat <b>kurang fokus</b> terhadap materi. Guru harus menerapkan <b>keterampilan memberi penguatan</b> (reinforcement). Bentuk keterampilan memberi penguatan yang dapat dilakukan adalah ...",
            options: {
                A: "ungkapan verbal, mendekati, sentuhan, kegiatan yang menyenangkan, dan simbol",
                B: "pemberian acuan, pemusatan, pemindahan giliran, penyebaran, pemberian waktu berpikir dan tuntunan",
                C: "kesenyapan, suara, mimik dan gerak, kontak pandang, dan perubahan posisi",
                D: "kejelasan, penggunaan contoh, pengorganisasian, penekanan, balikan, ajukan pertanyaan, dan ketepatan maksud",
                E: "mengulangi jawaban siswa, menjawab pertanyaan sendiri, dan menentukan siswa menjawab"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Dalam <i>Microteaching</i>, komponen <b>Keterampilan Memberi Penguatan</b> meliputi: Verbal (pujian), Gestural (acungan jempol), Proximity (mendekati), Sentuhan (wajar/etis), Kegiatan Menyenangkan (ice breaking), dan Simbol (nilai plus/bintang).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B:</b> Komponen Keterampilan Bertanya.</li>
                        <li><b>Opsi C:</b> Komponen Keterampilan Mengadakan Variasi.</li>
                        <li><b>Opsi D:</b> Komponen Keterampilan Menjelaskan.</li>
                    </ul>
                </div>`
        },
        {
            id: "q5",
            question: "Guru menjelaskan tentang <b>traffic shaping</b>. Teknik ini digunakan untuk mengoptimalkan bandwidth. Manakah pernyataan yang <b>paling tepat menggambarkan traffic shaping</b>?",
            options: {
                A: "Bagaimana traffic shaping membatasi kecepatan transfer data untuk aplikasi tertentu?",
                B: "Apa tujuan dari traffic shaping dalam jaringan komputer?",
                C: "Bagaimana traffic shaping dapat meningkatkan kinerja jaringan?",
                D: "Apa perbedaan antara traffic shaping dan bandwidth throttling?",
                E: "Mengapa traffic shaping penting untuk manajemen bandwidth di jaringan sekolah?"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Definisi operasional dari <b>Traffic Shaping</b> adalah mekanisme membatasi (limiting) atau menahan paket data agar sesuai dengan kecepatan yang diinginkan. Opsi A menjelaskan <b>"Bagaimana cara kerjanya"</b> secara teknis.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B, C, E:</b> Menjelaskan <i>Tujuan/Manfaat</i>, bukan definisi mekanisme kerjanya.</li>
                        <li><b>Opsi D:</b> Merupakan pertanyaan perbandingan (komparasi), bukan deskripsi konsep itu sendiri.</li>
                    </ul>
                </div>`
        },
        {
            id: "q6",
            question: "Guru memberikan tugas mencari data tabel yang merefleksikan latar belakang ekonomi (contoh: <b>siswa penerima beasiswa</b>). Langkah mana yang paling tepat untuk membantu siswa memahami cara <b>menulis query</b> tersebut?",
            options: {
                A: "Menyuruh siswa membaca dokumentasi SQL",
                B: "Memberikan contoh query yang mencari data secara umum tanpa kaitan dengan tabel siswa",
                C: "Meminta siswa menulis query untuk SELECT * FROM tabel_beasiswa WHERE Jumlah_Beasiswa > 0",
                D: "Menyuruh siswa membuat presentasi tentang manfaat beasiswa",
                E: "Menjelaskan teori SQL dengan konsep dasar tanpa menggunakan contoh konkret untuk memberikan pemahaman fundamental"
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Ini adalah penerapan <b>Contextual Teaching & Learning (CTL)</b>. Guru langsung membimbing siswa menulis sintaks teknis (<code>SELECT... WHERE...</code>) pada studi kasus nyata yang relevan (data beasiswa).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A & E (Teoritis):</b> Terlalu abstrak. Coding sulit dipahami hanya dengan membaca teori tanpa praktik.</li>
                        <li><b>Opsi B (Tidak Relevan):</b> Contoh umum seringkali membingungkan pemula karena mereka harus "menerjemahkan" lagi ke konteks mereka.</li>
                        <li><b>Opsi D (Salah Fokus):</b> Fokus pada <i>Soft Skill</i> (presentasi), padahal tujuan pembelajarannya adalah <i>Hard Skill</i> (menulis query).</li>
                    </ul>
                </div>`
        },
        {
            id: "q7",
            question: "Rancangan pembelajaran menunjukkan bahwa <b>langkah-langkah pembelajaran tidak menggambarkan sintaks model</b> yang tertulis. Sebagai guru yang harus menggunakan rancangan tersebut, tindakan Anda adalah ...",
            options: {
                A: "menggunakan rancangan pembelajaran tersebut sebagai acuan melaksanakan pembelajaran agar pelaksanaan tahapan pembelajarannya lebih terarah",
                B: "bertanya kepada guru yang membuat rancangan pembelajaran tersebut terkait rincian sintaks model pembelajaran yang digunakan",
                C: "memperbaiki tahapan pembelajaran di rancangan pembelajaran sesuai dengan sintaks model pembelajaran dan melaksanakannya dalam kelas",
                D: "menyesuaikan sintaks pembelajaran dalam rancangan pembelajaran sesuai model pembelajarannya agar tahapan pembelajaran lebih jelas",
                E: "pelaksanaan pembelajaran di kelas menggunakan sintaks model yang digunakan meskipun di rancangan pembelajaran tidak dilakukan perbaikan"
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Guru profesional wajib memastikan <b>Perencanaan (Administrasi)</b> dan <b>Pelaksanaan</b> sinkron dan valid secara pedagogis. Jika RPP salah, harus <b>diperbaiki (direvisi)</b> terlebih dahulu dokumennya, baru kemudian dilaksanakan.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A:</b> Mengikuti panduan yang salah akan membuat pembelajaran tidak efektif.</li>
                        <li><b>Opsi E:</b> Melaksanakan dengan benar tapi dokumennya salah berarti tidak tertib administrasi.</li>
                    </ul>
                </div>`
        },
        {
            id: "q8",
            question: "Guru ingin merancang <b>proyek akhir pemrograman web</b> yang membangun <b>literasi dan numerasi</b> secara efektif. Proyek mana yang paling tepat?",
            options: {
                A: "Menyuruh siswa menulis esai tentang pentingnya pemrograman web agar siswa dapat mengeksplorasi dampak dan manfaat pemrograman web dalam mewujudkan aplikasi, situs web, dan layanan online yang inovatif, efisien, dan mudah diakses oleh pengguna di seluruh dunia.",
                B: "Membuat siswa membuat halaman web statis sederhana tanpa fungsi interaktif agar siswa dapat mempraktikkan keterampilan dasar dalam merancang tata letak, mengatur konten, dan memformat elemen-elemen HTML dan CSS untuk membuat halaman web yang responsif dan estetis.",
                C: "Mengembangkan aplikasi web interaktif yang menggunakan data numerik dari API publik (misalnya, data cuaca atau keuangan) untuk memvisualisasikan informasi dalam bentuk grafik dan tabel, serta menyediakan analisis berbasis teks yang menjelaskan tren data.",
                D: "Menugaskan siswa untuk membaca buku tentang sejarah internet untuk membantu siswa memahami evolusi, perkembangan, dan dampak revolusi digital yang telah mengubah cara kita berkomunikasi, bekerja, dan hidup sehari-hari.",
                E: "Mengadakan ujian teori tentang dasar-dasar HTML dan CSS yang memungkinkan untuk menguji pemahaman siswa tentang konsep, sintaksis, dan prinsip dasar yang terkait dengan pembuatan halaman web menggunakan kedua bahasa pemrograman tersebut."
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Opsi ini mengintegrasikan ketiga aspek:</p>
                    <ul style="margin-top:0;">
                        <li><b>Numerasi:</b> Mengolah data angka (cuaca/keuangan) menjadi grafik.</li>
                        <li><b>Literasi:</b> Menulis analisis teks tentang tren data.</li>
                        <li><b>Kejuruan:</b> Skill teknis coding (API, Chart).</li>
                    </ul>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A & D:</b> Hanya fokus pada Literasi (membaca/menulis esai) tanpa skill teknis.</li>
                        <li><b>Opsi B:</b> Hanya skill teknis dasar (tampilan), tidak ada analisis data (Numerasi).</li>
                        <li><b>Opsi E:</b> Merupakan Evaluasi Sumatif (ujian), bukan Pembelajaran Berbasis Proyek (PjBL).</li>
                    </ul>
                </div>`
        },
        {
            id: "q9",
            question: "Guru ingin mengajarkan <b>keamanan jaringan nirkabel</b> dengan studi kasus serangan <b>peretasan WiFi</b>. Cara yang paling <b>efektif dan etis</b> adalah ...",
            options: {
                A: "Menyebarkan daftar sandi WiFi dari jaringan terdekat dan meminta siswa untuk mencoba masuk",
                B: "Menyajikan materi tentang jenis-jenis serangan WiFi dengan contoh-contoh kasus",
                C: "Menugaskan siswa untuk membuat perangkat peretas WiFi dan mencoba serangan di jaringan sendiri",
                D: "Menyajikan materi tentang keamanan jaringan WiFi tanpa contoh nyata",
                E: "Mengundang seorang peretas profesional untuk melakukan demonstrasi serangan WiFi"
            },
            correctAnswer: "B",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: B</b></p>
                    <p>Pendekatan <b>Case-Based Learning</b> melalui bedah kasus (post-mortem analysis) adalah cara paling aman. Siswa mempelajari pola serangan untuk membangun pertahanan, tanpa risiko hukum atau etika.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Ilegal):</b> Mengajak siswa melakukan tindakan kriminal (akses tanpa izin).</li>
                        <li><b>Opsi C (Berisiko):</b> Membuat alat peretas sangat berbahaya jika kematangan emosi siswa belum stabil (bisa disalahgunakan).</li>
                        <li><b>Opsi D (Abstrak):</b> Tanpa contoh kasus, materi keamanan jaringan sulit dibayangkan.</li>
                    </ul>
                </div>`
        },
        {
            id: "q10",
            question: "Guru membagi tugas tentang <b>pokok bahasan yang berbeda-beda</b> pada anggota kelompok. Setelah itu, setiap kelompok mendapatkan tes menyeluruh. Tujuannya agar siswa saling mengajar untuk memahami topik. Metode yang digunakan adalah ...",
            options: {
                A: "Jigsaw procedure (JP)",
                B: "Bercerita melalui aplikasi video konferensi",
                C: "Learning together (LT)",
                D: "Teams - games - tournament (TGT)",
                E: "Brainwriting"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A (Jigsaw)</b></p>
                    <p>Ciri khas <b>Jigsaw</b> adalah materi dipecah menjadi "kepingan puzzle". Setiap anggota menjadi "ahli" untuk satu bagian, lalu mengajarkannya ke teman sekelompok agar seluruh tim bisa mengerjakan tes akhir.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi C (LT):</b> Biasanya mengerjakan satu lembar kerja bersama-sama, bukan memecah sub-topik.</li>
                        <li><b>Opsi D (TGT):</b> Fokus pada kompetisi/lomba antar tim.</li>
                        <li><b>Opsi E (Brainwriting):</b> Metode curah pendapat (ide), bukan pendalaman materi.</li>
                    </ul>
                </div>`
        },
        {
            id: "q11",
            question: "Guru merancang <b>Project Based Learning (PjBL)</b> untuk membuat animasi video tutorial. <b>Tahapan awal</b> model PjBL yang ditetapkan guru adalah ...",
            options: {
                A: "membahas kelayakan proyek yang telah dibuat dan membuat laporan untuk dipaparkan kepada orang lain",
                B: "peserta didik berdiskusi menyusun rencana pembuatan proyek pemecahan masalah yang meliputi pembagian tugas, persiapan alat, bahan, media, dan sumber yang dibutuhkan",
                C: "peserta didik melakukan pembuatan proyek sesuai jadwal, mencatat setiap tahapan, mendiskusikan masalah yang muncul selama penyelesaian proyek dengan guru",
                D: "peserta didik menyusun jadwal penyelesaian proyek dengan memperhatikan batas waktu yang telah ditentukan",
                E: "peserta didik melakukan pembuatan proyek sesuai jadwal, mencatat setiap tahapan, mendiskusikan masalah yang muncul selama penyelesaian proyek secara kolaboratif dengan orang lain"
            },
            correctAnswer: "B",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: B</b></p>
                    <p>Sintaks PjBL dimulai dengan: Pertanyaan Mendasar ➞ <b>Mendesain Perencanaan (Opsi B)</b> ➞ Menyusun Jadwal (Opsi D) ➞ Pelaksanaan & Monitoring ➞ Penilaian.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A:</b> Tahap Evaluasi (Akhir).</li>
                        <li><b>Opsi C & E:</b> Tahap Pelaksanaan/Monitoring (Tengah).</li>
                        <li><b>Opsi D:</b> Tahap Penjadwalan (dilakukan setelah perencanaan desain).</li>
                    </ul>
                </div>`
        },
        {
            id: "q12",
            question: "Guru ingin memastikan siswa memahami cara <b>menginstal dan mengkonfigurasi perangkat keras</b> komputer dengan benar. Langkah pengorganisasian pembelajaran yang paling <b>memudahkan pemahaman</b> adalah ...",
            options: {
                A: "Memberikan ceramah detail tentang langkah-langkah instalasi perangkat keras, mulai dari persiapan perangkat dan perangkat lunak, serta proses pemasangan fisik.",
                B: "Menyediakan video tutorial yang menunjukkan proses instalasi perangkat keras, disertai dengan latihan praktis di laboratorium komputer.",
                C: "Menyuruh siswa membaca manual instalasi perangkat keras tanpa bimbingan, dengan tujuan memberikan mereka kesempatan untuk mengembangkan keterampilan mandiri.",
                D: "Memberikan soal tes tertulis yang mencakup langkah-langkah instalasi perangkat keras, termasuk persiapan, pemasangan fisik, konfigurasi, dan pengujian.",
                E: "Menyuruh siswa menulis esai tentang pentingnya perangkat keras komputer."
            },
            correctAnswer: "B",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: B</b></p>
                    <p>Merakit komputer adalah keterampilan <b>Psikomotorik</b>. Pendekatan terbaik adalah kombinasi Audio-Visual (Video Tutorial) untuk demonstrasi, diikuti Kinestetik (Latihan Praktis). Ini memberikan <i>scaffolding</i> (bantuan bertahap).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Ceramah):</b> Kurang efektif untuk skill fisik.</li>
                        <li><b>Opsi C (Mandiri Total):</b> Berisiko tinggi kerusakan alat jika tanpa panduan visual/bimbingan.</li>
                        <li><b>Opsi D & E:</b> Itu adalah metode <i>Evaluasi</i>, bukan metode pengajaran skill.</li>
                    </ul>
                </div>`
        },
        {
            id: "q13",
            question: "Dalam pelajaran editing video (Adobe Premiere Pro), bagaimana guru memastikan siswa memahami <b>tahapan dasar</b> dalam proses editing video?",
            options: {
                A: "Apa langkah pertama yang harus dilakukan saat memulai proyek baru di Adobe Premiere Pro?",
                B: "Bagaimana cara menambah transisi antara dua klip video?",
                C: "Mengapa penting untuk memahami timeline dalam proses editing video?",
                D: "Apa perbedaan antara trimming dan splitting dalam editing video?",
                E: "Bagaimana cara mengatur kecepatan video di Adobe Premiere Pro?"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Pertanyaan ini bersifat <b>Diagnostik</b> untuk mengecek pemahaman tentang <i>Workflow</i> (alur kerja) paling awal. Jika siswa tidak paham cara memulai proyek (New Project, Setting Sequence), mereka tidak bisa lanjut ke tahap editing.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B, D, E:</b> Pertanyaan tentang fitur/teknik spesifik, bukan tahapan dasar alur kerja.</li>
                        <li><b>Opsi C:</b> Pertanyaan konseptual tentang interface, bukan prosedur kerja.</li>
                    </ul>
                </div>`
        },
        {
            id: "q14",
            question: "Pak Agus menerapkan <b>teori konstruktivistik</b> dalam PjBL mata pelajaran desain produk. <b>Tahap pertama</b> yang perlu diperhatikan dalam merancang pembelajaran tersebut adalah ...",
            options: {
                A: "guru meminta peserta didik untuk mencari solusi atau menyelidiki konsep yang telah dipaparkan. Kegiatan tersebut bisa diisi dengan membaca buku, mencari referensi dari berbagai sumber, atau mengorganisasi ilmu-ilmu yang relevan.",
                B: "peserta didik diminta untuk memberikan pemaparan tentang konsep yang dirumuskan berdasarkan pengetahuan yang telah diperolehnya. Selain itu juga bisa memberikan penguatan berdasarkan keilmuan yang guru miliki",
                C: "mengondisikan suasana belajar di kelas menjadi lebih hangat, santun, dan penuh wibawa. Dengan demikian, guru bisa mendorong peserta didik untuk bisa menerapkan pemahaman konseptual yang telah diperolehnya di kehidupan sehari-hari",
                D: "guru harus bisa memancing peserta didik tentang suatu pokok bahasan atau konsep, misalnya dengan memberikan sejumlah pertanyaan yang bersifat clickbait di kehidupan sehari-hari. Lalu, guru bisa mulai membangun komunikasi dua arah agar mereka bersedia memberikan gambaran umumnya.",
                E: "guru membentuk pemikiran peserta didik bahwa bekerja secara mandiri akan menghasilkan kegiatan belajar yang lebih bermakna."
            },
            correctAnswer: "D",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: D</b></p>
                    <p>Dalam <b>Konstruktivisme</b>, pengetahuan baru dibangun di atas pengetahuan lama. Maka, tahap pertama adalah <b>Orientasi/Apersepsi</b>: memancing (triggering) skema berpikir siswa dengan pertanyaan pemantik kontekstual.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A:</b> Tahap Eksplorasi (setelah orientasi).</li>
                        <li><b>Opsi B:</b> Tahap Komunikasi/Presentasi.</li>
                        <li><b>Opsi E:</b> Bertentangan dengan PjBL yang biasanya kolaboratif (Social Constructivism).</li>
                    </ul>
                </div>`
        },
        {
            id: "q15",
            question: "Anda adalah <b>guru baru</b>. Siswa di kelas tampak <b>kurang termotivasi, pasif, sering terlambat, dan terlibat pertengkaran ringan</b>. Anda ingin menciptakan suasana belajar yang sehat dan positif. Tindakan yang dilakukan adalah ...",
            options: {
                A: "menggunakan teknik pengajaran yang lebih interaktif dan menyenangkan",
                B: "meminta siswa memberikan umpan balik pada akhir pembelajaran",
                C: "menetapkan tata tertib selama proses pembelajaran dengan ketat",
                D: "mengatur waktu untuk kegiatan relaksasi melalui ice breaking",
                E: "mengadakan kegiatan khusus untuk mendekati siswa secara emosional secara berkala"
            },
            correctAnswer: "E",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: E</b></p>
                    <p>Masalah utama guru baru adalah belum terbangunnya <b>Rapport (Ikatan Emosional)</b>. Perilaku negatif siswa seringkali adalah uji coba terhadap otoritas guru. Pendekatan personal/emosional akan memenangkan hati siswa dan membangun respek alami.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A & D:</b> Bagus untuk mengatasi bosan, tapi tidak menyelesaikan akar masalah konflik/pertengkaran antar siswa.</li>
                        <li><b>Opsi C (Otoriter):</b> Pada siswa SMK yang resisten, aturan ketat tanpa pendekatan personal malah memicu pembangkangan.</li>
                    </ul>
                </div>`
        },
        {
            id: "q16",
            question: "Kebutuhan peserta didik **berbeda-beda** (kesiapan belajar, minat, potensi, gaya belajar). Strategi yang tepat untuk guru informatika terapkan adalah ...",
            options: {
                A: "Discovery learning",
                B: "Inkuiry learning",
                C: "Diferensiasi",
                D: "Problem based learning",
                E: "Project based learning"
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C (Diferensiasi)</b></p>
                    <p>Kata kunci soal: "Perbedaan kebutuhan, minat, gaya belajar". Ini adalah definisi mutlak dari <b>Pembelajaran Berdiferensiasi</b> (Konten, Proses, Produk).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A, B, D, E:</b> Itu semua adalah <b>Model Pembelajaran</b> (Syntax). Diferensiasi adalah <b>Strategi/Filosofi</b> untuk melayani perbedaan siswa di dalam model apapun.</li>
                    </ul>
                </div>`
        },
        {
            id: "q17",
            question: "Dalam rapat penentuan nilai, guru Matematika <b>tidak setuju</b> siswa A dapat nilai tinggi di Bahasa Indonesia karena nilai Matematikanya rendah. Guru Bahasa Indonesia bersikeras memberikan nilai tinggi. Sebagai Wali Kelas, tindakan Anda adalah ...",
            options: {
                A: "meminta murid tersebut untuk mengulang ujian tengah semester dan akhir semester serta memberikan tambahan tugas",
                B: "meminta pendapat yang dominan dari hasil musyawarah dewan guru saat rapat penentuan nilai akhir",
                C: "meminta kedua guru secara bersama mengecek kembali tugas dan nilai murid tersebut untuk mendapatkan nilai yang tepat",
                D: "meminta guru Matematika untuk mempertimbangkan kembali penilaiannya, mengingat perilaku baik murid tersebut",
                E: "meminta murid tersebut untuk melakukan remedial pada setiap kuis yang dilakukan dan mengumpulkan tugas"
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Penilaian harus <b>Objektif & Berbasis Data</b>. Siswa memiliki kecerdasan majemuk (Multiple Intelligences); lemah di logika (Matematika) belum tentu lemah di bahasa. Solusinya adalah <b>Cross-Check Data</b> bersama agar keputusan adil.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A & E (Memberatkan):</b> Menghukum siswa padahal belum tentu salah.</li>
                        <li><b>Opsi B (Voting):</b> Nilai akademik bukan hasil voting, tapi bukti kompetensi.</li>
                        <li><b>Opsi D (Bias):</b> Mencampuradukkan nilai akademik dengan perilaku secara tidak proporsional.</li>
                    </ul>
                </div>`
        },
        {
            id: "q18",
            question: "Berikut ini adalah <b>kriteria umum</b> bagi guru dalam menyeleksi <b>sumber belajar</b> yang sesuai pada jenjang pendidikan, yaitu ...",
            options: {
                A: "semua kalangan bisa mendapatkan sumber belajar tersebut dan dengan isi yang berkualitas serta sesuai dengan kebutuhan peserta didik",
                B: "sumber belajar yang diberikan mampu memotivasi peserta didik dalam meningkatkan proses belajar mengajar",
                C: "sumber belajar yang diberikan dapat mendukung kegiatan belajar mengajar",
                D: "sumber belajar yang diberikan mampu membantu dalam memecahkan masalah",
                E: "sumber belajar yang diberikan mampu meningkatkan prestasi peserta didik"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Kriteria seleksi sumber belajar meliputi: <b>Aksesibilitas</b> (mudah didapat), <b>Kualitas</b> (isi valid), dan <b>Relevansi</b> (sesuai kebutuhan). Jika sumber bagus tapi tidak bisa diakses siswa, maka tidak lolos seleksi.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B, C, D, E:</b> Merupakan <b>Manfaat/Fungsi</b> setelah sumber belajar digunakan, bukan kriteria awal saat memilih (seleksi).</li>
                    </ul>
                </div>`
        },
        {
            id: "q19",
            question: "Sebuah <b>Ormas</b> menuntut sekolah memberikan sumbangan besar, padahal sekolah <b>tidak memiliki anggaran</b> tak terprogram. Sebagai warga sekolah yang berkomitmen, tindakan Anda adalah ...",
            options: {
                A: "melakukan komunikasi dengan baik, sopan, dan dengan nada rendah dengan pihak ormas sehingga terjadi interaksi yang sejuk saat menyampaikan kondisi yang ada",
                B: "melakukan pendekatan secara baik dengan pembicaraan yang tenang antara pihak sekolah dan ormas saat menyampaikan keadaan dan keterbatasan sekolah",
                C: "berusaha melakukan pendekatan yang baik dengan pihak ormas dan menyampaikan keadaan pembelajaran di sekolah yang juga membutuhkan dana",
                D: "menyampaikan kondisi pembelajaran yang dilaksanakan setiap hari di sekolah yang berjalan apa adanya dengan keterbatasan kemampuan anggaran yang ada",
                E: "berusaha tidak memberikan tanggapan dan komunikasi dengan pihak ormas karena secara khusus memang sekolah tidak dapat mengeluarkan anggaran tersebut"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Kunci menghadapi tekanan massa adalah <b>De-eskalasi Konflik</b>. Teknik komunikasi dengan <b>nada rendah dan sopan</b> (Assertive Communication) diperlukan untuk menolak permintaan tanpa memicu kemarahan/kekerasan.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi E (Berbahaya):</b> Menghindar/mendiamkan ormas justru bisa memicu tindakan anarkis.</li>
                        <li><b>Opsi C & D (Kurang Efektif):</b> "Curhat" tentang kondisi sekolah mungkin tidak didengar jika emosi lawan bicara sedang tinggi.</li>
                    </ul>
                </div>`
        },
        {
            id: "q20",
            question: "Hal yang <b>harus ditinggalkan</b> guru saat mengolah data untuk dijadikan <b>nilai rapor (capaian pembelajaran)</b> adalah ...",
            options: {
                A: "mengolah seluruh data formatif dan sumatif, untuk dijadikan nilai rapor",
                B: "data berupa narasi (kualitatif) digunakan sebagai pertimbangan deskripsi capaian kompetensi dalam rapor",
                C: "asesmen didasarkan pada data yang lengkap dari formatif dan sumatif sehingga pendidik memiliki informasi yang lebih banyak untuk menentukan nilai akhir",
                D: "penilaian tujuan pembelajaran berupa angka, pendidik tidak melakukan asesmen kualitatif karena bukan menjadi komponen penyusun nilai rapor",
                E: "melibatkan orangtua peserta didik sebagai partner untuk menghasilkan penilaian yang efektif"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Dalam Kurikulum Merdeka, <b>Asesmen Formatif</b> bertujuan untuk perbaikan proses belajar (feedback), bukan untuk nilai akhir. Mencampur nilai formatif ke rapor akan membuat siswa takut salah saat latihan.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B & C:</b> Adalah praktik yang benar (menggunakan data kualitatif dan formatif sebagai <i>pertimbangan deskripsi</i>, bukan angka rata-rata).</li>
                    </ul>
                </div>`
        },
        {
            id: "q21",
            question: "Anda mengadakan praktikum dengan 3 metode: Kelompok 1 menilai rasa/aroma (<b>Indera</b>), Kelompok 2 menilai pH (<b>Alat Ukur</b>), Kelompok 3 uji laboratorium (<b>Analisis</b>). Hal ini berarti Anda harus mengelompokkan siswa berdasarkan ...",
            options: {
                A: "mengelompokkan siswa sesuai dengan keinginan siswa, kemudian menyediakan bahan dan alat yang sesuai",
                B: "mengelompokkan siswa dengan menggunakan aplikasi spm kemudian menyediakan berbagai alat dan bahan yang sesuai",
                C: "mengelompokkan siswa berdasarkan kemampuan akademiknya, kemudian menyediakan berbagai alat dan bahan yang sesuai",
                D: "mengelompokkan siswa berdasarkan minatnya, kemudian menyediakan berbagai alat dan bahan yang sesuai",
                E: "mengelompokkan siswa berdasarkan tingkat keterampilannya, kemudian memberikan bahan dan alat yang sesuai"
            },
            correctAnswer: "D",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: D</b></p>
                    <p>Ketiga aktivitas tersebut (Sensory, Teknis, Analitis) mencerminkan <b>Minat</b> siswa yang berbeda. Ada yang suka artistik (rasa), mekanik (alat), dan saintifik (lab). Ini adalah diferensiasi berdasarkan minat.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi C & E:</b> Kemampuan/Keterampilan merujuk pada <i>Readiness</i> (jenjang kesulitan). Dalam soal ini, kegiatannya setara tapi beda gaya, bukan beda tingkat kesulitan.</li>
                    </ul>
                </div>`
        },
        {
            id: "q22",
            question: "Guru ingin merancang modul komunikasi sinkron & asinkron untuk <b>siswa penyandang disabilitas</b>. Bagaimana memastikan konten tersebut <b>mudah diakses dan inklusif</b>?",
            options: {
                A: "Menyediakan materi dalam format teks saja dapat mengabaikan preferensi pembelajar visual dan auditori yang membutuhkan pendekatan pembelajaran yang lebih interaktif dan multisensori.",
                B: "Menggunakan video konferensi untuk semua sesi pembelajaran yang memungkinkan interaksi real-time, kolaborasi antar siswa, dan pengajaran yang terstruktur secara efektif secara virtual.",
                C: "Menyediakan materi pembelajaran dalam berbagai format, seperti video dengan teks tertutup, transkrip teks, serta sesi tanya jawab langsung (sinkron) dan forum diskusi (asinkron) yang dapat diakses sesuai kebutuhan siswa.",
                D: "Menyediakan buku cetak yang mengupas tuntas tentang komunikasi sinkron dan asinkron, meliputi definisi, karakteristik, kelebihan, kekurangan, dan contoh penerapannya dalam berbagai konteks.",
                E: "Mengadakan ujian tertulis komprehensif tentang komunikasi sinkron dan asinkron yang mencakup berbagai aspek penting seperti definisi, karakteristik, kelebihan, kekurangan, dan contoh penerapannya dalam berbagai konteks."
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Prinsip <b>Universal Design for Learning (UDL)</b>: Sediakan berbagai cara representasi. Video dengan <i>Closed Caption</i> (untuk Tuna Rungu) dan Transkrip (untuk Tuna Netra/Screen Reader) menjamin aksesibilitas bagi semua.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Teks Saja):</b> Menyulitkan disleksia atau tuna netra jika tidak digital.</li>
                        <li><b>Opsi B (Video Saja):</b> Menyulitkan tuna rungu atau siswa dengan koneksi lambat.</li>
                    </ul>
                </div>`
        },
        {
            id: "q23",
            question: "Dalam mengajarkan <b>konsep desain multimedia</b>, diperlukan metodologi yang melibatkan tema permasalahan untuk menemukan solusi komprehensif. Untuk mengajar konsep ini, diperlukan ...",
            options: {
                A: "perancangan sistem proteksi dari software sistem media untuk basis data materi ajar yang telah dibuat",
                B: "alat untuk memproses (informasi) dan subyek yang diproses (masalah), serta pemroses (pendesain)",
                C: "pembuatan video yang berfungsi sebagai pendukung dan penjelas bagi bagian-bagian tertentu dari materi ajar",
                D: "menerapkan metode ATM (Amati, Tiru dan Modifikasi)",
                E: "menggabungkan berbagai bidang keilmuan: sains, teknologi, dan seni"
            },
            correctAnswer: "B",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: B</b></p>
                    <p>Secara teoritis, proses Desain (sebagai pemecahan masalah) membutuhkan 3 elemen fundamental: <b>Subjek/Masalah</b> (Input), <b>Pendesain</b> (Processor/Siswa), dan <b>Alat/Tools</b> (Sarana).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi D (Metode):</b> ATM hanyalah salah satu cara, bukan elemen dasar pembentuk konsep desain.</li>
                        <li><b>Opsi E (Karakteristik):</b> Multimedia memang gabungan IPTEK-Seni, tapi soal menanyakan "apa yang diperlukan untuk proses desainnya".</li>
                    </ul>
                </div>`
        },
        {
            id: "q24",
            question: "Mengajarkan konsep <b>pemulihan sistem</b> kepada siswa dengan <b>minat berbeda</b> (diferensiasi) agar memanfaatkan keterampilan masing-masing. Aktivitas yang paling tepat adalah ...",
            options: {
                A: "Meminta semua siswa untuk membaca artikel tentang pemulihan sistem secara saksama sehingga apabila di kemudian hari menemukan kasus yang sama, siswa mampu melakukan pemulihan sistem yang mengalami kegagalan dengan cepat.",
                B: "Mengadakan ujian teori untuk menguji pemahaman siswa tentang konsep dasar pemulihan sistem, meliputi teknik-teknik, strategi, dan prinsip-prinsip penting yang digunakan dalam proses pemulihan tersebut.",
                C: "Mengadakan diskusi kelas tentang keuntungan dan kerugian dari berbagai teknik pemulihan sistem dengan berbagai kasus riil yang dapat dicari di internet sehingga siswa mampu mengantisipasi kegagalan ataupun melakukan pemulihan sistem.",
                D: "Menyuruh siswa membuat presentasi tentang aplikasi pemulihan sistem di berbagai industri yang menggunakan aplikasi-aplikasi yang sensitif terhadap gangguan baik serangan maupun adanya input (masukkan) yang salah.",
                E: "Memberikan proyek kelompok di mana setiap siswa berkontribusi sesuai dengan minat dan keahlian siswa, seperti pemrograman, manajemen sistem, atau lainnya, untuk merancang dan mengimplementasikan strategi pemulihan sistem yang komprehensif."
            },
            correctAnswer: "E",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: E</b></p>
                    <p>Penerapan <b>Diferensiasi dalam PjBL</b>. Siswa dengan minat coding membuat skrip recovery, siswa manajemen membuat SOP, siswa visual membuat diagram. Semua berkontribusi sesuai kekuatan masing-masing.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A, B, C, D:</b> Menggunakan pendekatan "Satu ukuran untuk semua" (Uniform), tidak memfasilitasi perbedaan minat.</li>
                    </ul>
                </div>`
        },
        {
            id: "q25",
            question: "Untuk mengajarkan <b>IoT (Internet of Things)</b> kepada siswa dengan <b>minat dan keahlian berbeda</b>, aktivitas pembelajaran yang paling tepat adalah ...",
            options: {
                A: "Meminta semua siswa untuk membaca artikel tentang IoT yang memungkinkan siswa untuk memperoleh pemahaman yang lebih baik tentang konsep Internet of Things, aplikasi potensialnya dalam berbagai bidang.",
                B: "Memberikan proyek kelompok di mana setiap siswa berkontribusi sesuai dengan minat dan keahlian mereka, seperti pemrograman, desain perangkat keras, atau analisis data, untuk membangun sistem IoT yang lengkap.",
                C: "Mengadakan diskusi kelas tentang keuntungan dan kerugian IoT memungkinkan siswa untuk memperoleh pemahaman yang lebih dalam tentang manfaat dan tantangan yang terkait dengan adopsi teknologi IoT dalam berbagai konteks.",
                D: "Menyuruh siswa membuat presentasi tentang aplikasi IoT di berbagai industri yang memungkinkan mereka untuk mengeksplorasi bagaimana teknologi IoT digunakan dalam bidang seperti kesehatan, manufaktur, transportasi, pertanian, dan lainnya.",
                E: "Mengadakan ujian teori tentang konsep dasar IoT yang memungkinkan untuk menguji pemahaman siswa tentang prinsip, teknologi, IoT dalam konteks koneksi perangkat, sensor, dan pengolahan data."
            },
            correctAnswer: "B",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: B</b></p>
                    <p>IoT adalah materi kompleks (Hardware + Software + Data). Pembelajaran kolaboratif memungkinkan siswa spesialis hardware, coding, dan data analyst bekerja sama layaknya tim profesional di industri.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A, C, D, E:</b> Bersifat pasif atau teoritis individual, tidak memanfaatkan keragaman skill siswa.</li>
                    </ul>
                </div>`
        },
        {
            id: "q26",
            question: "Guru menggunakan <b>strategi ekspositori</b>. Guru memberikan tes untuk mengetahui kemampuan siswa dalam <b>menyimak penjelasan materi</b> yang telah disampaikan. Strategi ekspositori yang tepat dalam menyusun desain pembelajaran tersebut adalah ...",
            options: {
                A: "Guru melakukan persiapan pembelajaran yang akan disampaikan",
                B: "Guru memberikan pemantik permasalahan kepada peserta didiknya",
                C: "Guru melakukan korelasi pembelajaran dengan kondisi lingkungan secara riil dengan strategi kolaborasi aktif",
                D: "Guru memerintahkan kepada peserta didik untuk membentuk kelompok diskusi",
                E: "Guru menyampaikan materi secara verbal kepada sekelompok siswa dengan maksud agar siswa dapat menguasai materi pelajaran secara optimal"
            },
            correctAnswer: "E",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: E</b></p>
                    <p><b>Ekspositori</b> = Guru sebagai pusat informasi (Teacher Centered). Ciri utamanya adalah penyampaian materi secara verbal (ceramah) agar siswa menguasai materi secara optimal.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B:</b> Ciri <i>Problem Based Learning</i>.</li>
                        <li><b>Opsi C:</b> Ciri <i>Contextual Teaching & Learning</i>.</li>
                        <li><b>Opsi D:</b> Ciri <i>Cooperative Learning</i>.</li>
                    </ul>
                </div>`
        },
        {
            id: "q27",
            question: "Pak Efendi ingin siswa <b>menyelidiki</b> sesuatu secara <b>sistematis, kritis, dan logis</b> untuk merumuskan temuannya sendiri. Model pembelajaran yang tepat untuk membangun <b>critical thinking</b> tersebut adalah ...",
            options: {
                A: "Inquiry learning",
                B: "Discovery learning",
                C: "Problem based learning",
                D: "Project based learning",
                E: "Contextual teaching and learning"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Kata kunci <b>"Menyelidiki secara sistematis"</b> (Investigate) adalah inti dari <b>Inquiry Learning</b>. Siswa bertindak layaknya ilmuwan/peneliti.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B (Discovery):</b> Lebih ke arah "penemuan" konsep dasar, belum tentu investigasi mendalam.</li>
                        <li><b>Opsi C (PBL):</b> Dimulai dari masalah nyata.</li>
                        <li><b>Opsi D (PjBL):</b> Berorientasi produk.</li>
                    </ul>
                </div>`
        },
        {
            id: "q28",
            question: "Capaian Pembelajaran (CP) menuntut level <b>kognitif C4 (Analisis)</b>. Namun, kemampuan berpikir siswa di kelas tersebut tergolong <b>'rendah'</b>. Tindakan guru dalam merancang pembelajaran adalah ...",
            options: {
                A: "menyusun alat untuk mengukur hasil belajar peserta didik setelah pembelajaran sesuai tingkat kognitif pada capaian pembelajaran yang tertuang di dalam kurikulum",
                B: "memberikan perlakuan yang sama terhadap semua rombongan belajar dalam rancangan pembelajaran",
                C: "memfasilitasi pembelajaran di kelas maupun di laboratorium sesuai kebutuhan peserta didik melalui rancangan tahapan pembelajaran dan strategi yang sesuai karena target capaian pembelajaran tetap harus dicapai",
                D: "mengurutkan materi dari yang mudah sampai sulit dan sistematis dalam rancangan pembelajaran dengan pendekatan, model, dan metode yang sesuai",
                E: "menerapkan model dan metode pembelajaran yang sesuai karakteristik peserta didik dalam rancangan pembelajaran sehingga kompetensi dapat tercapai"
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Prinsipnya: <b>Standar (CP) tidak boleh diturunkan</b>, tapi <b>Metode harus disesuaikan</b>. Guru melakukan <i>Scaffolding</i> (bantuan bertahap) agar siswa kemampuan rendah tetap bisa mencapai target C4.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B (Salah Besar):</b> Menyamaratakan perlakuan melanggar prinsip pembelajaran berdiferensiasi.</li>
                        <li><b>Opsi D & E:</b> Benar sebagian, tapi Opsi C lebih tegas menyatakan komitmen pada pencapaian target CP.</li>
                    </ul>
                </div>`
        },
        {
            id: "q29",
            question: "Guru mengajarkan perbedaan <b>Animasi 2D dan 3D</b>. Desain pembelajaran yang dianggap <b>paling lengkap</b> untuk membandingkan keduanya adalah dengan memperhatikan ...",
            options: {
                A: "objek dan karakter untuk memiliki volume sehingga memberikan kesan yang lebih nyata dan mendalam",
                B: "penggambaran dilakukan dengan membuat gambar berurutan yang disebut frame untuk menciptakan ilusi gerakan",
                C: "dimensi, teknik pembuatan, estetika visual, pengalaman interaktif, proses produksi dan biaya",
                D: "pembuatan objek virtual, pencahayaan, tekstur, dan animasi gerak yang lebih kompleks",
                E: "nuansa dan tekstur yang lebih kompleks sehingga membuatnya terlihat lebih hidup"
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Komparasi lengkap meliputi: <b>Dimensi</b> (XY vs XYZ), <b>Teknik</b> (Gambar vs Model), dan <b>Produksi/Biaya</b> (Resource). Ini memberikan gambaran holistik industri animasi.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A, D, E:</b> Hanya mendeskripsikan ciri Animasi 3D.</li>
                        <li><b>Opsi B:</b> Hanya mendeskripsikan ciri Animasi 2D.</li>
                    </ul>
                </div>`
        },
        {
            id: "q30",
            question: "Dalam diskusi Case-Based Learning, dua kelompok <b>berbeda pendapat</b> dan masing-masing <b>merasa paling benar (deadlock)</b>. Tindakan guru adalah ...",
            options: {
                A: "membiarkan kedua kelompok saling berargumen mempertahankan pendapatnya masing-masing karena kedua kelompok memiliki alasan yang kuat dan sebagai bentuk kebebasan berpendapat",
                B: "meminta salah satu kelompok mengalah karena argumen yang disampaikan oleh kelompok lainnya dirasa lebih rasional karena didasarkan pada informasi yang jelas dan terpercaya",
                C: "menunjukkan sikap netral terhadap kedua kelompok karena ada unsur kebenaran dari argumen-argumen yang disampaikan oleh kedua kelompok tersebut",
                D: "meminta kedua kelompok untuk menyampaikan alasannya dengan jelas menggunakan referensi yang dapat dipercaya sehingga kedua kelompok dapat menerima kebenaran dari kelompok lainnya",
                E: "menyampaikan kepada kedua kelompok kekurangan dan kelebihan argumen yang disampaikan oleh masing-masing kelompok sehingga kedua kelompok dapat menerima pendapat dari kelompok lainnya"
            },
            correctAnswer: "E",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: E</b></p>
                    <p>Saat terjadi <i>deadlock</i>, guru harus menengahi dengan teknik <b>Sintesis</b>. Menunjukkan sisi positif (kelebihan) dan negatif (kekurangan) dari kedua pendapat mengajarkan siswa bahwa dalam kasus nyata, solusi jarang ada yang mutlak benar/salah.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A, C (Pasif):</b> Membiarkan debat tanpa konklusi membuat siswa bingung.</li>
                        <li><b>Opsi B (Memihak):</b> Meminta siswa mengalah mematikan motivasi belajar.</li>
                    </ul>
                </div>`
        },
        {
            id: "q31",
            question: "Anda membimbing guru muda. Ditemukan <b>tujuan pembelajaran tidak terwakili oleh soal</b> pada alat penilaian (soal tidak valid). Sebagai pembina, yang harus Anda lakukan adalah ...",
            options: {
                A: "mengumpulkan referensi instrumen penilaian hasil belajarnya untuk materi yang sama, menyusun ulang instrumen penilaian berdasar referensi, mengecek dan memperbaiki instrumen penilaiannya",
                B: "menyarankan ke guru muda untuk mengoreksi instrumen penilaian hasil belajar siswa, menyusun ulang instrumen penilaian, mengecek kesesuaian instrumen, dan memperbaiki instrumen penilaiannya",
                C: "memberikan koreksi kepada guru muda terhadap instrumen penilaian hasil belajarnya, menyusun ulang instrumen penilaian, mengecek kesesuaian instrumen, dan memperbaiki instrumen penilaiannya",
                D: "menjelaskan konsep menilai hasil belajar siswa, penyusunan alat penilaian hasil belajar, pengecekan kesesuaian instrumen dengan materi pembelajaran, dan cara perbaikan instrumen penilaian",
                E: "menjelaskan prinsip penilaian hasil belajar, penyusunan instrumen penilaian, pengecekan kesesuaian instrumen dengan tujuan, dan meminta guru muda untuk memperbaiki instrumennya"
            },
            correctAnswer: "E",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: E</b></p>
                    <p>Langkah supervisi akademik yang memberdayakan: 1) Jelaskan Prinsipnya (Transfer knowledge), 2) Tunjukkan letak kesalahan (Tujuan vs Soal), 3) Minta guru memperbaiki sendiri (Empowerment/Kemandirian).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A & C:</b> Anda yang memperbaiki pekerjaan mereka. Guru muda tidak belajar.</li>
                        <li><b>Opsi D:</b> Mengecek kesesuaian dengan "Materi", padahal penilaian harus berbasis "Tujuan" (bukan sekadar materi).</li>
                    </ul>
                </div>`
        },
        {
            id: "q32",
            question: "Kata kerja operasional (KKO) untuk indikator <b>ranah afektif</b> (sikap) yang tepat di bawah ini adalah ...",
            options: {
                A: "pengamatan, contoh mengamati proses, memberi perhatian pada sesuatu, dan sebagainya",
                B: "meniru, contoh mengubah, membangun kembali, melatih, dan sebagainya",
                C: "pembiasaan, contoh membiasakan sikap positif dan mempertahankannya",
                D: "penyesuaian, contoh menyesuaikan, mengembangkan, dan menerapkan model",
                E: "merespon, contoh mengonfirmasi, menjawab, membaca, dan sebagainya"
            },
            correctAnswer: "E",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: E</b></p>
                    <p>Dalam Taksonomi Krathwohl (Afektif), level A2 adalah <b>Merespon (Responding)</b>. Contoh KKO-nya: Menjawab, Mengonfirmasi, Melaporkan, Membaca (kitab/puisi).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B & D:</b> Merupakan ranah <b>Psikomotorik</b> (Keterampilan fisik).</li>
                        <li><b>Opsi A:</b> Pengamatan bisa masuk kognitif atau afektif awal (A1), tapi E lebih spesifik dengan KKO yang tepat.</li>
                    </ul>
                </div>`
        },
        {
            id: "q33",
            question: "Guru meminta siswa <b>mengevaluasi antarmuka (UI)</b> aplikasi pendidikan. Pertanyaan indikator asesmen yang paling tepat untuk aspek <b>kebergunaan (usability)</b> adalah ...",
            options: {
                A: "Apakah warna dan kontras dalam antarmuka membantu meningkatkan keterbacaan dan kenyamanan mata pengguna?",
                B: "Berapa banyak elemen gratis yang ada dalam antarmuka tersebut?",
                C: "Apakah desain antarmuka mengikuti tren desain terbaru?",
                D: "Bagaimana tata letak antarmuka memengaruhi navigasi dan alur kerja pengguna?",
                E: "Seberapa menarik komponen visual antarmuka bagi pengguna pertama kali?"
            },
            correctAnswer: "D",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: D</b></p>
                    <p>Inti dari <b>Usability</b> adalah kemudahan penggunaan. Tata letak (Layout) dan Navigasi menentukan apakah pengguna bisa menyelesaikan tugas (alur kerja) dengan lancar atau tersesat.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Accessibility):</b> Penting, tapi Usability lebih luas.</li>
                        <li><b>Opsi C & E (Estetika):</b> Subjektif dan bukan indikator fungsional utama.</li>
                    </ul>
                </div>`
        },
        {
            id: "q34",
            question: "Untuk <b>meningkatkan motivasi belajar</b> siswa dalam materi <b>Inheritance (Pewarisan) OOP</b>, pernyataan manakah yang paling tepat disampaikan guru?",
            options: {
                A: "Inheritance memungkinkan kelas anak (child class) mewarisi atribut dan metode dari kelas induk (parent class).",
                B: "Inheritance tidak mendukung penambahan fitur baru ke dalam kelas anak.",
                C: "Inheritance membantu dalam mengorganisasi kode yang berulang menjadi lebih efisien dan mudah dipelihara.",
                D: "Inheritance memungkinkan modifikasi kode kelas induk tanpa mempengaruhi kelas anak.",
                E: "Inheritance adalah konsep di mana sebuah objek dapat berubah bentuk menjadi objek lain."
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Siswa termotivasi jika tahu manfaat praktisnya. Konsep <b>DRY (Don't Repeat Yourself)</b> dan efisiensi kerja ("tidak perlu nulis kode ulang") adalah nilai jual utama Inheritance bagi programmer.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A:</b> Definisi teknis yang benar, tapi "kering" (kurang memotivasi).</li>
                        <li><b>Opsi B & D:</b> Pernyataan teknis yang salah.</li>
                        <li><b>Opsi E:</b> Itu definisi Polymorphism.</li>
                    </ul>
                </div>`
        },
        {
            id: "q35",
            question: "Hasil evaluasi menunjukkan <b>minat siswa kurang</b> dan <b>nalar kritis tidak tercapai</b>. Kompetensi pedagogik guru yang harus ditingkatkan adalah aspek ...",
            options: {
                A: "penggunaan TIK untuk meningkatkan minat dan nalar kritis peserta didik",
                B: "instruksi pembelajaran yang mencakup strategi dan komunikasi untuk menumbuhkan minat dan nalar kritis peserta didik",
                C: "pelaksanaan pembelajaran terkait strategi yang sesuai untuk menumbuhkan minat dan nalar kritis peserta didik",
                D: "komunikasi selama pelaksanaan pembelajaran di dalam kelas untuk menumbuhkan minat dan nalar kritis peserta didik",
                E: "penggunaan media pembelajaran yang memvisualisasikan materi untuk menumbuhkan minat dan nalar kritis peserta didik"
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Akar masalah minat dan nalar kritis terletak pada <b>Eksekusi Strategi Pembelajaran</b>. Jika strateginya pasif (ceramah), nalar kritis mati. Guru perlu meningkatkan kompetensi dalam melaksanakan strategi aktif (seperti PjBL/Inquiry).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A & E (Alat):</b> TIK/Media hanya alat bantu. Alat canggih tidak berguna jika strateginya salah.</li>
                        <li><b>Opsi D (Komunikasi):</b> Hanya satu komponen kecil dari pelaksanaan pembelajaran.</li>
                    </ul>
                </div>`
        },
        {
            id: "q36",
            question: "Guru ingin menilai pemahaman siswa tentang <b>jenis grafik yang sesuai</b> untuk data tertentu. Konten pembelajaran yang paling tepat untuk indikator ini adalah ...",
            options: {
                A: "Penggunaan tabel dalam penyajian data memungkinkan untuk menyusun dan menyajikan informasi secara terstruktur.",
                B: "Proses menulis laporan penelitian melibatkan langkah-langkah terstruktur seperti merumuskan masalah, mengumpulkan data, dan menganalisis temuan.",
                C: "Pemilihan jenis grafik seperti bar chart, line chart, pie chart, dan scatter plot untuk data kuantitatif dan kualitatif.",
                D: "Sejarah perkembangan grafik komputer meliputi evolusi teknologi, aplikasi, dan kontribusi inovatif dalam industri kreatif dan teknologi informasi.",
                E: "Dasar-dasar pemrograman visual mencakup penggunaan antarmuka grafis untuk membuat dan mengelola program dengan efisien dan intuitif."
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Kompetensi Literasi Data menuntut siswa paham fungsi spesifik: <b>Bar</b> (Kategori), <b>Line</b> (Tren Waktu), <b>Pie</b> (Proporsi), dan <b>Scatter</b> (Korelasi).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A:</b> Tentang Tabel (data mentah), bukan Visualisasi Grafik.</li>
                        <li><b>Opsi D & E:</b> Tentang Sejarah atau Pemrograman, tidak relevan dengan analisis data.</li>
                    </ul>
                </div>`
        },
        {
            id: "q37",
            question: "Guru meminta siswa <b>mengevaluasi manfaat dan kekurangan</b> komputasi awan dalam konteks bisnis. Pertanyaan yang paling tepat untuk menguji kemampuan <b>evaluasi (C5)</b> adalah ...",
            options: {
                A: "Apa keuntungan utama menggunakan layanan komputasi awan bagi perusahaan kecil?",
                B: "Bagaimana komputasi awan dapat meningkatkan efisiensi operasional perusahaan?",
                C: "Apa saja risiko keamanan yang terkait dengan penggunaan komputasi awan?",
                D: "Bagaimana biaya penggunaan layanan komputasi awan dibandingkan dengan infrastruktur tradisional?",
                E: "Mengapa beberapa perusahaan masih ragu untuk mengadopsi komputasi awan meskipun ada banyak keuntungan?"
            },
            correctAnswer: "E",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: E</b></p>
                    <p>Evaluasi (C5) membutuhkan pertimbangan nilai. Pertanyaan <i>"Mengapa ragu padahal untung?"</i> memaksa siswa menimbang dua sisi (Manfaat vs Risiko) untuk membuat keputusan bisnis.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A & B:</b> Hanya melihat sisi positif (Manfaat).</li>
                        <li><b>Opsi C:</b> Hanya melihat sisi negatif (Risiko).</li>
                        <li><b>Opsi D:</b> Analisis perbandingan (C4), belum sampai tahap evaluasi keputusan.</li>
                    </ul>
                </div>`
        },
        {
            id: "q38",
            question: "Asesmen yang dilakukan <b>selama pembelajaran</b> untuk mengidentifikasi kebutuhan belajar, hambatan, dan memantau perkembangan siswa disebut ...",
            options: {
                A: "Asesmen diagnostik",
                B: "Asesmen diagnostik non kognitif",
                C: "Asesmen formatif",
                D: "Asesmen diagnosis kognitif",
                E: "Asesmen sumatif"
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Definisi operasional <b>Asesmen Formatif</b>: Dilakukan <i>during learning</i> (proses berlangsung) untuk tujuan perbaikan (feedback/monitoring), bukan untuk penghakiman nilai akhir.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A, B, D (Diagnostik):</b> Biasanya dilakukan di <i>Awal</i> pembelajaran untuk memetakan kondisi dasar.</li>
                        <li><b>Opsi E (Sumatif):</b> Dilakukan di <i>Akhir</i> untuk penentuan nilai rapor/kenaikan kelas.</li>
                    </ul>
                </div>`
        },
        {
            id: "q39",
            question: "Guru ingin mengajarkan <b>Linked List dan Stack</b> secara <b>menarik dan memotivasi</b>. Cara pengorganisasian konten yang paling tepat adalah ...",
            options: {
                A: "Menyuruh siswa membaca buku teks dan membuat ringkasan membantu mereka memperoleh pemahaman yang mendalam tentang materi serta mengembangkan keterampilan sintesis dan analisis.",
                B: "Memberikan ceramah yang interaktif dengan siswa sehingga dapat menghasilkan pengalaman belajar yang menarik dan efektif yang memungkinkan siswa untuk berpartisipasi aktif, bertanya, atau berdiskusi.",
                C: "Mengadakan tes tertulis tentang definisi linked list dan stack membantu menguji pemahaman siswa tentang struktur data tersebut, serta kemampuan mereka dalam menjelaskan konsep, operasi, dan aplikasi dari kedua struktur data tersebut.",
                D: "Menggunakan simulasi visual dan animasi untuk menunjukkan bagaimana linked list dan stack bekerja, serta memberikan tugas praktis untuk mengimplementasikan struktur data tersebut dalam bahasa pemrograman.",
                E: "Menyuruh siswa menulis esai tentang pentingnya struktur data dalam ilmu komputer yang memungkinkan mereka untuk mengeksplorasi konsep, aplikasi, dan dampak pentingnya struktur data dalam pengembangan perangkat lunak."
            },
            correctAnswer: "D",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: D</b></p>
                    <p>Struktur data adalah materi abstrak (pointer di memori). <b>Simulasi Visual/Animasi</b> mengubah abstrak menjadi konkret, dan <b>Praktik Coding</b> memberikan pengalaman nyata (Hands-on) yang memotivasi.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A, B, E:</b> Metode pasif (membaca/mendengar/menulis esai) seringkali membosankan untuk materi teknis.</li>
                        <li><b>Opsi C:</b> Evaluasi (Tes) bukan metode pembelajaran yang memotivasi.</li>
                    </ul>
                </div>`
        },
        {
            id: "q40",
            question: "Hal yang harus dilakukan <b>ketika terjadi miskonsepsi</b> murid terkait materi adalah ...",
            options: {
                A: "mengungkap miskonsepsi yang terjadi, menemukan penyebab utamanya, dan menentukan tindakan yang perlu dilakukan untuk mengatasinya",
                B: "menentukan penyebab utama terjadinya miskonsepsi pada peserta didik, dan menentukan tindakan yang tepat untuk mengatasi miskonsepsi tersebut",
                C: "mengidentifikasi faktor-faktor penyebab utama miskonsepsi pada peserta didik, dan menentukan apakah miskonsepsi ini terjadi pada semua peserta didik",
                D: "menindaklanjuti miskonsepsi dengan tindakan-tindakan preventif selama berlangsungnya proses pembelajaran di dalam kelas maupun laboratorium",
                E: "melaksanakan pembelajaran sesuai dengan rancangan pembelajaran dengan struktur materi yang jelas sesuai dengan tujuan pembelajaran"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Siklus penanganan miskonsepsi yang lengkap: <b>1. Identifikasi</b> (Apa yang salah?) ➔ <b>2. Analisis Penyebab</b> (Kenapa salah?) ➔ <b>3. Remediasi</b> (Tindakan perbaikan).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B:</b> Melewatkan langkah awal (Identifikasi/Mengungkap).</li>
                        <li><b>Opsi D (Preventif):</b> Tindakan pencegahan dilakukan <i>sebelum</i> terjadi, soal menanyakan <i>ketika</i> sudah terjadi.</li>
                        <li><b>Opsi E (Abaikan):</b> Lanjut materi tanpa perbaikan akan memperburuk pemahaman siswa.</li>
                    </ul>
                </div>`
        },
        {
            id: "q41",
            question: "Guru ingin mengajarkan <b>topologi jaringan</b> agar inklusif (termasuk untuk <b>siswa disabilitas</b>). Cara pengorganisasian konten yang paling tepat adalah ...",
            options: {
                A: "Menyediakan materi pembelajaran hanya dalam bentuk teks tertulis, tanpa menyertakan media tambahan seperti video, audio, atau gambar, yang dapat membantu memperjelas dan memperkaya pemahaman siswa terhadap konten yang diajarkan.",
                B: "Menggunakan presentasi visual yang menarik dengan gambar, grafik, dan diagram tanpa menyertakan teks tambahan, agar siswa dapat fokus pada elemen visual untuk memahami konsep yang diajarkan melalui visualisasi yang jelas dan efektif.",
                C: "Menyediakan materi dalam berbagai format, seperti video dengan teks tertutup, gambar dengan deskripsi audio, dan diagram interaktif yang dapat diakses oleh semua siswa sesuai kebutuhan mereka.",
                D: "Mengadakan ujian tertulis yang komprehensif tentang topologi jaringan, mencakup berbagai tipe seperti bus, star, ring, dan mesh, untuk mengevaluasi pemahaman siswa terhadap konsep, kelebihan, dan kelemahan masing-masing topologi secara mendalam.",
                E: "Menyuruh siswa membaca buku teks tentang topologi jaringan komputer."
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Pembelajaran Inklusif menggunakan prinsip <b>Multimodal</b>. Video berteks (untuk Tuna Rungu) dan Gambar dengan deskripsi audio (untuk Tuna Netra/Screen Reader) memastikan semua siswa bisa mengakses materi.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Teks Saja):</b> Tidak ramah disleksia/tuna netra (jika fisik).</li>
                        <li><b>Opsi B (Visual Saja):</b> Tidak ramah tuna netra.</li>
                    </ul>
                </div>`
        },
        {
            id: "q42",
            question: "Guru ingin mengevaluasi pemahaman siswa tentang <b>jenis konektor fiber optic</b>. Pertanyaan <b>evaluasi</b> yang paling tepat adalah ...",
            options: {
                A: "Apakah Anda dapat menyebutkan nama-nama beberapa merek konektor serat optik yang populer?",
                B: "Mengapa penting untuk menggunakan konektor yang benar dalam jaringan fiber optic?",
                C: "Apakah Anda dapat menunjukkan teknik yang tepat untuk memotong serat optik saat memasang konektor?",
                D: "Bagaimana Anda akan menguji koneksi serat optik setelah memasang konektor?",
                E: "Apakah Anda dapat menunjukkan cara memasang konektor SC ke ujung serat optik?"
            },
            correctAnswer: "B",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: B</b></p>
                    <p>Pertanyaan Evaluasi (Level C5) menuntut siswa memberikan <b>pertimbangan nilai atau alasan (Justifikasi)</b>. Menjawab "Mengapa penting..." memaksa siswa menganalisis dampak buruk jika salah memilih konektor.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A:</b> Ingatan/Hafalan (C1).</li>
                        <li><b>Opsi C & E:</b> Demonstrasi/Praktik (Psikomotorik).</li>
                        <li><b>Opsi D:</b> Prosedur (C3).</li>
                    </ul>
                </div>`
        },
        {
            id: "q43",
            question: "Anda memiliki <b>3 tugas mendesak</b>: 1) Menyusun modul ajar untuk minggu depan (deadline hari ini), 2) Menilai hasil semester (untuk rapat lusa), 3) Membuat laporan pelatihan industri (syarat sertifikat). Sebagai <b>Guru Profesional</b>, tindakan Anda adalah ...",
            options: {
                A: "mengerjakan penilaian peserta didik terlebih dahulu, kemudian menyusun modul ajar beserta perangkat pembelajaran lainnya dan meminta teman sesama peserta pelatihan untuk membuat laporan pelatihan",
                B: "membuat modul ajar beserta perangkat pembelajaran yang lainnya untuk segera dikumpulkan minggu ini, meminta teman sesama pelatihan untuk membuat laporan, dan memundurkan pertemuan dengan orangtua dari peserta didik pada minggu berikutnya",
                C: "meminta bantuan sesama rekan guru untuk membantu membuatkan modul ajar beserta perangkat pembelajaran yang lainnya karena harus mengerjakan laporan pelatihan dan memundurkan pertemuan dengan orangtua dari peserta didik pada minggu berikutnya",
                D: "mengerjakan penilaian peserta didik terlebih dahulu, kemudian menyusun modul ajar beserta perangkat pembelajaran lainnya dan dilanjutkan dengan menyusun laporan pelatihan serta perangkat",
                E: "mengerjakan penilaian peserta didik terlebih dahulu, kemudian menyusun modul ajar beserta perangkat pembelajaran lainnya dan meminta teman sesama peserta pelatihan untuk membuat laporan pelatihan"
            },
            correctAnswer: "D",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: D</b></p>
                    <p>Ciri Guru Profesional adalah <b>Integritas dan Tanggung Jawab</b>. Meskipun beban kerja tinggi, seorang profesional tidak akan melimpahkan tugas pribadinya (laporan) atau tugas utamanya (modul ajar) kepada orang lain.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A, B, E:</b> Mengandung unsur <b>Plagiarisme</b> ("meminta teman membuat laporan").</li>
                        <li><b>Opsi C:</b> Melalaikan tugas utama ("meminta rekan membuat modul ajar").</li>
                    </ul>
                </div>`
        },
        {
            id: "q44",
            question: "Di sekolah, terjadi <b>kompetisi tidak sehat</b> (berebut jam mengajar) karena jumlah kelas sedikit. Sebagai guru profesional, tindakan Anda untuk membuat situasi kondusif adalah ...",
            options: {
                A: "melibatkan guru-guru yang ada di sekolah untuk saling bekerjasama dalam pekerjaan terkait pembelajaran untuk keberhasilan semua peserta didik",
                B: "mengusulkan adanya kolaborasi antar guru dalam melaksanakan pekerjaan-pekerjaan di sekolah dan berkompetisi dalam menghasilkan pekerjaan yang tuntas",
                C: "melaksanakan pekerjaan yang diembannya dengan baik yang berorientasi pada keberhasilan pembelajaran dengan indikator hasil belajar siswa yang baik",
                D: "memberikan saran kepada pengelola sekolah agar adil penjadwalan, apresiatif, membangun kerjasama dan membangun suasana kompetitif yang sehat",
                E: "membangun adanya kompetisi yang sehat antar guru sehingga terjadi kerjasama yang baik sehingga guru yang memiliki kinerja yang baik dapat diapresiasi"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Solusi untuk persaingan sumber daya yang terbatas adalah <b>Kolaborasi</b>. Mengubah mindset dari "Kepentingan Pribadi" (jam mengajar) menjadi "Kepentingan Bersama" (keberhasilan siswa) melalui kerjasama (misal: Team Teaching).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B & E:</b> Masih menekankan kata "kompetisi", yang justru menjadi sumber masalah.</li>
                        <li><b>Opsi C:</b> Individualis (masa bodoh dengan lingkungan).</li>
                    </ul>
                </div>`
        },
        {
            id: "q45",
            question: "Dalam pembelajaran <b>desain multimedia</b>, guru ingin <b>melibatkan peserta didik</b> dengan lingkungan sekolah. Strategi guru yang tepat adalah ...",
            options: {
                A: "menyenangkan, tetapi juga membantu anak memahami sesuatu yang bersifat abstrak",
                B: "membekali diri dengan pengetahuan tentang media pembelajaran karena banyak guru yang belum mengerti tentang media pembelajaran",
                C: "merangsang pikiran, perasaan, perhatian, dan kemampuan atau keterampilan belajar sehingga dapat mendorong terjadinya proses pembelajaran",
                D: "meningkatkan semangat dan motivasi siswa dalam belajar, selain itu siswa juga akan dengan mudah memahami suatu materi",
                E: "mengatur, mengarahkan, dan menciptakan suasana kondusif yang mendorong siswa untuk melaksanakan kegiatan pembelajaran"
            },
            correctAnswer: "E",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: E</b></p>
                    <p>Guru bertindak sebagai <b>Manajer Pembelajaran</b>. Tugasnya adalah Mengatur sumber daya (lingkungan), Mengarahkan fokus siswa, dan Menciptakan Suasana agar siswa mau berinteraksi aktif.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi C:</b> Definisi Fungsi Media, bukan strategi guru.</li>
                        <li><b>Opsi A & D:</b> Dampak/Tujuan pembelajaran, bukan tindakan strategis.</li>
                        <li><b>Opsi B:</b> Fokus pada kompetensi internal guru, bukan interaksi dengan siswa.</li>
                    </ul>
                </div>`
        },
        {
            id: "q46",
            question: "Rekan guru bingung cara memasukkan <b>kemampuan interpersonal</b> dalam pembelajaran. Solusi konkret yang Anda berikan adalah ...",
            options: {
                A: "merekomendasikan kepada guru-guru, beberapa aspek yang dapat dimasukkan dalam kegiatan inti pada rancangan pembelajaran untuk penguatan kemampuan interpersonal yang mencakup penguatan di kemampuan komunikasi verbal dan nonverbal, mendengarkan, empati dan kerjasama",
                B: "menyarankan untuk memasukkan aspek-aspek penting yang mendukung kemampuan interpersonal peserta didik dalam rancangan pembelajaran yang harus dibuat agar selama pembelajaran peserta didik terlatih dalam mengembangkan kemampuan interpersonalnya",
                C: "memberikan saran ke guru-guru agar memberikan rincian kegiatan yang jelas dalam pendekatan pembelajaran (saintifik) di RPP khususnya pada tahapan 'M' yang kelima (mengkomunikasikan), sehingga kemampuan interpersonal peserta didik dapat ditingkatkan sesuai dengan tujuan pembelajaran",
                D: "memilih model pembelajaran discovery learning yang dituangkan dalam rancangan pembelajaran, serta merinci sintaks model pembelajaran tersebut dalam aktivitas belajar yang jelas agar saat pelaksanaan pembelajaran, semua kegiatan belajar tidak ada yang terlewat",
                E: "melakukan evaluasi secara komprehensif semua aspek yang mendasari kemampuan interpersonal peserta didik sehingga akan terukur dengan baik semua kemampuan interpersonal peserta didik setelah melaksanakan pembelajaran"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Jawaban ini paling <b>Operasional</b>. Opsi A merinci indikator konkret Interpersonal Skill: Komunikasi (Verbal/Non-Verbal), Mendengarkan, Empati, dan Kerjasama. Ini memudahkan guru lain untuk menerapkannya.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B (Terlalu Umum):</b> Hanya menyarankan "masukkan aspek penting" tanpa menyebut apa aspeknya.</li>
                        <li><b>Opsi C (Sempit):</b> Membatasi interpersonal hanya pada tahap presentasi (Mengomunikasikan).</li>
                    </ul>
                </div>`
        },
        {
            id: "q47",
            question: "Guru ingin siswa <b>merancang sesi pembelajaran</b> menggunakan perangkat lunak kolaboratif. Bagaimana guru <b>membimbing siswa</b> dalam mendesain sesi ini?",
            options: {
                A: "Menyediakan daftar perintah untuk perangkat lunak tanpa panduan aktivitas dapat membingungkan pengguna dan menghambat pemahaman mereka tentang cara menggunakan perangkat lunak tersebut secara efektif.",
                B: "Menjelaskan secara mendalam teori di balik pembelajaran kolaboratif daring, dengan menyoroti konsep-konsep seperti interaksi sosial, konstruktivisme, dan penggunaan teknologi untuk meningkatkan partisipasi dan keterlibatan siswa.",
                C: "Membimbing siswa untuk merancang sesi pembelajaran yang mencakup aktivitas seperti diskusi kelompok, kuis interaktif, dan tugas berbasis proyek, dengan menggunakan fitur-fitur perangkat lunak yang mendukung kolaborasi efektif dan sesuai dengan cara belajar mereka.",
                D: "Memberikan siswa modul pembelajaran yang sudah disusun secara rapi dan lengkap, mencakup materi, latihan, dan sumber daya tambahan untuk mendukung pemahaman konsep yang diajarkan di kelas.",
                E: "Menyuruh siswa membuat laporan yang mendetail tentang berbagai manfaat dari pembelajaran kolaboratif daring, termasuk peningkatan keterampilan komunikasi, kolaborasi, dan penggunaan teknologi."
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Penerapan <b>TPACK & Student-Centered Learning</b>. Guru membimbing siswa memadukan <b>Pedagogi</b> (Diskusi/Kuis) dengan <b>Teknologi</b> (Fitur Software) untuk menciptakan pengalaman belajar.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Tanpa Bimbingan):</b> Menyebabkan kognitif overload.</li>
                        <li><b>Opsi B (Teoritis):</b> Hanya ceramah teori, tidak ada praktik desain.</li>
                        <li><b>Opsi D (Teacher Centered):</b> Siswa menerima materi jadi, tidak belajar merancang (designing).</li>
                    </ul>
                </div>`
        },
        {
            id: "q48",
            question: "Dalam proyek seni budaya, terjadi perdebatan antara Rani (<b>Tradisional Murni</b>) dan Kevin (<b>Kontemporer/Modern</b>). Anda khawatir konflik ini menghambat proyek. Tindakan yang paling tepat adalah ...",
            options: {
                A: "Menilai kedua karya berdasarkan kriteria seni rupa teknis saja (komposisi, warna, dll), dan mengabaikan perbedaan interpretasi budaya untuk menghindari konflik.",
                B: "Memanggil Rani dan Kevin secara terpisah untuk menjelaskan akar permasalahan, kemudian menasihati untuk saling menghargai dan meminta saling menerima ide untuk rencana proyeknya.",
                C: "Mengumpulkan Rani dan Kevin, menjelaskan bahwa interpretasi seni itu beragam namun harus tetap menjaga etika dan batas-batas kebebasan berekspresi dalam konteks budaya.",
                D: "Menjelaskan kepada mereka bahwa setiap interpretasi seni adalah valid. Anda akan meminta Rani dan Kevin untuk saling menghargai pilihan artistik masing-masing.",
                E: "Menguatkan di kelas bahwa seni adalah wadah berekspresi yang juga harus mengedepankan nilai persatuan, selanjutnya akan membimbing Rani dan Kevin untuk tetap menghargai budaya dalam proyeknya."
            },
            correctAnswer: "E",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: E</b></p>
                    <p>Manajemen Konflik Berbasis Nilai. Guru menanamkan nilai luhur bahwa <b>Persatuan</b> lebih tinggi daripada ego ekspresi pribadi. Intervensi dilakukan di level kelas (edukasi nilai) dan personal (bimbingan).</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Apatis):</b> Mengabaikan konflik nilai hanya menunda masalah.</li>
                        <li><b>Opsi B (Terpisah):</b> Kurang efektif membangun dialog antar pihak.</li>
                    </ul>
                </div>`
        },
        {
            id: "q49",
            question: "Karya seni Rendra sangat kreatif tetapi menggunakan <b>simbol yang dianggap tabu/kontroversial</b> oleh masyarakat sekolah. Anda khawatir merusak citra sekolah, tapi juga menghargai kebebasan ekspresi. Tindakan Anda adalah ...",
            options: {
                A: "Memberikan nilai yang baik berdasarkan kreativitas dan usaha Rendra, dan tetap menampilkan karya tersebut di pameran sekolah sebagai bentuk kebebasan ekspresi apresiasi seni",
                B: "Meminta Rendra mengganti simbol-simbol kontroversial dengan yang lebih umum dan diterima demi kebaikan bersama, apabila tidak dipenuhi karya Rendra tidak bisa ditampilkan pada pameran",
                C: "Memuji kreativitas dan kedalaman makna karya Rendra, dengan mendiskusikan potensi interpretasi norma negatif masyarakat dan tetap pameran di ruang terbatas.",
                D: "Menjelaskan kepada Rendra bahwa karya seninya unik, namun sekolah memiliki tanggung jawab untuk menjaga etika dan norma publik sehingga meminta Rendra merevisi bagian sensitif karyanya.",
                E: "Menjelaskan karya seni Rendra unik, namun sekolah memiliki tanggung jawab untuk menjaga etika dan norma sehingga meminta Rendra untuk membuat presentasi lisan menjelaskan makna karya di depan anda."
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Solusi <b>Win-Win</b>. Guru menghargai kreativitas siswa (tidak mensensor total) namun tetap melindungi norma sekolah dengan membatasi akses (ruang terbatas/diskusi tertutup). Ini mengajarkan etika publik tanpa mematikan kreativitas.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Gabah):</b> Berisiko tinggi menimbulkan protes masyarakat.</li>
                        <li><b>Opsi B & D (Sensor):</b> Membatasi kebebasan berekspresi siswa secara otoriter.</li>
                    </ul>
                </div>`
        },
        {
            id: "q50",
            question: "Guru ingin siswa tidak hanya paham teori <b>tanggung jawab</b>, tapi juga <b>merefleksikan dan menerapkannya</b>. Kegiatan yang paling tepat adalah ...",
            options: {
                A: "Menyelenggarakan proyek kelompok di mana setiap siswa memiliki peran dan tanggung jawab tertentu, lalu meminta mereka merefleksikan bagaimana mereka menjalankan tugas tersebut dan dampaknya terhadap kelompok",
                B: "Meminta siswa membuat jurnal refleksi tentang situasi di mana mereka harus mengambil tanggung jawab, bagaimana mereka menghadapinya, serta apa yang bisa mereka lakukan untuk meningkatkan sikap tersebut",
                C: "Mengulang kembali materi dengan ceramah tambahan dan ujian tanpa memberi kesempatan bagi siswa untuk merefleksikan bagaimana mereka menerapkan nilai tanggung jawab dalam kehidupan mereka",
                D: "Mengadakan diskusi terbuka di mana siswa berbagi pengalaman tentang kapan mereka merasa bertanggung jawab dalam kehidupan mereka serta bagaimana sikap tersebut mempengaruhi orang lain",
                E: "Memberikan tugas membaca tentang tanggung jawab dan meminta siswa menjawab pertanyaan pemahaman tanpa menghubungkannya dengan pengalaman pribadi mereka"
            },
            correctAnswer: "B",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: B</b></p>
                    <p><b>Jurnal Refleksi</b> adalah alat terbaik untuk internalisasi nilai karakter. Siswa diajak berdialog dengan diri sendiri (introspeksi) tentang pengalaman nyata mereka, membuat nilai tanggung jawab menjadi personal dan bermakna.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Proyek):</b> Bagus, tapi refleksi dalam jurnal (B) biasanya lebih mendalam dan jujur daripada refleksi kelompok.</li>
                        <li><b>Opsi D (Diskusi):</b> Siswa mungkin malu terbuka tentang kekurangan dirinya di depan umum.</li>
                    </ul>
                </div>`
        },
        {
            id: "q51",
            question: "Andi, siswa yang dominan, <b>sengaja memberikan jawaban salah</b> dalam permainan berhitung namun <b>bersikeras benar</b>. Teman-temannya takut membantah. Untuk menanamkan <b>nilai kejujuran</b>, tindakan Bu Reni adalah ...",
            options: {
                A: "Mengajak Andi menghitung ulang bersama di depan kelas, menunjukkan cara mendapatkan jawaban yang benar, lalu menjelaskan kepada seluruh siswa bahwa kejujuran dalam belajar akan membantu memahami konsep.",
                B: "Mengabaikan jawaban yang salah dan tetap melanjutkan permainan sesuai rencana tanpa mengoreksi Andi. Kemudian, meminta para siswa lain menunjukkan hasil yang benar tanpa menyalahkan Andi secara langsung.",
                C: "Menggunakan kasus ini sebagai kesempatan untuk menyampaikan tentang pentingnya kejujuran dalam belajar, lalu meminta beberapa siswa lain untuk menghitung bersama-sama tanpa menyalahkan Andi secara langsung.",
                D: "Menegur Andi dengan keras di depan kelas dan mengatakan bahwa ia telah berbohong kepada teman-temannya, lalu meminta siswa lain untuk menghitung ulang untuk menunjukkan kesalahan Andi agar dia paham.",
                E: "Menegur Andi secara pribadi setelah permainan dan memberikan penjelasan bahwa mengatakan hal yang tidak benar dalam kerja atau permainan kelompok bisa mempengaruhi pola pemikiran teman-teman kelompoknya."
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Mengubah konflik menjadi <b>Teachable Moment</b>. Guru menggunakan <b>Pembuktian Data</b> (menghitung ulang) untuk mematahkan kebohongan secara objektif tanpa menyerang pribadi secara emosional.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B (Pembiaran):</b> Kebohongan yang dibiarkan akan dianggap lumrah.</li>
                        <li><b>Opsi D (Emosional):</b> Menegur keras di depan umum akan mempermalukan siswa dan memicu resistensi.</li>
                    </ul>
                </div>`
        },
        {
            id: "q52",
            question: "Riko terlihat <b>cemas dan ragu</b> saat berbicara di diskusi kelas. Teman-temannya mulai tidak sabar. Untuk menciptakan suasana inklusif, tindakan Bu Nia adalah ...",
            options: {
                A: "Mendekati Riko secara pribadi dan mengajaknya berbicara tentang apa yang membuatnya merasa cemas, selanjutnya secara perlahan memberinya kesempatan berbicara dengan cara yang lebih nyaman.",
                B: "Mengadakan kegiatan kelas yang mendorong seluruh siswa untuk mendengarkan pendapat setiap teman dengan permainan interaktif atau diskusi santai agar semua siswa merasa lebih nyaman",
                C: "Mendukung Riko dengan cara memujinya setiap kali ia mencoba berbicara, tetapi tidak memberikan solusi tentang bagaimana ia bisa merasa lebih nyaman dalam berinteraksi sosial.",
                D: "Meminta Riko untuk lebih berani berbicara tanpa harus memberikan dukungan untuk membantunya merasa lebih nyaman sebagai bentuk pendewasaan kemandirian Riko",
                E: "Mengabaikan perilaku Riko dan tetap melanjutkan kelas seperti rencana yang telah dibuat sebelumnya tanpa memberikan intervensi supaya kelas terbentuk secara alami"
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Siswa dengan kecemasan sosial (Anxiety) butuh <b>Rasa Aman (Psychological Safety)</b>. Pendekatan personal dan pemberian kesempatan bertahap (Scaffolding) lebih efektif daripada memaksa mereka tampil di depan umum.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi D (Memaksa):</b> Akan memperparah trauma/kecemasan.</li>
                        <li><b>Opsi E (Apatis):</b> Tidak inklusif, membiarkan siswa tertinggal.</li>
                    </ul>
                </div>`
        },
        {
            id: "q53",
            question: "Anda sedang <b>lelah dan kesal</b> karena masalah pribadi. Di kelas, dua siswa <b>berbisik dan tertawa</b> mengganggu yang lain. Tindakan yang paling tepat adalah ...",
            options: {
                A: "Secara tegas meminta siswa keluar kelas untuk menenangkan diri dan tetap akan mengurangi nilai keaktifan mereka.",
                B: "Mengabaikan kedua siswa tersebut supaya dapat berhenti sendiri, dan jika tetap mengganggu akan dicatat untuk dibahas di akhir pelajaran.",
                C: "Menenangkan diri sejenak, dan meminta kedua siswa dengan isyarat mata agar tetap terlibat pembelajaran, dan akan menegurnya jika masih abai",
                D: "Menghentikan seluruh aktivitas kelas, dan meminta kedua siswa tersebut untuk saling mengingatkan jika ada yang berbuat gaduh.",
                E: "Menenangkan diri sejenak, berbicara kepada kedua siswa tentang kendala pelajaran dan mengingatkannya agar menjaga kelas tenang"
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Langkah pertama Guru Profesional: <b>Regulasi Emosi Diri</b> (Menenangkan diri). Langkah kedua: Manajemen Kelas dengan <b>Intervensi Minimal</b> (Isyarat Mata/Non-verbal) agar tidak mengganggu alur pelajaran.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Reaktif):</b> Hukuman berlebihan yang dipicu emosi pribadi.</li>
                        <li><b>Opsi D (Disruptif):</b> Menghentikan seluruh kelas merugikan siswa lain yang sedang fokus.</li>
                    </ul>
                </div>`
        },
        {
            id: "q54",
            question: "Siswa diminta merancang eksperimen Laju Reaksi, namun mereka <b>bingung memulai</b> dan waktu terbatas. Tindakan Anda (scaffolding) yang tepat adalah ...",
            options: {
                A: "Memberikan mereka panduan lengkap berupa lembar kerja praktikum yang sudah berisi semua langkah-langkah, alat, dan bahan yang diperlukan agar mereka mengikuti panduan tersebut.",
                B: "Membiarkan mereka terus mencoba dan melakukan 'trial and error' tanpa intervensi, karena kesalahan adalah bagian dari pembelajaran dalam eksperimentasi.",
                C: "Mengadakan sesi singkat di awal kelas untuk mereview kembali konsep-konsep kunci tentang variabel dan kontrol dalam eksperimen, kemudian memberikan contoh desain eksperimen.",
                D: "Meminta setiap kelompok untuk mempresentasikan ide awal desain percobaan mereka di depan kelas, berdiskusi, dan memberikan umpan balik konstruktif serta pertanyaan pancingan kepada setiap kelompok untuk membantu mereka menyempurnakan desain.",
                E: "Membagi siswa ke dalam kelompok yang lebih kecil dan meminta setiap kelompok untuk mencari referensi desain percobaan tentang laju reaksi dari buku atau internet, lalu meniru desain tersebut."
            },
            correctAnswer: "D",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: D</b></p>
                    <p>Pemberian <b>Umpan Balik Konstruktif</b> dan pertanyaan pemantik adalah bentuk <i>Scaffolding</i> terbaik dalam Inquiry Learning. Guru tidak memberi jawaban langsung, tapi membimbing pola pikir siswa.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Menyuapi):</b> Siswa jadi pasif, hanya mengikuti resep (Cookbook style).</li>
                        <li><b>Opsi B (Membiarkan):</b> Waktu akan habis sia-sia.</li>
                    </ul>
                </div>`
        },
        {
            id: "q55",
            question: "Siswa <b>takut salah</b> saat berbicara Bahasa Inggris, padahal mampu. Guru ingin memfasilitasi belajar optimal. Tindakan yang tepat adalah ...",
            options: {
                A: "Menciptakan suasana belajar yang aman dengan mengapresiasi usaha siswa, bukan hanya hasilnya, serta mengajarkan bahwa kesalahan adalah bagian dari proses belajar.",
                B: "Menegur siswa yang tidak berbicara dalam bahasa Inggris tanpa harus memberikan dukungan tambahan untuk meningkatkan kepercayaan diri mereka untuk berbicara.",
                C: "Mengadakan aktivitas berbicara dalam kelompok kecil sebelum berbicara di depan kelas agar siswa lebih percaya diri dan terbiasa berkomunikasi dalam bahasa Inggris.",
                D: "Memotivasi siswa dengan memberikan dorongan tetapi tanpa mengubah metode pembelajaran agar mereka berani untuk berbicara dalam bahasa Inggris.",
                E: "Mengabaikan rasa takut siswa untuk berbicara dalam bahasa Inggris dan tetap melanjutkan pembelajaran seperti rencana semula tanpa harus memberikan solusi."
            },
            correctAnswer: "A",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: A</b></p>
                    <p>Mengatasi <i>Affective Filter</i> (Rasa Cemas). Guru harus membangun <b>Growth Mindset</b>: bahwa "salah itu wajar dan bagian dari belajar". Lingkungan yang aman secara psikologis membuat siswa berani mencoba.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B (Menghukum):</b> Justru meningkatkan kecemasan.</li>
                        <li><b>Opsi E (Apatis):</b> Tidak menyelesaikan hambatan emosional siswa.</li>
                    </ul>
                </div>`
        },
        {
            id: "q56",
            question: "Siswa bingung menentukan pilihan karier. Guru ingin menggunakan <b>asesmen non-tes</b> untuk membantu mereka. Cara terbaik adalah ...",
            options: {
                A: "Memotivasi siswa untuk mengembangkan minat dan menghadapi kesulitannya sendiri sesuai kehidupan dia.",
                B: "Memberikan referensi bacaan dan informasi tentang berbagai pilihan karier dan bidang studi lanjut.",
                C: "Menggunakan asesmen minat dan bakat untuk membantu siswa mengenali potensi dan preferensi karier mereka.",
                D: "Mengadakan sesi konseling karier untuk membahas prospek pekerjaan sesuai dengan kepribadian dan keterampilan siswa.",
                E: "Mengajak alumni berbagi pengalaman mengenai pilihan karier mereka untuk memberi inspirasi kepada siswa."
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Langkah pertama perencanaan karier adalah <b>Self-Knowledge</b> (Mengenal Diri). Asesmen Minat Bakat (Non-tes) memberikan data objektif tentang potensi diri sebelum siswa melangkah ke eksplorasi informasi karier.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi B & E:</b> Adalah tahap pemberian informasi (setelah siswa kenal dirinya).</li>
                        <li><b>Opsi D:</b> Konseling lebih efektif jika sudah ada data asesmen awal.</li>
                    </ul>
                </div>`
        },
        {
            id: "q57",
            question: "Hasil <b>asesmen sosiometri</b> menunjukkan beberapa siswa <b>terisolasi</b> (tidak punya hubungan sosial kuat). Analisis dan tindak lanjut guru BK adalah ...",
            options: {
                A: "Mengabaikan data, tidak memberikan intervensi karena menganggap masalah sosial sebagai bagian dari kehidupan remaja",
                B: "Mengidentifikasi pola hubungan sosial antar siswa dan menyusun strategi intervensi untuk mendukung keterlibatan mereka",
                C: "Membandingkan data dengan masukan dari guru lain dan orang tua untuk mendapatkan gambaran yang lebih lengkap",
                D: "Membuat kesimpulan umum tanpa harus melihat faktor individual dan memilih untuk memberi rekomendasi secara kolektif",
                E: "Menghubungkan hasil asesmen dengan observasi perilaku sosial siswa-siswa dalam berbagai macam kegiatan di luar kelas"
            },
            correctAnswer: "B",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: B</b></p>
                    <p>Data asesmen harus ditindaklanjuti dengan <b>Intervensi</b>. Jika ada siswa terisolasi, guru harus merancang strategi (misal: mengatur teman duduk, kerja kelompok) untuk mengintegrasikan mereka ke dalam dinamika kelas.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Lalai):</b> Mengabaikan data berarti asesmen sia-sia.</li>
                        <li><b>Opsi D (Generalisasi):</b> Masalah isolasi sosial bersifat individual, tidak bisa diselesaikan dengan rekomendasi umum.</li>
                    </ul>
                </div>`
        },
        {
            id: "q58",
            question: "Siswa <b>cemas</b> menghadapi soal HOTS Matematika. Anda ingin memberikan bimbingan klasikal, namun perlu <b>mengidentifikasi akar masalah</b> secara spesifik. Tindakan paling efektif adalah ...",
            options: {
                A: "Langsung merancang sesi bimbingan tentang strategi pengerjaan soal HOTS dan teknik relaksasi, berasumsi bahwa kecemasan mereka berasal dari ketidakmampuan mengerjakan soal.",
                B: "Membagikan kuesioner singkat kepada siswa yang berisi pertanyaan-pertanyaan terbuka tentang perasaan mereka saat menghadapi soal HOTS, kesulitan yang dialami, dan apa yang mereka harapkan dari guru.",
                C: "Berdiskusi secara personal dengan beberapa siswa yang paling sering menunjukkan kecemasan dan bertanya langsung tentang apa yang mereka rasakan saat mengerjakan soal HOTS.",
                D: "Mengadakan survei cepat melalui polling singkat di kelas untuk mengetahui apakah sebagian besar siswa setuju bahwa mereka cemas terhadap soal HOTS, tanpa menggali alasannya.",
                E: "Meminta bantuan guru Bimbingan Konseling (BK) untuk melakukan asesmen psikologis terhadap siswa yang menunjukkan kecemasan tinggi."
            },
            correctAnswer: "B",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: B</b></p>
                    <p>Untuk bimbingan klasikal (satu kelas), alat diagnosa paling efisien adalah <b>Kuesioner Terbuka</b>. Ini memungkinkan semua siswa menyuarakan perasaan spesifik mereka secara jujur dan memberikan data kualitatif yang kaya untuk guru.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Asumsi):</b> Bertindak tanpa data valid seringkali salah sasaran.</li>
                        <li><b>Opsi D (Dangkal):</b> Polling hanya memberi angka, bukan alasan/akar masalah.</li>
                    </ul>
                </div>`
        },
        {
            id: "q59",
            question: "Tomi sering bolos dan cuek. Anda sudah mencoba mendekati tapi <b>selalu ditolak</b> ('saya bisa urus sendiri'). Sikap Anda yang paling tepat adalah ...",
            options: {
                A: "Menghentikan sementara semua upaya pendekatan terhadap Tomi, karena ia jelas tidak mau dibantu dan Anda tidak bisa memaksanya.",
                B: "Memberikan konsekuensi akademis yang lebih berat agar Tomi menyadari bahwa ia harus berubah.",
                C: "Menunjukkan sikap sabar, konsisten dan terbuka untuk mendengarkan tanpa memaksa Tomi untuk berbicara tentang masalahnya.",
                D: "Menceritakan kepada Tomi pengalaman Anda sendiri yang pernah mengalami masa sulit dan bagaimana Anda berhasil mengatasinya, dengan harapan ia akan terinspirasi.",
                E: "Menyarankan Tomi untuk menemui guru BK, karena masalahnya mungkin lebih kompleks dari sekadar pelajaran."
            },
            correctAnswer: "C",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: C</b></p>
                    <p>Menghadapi siswa resisten membutuhkan <b>Trust Building (Membangun Kepercayaan)</b>. Sikap sabar dan konsisten menunjukkan kepedulian tulus. Jangan memaksa, tapi biarkan pintu komunikasi selalu terbuka.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Menyerah):</b> Guru profesional tidak boleh menyerah pada siswa.</li>
                        <li><b>Opsi B (Hukuman):</b> Hanya akan membuat Tomi semakin memberontak/menjauh.</li>
                    </ul>
                </div>`
        },
        {
            id: "q60",
            question: "Budi <b>ragu-ragu</b> tentang minat/kekuatannya dan menjawab 'tidak tahu'. Tindakan prosedural (teknis) yang paling efektif membantu Budi adalah ...",
            options: {
                A: "Menunjukkan nilai-nilai Budi pada rapor dan menyimpulkan bahwa pelajaran dengan nilai tinggi adalah kekuatannya, lalu menyarankan minat berdasarkan nilai tersebut.",
                B: "Meminta Budi untuk mengisi lembar kerja sederhana yang berisi daftar kegiatan atau mata pelajaran dan meminta dia menandai mana yang paling ia nikmati atau merasa paling mudah dilakukan.",
                C: "Menceritakan pengalaman Anda sendiri atau pengalaman alumni lain yang sukses untuk menginspirasi Budi, agar Budi dapat menemukan pilihan karir yang selaras dengan dirinya.",
                D: "Meminta Budi untuk bertanya kepada orang tua atau teman-temannya tentang kekuatan atau minatnya dari sudut pandang orang lain.",
                E: "Meminta Budi untuk mempelajari nilai rapor untuk menemukan kekuatannya pada mata pelajaran tertentu, serta mempelajari portofolio hasil kegiatan dan lomba Budi untuk memperoleh data tambahan."
            },
            correctAnswer: "B",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: B</b></p>
                    <p>Ketika siswa buntu ("tidak tahu"), guru perlu memberikan alat bantu (Scaffolding). <b>Worksheet/Lembar Kerja Sederhana</b> membantu memvisualisasikan minat yang abstrak menjadi pilihan konkret yang bisa dicentang.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A (Menyimpulkan):</b> Guru tidak boleh mengambil alih keputusan siswa. Nilai rapor belum tentu mencerminkan minat.</li>
                        <li><b>Opsi C (Cerita):</b> Inspiratif, tapi bukan langkah prosedural teknis untuk memetakan diri.</li>
                    </ul>
                </div>`
        },
        {
            id: "q61",
            question: "Siswa mengalami <b>motivasi belajar rendah</b>. Langkah terbaik merancang <b>strategi dukungan</b> adalah ...",
            options: {
                A: "Menyediakan program bimbingan motivasi yang mencakup refleksi diri, eksplorasi tujuan akademik, dan teknik peningkatan motivasi",
                B: "Membiarkan siswa menentukan dan menumbuhkan motivasi belajar mereka sendiri tanpa adanya intervensi dari guru atau sekolah",
                C: "Menciptakan lingkungan belajar yang lebih interaktif dan menarik untuk meningkatkan keterlibatan siswa dalam aktivitas pembelajaran",
                D: "Membuat sistem asesmen motivasi akademik dan menyusun intervensi berbasis personal bagi siswa dalam aktivitas pembelajaran",
                E: "Memberikan ceramah motivasi tanpa harus membangun program dukungan yang berkelanjutan bagi siswa dalam aktivitas pembelajaran"
            },
            correctAnswer: "D",
            explanation: `
                <div style="text-align:left;">
                    <p><b>✅ Jawaban Benar: D</b></p>
                    <p>Motivasi itu personal dan kompleks. Langkah ilmiahnya: <b>1. Diagnosis</b> (Asesmen Motivasi) untuk tahu penyebabnya, <b>2. Intervensi Personal</b> (Tailored Support). Solusi umum seringkali tidak mempan jika akar masalahnya spesifik.</p>
                    <hr style="border-top: 1px dashed #ccc; margin: 10px 0;">
                    <p><b>❌ Mengapa Opsi Lain Salah?</b></p>
                    <ul style="padding-left: 20px; margin: 0;">
                        <li><b>Opsi A & C (Umum):</b> Program "Satu ukuran untuk semua" mungkin membantu sebagian, tapi tidak menyentuh akar masalah individu.</li>
                        <li><b>Opsi E (Ceramah):</b> Motivasi eksternal sesaat jarang bertahan lama.</li>
                    </ul>
                </div>`
        }
    ];

    // --- 4. ELEMEN DOM ---
    const btnStart = document.getElementById('btnStart');
    const startScreen = document.getElementById('startScreen');
    const quizInterface = document.getElementById('quizInterface');
    const inputNama = document.getElementById('inputNama');
    const timerContainer = document.getElementById('timerContainer');
    const submitBtn = document.getElementById('submitBtn');

    // Buat Tombol Belajar (Study Mode) jika belum ada
    let btnStudy = document.getElementById('btnStudy');
    if (!btnStudy) {
        btnStudy = document.createElement('button');
        btnStudy.id = 'btnStudy';
        btnStudy.innerText = '📖 Baca Bank Soal & Pembahasan';
        btnStudy.style = "background-color: #0ea5e9; margin-top: 10px; width: 100%;";
        if (btnStart && btnStart.parentNode) {
            btnStart.parentNode.insertBefore(btnStudy, btnStart.nextSibling);
        }
    }

    // Buat Tombol Kembali (Back) jika belum ada
    let btnBack = document.getElementById('btnBack');
    if (!btnBack) {
        btnBack = document.createElement('button');
        btnBack.id = 'btnBack';
        btnBack.innerText = '⬅ Kembali ke Menu Utama';
        btnBack.style = "display:none; background-color: #64748b; margin-bottom: 20px;";
        if (quizInterface) {
            quizInterface.insertBefore(btnBack, quizInterface.firstChild);
        }
    }

    // ==========================================
    // 🟢 LOGIKA UTAMA (START & MODES)
    // ==========================================

    // A. KLIK TOMBOL MULAI UJIAN
    if (btnStart) {
        btnStart.addEventListener('click', function () {
            const namaValue = inputNama.value.trim();
            if (namaValue === "") {
                alert("⚠️ Harap isi NAMA LENGKAP sebelum memulai!");
                inputNama.focus();
                return;
            }

            if (questionBank.length === 0) {
                alert("⚠️ Data soal kosong! Harap isi database soal di kode script.");
                return;
            }

            studentName = namaValue;
            isStudyMode = false;
            isQuizActive = true;

            setupInterfaceFor("QUIZ");
            initQuizData(true); // Acak & Ambil 5
            renderQuiz();
            startTimer();
            openFullscreen();
        });
    }

    // B. KLIK TOMBOL MODE BELAJAR
    if (btnStudy) {
        btnStudy.addEventListener('click', function () {
            if (questionBank.length === 0) {
                alert("⚠️ Data soal kosong!");
                return;
            }
            isStudyMode = true;
            isQuizActive = false;

            setupInterfaceFor("STUDY");
            initQuizData(false); // Ambil Semua
            renderQuiz();
        });
    }

    // C. KLIK TOMBOL KEMBALI
    if (btnBack) {
        btnBack.addEventListener('click', function () {
            location.reload();
        });
    }

    // --- FUNGSI PENGATURAN UI ---
    function setupInterfaceFor(mode) {
        if (startScreen) startScreen.style.display = 'none';
        if (quizInterface) quizInterface.style.display = 'block';

        if (mode === "QUIZ") {
            if (timerContainer) timerContainer.style.display = 'flex';
            if (submitBtn) submitBtn.style.display = 'block';
            if (btnBack) btnBack.style.display = 'none';
        } else {
            if (timerContainer) timerContainer.style.display = 'none';
            if (submitBtn) submitBtn.style.display = 'none';
            if (btnBack) btnBack.style.display = 'block';
        }
    }

    // --- FUNGSI INIT DATA SOAL ---
    function initQuizData(isQuiz) {
        if (isQuiz) {
            // Acak soal
            let shuffled = [...questionBank];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            // Potong sesuai limit (QUESTIONS_FOR_QUIZ)
            selectedQuestions = shuffled.slice(0, QUESTIONS_FOR_QUIZ);
        } else {
            // Pakai semua soal urut
            selectedQuestions = [...questionBank];
        }
    }

    // --- FUNGSI RENDER TAMPILAN SOAL ---
    function renderQuiz() {
        const quizContainer = document.getElementById('quiz-container');
        if (!quizContainer) return;

        let htmlOutput = '';

        if (isStudyMode) {
            htmlOutput += `
            <div style="background: #e0f2fe; padding: 15px; border-radius: 8px; margin-bottom: 20px; border-left: 5px solid #0ea5e9;">
                <h3 style="margin:0; color: #0284c7;">📖 Mode Belajar</h3>
                <p style="margin:5px 0 0 0;">Di sini ditampilkan <b>${selectedQuestions.length} Soal</b> lengkap dengan kunci jawaban dan pembahasan.</p>
            </div>`;
        }

        selectedQuestions.forEach((data, index) => {
            const questionNumber = index + 1;
            const uniqueName = `q_${data.id}`;
            let explanationStyle = isStudyMode ? 'display: block;' : 'display: none;';

            htmlOutput += `
                <div class="question-card" id="${data.id}">
                    <div class="question-title">
                        <span class="q-number">#${questionNumber}</span>
                        <h3>${data.question}</h3>
                    </div>
                    <div class="options-group">`;

            for (const [key, value] of Object.entries(data.options)) {
                let optionClass = "option";
                let inputAttr = "";
                let labelStyle = "";
                let statusText = "";

                if (isStudyMode) {
                    inputAttr = "disabled";
                    if (key === data.correctAnswer) {
                        optionClass += " correct-highlight";
                        labelStyle = "background-color: #dcfce7; border-color: #22c55e;";
                        statusText = " ✅ <b>(Kunci)</b>";
                    }
                } else {
                    inputAttr = `onchange="checkCompletion()"`;
                }

                htmlOutput += `
                    <label class="${optionClass}" style="${labelStyle}">
                        <input type="radio" name="${uniqueName}" value="${key}" ${inputAttr}>
                        <span class="checkmark"></span>
                        <span class="text" style="color: #333;">${key}. ${value} ${statusText}</span>
                    </label>`;
            }

            htmlOutput += `
                    </div>
                    <div class="feedback"></div>
                    <div class="explanation-box" style="${explanationStyle}">
                        <div style="font-weight:bold; margin-bottom:5px; color:#4f46e5; border-bottom:1px solid #ddd; padding-bottom:5px;">
                            💡 PEMBAHASAN:
                        </div>
                        <div style="line-height: 1.6; font-size: 0.95em;">
                            ${data.explanation.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                </div>`;
        });

        quizContainer.innerHTML = htmlOutput;
    }

    // --- FUNGSI TIMER & ANTI CHEAT ---
    document.addEventListener("visibilitychange", function () {
        if (document.hidden && isQuizActive && !isStudyMode) {
            console.log("User pindah tab saat ujian");
        }
    });

    function startTimer() {
        if (!isQuizActive) return;
        timerInterval = setInterval(() => {
            const timeDisplay = document.getElementById('timeDisplay');
            if (timeRemaining <= 0) {
                clearInterval(timerInterval);
                finishQuiz(true, "Waktu Habis");
            } else {
                timeRemaining--;
                const m = Math.floor(timeRemaining / 60);
                const s = timeRemaining % 60;
                if (timeDisplay) timeDisplay.innerText = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }

    // --- FUNGSI CEK PROGRESS & SUBMIT ---
    window.checkCompletion = function () {
        if (isStudyMode) return;
        const form = document.getElementById('quizForm');
        if (!form) return;

        const answered = form.querySelectorAll('input[type="radio"]:checked').length;
        const total = selectedQuestions.length;
        const percent = Math.round((answered / total) * 100);

        if (document.getElementById('progressBar')) document.getElementById('progressBar').style.width = percent + '%';
        if (document.getElementById('progress-text')) document.getElementById('progress-text').innerText = percent + '%';

        if (answered === total) {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = "Kirim Jawaban";
            }
        } else {
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerText = `Selesaikan ${total - answered} lagi...`;
            }
        }
    };

    if (submitBtn) {
        submitBtn.addEventListener('click', function () {
            if (confirm("Yakin ingin mengirim jawaban?")) finishQuiz(false, "Selesai Normal");
        });
    }

    // --- FUNGSI SELESAI UJIAN ---
    // --- FUNGSI SELESAI UJIAN ---
    function finishQuiz(force, reason) {
        isQuizActive = false;
        clearInterval(timerInterval);

        let score = 0;
        const form = document.getElementById('quizForm');

        selectedQuestions.forEach(data => {
            const uniqueName = `q_${data.id}`;
            const val = form.elements[uniqueName]?.value;
            const card = document.getElementById(data.id);

            if (card) {
                const explanationBox = card.querySelector('.explanation-box');
                if (explanationBox) explanationBox.style.display = 'block';

                const inputs = card.querySelectorAll('input');
                inputs.forEach(i => i.disabled = true);

                const feedbackDiv = card.querySelector('.feedback');
                if (val === data.correctAnswer) {
                    score++;
                    feedbackDiv.innerHTML = '<span style="color:green; font-weight:bold;">✓ Benar</span>';
                } else {
                    feedbackDiv.innerHTML = `<span style="color:red; font-weight:bold;">✗ Salah.</span> <span style="color:#555;">Kunci: ${data.correctAnswer}</span>`;
                }
            }
        });

        const finalScore = Math.round((score / selectedQuestions.length) * 100);

        sendResultToServer(studentName, finalScore, reason);
        showModernResult(studentName, finalScore, reason);

        // UI Updates
        if (submitBtn) submitBtn.style.display = 'none';

        // Buat Tombol Ulangi di Bawah (Panggil handleReload biar mulus)
        let existingBtnRepeat = document.getElementById('btnRepeatBottom');
        if (!existingBtnRepeat) {
            const btnRepeatBottom = document.createElement('button');
            btnRepeatBottom.id = 'btnRepeatBottom';
            btnRepeatBottom.innerText = '🔄 Ulangi Kuis';
            btnRepeatBottom.style = "background-color: #f59e0b; color: white; padding: 15px; width: 100%; border: none; border-radius: 8px; font-size: 1.1em; cursor: pointer; margin-top: 30px; font-weight: bold; display: block;";

            // PENTING: Pakai handleReload(), bukan location.reload() langsung
            btnRepeatBottom.addEventListener('click', function () {
                window.handleReload();
            });

            const container = document.getElementById('quizInterface');
            container.appendChild(btnRepeatBottom);
        }
    }
    // --- FUNGSI KIRIM DATA (Fetch ke URL API Bapak) ---
    function sendResultToServer(nama, nilai, status) {
        if (submitBtn) {
            submitBtn.innerText = "Mengirim...";
            submitBtn.disabled = true;
        }

        const formData = new FormData();
        formData.append('nama', nama);
        formData.append('nilai', nilai);
        formData.append('status', status);
        formData.append('waktu_selesai', new Date().toLocaleString());

        fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            body: formData,
            mode: 'no-cors' // Penting untuk URL exec Google Script
        })
            .then(() => {
                console.log("Data berhasil dikirim ke server (no-cors).");
            })
            .catch(error => {
                console.error('Error kirim data:', error);
            });
    }

    // --- UTILS ---
    function openFullscreen() {
        const elem = document.documentElement;
        if (elem.requestFullscreen) elem.requestFullscreen().catch(() => { });
    }

    document.addEventListener('contextmenu', event => event.preventDefault());

    // ==========================================
    // 🎨 FITUR TAMBAHAN: MODERN RESULT UI (Final & Smooth)
    // ==========================================

    // 1. Suntikkan CSS Modern
    const style = document.createElement('style');
    style.innerHTML = `
        .result-overlay {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(5px);
            display: flex; justify-content: center; align-items: center;
            z-index: 10000; opacity: 0; visibility: hidden; 
            transition: opacity 0.3s ease, visibility 0.3s ease; /* Transisi Halus */
        }
        /* Class untuk memunculkan overlay */
        .result-overlay.active {
            opacity: 1; visibility: visible;
        }

        .result-card {
            background: #ffffff; width: 90%; max-width: 400px;
            padding: 30px; border-radius: 20px;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
            text-align: center; font-family: sans-serif;
            transform: translateY(20px); transition: transform 0.4s ease;
        }
        .result-overlay.active .result-card {
            transform: translateY(0);
        }

        .result-score-circle {
            width: 120px; height: 120px; margin: 0 auto 20px;
            border-radius: 50%; display: flex; flex-direction: column;
            justify-content: center; align-items: center;
            position: relative;
        }
        .result-score-circle::before {
            content: ''; position: absolute; width: 100px; height: 100px;
            background: white; border-radius: 50%;
        }
        .score-number { position: relative; font-size: 2.5rem; font-weight: 800; color: #1e293b; z-index: 2; }
        .score-label { position: relative; font-size: 0.8rem; color: #64748b; z-index: 2; margin-top: -5px; }
        
        .result-details { text-align: left; background: #f1f5f9; padding: 15px; border-radius: 10px; margin-bottom: 20px; }
        .detail-row { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 0.9rem; }
        .detail-row span:last-child { font-weight: bold; }

        .btn-group { display: flex; gap: 10px; flex-direction: column; }
        
        .btn-modern-repeat {
            background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%);
            color: white; border: none; padding: 12px;
            font-size: 1rem; border-radius: 10px; cursor: pointer;
            width: 100%; font-weight: bold;
        }
        
        .btn-secondary {
            background: #e2e8f0; color: #334155; border: none; padding: 12px;
            font-size: 1rem; border-radius: 10px; cursor: pointer;
            width: 100%; font-weight: bold;
        }
        .btn-secondary:hover { background: #cbd5e1; }
        .emoji-result { font-size: 3rem; margin-bottom: 10px; display: block; }
    `;
    document.head.appendChild(style);

    // 2. Fungsi Menampilkan Modal
    function showModernResult(nama, nilai, status) {
        let color = '#ef4444';
        let emoji = '😢';
        let pesan = 'Jangan menyerah!';

        if (nilai >= 90) { color = '#22c55e'; emoji = '🏆'; pesan = 'Luar Biasa!'; }
        else if (nilai >= 75) { color = '#3b82f6'; emoji = '🎉'; pesan = 'Kerja Bagus!'; }
        else if (nilai >= 60) { color = '#f59e0b'; emoji = '🙂'; pesan = 'Cukup Baik'; }

        const overlay = document.createElement('div');
        overlay.className = 'result-overlay';
        overlay.id = 'resultModal';

        overlay.innerHTML = `
            <div class="result-card">
                <div class="emoji-result">${emoji}</div>
                <h2 style="margin:0 0 5px 0; color:#333;">${pesan}</h2>
                <p style="margin:0 0 20px 0; color:#666;">${status}</p>
                
                <div class="result-score-circle" style="background: conic-gradient(${color} ${nilai}%, #e2e8f0 0);">
                    <div class="score-number">${nilai}</div>
                    <div class="score-label">Skor Akhir</div>
                </div>

                <div class="result-details">
                    <div class="detail-row"><span>Nama:</span> <span>${nama}</span></div>
                    <div class="detail-row"><span>Waktu:</span> <span>${new Date().toLocaleTimeString()}</span></div>
                </div>

                <div class="btn-group">
                    <button class="btn-secondary" onclick="closeModalAndReview()">
                        🔍 Lihat Pembahasan
                    </button>
                    
                    <button class="btn-modern-repeat" onclick="handleReload()">
                        🔄 Ulangi Kuis
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        // Sedikit delay biar animasi CSS jalan
        setTimeout(() => {
            overlay.classList.add('active');
        }, 10);
    }

    // Fungsi menutup modal untuk review
    window.closeModalAndReview = function () {
        const modal = document.getElementById('resultModal');
        if (modal) {
            modal.classList.remove('active'); // Fade out
            setTimeout(() => {
                modal.remove(); // Hapus dari DOM setelah animasi selesai
            }, 300);
        }
        window.scrollBy({ top: 100, behavior: 'smooth' });
    }

    // --- FUNGSI RELOAD MULUS (Anti Kedip) ---
    window.handleReload = function () {
        const modal = document.getElementById('resultModal');
        const btn = event.target;

        // Ubah teks tombol biar user tau sedang proses
        if (btn) btn.innerText = "Memuat...";

        // 1. Hilangkan overlay hitam pelan-pelan
        if (modal) {
            modal.classList.remove('active');
        }

        // 2. Tunggu 300ms (sesuai durasi transisi CSS) baru reload
        setTimeout(() => {
            location.reload();
        }, 300);
    }
});
