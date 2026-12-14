---
order: 5
title: "Cara Kerja Machine Learning"
description: "Alur end-to-end pipeline ML berbasis visi komputer: akuisisi, StandardScaler Z-Score, ekstraksi HOG/HSV & MediaPipe, SVM (C=4.0), Joblib, serta threshold 0,55 & debouncing."
youtubeId: "i_LwzRVP7bg"
readTime: "9 menit baca"
quiz:
  - question: "Apa tujuan utama penerapan StandardScaler (Standardisasi Skor-Z) pada tahap pra-pemrosesan data?"
    options:
      - "Mengubah resolusi kamera menjadi 960×540 piksel"
      - "Menggeser rerata distribusi fitur menjadi nol dan simpangan baku menjadi satu agar fitur bernilai dominan tidak mengaburkan konvergensi model"
      - "Mengonversi berkas model menjadi format .joblib"
      - "Menghapus fitur HOG dan HSV dari vektor gabungan"
    correctIndex: 1
    explanation: "StandardScaler menyamakan skala seluruh dimensi atribut masukan (rerata 0, simpangan baku 1) sehingga setiap fitur berkontribusi setara saat pelatihan."
  - question: "Pada tahap pelatihan SVM dengan kernel RBF, apa fungsi kalibrasi probabilitas Platt Scaling?"
    options:
      - "Menggabungkan fitur HOG, HSV, dan landmark MediaPipe"
      - "Menghasilkan estimasi probabilitas posterior kontinu dengan menyesuaikan fungsi sigmoid logistik pada skor jarak margin SVM"
      - "Meredam flickering video dengan jendela temporal"
      - "Membagi dataset menjadi data latih dan uji"
    correctIndex: 1
    explanation: "Platt Scaling mengubah skor jarak margin SVM yang bersifat diskret menjadi estimasi probabilitas posterior kontinu sehingga dapat disaring dengan ambang batas (threshold)."
  - question: "Bagaimana kombinasi Confidence Threshold 0,55 dan Mekanisme Debouncing Temporal menjaga stabilitas inferensi waktu nyata?"
    options:
      - "Threshold 0,55 mengabaikan prediksi ambigu, sedangkan debouncing memverifikasi konsistensi kelas melintasi beberapa frame berurutan"
      - "Keduanya melatih ulang model SVM pada setiap frame video"
      - "Threshold 0,55 menaikkan parameter penalti C menjadi tak hingga"
      - "Debouncing menghapus objek StandardScaler dari berkas Joblib"
    correctIndex: 0
    explanation: "Penyaringan ambang keyakinan >= 0,55 menolak prediksi yang ragu-ragu, lalu debouncing memastikan kelas yang sama terdeteksi stabil selama jendela temporal tertentu untuk mencegah flickering."
---

**Ditulis oleh:** Junio El Rhavie, Kharina Khazaina Rahma, Mutiara Sekar Kinasih, Muhammad Aldo Feriansyah, Fachrian Rizkyansyah Putra  
*Program Studi Informatika, Universitas Islam Indonesia, Yogyakarta, Indonesia*

## Pendahuluan

Pembelajaran mesin (machine learning) merupakan cabang kecerdasan artifisial yang menitikberatkan pada perancangan algoritma yang mampu mengenali pola, mengekstrak generalisasi dari data empiris, serta membuat keputusan prediktif tanpa diinstruksikan secara eksplisit per aturan komputasi statis. Di era otomatisasi visual, machine learning berfungsi sebagai jembatan penting dalam mentransformasikan data sensorik mentah berupa deret matriks piksel menjadi keluaran informasi semantik berbobot tinggi.

Keberhasilan implementasi model pembelajaran mesin tidak hanya bertumpu pada arsitektur pengklasifikasi, melainkan ditentukan secara menyeluruh oleh rantai pemrosesan yang sistematis. Pipeline ujung-ke-ujung (end-to-end pipeline) memastikan integritas data terjaga, representasi fitur teroptimasi secara matematis, serta penurunan bias selama pelatihan dapat dicapai sebelum model dideploy ke lingkungan operasional langsung. Pembahasan ini menguraikan tahapan komprehensif alur kerja machine learning berbasis visi komputer, mulai dari tahapan akuisisi hingga penanganan stabilitas inferensi waktu nyata.

## Pipeline Pembelajaran Mesin

Alur kerja machine learning berbasis citra dan spasial melibatkan rangkaian prosedur modular yang saling bergantung. Setiap modul memikul peran komputasi khusus untuk meminimalkan kehilangan sinyal esensial dan menekan derau (noise).

