---
order: 6
title: "Keunggulan dan Tantangan ML"
description: "Analisis keunggulan arsitektur hibrida (CPU 29–165 ms, on-device privacy) serta tantangan empiris: class collapse, kebocoran data temporal, batas FPS kamera, dan etika."
youtubeId: "7eh4d6sabA0"
readTime: "8 menit baca"
quiz:
  - question: "Dalam eksperimen dengan dimensi fitur $d = 4.612$ dan sampel latih $m = 100$ per kelas, mengapa akurasi validasi turun dari 78,43% menjadi 50,00% (class collapse) saat latar berubah?"
    options:
      - "Karena kamera web beroperasi pada 30 FPS"
      - "Karena ketimpangan dimensi fitur terhadap sampel latih memicu background overfitting (model mengorelasikan artefak latar belakang, bukan objek utama)"
      - "Karena model dilatih di GPU berdaya tinggi"
      - "Karena sistem menggunakan StratifiedGroupKFold"
    correctIndex: 1
    explanation: "Ketimpangan ekstrem antara dimensi fitur (d=4.612) dan jumlah sampel (m=100) menyebabkan kutukan dimensionalitas dan background overfitting sehingga model gagal generalisasi saat latar berubah."
  - question: "Mengapa validasi silang acak pada tingkat bingkai (frame-level k-fold) berbahaya untuk data video berkelanjutan?"
    options:
      - "Menimbulkan temporal data leakage karena bingkai bersebelahan (t dan t+1) memiliki autokorelasi tinggi sehingga akurasi tampak tinggi secara semu"
      - "Membuat ukuran berkas Joblib menjadi nol byte"
      - "Menghentikan aliran kamera OpenCV secara permanen"
      - "Menurunkan resolusi gambar secara otomatis"
    correctIndex: 0
    explanation: "Bingkai video berdekatan sangat mirip; memisahkannya secara acak menyebabkan kebocoran data temporal. Solusinya adalah partisi berbasis sesi atau StratifiedGroupKFold."
  - question: "Terkait batasan etika analisis ekspresi wajah, bagaimana seharusnya klaim fungsional sistem ML diposisikan?"
    options:
      - "Sebagai pembaca pikiran dan emosi psikologis internal yang mutlak akurat"
      - "Sebagai pendeteksi deskriptif morfologi wajah visual, bukan instrumen inferensi status emosional atau psikologis subjektif"
      - "Sebagai pengganti diagnosis psikiater klinis secara penuh"
      - "Sebagai sistem yang tidak dipengaruhi konteks sosial maupun budaya"
    correctIndex: 1
    explanation: "Gerakan otot wajah dipengaruhi konteks sosial dan budaya, sehingga sistem ML harus dibatasi sebagai pendeteksi morfologi visual, bukan penentu emosi internal manusia."
---

**Ditulis oleh:** Junio El Rhavie, Kharina Khazaina Rahma, Mutiara Sekar Kinasih, Muhammad Aldo Feriansyah, Fachrian Rizkyansyah Putra  
*Program Studi Informatika, Universitas Islam Indonesia, Yogyakarta, Indonesia*

## Pendahuluan

Machine Learning (ML) telah berevolusi menjadi instrumen esensial dalam analisis komputasional modern. Paradigma ini memungkinkan sistem mengekstraksi keteraturan statistik dan pola matematis secara otomatis tanpa memerlukan rekayasa aturan prosedural berbasis kondisi eksplisit secara menyeluruh (Jordan dan Mitchell 2015). Di berbagai ranah aplikasi mutakhir—khususnya sistem penglihatan komputer interaktif—timbul kebutuhan operasional yang saling bertolak belakang: kebutuhan inferensi instan dengan konsumsi daya minimal di satu sisi, dan tuntutan akurasi generalisasi yang stabil di sisi lain.

Untuk menjawab kebutuhan tersebut, paradigma hibrida yang menggabungkan representasi fitur berbasis model dasar prapelatihan dengan pengklasifikasi ML konvensional kian sering diadopsi. Terlepas dari keunggulan efisiensi operasional yang ditawarkannya, perancangan sistem berbasis pembelajaran mesin secara inheren dihadapkan pada keterbatasan teknis dan metodologis yang nyata (Shalev-Shwartz dan Ben-David 2014; Sarker 2021). Dokumen ini menguraikan secara analitis keunggulan arsitektural pendekatan hibrida, mengkaji anomali empiris akibat ketimpangan rasio data, menyoroti isu kebocoran data temporal, serta mengidentifikasi batasan perangkat keras fisik dan dimensi etika dalam analisis ekspresi manusia.

