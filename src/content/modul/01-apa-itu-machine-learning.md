---
order: 1
title: "Apa itu Machine Learning?"
description: "Tinjauan historis Arthur Samuel (1959), kerangka formal Tom M. Mitchell (T-P-E), pergeseran paradigma Software 1.0 ke 2.0, hingga Empirical Risk Minimization."
youtubeId: "ukzFI9rgwfU"
readTime: "8 menit baca"
quiz:
  - question: "Pada contoh kasus Deteksi Surel Spam dalam kerangka Tom M. Mitchell (T-P-E), yang merupakan komponen Experience (E) adalah..."
    options:
      - "Mengklasifikasikan surel masuk sebagai spam atau bukan spam"
      - "Basis data surel masa lalu beserta label status spam dari pengguna"
      - "Tingkat akurasi atau persentase surel yang diklasifikasikan dengan tepat"
      - "Penulisan aturan if-else manual oleh pemrogram"
    correctIndex: 1
    explanation: "Sesuai tabel kerangka T-P-E, basis data surel masa lalu beserta labelnya adalah Experience (E), klasifikasi surel adalah Task (T), dan tingkat akurasi adalah Performance (P)."
  - question: "Mengapa pendekatan Software 1.0 kurang efektif untuk domain persepsi alami seperti pengenalan wajah atau diagnosis medis dibanding Software 2.0?"
    options:
      - "Karena Software 1.0 hanya dapat berjalan pada sistem tanpa basis data"
      - "Karena aturan eksplisitnya terlalu kompleks untuk ditulis manual oleh manusia, sedangkan Software 2.0 mempelajari bobot model otomatis dari data"
      - "Karena Software 2.0 tidak memerlukan data representatif maupun contoh keluaran"
      - "Karena Software 1.0 tidak memiliki logika bisnis prosedural"
    correctIndex: 1
    explanation: "Software 1.0 mengandalkan aturan eksplisit yang efektif untuk sistem deterministik, tetapi gagal pada persepsi alami. Software 2.0 mengoptimasi parameter model langsung dari data dan keluaran yang diharapkan."
  - question: "Dalam prinsip Empirical Risk Minimization (ERM), apa tujuan utama penambahan teknik regularisasi pada fungsi optimasi?"
    options:
      - "Membuat model menghafal derau (noise) agar risiko empiris selalu nol"
      - "Membatasi kompleksitas ruang hipotesis dan menjaga keseimbangan bias-variansi untuk mencegah overfitting"
      - "Menyederhanakan model secara ekstrem hingga mengalami underfitting"
      - "Menghitung distribusi probabilitas populasi data secara sempurna tanpa sampel"
    correctIndex: 1
    explanation: "Regularisasi menambahkan penalti kompleksitas model ke dalam optimasi ERM agar model tidak menghafal noise (overfitting) dan mempertahankan kemampuan generalisasi yang tinggi pada data baru."
---

**Ditulis oleh:** Junio El Rhavie, Kharina Khazaina Rahma, Mutiara Sekar Kinasih, Muhammad Aldo Feriansyah, Fachrian Rizkyansyah Putra  
*Program Studi Informatika, Universitas Islam Indonesia, Yogyakarta, Indonesia*

## Pendahuluan

Perkembangan teknologi komputasi modern telah melahirkan transformasi mendasar dalam cara sistem perangkat lunak menyelesaikan persoalan. Di pusat transformasi tersebut terdapat Machine Learning (ML) atau pembelajaran mesin, sebuah subbidang kecerdasan buatan yang berfokus pada perancangan algoritma dengan kemampuan belajar dari pengalaman secara mandiri. Berbeda dengan pendekatan komputasi konvensional yang mengandalkan aturan eksplisit yang ditulis manual oleh pemrogram, machine learning memungkinkan komputer untuk mengekstraksi struktur tersembunyi, mendeteksi pola kompleks, serta membuat prediksi akurat langsung dari data historis.

