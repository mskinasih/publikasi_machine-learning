---
order: 4
title: "Jenis dan Teknik Machine Learning"
description: "Empat paradigma pembelajaran mesin (Supervised, Unsupervised, Semi-Supervised, Reinforcement), fitur HOG/HSV vs MediaPipe, dan strategi SVM One-vs-One."
youtubeId: "f_uwKZIAeM0"
readTime: "8 menit baca"
quiz:
  - question: "Paradigma pembelajaran mesin manakah yang melatih model menggunakan kombinasi sejumlah kecil data berlabel dan sejumlah besar data tanpa label?"
    options:
      - "Supervised Learning"
      - "Unsupervised Learning"
      - "Semi-Supervised Learning"
      - "Reinforcement Learning"
    correctIndex: 2
    explanation: "Semi-Supervised Learning menggabungkan sedikit data berlabel dan banyak data tak berlabel untuk memetakan distribusi ruang data secara lebih akurat."
  - question: "Keunggulan utama ruang warna HSV (Hue, Saturation, Value) dibandingkan RGB dalam rekayasa fitur klasik adalah..."
    options:
      - "Memisahkan parameter intensitas pencahayaan (Value) dari informasi kromatik (Hue & Saturation) sehingga lebih tahan fluktuasi iluminasi"
      - "Menghilangkan kebutuhan ekstraksi fitur sepenuhnya"
      - "Menghasilkan 21 titik koordinat 3D secara otomatis"
      - "Hanya bekerja pada citra hitam-putih"
    correctIndex: 0
    explanation: "Dengan memisahkan Value dari Hue dan Saturation, representasi HSV lebih tahan terhadap perubahan pencahayaan dibanding RGB."
  - question: "Pada klasifikasi multikelas SVM menggunakan strategi One-vs-One (OvO) untuk $K$ kelas, berapa jumlah pengklasifikasi biner independen yang dibangun?"
    options:
      - "$K$ model"
      - "$K(K - 1) / 2$ model"
      - "$2^K$ model"
      - "$K^2$ model"
    correctIndex: 1
    explanation: "Strategi One-vs-One membangun pengklasifikasi biner untuk setiap pasangan kelas, sehingga totalnya berjumlah $K(K - 1) / 2$ model dan keputusan akhir diambil melalui majority voting."
---

**Ditulis oleh:** Junio El Rhavie, Kharina Khazaina Rahma, Mutiara Sekar Kinasih, Muhammad Aldo Feriansyah, Fachrian Rizkyansyah Putra  
*Program Studi Informatika, Universitas Islam Indonesia, Yogyakarta, Indonesia*

## Pendahuluan

Pembelajaran mesin atau Machine Learning merupakan cabang fundamental dari kecerdasan buatan yang berfokus pada perancangan algoritma yang mampu mengidentifikasi pola dan mengambil keputusan berbasis data empiris tanpa diprogram secara eksplisit (Mitchell, 1997). Seiring dengan eksponensialnya pertumbuhan data digital dan kebutuhan otomatisasi, pemahaman mengenai taksonomi pembelajaran mesin serta teknik pemrosesan fitur menjadi sangat esensial (Sarker, 2021).

Efektivitas suatu sistem cerdas tidak hanya bergantung pada kapasitas model komputasional dalam memproses masukan, melainkan juga pada kesesuaian paradigma pembelajaran yang diterapkan terhadap ketersediaan label data, representasi atribut, serta arsitektur pengambilan keputusan. Artikel ini mengkaji secara komprehensif empat paradigma utama dalam pembelajaran mesin, komparasi metodologi representasi fitur visual melalui rekayasa fitur konvensional versus representasi berbasis deep learning, serta mekanisme klasifikasi multikelas menggunakan Support Vector Machine.

## **Paradigma Utama Pembelajaran Mesin**

Secara garis besar, ekosistem pembelajaran mesin diklasifikasikan ke dalam empat paradigma operasional berdasarkan mekanisme interaksi model dengan data dan lingkungan.

### **1\. Supervised Learning (Pembelajaran Terarah)**

Supervised Learning adalah paradigma di mana algoritma dilatih menggunakan dataset yang telah memiliki anotasi atau label target yang jelas. Model memetakan fungsi dari variabel masukan menuju variabel luaran berdasarkan pasangan data latih. Implementasi umum dari pendekatan ini mencakup tugas klasifikasi visual, seperti:

* **Klasifikasi Objek Fisik:** Membedakan berbagai kategori benda dalam citra digital melalui inferensi pola bentuk dan kontur.  
* **Pengenalan Gestur:** Mengidentifikasi konfigurasi spasial dari pose tangan atau tubuh manusia ke dalam kelas tindakan tertentu.  
* **Analisis Ekspresi Wajah:** Memetakan titik-titik koordinat wajah ke dalam kategori emosi diskret seperti bahagia, sedih, atau netral.

### **2\. Unsupervised Learning (Pembelajaran Tak Terarah)**

Berbeda dengan supervised learning, paradigma ini bekerja pada data yang tidak memiliki label sasaran. Tujuannya adalah mengekstraksi struktur intrinsik, relasi tersembunyi, atau distribusi probabilitas dari data tersebut. Dua pilar utama dari pendekatan ini meliputi:

* **Klastering (Clustering):** Mengelompokkan entitas data ke dalam klaster-klaster homogen berdasarkan metrik kedekatan jarak atau kemiripan fitur, seperti pada segmentasi pelanggan atau pengelompokan pola citra tanpa label awal.  
* **Reduksi Dimensi (Dimensionality Reduction):** Mereduksi jumlah variabel masukan acak berdimensi tinggi ke dalam representasi berdimensi lebih rendah tanpa kehilangan varians signifikan, mempermudah visualisasi serta mengurangi komputasi data berukuran besar.

### **3\. Semi-Supervised Learning (Pembelajaran Semi-Terarah)**

Paradigma ini menjembatani keterbatasan biaya komputasi dan tenaga ahli dalam proses anotasi. Model dilatih menggunakan kombinasi sejumlah kecil data berlabel dan sejumlah besar data tanpa label. Keberadaan data tak berlabel membantu model dalam memetakan topologi atau manifold distribusi ruang data secara menyeluruh, sehingga menghasilkan batas keputusan yang lebih akurat dibandingkan pelatihan murni berbasis sedikit data berlabel.

### **4\. Reinforcement Learning (Pembelajaran Penguatan)**

Pembelajaran penguatan berpusat pada hubungan dinamis antara entitas pengambil keputusan (agen) dan lingkungan (environment). Agen mengambil tindakan diskret atau kontinu pada setiap langkah waktu, menerima umpan balik berupa imbalan positif (reward) atau penalti (penalty), dan memperbarui kebijakannya untuk memaksimalkan akumulasi nilai imbalan jangka panjang.

Implementasi terkemuka dari paradigma ini diperlihatkan oleh AlphaGo, yang menggabungkan jaringan saraf dalam dengan algoritma penelusuran pohon Monte Carlo untuk menguasai permainan Go pada tingkat kecakapan manusia super melalui skema bermain mandiri berkelanjutan (Silver et al., 2016).

| Paradigma | Kebutuhan Label Data | Contoh Aplikasi Utama |
| :---- | :---- | :---- |
| Supervised Learning | Data beranotasi lengkap | Klasifikasi gestur, deteksi ekspresi wajah, estimasi harga |
| Unsupervised Learning | Tanpa anotasi | Segmentasi pasar, reduksi dimensi, deteksi anomali |
| Semi-Supervised Learning | Sebagian kecil berlabel, mayoritas tanpa label | Kategorisasi teks berskala besar, analisis citra medis |
| Reinforcement Learning | Berbasis imbalan/penalti interaktif | Kontrol robotika, sistem otonom, AlphaGo |

## **Ekstraksi Fitur: Pendekatan Klasik vs Deep Learning Pra-latih**

Kinerja model pembelajaran mesin sangat bergantung pada representasi data masukan. Dalam domain computer vision, terjadi pergeseran paradigma dari rekayasa fitur manual ke representasi hierarki berbasis pembelajaran mendalam.

### **1\. Rekayasa Fitur Klasik (HOG dan HSV)**

Metode klasik mengandalkan pengetahuan domain (handcrafted features) untuk merancang vektor representasi:

* **Histogram of Oriented Gradients (HOG):** Menghitung orientasi gradien intensitas cahaya lokal pada sub-wilayah citra. HOG sangat efektif dalam merepresentasikan bentuk tepi dan kontur struktur objek, seperti siluet tubuh atau tangan.  
* **Ruang Warna HSV (Hue, Saturation, Value):** Memisahkan parameter intensitas pencahayaan (Value) dari informasi kromatik (Hue dan Saturation). Representasi ini memberikan ketahanan relatif terhadap fluktuasi iluminasi jika dibandingkan dengan ruang warna standar RGB.

Kelemahan pendekatan klasik terletak pada sifatnya yang rigid; parameter ekstraksi harus dirancang secara manual dan kerap rentan terhadap variasi orientasi spasial yang ekstrem serta oklusi kompleks.