## **Keunggulan Machine Learning dan Pendekatan Hibrida**

Integrasi antara model ekstraksi representasi fitur berbasis pembelajaran mendalam (deep learning) dan pengklasifikasi terarah (supervised classifier) konvensional menghasilkan profil komputasi yang sangat efisien untuk implementasi pada perangkat komputasi tepi (edge computing) maupun peramban web (Carney et al. 2020).

Keunggulan teknis utama dari pendekatan hibrida ini meliputi:

* **Efisiensi Pelatihan Cepat:** Tahap pelatihan pengklasifikasi akhir di atas ruang fitur laten terbukti berlangsung dalam hitungan milidetik, yakni pada rentang 29 hingga 165 milidetik pada unit pemrosesan sentral (CPU) standar. Karakteristik ini menghilangkan dependensi mutlak terhadap akselerator grafis (GPU) berdaya tinggi untuk tahap penyesuaian model.  
* **Optimalisasi Memori Komputasional:** Dengan memisahkan beban ekstraksi representasi dari mekanisme klasifikasi, konsumsi memori utama (RAM) dan jejak penyimpanan model dapat diminimalkan secara drastis, memungkinkan eksekusi bersamaan dengan aplikasi lain secara mulus.  
* **Penjagaan Privasi Lokal (On-Device Privacy):** Pemrosesan sinyal mentah yang seluruhnya dituntaskan di sisi klien memastikan aliran data sensorik sensitif, seperti tangkapan kamera visual, tidak perlu ditransmisikan ke peladen komputasi awan. Hal ini meminimalkan risiko intersepsi jaringan dan mematuhi prinsip perlindungan data pribadi.  
* **Inferensi Real-Time:** Latensi prediksi yang sangat rendah menjamin pembaruan umpan balik visual atau audio tanpa jeda yang signifikan bagi pengguna akhir.

## **Tantangan Kritis yang Terbukti Secara Empiris**

Kendati memiliki keunggulan performa komputasional, perancangan dan evaluasi model Machine Learning menghadapi serangkaian kendala metodologis mendalam yang kerap menimbulkan degradasi keandalan di dunia nyata.

### **Underfitting vs Overfitting dan Ketimpangan Dimensi Fitur**

Keseimbangan antara kapasitas hipotesis model dan representasi empiris data latih adalah fondasi generalisasi (Shalev-Shwartz dan Ben-David 2014). Apabila model terlalu sederhana, terjadi underfitting di mana pola fundamental gagal ditangkap. Sebaliknya, saat kapasitas model terlalu tinggi atau dimensi fitur melampaui densitas sampel, risiko overfitting melonjak tajam.

Anomali empiris yang signifikan muncul ketika terjadi ketimpangan ekstrem antara jumlah fitur representasi dan jumlah sampel latih. Sebagai contoh, dalam eksperimen representasi transfer di mana ruang fitur memiliki dimensi d \= 4.612 sementara ukuran sampel latih hanya m \= 100 per kelas, model menghadapi fenomena kutukan dimensionalitas (*curse of dimensionality*):

| Parameter Eksperimen | Nilai / Kondisi | Implikasi Algoritmik |
| :---- | :---- | :---- |
| Dimensi Fitur (d) | 4.612 | Ruang representasi sangat renggang, rentan kolinearitas semu |
| Ukuran Sampel Latih (m) | 100 per kelas | Data tidak cukup padat untuk memetakan manifold klasifikasi secara stabil |
| Fenomena Kegagalan | *Background Overfitting* | Model mengorelasikan artefak latar belakang visual alih-alih fitur subjek utama |
| Dampak Akurasi Validasi | Penurunan dari 78,43% ke 50,00% | Terjadi *class collapse*; klasifikasi jatuh ke batas tebakan acak (*chance level*) |

Fenomena *class collapse* ini membuktikan bahwa metrik performa tinggi pada data latih dapat runtuh secara instan pada lingkungan uji jika model mempelajari fitur palsu (*spurious correlations*) yang berasal dari noise latar belakang alih-alih pola intrik sinyal target.

### **Kebocoran Data Temporal pada Rangkaian Video**

Tantangan evaluasi yang sering diabaikan dalam perancangan ML berbasis video interaktif adalah kebocoran data temporal (*temporal data leakage*). Bingkai-bingkai visual yang diekstraksi dari aliran video berkelanjutan memiliki autokorelasi serial yang sangat tinggi.

Jika skema validasi silang standar (seperti standard k-fold cross-validation) diterapkan secara acak pada tingkat bingkai (*frame-level*):