Pemahaman yang mendalam terhadap machine learning menuntut tinjauan dari berbagai sudut pandang: perspektif historis awal kelahirannya, formalisasi matematis atas proses pembelajarannya, pergeseran arsitektur rekayasa perangkat lunak, hingga teori dasar pembelajaran statistik yang menjamin kapasitas generalisasi model.

## Definisi secara Histori menurut Arthur Samuel (1959)

Konsep dasar pembelajaran mesin pertama kali diperkenalkan secara eksplisit oleh Arthur Samuel pada tahun 1959. Melalui eksperimennya dalam mengembangkan program komputer permainan dam (*checkers*), Samuel mendefinisikan machine learning sebagai:

> *Bidang studi yang memberi komputer kemampuan untuk belajar tanpa diprogram secara eksplisit.*

Samuel mengidentifikasi kelemahan mendasar dalam pemrograman konvensional: jika setiap langkah dan kemungkinan dalam sebuah masalah rumit harus ditulis secara manual, manusia akan segera mencapai batas kapasitas kognitifnya. Melalui program permainan dam tersebut, Samuel membuktikan bahwa komputer dapat mengevaluasi posisi papan permainan, memperbarui bobot nilai pada parameter evaluasi berdasarkan hasil menang atau kalah, dan secara bertahap memainkan permainan dengan tingkat kemahiran yang melampaui kemampuan pembuat programnya sendiri.

## Kerangka Formal ML menurut Tom M. Mitchell (T-P-E)

Untuk memperjelas batasan ilmiah dari machine learning, Tom M. Mitchell pada tahun 1997 merumuskan definisi operasional yang presisi secara matematis dan rekayasa. Mitchell merumuskan pembelajaran mesin melalui relasi tiga serangkai yang terdiri atas Tugas (*Task*, $T$), Kinerja (*Performance*, $P$), dan Pengalaman (*Experience*, $E$):

> *"Sebuah program komputer dikatakan belajar dari Pengalaman $E$ sehubungan dengan kelas Tugas $T$ dan ukuran Kinerja $P$, jika kinerjanya pada tugas-tugas dalam $T$, sebagaimana diukur oleh $P$, meningkat seiring bertambahnya Pengalaman $E$."*

Kerangka kerja T-P-E ini menjadi standar *de facto* untuk mendefinisikan dan memvalidasi permasalahan machine learning secara sistematis.

| Elemen Kerangka | Definisi Operasional | Contoh Kasus: Deteksi Surel Spam | Contoh Kasus: Mobil Otonom |
| :--- | :--- | :--- | :--- |
| Task ($T$) | Tugas spesifik atau persoalan yang harus diselesaikan oleh algoritma. | Mengklasifikasikan surel masuk sebagai spam atau bukan spam. | Mengemudikan kendaraan dan menavigasi rute secara aman di jalan raya. |
| Performance ($P$) | Metrik kuantitatif yang digunakan untuk mengukur keberhasilan penyelesaian tugas. | Tingkat akurasi atau persentase surel yang diklasifikasikan dengan tepat. | Jarak rata-rata yang ditempuh tanpa intervensi manual pengemudi manusia. |
| Experience ($E$) | Data historis atau interaksi lingkungan yang menjadi dasar pembelajaran sistem. | Basis data surel masa lalu beserta label status spam dari pengguna. | Rekaman video sensor, data kemudi, dan telemetri perjalanan sebelumnya. |

## Pergeseran Paradigma: Software 1.0 ke Pendekatan Berbasis Data

Munculnya machine learning mendorong pergeseran paradigma komputasi yang sering dianalogikan sebagai transisi dari Software 1.0 menuju Software 2.0.

