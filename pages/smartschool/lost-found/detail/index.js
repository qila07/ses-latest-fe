import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaWhatsapp, FaEdit, FaFlag, FaBoxOpen, FaUser, FaIdCard, FaCamera, FaMapMarkerAlt, FaTimes, FaCalendarAlt, FaBuilding, FaCircle } from "react-icons/fa";
import Image from "next/image";
import swal from "sweetalert";

import Layout from "../../../../components/Layout/Layout";
import AnimatePage from "../../../../components/Shared/AnimatePage/AnimatePage";
import useUser from "../../../../hooks/useUser";
import styles from "../../../../styles/LostAndFoundDetail.module.scss";
import { getLostFoundById, submitKlaimBarang, submitLaporanPenemuan } from "../../../../client/LostFoundClient";

export default function DetailPage() {
  const { user } = useUser();
  const router = useRouter();
  const { id } = router.query;

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showKlaimForm, setShowKlaimForm] = useState(false);
  const [showLaporanForm, setShowLaporanForm] = useState(false);
  const [klaimForm, setKlaimForm] = useState({
    nama_lengkap: "",
    kelas: "",
    lokasi_terakhir: "",
    alasan_klaim: "",
    bukti_kepemilikan: null,
    kontak_whatsapp: ""
  });

  const [laporanForm, setLaporanForm] = useState({
    nama_lengkap: "",
    kelas: "",
    lokasi_penemuan: "",
    waktu_penemuan: "",
    metode_pengembalian: "resepsionis",
    bukti_penyerahan: null,
    kontak_whatsapp: ""
  });

  // Daftar kelas options
  const kelasOptions = [
    "7A", "7B", "7C", "7D", "7E", "7F", "7G", "7H",
    "8A", "8B", "8C", "8D", "8E", "8F", "8G", "8H",
    "9A", "9B", "9C", "9D", "9E", "9F", "9G", "9H",
    "10A", "10B", "10C", "10D", "10E", "10F", "10G", "10H",
    "11A", "11B", "11C", "11D", "11E", "11F", "11G", "11H",
    "12A", "12B", "12C", "12D", "12E", "12F", "12G", "12H"
  ];

  useEffect(() => {
    if (!id) return;

    const fetchDetail = async () => {
      try {
        const data = await getLostFoundById(id);
        setPost(data);
      } catch (err) {
        toast.error("Gagal mengambil data detail");
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  const handleEdit = () => {
    router.push(`/smartschool/lost-found/edit/${id}`);
  };

  // Handler untuk Laporan Penemuan (status: Dicari)
  const handleLaporanPenemuan = () => {
    setShowLaporanForm(true);
  };

  // Handler untuk batal laporan
  const handleBatalLaporan = () => {
    setShowLaporanForm(false);
    setLaporanForm({
      nama_lengkap: "",
      kelas: "",
      lokasi_penemuan: "",
      waktu_penemuan: "",
      metode_pengembalian: "resepsionis",
      bukti_penyerahan: null,
      kontak_whatsapp: ""
    });
  };

  // Handler untuk perubahan form laporan
  const handleLaporanFormChange = (e) => {
    const { name, value, files, type, checked } = e.target;
    
    if (name === "bukti_resepsionis") {
      setLaporanForm({ ...laporanForm, bukti_penyerahan: files[0] });
    } else {
      setLaporanForm({ ...laporanForm, [name]: value });
    }
  };

// 🟢 SUBMIT FORM PENEMUAN (dari "Dicari")
const handleSubmitLaporan = async (e) => {
  e.preventDefault();

  const {
    nama_lengkap,
    kelas,
    lokasi_penemuan,
    waktu_penemuan,
    metode_pengembalian,
    bukti_penyerahan, // MASALAH: nama field ini
    kontak_whatsapp
  } = laporanForm;

  if (!nama_lengkap.trim() || !kelas.trim() || !lokasi_penemuan.trim() || !waktu_penemuan) {
    swal("Oops!", "Harap lengkapi semua form yang wajib diisi!", "error");
    return;
  }

    if (metode_pengembalian === "resepsionis" && !bukti_penyerahan) {
    swal("Oops!", "Bukti penyerahan ke resepsionis wajib diupload!", "error");
    return;
  }

  if (metode_pengembalian === "chat" && !kontak_whatsapp.trim()) {
    swal("Oops!", "Kontak WhatsApp wajib diisi untuk metode chat!", "error");
    return;
  }

  const formData = new FormData();
  formData.append("lost_and_found_id", id);
  formData.append("jenis_form", "Penemuan");
  formData.append("nama_lengkap", nama_lengkap);
  formData.append("kelas", kelas);
  formData.append("kontak_whatsapp", kontak_whatsapp);
  formData.append("lokasi_penemuan", lokasi_penemuan);
  formData.append(
    "waktu_penemuan",
    new Date(waktu_penemuan).toISOString().slice(0, 19).replace("T", " ")
  );
  formData.append(
    "metode_pengembalian",
    metode_pengembalian === "resepsionis" ? "Resepsionis" : "Chat Pribadi"
  );

  // PERBAIKAN: ganti bukti_resepsionis menjadi bukti_penyerahan
  if (bukti_penyerahan) {
    formData.append("bukti_penyerahan", bukti_penyerahan); // ✅ PERBAIKI DI SINI
  }

  console.log('📤 Mengirim formData ke backend...');
  
  try {
    const result = await submitLaporanPenemuan(formData);
    console.log('✅ Response dari backend:', result);
    
    swal("Sukses!", "Laporan penemuan berhasil dikirim!", "success").then(() => {
      setShowLaporanForm(false);
    });
  } catch (error) {
    console.error('❌ Error dari backend:', error);
    swal("Gagal!", error.message || "Terjadi kesalahan saat mengirim laporan!", "error");
  }
};


  // 🟢 SUBMIT FORM KLAIM (dari "Ditemukan")
const handleSubmitKlaim = async (e) => {
  e.preventDefault();
  try {
    const formData = new FormData();
    formData.append("lost_and_found_id", id); // ID postingan dari router.query
    formData.append("jenis_form", "Klaim");
    formData.append("nama_lengkap", namaLengkap);
    formData.append("kelas", kelas);
    formData.append("kontak_whatsapp", kontak);
    formData.append("lokasi_terakhir", lokasi);
    formData.append("alasan_klaim", alasan);
    formData.append("bukti_kepemilikan", file || ""); // kalau ga ada file, isi kosong

    // kolom tambahan agar jumlah kolom match
    formData.append("lokasi_penemuan", "");
    formData.append("waktu_penemuan", "");
    formData.append("metode_pengembalian", "");
    formData.append("bukti_penyerahan", "");

    console.log("Data dikirim:", [...formData.entries()]);
    await submitKlaimBarang(formData);

    swal("Berhasil!", "Klaim berhasil dikirim.", "success");
  } catch (error) {
    console.error("Error klaim:", error);
    swal("Gagal!", error.message, "error");
  }
};



  // Handler untuk Klaim Barang (status: Ditemukan)
  const handleKlaimBarang = () => {
    setShowKlaimForm(true);
  };

  // Handler untuk batal klaim
  const handleBatalKlaim = () => {
    setShowKlaimForm(false);
    setKlaimForm({
      nama_lengkap: "",
      kelas: "",
      lokasi_terakhir: "",
      alasan_klaim: "",
      bukti_kepemilikan: null,
      kontak_whatsapp: ""
    });
  };

  // Handler untuk perubahan form klaim
  const handleKlaimFormChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "bukti_kepemilikan") {
      setKlaimForm({ ...klaimForm, bukti_kepemilikan: files[0] });
    } else {
      setKlaimForm({ ...klaimForm, [name]: value });
    }
  };

  // Handler untuk Admin Actions
  const handleAdminActions = () => {
    router.push(`/smartschool/lost-found/admin`);
  };

  // Cek apakah user adalah pemilik postingan
  const isPostOwner = user?.id === post?.created_by;
  
  // Cek apakah user adalah admin
  const isAdmin = user?.role === "admin";

  // Mapping warna status dengan bullet point
  const getStatusConfig = (status) => {
    const statusLower = status?.toLowerCase();
    switch (statusLower) {
      case "dicari":
        return {
          color: "#fffbe7ff",
          textColor: "#000",
          bulletColor: "#FFD600",
          label: "Dicari"
        };
      case "ditemukan":
        return {
          color: "#deecf7ff", 
          textColor: "#000000ff",
          bulletColor: "#2196F3",
          label: "Ditemukan"
        };
      default:
        return {
          color: "#9E9E9E",
          textColor: "#fff",
          bulletColor: "#9E9E9E",
          label: status || "Tidak Diketahui"
        };
    }
  };

  if (loading) return (
    <Layout>
      <AnimatePage>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Memuat detail...</span>
          </div>
          <span className="ms-3">Memuat detail...</span>
        </div>
      </AnimatePage>
    </Layout>
  );

  if (!post) return (
    <Layout>
      <AnimatePage>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
          <div className="alert alert-warning text-center">
            <h5>Data tidak ditemukan</h5>
            <p>Postingan yang Anda cari tidak ditemukan atau telah dihapus.</p>
            <Link href="/smartschool/lost-found">
              <a className="btn btn-primary">Kembali ke List Postingan</a>
            </Link>
          </div>
        </div>
      </AnimatePage>
    </Layout>
  );

  const statusConfig = getStatusConfig(post.status);

  return (
    <Layout>
      <AnimatePage>
        <div className={styles.detailWrapper}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4 className="fw-extrabold color-dark title-border mb-md-0 mb-4">
              Detail Lost And Found
            </h4>
            <Link href="/smartschool/lost-found/tambah">
              <a className="btn btn-ss btn-primary btn-primary-ss bg-gradient-primary rounded-pill fw-bold fs-14-ss shadow-primary-ss">
                + Tambah Postingan
              </a>
            </Link>
          </div>

          {/* Form Laporan Penemuan - Modal Responsive */}
          {showLaporanForm && (
            <div className={styles.modalOverlay}>
              <div className={styles.modalContent}>
                <div className={styles.modalHeader}>
                  <h5 className={styles.modalTitle}>
                    <FaFlag className="me-2" />
                    Form Laporan Penemuan Barang
                  </h5>
                  <button 
                    type="button" 
                    className={styles.closeButton}
                    onClick={handleBatalLaporan}
                    aria-label="Tutup"
                  >
                    <FaTimes />
                  </button>
                </div>
                
                <div className={styles.modalBody}>
                  <form onSubmit={handleSubmitLaporan} className={styles.klaimForm} encType="multipart/form-data">
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <FaUser className="me-2" />
                        Nama Lengkap <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className={styles.formControl}
                        name="nama_lengkap"
                        value={laporanForm.nama_lengkap}
                        onChange={handleLaporanFormChange}
                        required
                        placeholder="Masukkan nama lengkap Anda"
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <FaIdCard className="me-2" />
                        Kelas <span className="text-danger">*</span>
                      </label>
                      <select
                        className={styles.formSelect}
                        name="kelas"
                        value={laporanForm.kelas}
                        onChange={handleLaporanFormChange}
                        required
                      >
                        <option value="">Pilih Kelas</option>
                        {kelasOptions.map((kelas, index) => (
                          <option key={index} value={kelas}>{kelas}</option>
                        ))}
                      </select>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <FaMapMarkerAlt className="me-2" />
                        Lokasi Penemuan <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className={styles.formControl}
                        name="lokasi_penemuan"
                        value={laporanForm.lokasi_penemuan}
                        onChange={handleLaporanFormChange}
                        required
                        placeholder="Contoh: Lab Komputer, Perpustakaan, Kelas 9A, Lapangan Basket"
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <FaCalendarAlt className="me-2" />
                        Waktu Penemuan <span className="text-danger">*</span>
                      </label>
                      <input
                        type="datetime-local"
                        className={styles.formControl}
                        name="waktu_penemuan"
                        value={laporanForm.waktu_penemuan}
                        onChange={handleLaporanFormChange}
                        required
                      />
                    </div>

                    {/* Metode Pengembalian */}
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <FaBuilding className="me-2" />
                        Metode Pengembalian <span className="text-danger">*</span>
                      </label>
                      <small className="text-muted d-block mb-2">Pilih cara pengembalian barang kepada pemilik</small>
                      
                      <div className="row g-3">
                        {/* Opsi Resepsionis */}
                        <div className="col-md-6">
                          <div 
                            className={`card border-2 cursor-pointer h-100 ${
                              laporanForm.metode_pengembalian === "resepsionis" ? "border-success" : "border-light"
                            } shadow-hover`}
                            style={{ 
                              transition: "all 0.3s ease",
                              cursor: "pointer"
                            }}
                            onClick={() => setLaporanForm(prev => ({ ...prev, metode_pengembalian: "resepsionis" }))}
                          >
                            <div className="card-body text-center p-3">
                              <div className="bg-success bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-2"
                                   style={{ width: "60px", height: "60px" }}>
                                <FaBuilding size={24} className="text-success" />
                              </div>
                              <h6 className="fw-bold">Diserahkan ke Resepsionis</h6>
                              <p className="text-muted small mb-2">
                                Barang diserahkan ke resepsionis sekolah untuk dikelola
                              </p>
                              <span className="badge bg-success">Rekomendasi</span>
                            </div>
                          </div>
                        </div>

                        {/* Opsi Chat Pribadi */}
                        <div className="col-md-6">
                          <div 
                            className={`card border-2 cursor-pointer h-100 ${
                              laporanForm.metode_pengembalian === "chat" ? "border-info" : "border-light"
                            } shadow-hover`}
                            style={{ 
                              transition: "all 0.3s ease",
                              cursor: "pointer"
                            }}
                            onClick={() => setLaporanForm(prev => ({ ...prev, metode_pengembalian: "chat" }))}
                          >
                            <div className="card-body text-center p-3">
                              <div className="bg-info bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-2"
                                   style={{ width: "60px", height: "60px" }}>
                                <FaWhatsapp size={24} className="text-info" />
                              </div>
                              <h6 className="fw-bold">Chat Pribadi</h6>
                              <p className="text-muted small mb-2">
                                Hubungi pemilik langsung via WhatsApp untuk pengembalian
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Form tambahan berdasarkan metode yang dipilih */}
                      {laporanForm.metode_pengembalian === "resepsionis" && (
                        <div className="mt-3 p-3 border border-success rounded bg-success bg-opacity-5">
                          <h6 className="fw-bold text-success mb-2">
                            <FaBuilding className="me-2" />
                            Upload Bukti Penyerahan ke Resepsionis <span className="text-danger">*</span>
                          </h6>
                          <input
                            type="file"
                            className="form-control"
                            name="bukti_penyerahan"
                            onChange={handleLaporanFormChange}
                            required
                          />
                          <small className="text-muted">
                            Upload foto bukti barang sudah diserahkan ke resepsionis (foto barang di resepsionis)
                          </small>
                        </div>
                      )}

                      {laporanForm.metode_pengembalian === "chat" && (
                        <div className="mt-3 p-3 border border-info rounded bg-info bg-opacity-5">
                          <h6 className="fw-bold text-info mb-2">
                            <FaWhatsapp className="me-2" />
                            Kontak WhatsApp untuk Dihubungi <span className="text-danger">*</span>
                          </h6>
                          <input
                            type="text"
                            className="form-control rounded-pill"
                            name="kontak_whatsapp"
                            value={laporanForm.kontak_whatsapp}
                            onChange={handleLaporanFormChange}
                            placeholder="Contoh: 081234567890"
                            required
                          />
                          <small className="text-muted">
                            Nomor WhatsApp yang akan dihubungi oleh pemilik barang
                          </small>
                        </div>
                      )}
                    </div>

                    <div className={styles.formActions}>
                      <button
                        type="button"
                        className={styles.secondaryButton}
                        onClick={handleBatalLaporan}
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className={styles.primaryButton}
                      >
                        Kirim Laporan
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Form Klaim Barang - Modal Responsive */}
          {showKlaimForm && (
            <div className={styles.modalOverlay}>
              <div className={styles.modalContent}>
                <div className={styles.modalHeader}>
                  <h5 className={styles.modalTitle}>
                    <FaBoxOpen className="me-2" />
                    Form Klaim Barang
                  </h5>
                  <button 
                    type="button" 
                    className={styles.closeButton}
                    onClick={handleBatalKlaim}
                    aria-label="Tutup"
                  >
                    <FaTimes />
                  </button>
                </div>
                
                <div className={styles.modalBody}>
                  <form onSubmit={handleSubmitKlaim} className={styles.klaimForm} encType="multipart/form-data">
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <FaUser className="me-2" />
                        Nama Lengkap <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className={styles.formControl}
                        name="nama_lengkap"
                        value={klaimForm.nama_lengkap}
                        onChange={handleKlaimFormChange}
                        required
                        placeholder="Masukkan nama lengkap Anda"
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <FaIdCard className="me-2" />
                        Kelas <span className="text-danger">*</span>
                      </label>
                      <select
                        className={styles.formSelect}
                        name="kelas"
                        value={klaimForm.kelas}
                        onChange={handleKlaimFormChange}
                        required
                      >
                        <option value="">Pilih Kelas</option>
                        {kelasOptions.map((kelas, index) => (
                          <option key={index} value={kelas}>{kelas}</option>
                        ))}
                      </select>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <FaMapMarkerAlt className="me-2" />
                        Lokasi Terakhir Barang <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className={styles.formControl}
                        name="lokasi_terakhir"
                        value={klaimForm.lokasi_terakhir}
                        onChange={handleKlaimFormChange}
                        required
                        placeholder="Contoh: Lab Komputer, Perpustakaan, Kelas 9A, Lapangan Basket"
                      />
                      <small className={styles.helpText}>Di mana terakhir kali Anda melihat/menggunakan barang ini?</small>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <FaWhatsapp className="me-2" />
                        Kontak WhatsApp <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className={styles.formControl}
                        name="kontak_whatsapp"
                        value={klaimForm.kontak_whatsapp}
                        onChange={handleKlaimFormChange}
                        required
                        placeholder="Contoh: 081234567890"
                      />
                      <small className={styles.helpText}>Admin akan menghubungi via WhatsApp untuk verifikasi</small>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        Alasan Klaim <span className="text-danger">*</span>
                      </label>
                      <textarea
                        className={styles.formTextarea}
                        name="alasan_klaim"
                        rows="4"
                        value={klaimForm.alasan_klaim}
                        onChange={handleKlaimFormChange}
                        required
                        placeholder="Jelaskan mengapa Anda yakin ini adalah barang Anda. Berikan detail seperti:
- Ciri-ciri khusus barang
- Waktu kehilangan
- Kondisi barang saat terakhir digunakan
- Detail lain yang membuktikan kepemilikan"
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        <FaCamera className="me-2" />
                        Bukti Kepemilikan <span className="text-danger">*</span>
                      </label>
                      <input
                        type="file"
                        className={styles.formFile}
                        name="bukti_kepemilikan"
                        onChange={handleKlaimFormChange}
                        required
                        accept="image/*,.pdf"
                      />
                      <small className={styles.helpText}>
                        Upload bukti seperti: foto barang sebelumnya, kuitansi pembelian, foto bersama barang, atau dokumen kepemilikan lainnya
                      </small>
                    </div>

                    <div className={styles.formActions}>
                      <button
                        type="button"
                        className={styles.secondaryButton}
                        onClick={handleBatalKlaim}
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className={styles.primaryButton}
                      >
                        Submit Klaim
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Konten utama */}
          <div className={styles.detailBox}>
            <div className={styles.leftSide}>
              <div className={styles.imageContainer}>
                <Image
                  src={
                    post?.gambar
                      ? `${process.env.NEXT_PUBLIC_API_BASE_URL}${encodeURI(post.gambar)}`
                      : "/img/avatar-lost.png"
                  }
                  alt="Barang Hilang"
                  width={400}
                  height={400}
                  className={styles.image}
                  priority
                />
              </div>
            </div>

            <div className={styles.rightSide}>
              <h3 className="fw-bold mb-3">{post.judul}</h3>
              
              {/* Status dengan bullet point */}
              <div className={`${styles.statusContainer} mb-3`}>
                <div 
                  className={styles.statusBadge}
                  style={{ 
                    backgroundColor: statusConfig.color,
                    color: statusConfig.textColor
                  }}
                >
                  <FaCircle 
                    className={styles.statusBullet}
                    style={{ color: statusConfig.bulletColor }}
                  />
                  {statusConfig.label}
                </div>
              </div>

              <div className={styles.detailInfo}>
                <p><strong>Kategori:</strong> {post.kategori}</p>
                <p><strong>Lokasi:</strong> {post.lokasi}</p>
                <p><strong>Waktu:</strong> {new Date(post.waktu).toLocaleDateString('id-ID', { 
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}</p>
                <p><strong>Deskripsi:</strong> {post.deskripsi}</p>
                
                {post.status?.toLowerCase() === "ditemukan" && post.metode_pengembalian && (
                  <p>
                    <strong>Metode Pengembalian:</strong> {
                      post.metode_pengembalian === "resepsionis" 
                        ? "Diserahkan ke Resepsionis" 
                        : "Chat Pribadi via WhatsApp"
                    }
                  </p>
                )}
              </div>

              {post.status?.toLowerCase() === "ditemukan" && 
               post.metode_pengembalian === "chat" && 
               post.kontak && (
                <a
                  href={`https://wa.me/${post.kontak}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.whatsappButton} btn btn-success rounded-pill d-inline-flex align-items-center mt-2 mb-3`}
                >
                  <FaWhatsapp className="me-2" />
                  Hubungi via WhatsApp
                </a>
              )}

              <div className={styles.actionSection}>
                {isPostOwner && (
                  <div className={styles.actionButtons}>
                    <button
                      onClick={handleEdit}
                      className="d-inline-flex align-items-center btn btn-ss btn-primary btn-primary-ss bg-gradient-primary rounded-pill fw-bold fs-14-ss shadow-primary-ss"
                    >
                      <FaEdit className="me-2" />
                      Edit Postingan
                    </button>
                  </div>
                )}

                {isAdmin && (
                  <div className={styles.actionButtons}>
                    <button
                      onClick={handleAdminActions}
                      className="btn btn-warning rounded-pill d-inline-flex align-items-center"
                    >
                      <FaEdit className="me-2"/>
                      Kelola Postingan
                    </button>
                  </div>
                )}

                {!isPostOwner && !isAdmin && (
                  <div className={styles.actionButtons}>
                    {post.status?.toLowerCase() === "dicari" && (
                      <button
                        onClick={handleLaporanPenemuan}
                        className="btn btn-warning rounded-pill d-inline-flex align-items-center"
                      >
                        <FaFlag className="me-2" />
                        Lapor Penemuan Barang
                      </button>
                    )}

                    {post.status?.toLowerCase() === "ditemukan" && (
                      <button
                        onClick={handleKlaimBarang}
                        className="btn btn-success rounded-pill d-inline-flex align-items-center"
                      >
                        <FaBoxOpen className="me-2" />
                        Klaim Barang Ini
                      </button>
                    )}

                    {post.status?.toLowerCase() === "selesai" && (
                      <div className={styles.completedAlert}>
                        <strong>Barang telah dikembalikan.</strong> Status postingan sudah selesai.
                      </div>
                    )}
                  </div>
                )}

                {!isPostOwner && !isAdmin && post.status?.toLowerCase() !== "selesai" && (
                  <small className={styles.helperText}>
                    {post.status?.toLowerCase() === "dicari" 
                      ? "Jika Anda menemukan barang ini, silakan laporkan" 
                      : "Jika ini adalah barang Anda, silakan klaim untuk verifikasi admin"}
                  </small>
                )}
              </div>

              {isAdmin && (
                <div className={styles.adminInfo}>
                  <h6 className="fw-bold text-primary mb-2">
                    Informasi Admin Only
                  </h6>
                  <p><strong>Ciri-ciri Unik:</strong> {post.ciri_ciri_unik || "-"}</p>
                  <p><strong>Informasi Tambahan:</strong> {post.informasi_tambahan || "-"}</p>
                  {post.bukti_resepsionis && (
                    <p>
                      <strong>Bukti Resepsionis:</strong> 
                      <a 
                        href={`${process.env.NEXT_PUBLIC_API_BASE_URL}${encodeURI(post.bukti_resepsionis)}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="ms-2 text-primary"
                      >
                        Lihat Bukti
                      </a>
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </AnimatePage>
    </Layout>
  );
}