| Tahap Pipeline | Masukan Primer | Operasi Utama | Luaran Representasi |
| :---- | :---- | :---- | :---- |
| Akuisisi & Penyiapan | Umpan Kamera / Sensor | Sampling, anotasi label ground-truth | Pasangan citra mentah dan anotasi |
| Pra-pemrosesan Data | Citra Digital RGB | Reduksi dimensi warna, normalisasi z-score | Matriks skala seragam terpusat |
| Ekstraksi Fitur | Citra Terfilter / Matriks | HOG, histogram HSV, landmark spasial | Vektor fitur terpadu berdimensi N |
| Pelatihan Model | Vektor Gabungan Latih | Formulasi margin SVM, penalaan C=4.0 RBF | Matriks bobot dan vektor pendukung |
| Serialisasi Model | Struktur Memori Model | Serialisasi objek biner terkompresi | Berkas terkompilasi (.joblib / .pkl) |
| Inferensi Operasional | Aliran Frame Kontinu | Estimasi probabilitas, ambang batas, debouncing | Prediksi stabil bebas getaran sinyal |

## **1\. Akuisisi dan Penyiapan Data**

Tahap fondasi diawali dengan pengumpulan data terdistribusi secara seimbang antar kelas sasaran. Melalui instrumen sensor optik atau pustaka OpenCV, setiap bingkai visual ditangkap dalam format array multidimensi. Setiap instans data diberikan anotasi kelas secara akurat, disertai pemeriksaan integritas untuk mengeliminasi sampel rusak atau artefak ekstrem yang berpotensi menghasilkan varians sampling tinggi.

## **2\. Pra-pemrosesan dan Normalisasi Data**

Citra masukan mentah memiliki rentang dinamis piksel yang sangat bervariasi bergantung pada intensitas pencahayaan lingkungan. Tahap ini menjalankan penyesuaian resolusi spasial dan pembersihan derau awal:

* Penyesuaian Geometri: Menyeragamkan dimensi piksel setiap sampel citra masukan.  
* Konversi Ruang Warna: Menghasilkan kanal monokromatik (grayscale) untuk analisis struktur serta kanal warna terspesialisasi untuk analisis kromatik.  
* Standardisasi Skor-Z: Untuk mencegah fitur dengan rentang nilai dominan mengaburkan konvergensi pengklasifikasi, diterapkan StandardScaler. Transformasi ini menggeser rerata distribusi fitur menjadi nol dan mengatur simpangan baku menjadi satu. Melalui perhitungan selisih nilai terhadap nilai rata-rata dibagi standar deviasi populasi, seluruh dimensi atribut masukan memiliki kontribusi pembobotan yang setara.

## **3\. Ekstraksi Fitur Representatif**

Menginput seluruh piksel mentah ke dalam model non-dalam (non-deep) menimbulkan beban dimensi yang masif serta kerentanan terhadap derau latar belakang. Oleh sebab itu, teknik rekayasa fitur bertingkat diterapkan:

* Histogram of Oriented Gradients (HOG): Menghitung distribusi magnitudo dan orientasi gradien tepi pada patch citra lokal. HOG sangat efektif dalam merepresentasikan bentuk dan kontur siluet objek secara invariant terhadap pergeseran pencahayaan seragam.  
* Deskriptor Warna HSV: Mengkuantisasi sebaran nilai Hue, Saturation, dan Value dalam bentuk histogram guna menangkap karakteristik spektral objek secara terisolasi dari variasi intensitas cahaya.  
* Landmark Spasial MediaPipe: Mengekstrak titik-titik koordinat topologi biologis, seperti sendi rangka tangan atau kontur wajah. Ekstraksi ini memproyeksikan struktur fisik objek menjadi susunan titik tiga dimensi yang presisi dan ringan secara komputasi.  
* Penyatuan Vektor (Vector Concatenation): Fitur bentuk struktural HOG, distribusi spektral HSV, dan koordinat landmark digabungkan ke dalam satu vektor representasi berdimensi terpadu sebelum dialirkan ke tahap inferensi klasifikasi.

## **4\. Pelatihan Model dan Optimasi Margin SVM**

Setelah ruang fitur terbentuk, tahap pemodelan dijalankan menggunakan algoritma Support Vector Machine (SVM). Model ini bertujuan membentuk hiperbidang pemisah (separating hyperplane) yang memaksimalkan jarak margin antara kelas-kelas data di ruang multidimensi.