- **Software 1.0 (Pendekatan Klasik Berbasis Aturan):** Pada pendekatan ini, manusia bertindak sebagai penerjemah domain masalah. Pemrogram menerima masukan berupa data dan instruksi/logika bisnis eksplisit (*rules*), kemudian menyusun baris kode prosedural menggunakan bahasa pemrograman untuk menghasilkan keluaran. Paradigma ini sangat efektif untuk sistem deterministik seperti akuntansi atau basis data relasional, namun gagal total ketika dihadapkan pada domain persepsi alami manusia seperti pengenalan wajah, penerjemahan bahasa, atau diagnosis medis.
- **Pendekatan Berbasis Data (Software 2.0 / Machine Learning):** Paradigma ini membalik alur rekayasa. Manusia tidak lagi menulis aturan secara eksplisit. Masukan bagi sistem adalah data representatif beserta contoh keluaran yang diharapkan. Algoritma pembelajaran kemudian melakukan optimasi parameter untuk secara otomatis menemukan relasi dan aturan implisit yang menghubungkan masukan ke keluaran. Program akhir yang dieksekusi merupakan representasi bobot model yang dihasilkan oleh proses pembelajaran.

## Landasan Pembelajaran Statistik: Empirical Risk Minimization

Secara fondasi statistik, machine learning bertujuan mencari sebuah fungsi pemetaan hipotesis dari ruang masukan ke ruang keluaran yang memiliki tingkat galat (*error*) sekecil mungkin.

Dalam skenario dunia nyata, distribusi probabilitas gabungan yang sebenarnya dari populasi data tidak pernah diketahui secara sempurna. Oleh karena itu, kita tidak dapat meminimalkan risiko sebenarnya (*True Risk* atau *Generalization Error*) secara langsung. Untuk mengatasi keterbatasan ini, teori pembelajaran statistik menggunakan prinsip Minimisasi Risiko Empiris (*Empirical Risk Minimization* atau ERM).

Prinsip ERM bekerja dengan cara menghitung rata-rata nilai fungsi kerugian (*loss function*) pada sekumpulan sampel data latih yang tersedia. Algoritma pembelajaran kemudian mencari parameter fungsi yang meminimalkan total kerugian empiris tersebut.

Namun demikian, keberhasilan meminimalkan kerugian pada data latih tidak selalu menjamin keberhasilan model pada data baru yang belum pernah dilihat. Tantangan kritis yang dihadapi dalam ERM adalah:

- **Overfitting:** Situasi di mana model terlalu menghafal derau (*noise*) dan pola spesifik pada data latih, sehingga nilai risiko empiris mendekati nol, namun nilai risiko sebenarnya sangat tinggi pada data pengujian.
- **Underfitting:** Situasi di mana model terlalu sederhana sehingga tidak mampu menangkap struktur pola yang mendasari data latih maupun data baru.
- **Regularisasi:** Teknik penambahan penalti kompleksitas model ke dalam fungsi optimasi ERM untuk membatasi kapasitas ruang hipotesis, menjaga keseimbangan antara bias dan variansi, serta memastikan model mempertahankan kemampuan generalisasi yang tinggi.

## Kesimpulan

Machine learning merepresentasikan revolusi fundamental dalam paradigma rekayasa komputasi. Sebagaimana dirumuskan oleh Arthur Samuel dan diformalkan secara terukur oleh Tom M. Mitchell, inti dari machine learning adalah transformasi data dan pengalaman menjadi kapasitas analitis tanpa intervensi pemrograman aturan manual. Melalui peralihan dari pendekatan Software 1.0 ke sistem berbasis data yang berlandaskan pada teori statistik Minimisasi Risiko Empiris, machine learning menjadi instrumen esensial dalam memecahkan berbagai persoalan kompleks berskala besar yang sebelumnya mustahil dipecahkan oleh instruksi deterministik kaku.

## Referensi

- Jordan, M. I., & Mitchell, T. M. (2015). Machine learning: Trends, perspectives, and prospects. *Science*, 349(6245), 255–260.
- Mitchell, T. M. (1997). *Machine Learning*. New York: McGraw-Hill.
- Samuel, A. L. (1959). Some studies in machine learning using the game of checkers. *IBM Journal of Research and Development*, 3(3), 210–229.
- Shalev-Shwartz, S., & Ben-David, S. (2014). *Understanding Machine Learning: From Theory to Algorithms*. Cambridge: Cambridge University Press.