* Bingkai pada detik t masuk ke data latih, sementara bingkai pada detik t+1 masuk ke himpunan validasi.  
* Model menghasilkan skor akurasi yang melambung tinggi secara semu karena model hanya mengenali kemiripan temporal antar-bingkai yang bersebelahan, bukan mengekstraksi generalisasi semantik.  
* Untuk memitigasi anomali ini, evaluasi eksperimental wajib menerapkan partisi berbasis sesi atau kelompok subjek, seperti skema *session-aware evaluation* atau *StratifiedGroupKFold*, sehingga seluruh bingkai dari satu sesi perekaman atau individu tertentu diisolasi secara ketat pada satu partisi saja.

### **Keterbatasan Perangkat Keras dan Laju Bingkai Kamera**

Meskipun model komputasi dapat memproses inferensi dalam rentang milidetik, throughput keseluruhan sistem interaktif tetap dibatasi oleh spesifikasi fisik sensor input. Sebagian besar kamera web standar beroperasi pada rentang 15 hingga 30 frame per detik (FPS).

Keterbatasan fisik ini menimbulkan dua implikasi:

1. **Latensi Akuisisi:** Interval waktu antar-bingkai berkisar antara 33,3 hingga 66,7 milidetik, yang mendominasi total rantai latensi sistem terlepas dari seberapa cepat algoritma klasifikasi bekerja.  
2. **Motion Blur dan Ketidakpastian Ekstraksi:** Pergerakan transisional cepat dari pengguna sering menghasilkan artefak blur pada bingkai tertentu, yang secara signifikan mengubah nilai vektor fitur dan berisiko memicu fluktuasi prediksi instan yang tidak konsisten.

### **Batasan Etika: Ekspresi Wajah versus Emosi Internal**

Tantangan kritis dalam penerapan Machine Learning di ranah analisis ekspresi wajah adalah asumsi reduksionistis bahwa gerakan otot wajah visual berkorelasi linear satu-ke-satu dengan status afektif atau emosi internal manusia.

Konsensus ilmiah modern menegaskan bahwa:

* Konfigurasi wajah (seperti tersenyum atau mengerutkan dahi) sangat dipengaruhi oleh konteks sosial, konvensi budaya, adaptasi situasional, dan variasi kepribadian individu.  
* Menyamakan klasifikasi visual terhadap pergerakan wajah (misalnya gerakan unit aksi wajah) dengan penarikan kesimpulan psikologis mengenai emosi subjektif merupakan simplifikasi keliru yang berpotensi bias secara sistemis.  
* Implementasi sistem harus secara transparan membatasi klaim fungsionalnya hanya sebagai pendeteksi deskriptif morfologi wajah visual, bukan instrumen inferensi status psikologis atau emosional manusia.

## Kesimpulan

Pemanfaatan Machine Learning melalui arsitektur hibrida menghadirkan efisiensi komputasi yang tinggi, memungkinkan siklus pelatihan cepat dalam rentang 29 hingga 165 milidetik di CPU tanpa GPU serta menjamin privasi lokal pengguna. Kendati demikian, efisiensi tersebut tidak serta-merta mengeliminasi kerapuhan metodologis inheren dalam ML. Ketimpangan ekstrem antara dimensi fitur dan sampel latih (seperti d = 4.612 berbanding m = 100) dapat memicu *background overfitting* dan *class collapse* drastis dari 78,43% ke 50,00%.

Di samping itu, validasi performa harus dirancang bebas dari kebocoran temporal melalui metodologi *StratifiedGroupKFold*, sembari memperhitungkan batas fisik FPS kamera dan menjaga integritas etika dengan tidak mereduksi emosi internal manusia semata-mata ke dalam kategori visual wajah.

## Daftar Pustaka

Carney, M., Webster, B., Alvarado, I., Phillips, K., Howell, N., Griffith, J., Jongejan, H., Pitaru, A., dan Chen, A. (2020). Teachable Machine: Approachable Web-Based Tool for Exploring Machine Learning Concepts. *Extended Abstracts of the 2020 CHI Conference on Human Factors in Computing Systems*, 1–8.

Jordan, M. I., dan Mitchell, T. M. (2015). Machine Learning: Trends, Perspectives, and Prospects. *Science*, 349(6245), 255–260.

Sarker, I. H. (2021). Machine Learning: Algorithms, Real-World Applications and Research Directions. *SN Computer Science*, 2(3), 160.

Shalev-Shwartz, S., dan Ben-David, S. (2014). Understanding Machine Learning: From Theory to Algorithms. Cambridge: Cambridge University Press.