* Formulasi Margin Non-linear: Menghadapi pola data yang tidak dapat dipisahkan secara linier pada ruang aslinya, SVM memanfaatkan fungsi kernel Radial Basis Function (RBF). Trik kernel ini memproyeksikan fitur masukan secara implisit ke ruang berdimensi lebih tinggi tanpa perlu menghitung koordinat spasial barunya secara eksplisit.  
* Penalaan Parameter Penalti (C \= 4.0): Parameter keteraturan C mengontrol trade-off antara pelebaran margin dan penalti kesalahan klasifikasi data latih. Penentuan nilai C \= 4.0 memberikan bobot penalti yang cukup tegas terhadap pelanggaran margin, mendorong pembentukan batas keputusan yang ketat dan akurat tanpa terjebak pada kondisi overfitting ekstrem.  
* Kalibrasi Probabilitas Platt Scaling: Untuk menghasilkan estimasi probabilitas posterior yang kontinu dan bukan sekadar keputusan biner diskret, metode penskalaan Platt digunakan dengan menyesuaikan fungsi sigmoid logistik pada skor jarak margin SVM.

## **5\. Serialisasi Model**

Setelah proses pelatihan menghasilkan vektor pendukung (support vectors) dan bobot optimal, seluruh artefak komputasi dibekukan. Melalui pustaka seperti scikit-learn, parameter model bersama objek normalisasi (StandardScaler) diserialisasikan ke format penyimpanan biner seperti Joblib. Proses ini menjamin bahwa seluruh transformasi statistik yang dipelajari selama pelatihan dapat direproduksi secara identik saat fase operasional tanpa memerlukan kalkulasi ulang dari data awal.

## **6\. Inferensi Waktu Nyata dan Stabilitas Keluaran**

Model yang telah diserialisasi kemudian dimuat kembali ke alur inferensi dinamis untuk memproses umpan video langsung (frame-by-frame):

* Penyaringan Ambang Keyakinan (Confidence Threshold 0,55): Setiap frame masukan diolah untuk mengekstrak vektor fitur, distandardisasi, lalu diprediksi probabilitas kelasnya. Hanya prediksi dengan skor keyakinan sama dengan atau melebihi 0,55 yang diproses ke tahap verifikasi berikutnya; prediksi di bawah batas ini dianggap ambigu dan diabaikan untuk menghindari positif palsu.  
* Mekanisme Debouncing Temporal: Umpan video rentan terhadap getaran transien (flickering) akibat fluktuasi pencahayaan sesaat atau bayangan gerakan. Algoritma debouncing memverifikasi konsistensi prediksi melintasi sejumlah frame berurutan tertentu. Model hanya mengonfirmasi pembaruan status keluaran apabila kelas yang sama terdeteksi stabil dalam jendela temporal yang telah ditentukan, memastikan interaksi sistem berjalan halus dan andal.

## Kesimpulan

Machine learning modern merupakan kesatuan sistem rekayasa perangkat lunak dan komputasi matematis yang terstruktur rapi. Tahapan transformasi data, normalisasi berbasis skor-z, ekstraksi fitur komplementer (HOG, HSV, dan landmark geometris), serta formulasi margin optimal via SVM kernel RBF adalah rantai kerja yang saling mengunci. Melalui serialisasi model yang disiplin, integrasi ambang keyakinan minimum 0,55, dan stabilisasi debouncing temporal, sistem mampu menyajikan performa inferensi waktu nyata yang akurat, tangguh terhadap derau visual, serta berkinerja tinggi dalam kondisi operasional nyata.

## Daftar Pustaka

Boser, B. E., Guyon, I. M., & Vapnik, V. N. (1992). A training algorithm for optimal margin classifiers. *Proceedings of the Fifth Annual Workshop on Computational Learning Theory*, 144–152.

Bradski, G. (2000). The OpenCV Library. *Dr. Dobb's Journal of Software Tools*, 25(11), 120–125.

Cortes, C., & Vapnik, V. (1995). Support-vector networks. *Machine Learning*, 20(3), 273–297.

Dalal, N., & Triggs, B. (2005). Histograms of oriented gradients for human detection. *IEEE Computer Society Conference on Computer Vision and Pattern Recognition (CVPR'05)*, 1, 886–893.

Pedregosa, F., Varoquaux, G., Gramfort, A., Michel, V., Thirion, B., Grisel, O., Blondel, M., Prettenhofer, P., Weiss, R., Dubourg, V., Vanderplas, J., Passos, A., Cournapeau, D., Brucher, M., Perrot, M., & Duchesnay, E. (2011). Scikit-learn: Machine learning in Python. Journal of Machine Learning Research, 12, 2825–2830.

Platt, J. (1999). Probabilistic outputs for support vector machines and comparisons to regularized likelihood methods. *Advances in Large Margin Classifiers*, 10(3), 61–74.

Shalev-Shwartz, S., & Ben-David, S. (2014). *Understanding Machine Learning: From Theory to Algorithms*. Cambridge University Press.