### **2\. Ekstraksi Fitur Deep Learning Pra-latih (MediaPipe)**

Pendekatan modern memanfaatkan model jaringan saraf tiruan berarsitektur dalam yang telah dilatih pada basis data skala masif. Framework MediaPipe menyajikan model inferensi geometris secara langsung (Lugaresi et al., 2019). MediaPipe memetakan citra mentah ke dalam representasi titik-titik koordinat spasial (landmarks) tiga dimensi secara instan, misalnya 21 titik sendi tangan atau ratusan titik kontur wajah. Hal ini mengeliminasi kebutuhan rekayasa fitur berbasis piksel secara manual dan menghasilkan representasi berdimensi ringkas yang sangat invarian terhadap latar belakang citra.

## **Klasifikasi Multikelas Menggunakan Support Vector Machine (SVM)**

Support Vector Machine (SVM) pada dasarnya dirancang sebagai pengklasifikasi biner linier yang bertujuan mencari bidang pemisah berjarak maksimum (optimal margin hyperplane) di antara dua kelas data (Cortes & Vapnik, 1995). Untuk menangani klasifikasi multikelas (kategori lebih dari dua), diperlukan strategi dekomposisi komputasi.

### **1\. Strategi One-vs-One (OvO)**

Strategi One-vs-One mengatasi permasalahan multikelas dengan mendekomposisikan ruang masalah menjadi sejumlah klasifikasi biner berpasangan. Jika terdapat K kelas yang berbeda, maka sistem akan membangun sejumlah K(K \- 1\) / 2 buah model pengklasifikasi biner independen. Setiap pengklasifikasi hanya dilatih untuk membedakan dua kelas tertentu, mengabaikan data dari kelas-kelas lainnya.

Pada tahapan pengujian atau inferensi:

* Data masukan baru dievaluasi oleh seluruh pengklasifikasi biner yang telah dibentuk.  
* Setiap model pengklasifikasi memberikan satu suara (vote) untuk kelas yang diprediksinya.  
* Kelas yang mengumpulkan perolehan suara terbanyak (majority voting) ditetapkan sebagai hasil prediksi akhir sistem.

Pendekatan OvO memiliki keunggulan berupa pelatihan model yang lebih stabil terhadap ketidakseimbangan ukuran sampel antar-kelas, karena setiap model biner hanya memproses fraksi data yang relevan dari dua kelas yang bersangkutan.

## Kesimpulan

Pembelajaran mesin mencakup berbagai paradigma terstruktur yang disesuaikan dengan karakteristik ketersediaan data, mulai dari ketergantungan penuh terhadap anotasi pada Supervised Learning hingga formulasi dinamis berbasis agen dan imbalan pada Reinforcement Learning. Transformasi representasi data dari metode rekayasa fitur klasik seperti HOG dan HSV menuju solusi representasi berbasis model deep learning pra-latih seperti MediaPipe telah mempermudah perolehan fitur yang robust dan efisien. Selanjutnya, perpaduan fitur representatif tersebut dengan algoritma klasifikasi kokoh seperti Support Vector Machine melalui skema One-vs-One membuktikan bahwa integrasi paradigma ekstraksi dan klasifikasi yang tepat mampu memberikan performa inferensi yang optimal pada persoalan dunia nyata yang kompleks.

## Daftar Pustaka

* Cortes, C., & Vapnik, V. (1995). Support-vector networks. *Machine Learning*, 20(3), 273–297.  
* Lugaresi, C., Tang, J., Nash, H., McClanahan, C., Uboweja, E., Hays, M., Zhang, F., Chang, C.-L., Yong, M. G., Lee, J., Wan, W.-T., Hua, W., Gorokhov, Z., Wang, P., Liang, T., Kwak, B., Grundmann, M., & Vidro, V. (2019). MediaPipe: A Framework for Building Perception Pipelines. *arXiv preprint arXiv:1906.08172*.  
* Mitchell, T. M. (1997). *Machine Learning*. McGraw-Hill Education.  
* Sarker, I. H. (2021). Machine Learning: Algorithms, Real-World Applications and Research Directions. *SN Computer Science*, 2(3), 160.  
* Silver, D., Huang, A., Maddison, C. J., Guez, A., Sifre, L., van den Driessche, G., Schrittwieser, J., Antonoglou, I., Panneershelvam, V., Lanctot, M., Dieleman, S., Grewe, D., Nham, J., Kalchbrenner, N., Sutskever, I., Lillicrap, T., Leach, M., Kavukcuoglu, K., Graepel, T., & Hassabis, D. (2016). Mastering the game of Go with deep neural networks and tree search. *Nature*, 529(7587), 484–489.

