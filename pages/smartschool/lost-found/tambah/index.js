import { useRouter } from "next/router";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaPen, FaPlus, FaTrashAlt, FaSearch, FaBoxOpen, FaWhatsapp, FaBuilding } from "react-icons/fa";
import swal from "sweetalert";
import { ssURL } from "../../../../client/clientAxios";
import { getInformasiSekolah, updateInformasiSekolah, } from "../../../../client/InformasiSekolahClient";
import { deletePost, getPost } from "../../../../client/PostClient";
import Layout from "../../../../components/Layout/Layout";
import AnimatePage from "../../../../components/Shared/AnimatePage/AnimatePage";
import MyJoyride from "../../../../components/Shared/MyJoyride/MyJoyride";
import PostinganSkeleton from "../../../../components/Shared/Skeleton/PostinganSkeleton";
import Tabs from "../../../../components/Shared/Tabs/Tabs";
import UploadBanner from "../../../../components/Shared/UploadBanner/UploadBanner";
import useUser from "../../../../hooks/useUser";
import styles from "../../../../styles/LostAndFound.module.scss";
import Image from "next/image";
import { getAllKategori, createLostFound } from "../../../../client/LostFoundClient";

const Index = () => {
  const { user } = useUser();
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Pilihan jenis, 2: Form
  const [postType, setPostType] = useState(""); // "found" atau "lost"
  
  const [form, setForm] = useState({
    judul: "",
    status: "",
    kategori: "",
    lokasi: "",
    waktu: "",
    // Metode pengembalian baru
    metode_pengembalian: "", // "resepsionis" atau "chat"
    kontak: "", // hanya untuk metode chat
    bukti_penyerahan: null, // file upload untuk resepsionis
    // info_admin: "",
    deskripsi: "",
    gambar: null,
    ciri_ciri_unik: "",
    informasi_tambahan: "",
  });

  const [kategoriOptions, setKategoriOptions] = useState([]);
  
  useEffect(() => {
    (async () => {
      const list = await getAllKategori(); 
      setKategoriOptions(list);
    })();
  }, []);

  // Handler untuk memilih jenis postingan
  const handlePostTypeSelect = (type) => {
    setPostType(type);
    
    // Set status otomatis berdasarkan pilihan
    if (type === "found") {
      setForm(prev => ({
        ...prev,
        status: "Ditemukan",
        deskripsi: "" // Reset deskripsi karena tidak wajib untuk found
      }));
    } else if (type === "lost") {
      setForm(prev => ({
        ...prev,
        status: "Dicari",
        deskripsi: "" // Reset deskripsi
      }));
    }
    
    setStep(2); // Lanjut ke step form
  };

  // Handler untuk kembali ke pemilihan jenis
  const handleBackToSelection = () => {
    setStep(1);
    setPostType("");
    setForm(prev => ({
      ...prev,
      status: "",
      deskripsi: "",
      metode_pengembalian: "",
      kontak: "",
      bukti_penyerahan: null
    }));
  };

  const isDeskripsiRequired = form.status === "Dicari";

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "gambar" || name === "bukti_penyerahan") {
      setForm({ ...form, [name]: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  // Handler untuk memilih metode pengembalian
  const handleMetodePengembalianSelect = (metode) => {
    setForm(prev => ({
      ...prev,
      metode_pengembalian: metode,
      kontak: metode === "chat" ? prev.kontak : "", // Reset kontak jika bukan chat
      bukti_penyerahan: metode === "resepsionis" ? prev.bukti_penyerahan : null // Reset bukti jika bukan resepsionis
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const { 
      judul, 
      status, 
      kategori, 
      lokasi, 
      waktu, 
      metode_pengembalian, 
      kontak, 
      bukti_penyerahan, 
      // info_admin,
      deskripsi, 
      gambar, 
      ciri_ciri_unik, 
      informasi_tambahan 
    } = form;
  
    // Validasi dasar
    if (
      !judul.trim() ||
      !status.trim() ||
      !kategori.trim() ||
      !lokasi.trim() ||
      !waktu.trim() ||
      (isDeskripsiRequired && !deskripsi.trim()) ||
      !gambar
    ) {
      swal("Oops!", "Harap lengkapi semua form yang wajib!", "error");
      return;
    }

    // Validasi metode pengembalian khusus untuk barang ditemukan
    if (postType === "found") {
      if (!metode_pengembalian) {
        swal("Oops!", "Harap pilih metode pengembalian!", "error");
        return;
      }

      if (metode_pengembalian === "chat" && !kontak.trim()) {
        swal("Oops!", "Harap isi kontak WhatsApp untuk metode chat!", "error");
        return;
      }

      if (metode_pengembalian === "resepsionis" && !bukti_penyerahan) {
        swal("Oops!", "Harap upload bukti penyerahan ke resepsionis!", "error");
        return;
      }
    }
  
    const formData = new FormData();
    formData.append("judul", judul);
    formData.append("status", status);
    formData.append("kategori", kategori);
    formData.append("lokasi", lokasi);
    formData.append("waktu", waktu);
    formData.append("metode_pengembalian", metode_pengembalian || "-");
    formData.append("kontak", kontak.trim() || "-");
    formData.append("deskripsi", isDeskripsiRequired ? deskripsi : "-");
    formData.append("gambar", gambar);
    formData.append("created_by", user?.id || 1);
    formData.append("ciri_ciri_unik", ciri_ciri_unik.trim() || "-");
    formData.append("informasi_tambahan", informasi_tambahan.trim() || "-");
    // formData.append("info_admin", form.info_admin.trim() || "-");
    
    // Tambahkan bukti resepsionis jika ada
    if (bukti_penyerahan) {
      formData.append("bukti_penyerahan", bukti_penyerahan);
    }
  
    try {
      await createLostFound(formData);
      swal("Berhasil!", "Postingan berhasil dibuat!", "success");
      router.push("/smartschool/lost-found");
    } catch (error) {
      console.error(error);
      swal("Gagal!", "Gagal mengirim data ke server!", "error");
    }
  };

  // Step 1: Pilihan Jenis Postingan
  const renderSelectionStep = () => (
    <div className="container py-4">
      <div className="card shadow-sm p-4 mx-auto" style={{ maxWidth: "600px" }}>
        <div className="text-center mb-4">
          <h5 className="fw-extrabold color-dark title-border">
            Buat Postingan Baru
          </h5>
          <p className="text-muted">Pilih jenis postingan yang ingin dibuat</p>
        </div>

        <div className="row g-4">
          {/* Card Menemukan Barang */}
          <div className="col-md-6">
            <div 
              className={`card h-100 border-2 cursor-pointer ${postType === "found" ? "border-primary" : "border-light"} shadow-hover`}
              style={{ 
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onClick={() => handlePostTypeSelect("found")}
              onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
              onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
            >
              <div className="card-body text-center p-4">
                <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                     style={{ width: "80px", height: "80px" }}>
                  <FaBoxOpen size={30} className="text-primary" />
                </div>
                <h6 className="fw-bold">Menemukan Barang</h6>
                <p className="text-muted small mb-0">
                  Saya menemukan barang yang hilang dan ingin mengembalikan kepada pemiliknya
                </p>
              </div>
              <div className="card-footer bg-transparent border-0 text-center pb-3">
                <span className="badge bg-primary">Status: Ditemukan</span>
              </div>
            </div>
          </div>

          {/* Card Mencari Barang */}
          <div className="col-md-6">
            <div 
              className={`card h-100 border-2 cursor-pointer ${postType === "lost" ? "border-warning" : "border-light"} shadow-hover`}
              style={{ 
                transition: "all 0.3s ease",
                cursor: "pointer"
              }}
              onClick={() => handlePostTypeSelect("lost")}
              onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
              onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
            >
              <div className="card-body text-center p-4">
                <div className="bg-warning bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                     style={{ width: "80px", height: "80px" }}>
                  <FaSearch size={30} className="text-warning" />
                </div>
                <h6 className="fw-bold">Mencari Barang</h6>
                <p className="text-muted small mb-0">
                  Saya kehilangan barang dan ingin mencari bantuan untuk mencarinya
                </p>
              </div>
              <div className="card-footer bg-transparent border-0 text-center pb-3">
                <span className="badge bg-warning text-dark">Status: Dicari</span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-4">
          <button 
            className="btn btn-outline-secondary rounded-pill"
            onClick={() => router.push("/smartschool/lost-found")}
          >
            Kembali ke List Postingan
          </button>
        </div>
      </div>
    </div>
  );

  // Step 2: Form Input
  const renderFormStep = () => (
    <div className="container py-4">
      <div className="card shadow-sm p-4 mx-auto" style={{ maxWidth: "600px" }}>
        {/* Header dengan breadcrumb */}
        <div className="d-flex align-items-center mb-3">
          <button 
            type="button" 
            className="btn btn-outline-secondary btn-sm me-3"
            onClick={handleBackToSelection}
          >
            ←
          </button>
          <div>
            <h5 className="fw-extrabold color-dark mb-0">
              {postType === "found" ? "Menemukan Barang" : "Mencari Barang"}
            </h5>
            <small className="text-muted">
              Status: <span className={`badge ${postType === "found" ? "bg-primary" : "bg-warning text-dark"}`}>
                {postType === "found" ? "Ditemukan" : "Dicari"}
              </span>
            </small>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Judul dengan placeholder dinamis */}
          <div className="mb-3 mt-3">
            <label htmlFor="judul" className="form-label">
              Judul <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              name="judul"
              value={form.judul}
              onChange={handleChange}
              placeholder={
                postType === "found" 
                  ? "Contoh: Ditemukan Tas Sekolah di Perpustakaan" 
                  : "Contoh: Kehilangan Dompet di Lapangan Basket"
              }
              required
            />
          </div>

          {/* Status (read-only karena sudah dipilih di step 1) */}
          <div className="mb-3">
            <label className="fw-bold mb-2">
              Status <span className="text-danger">*</span>
            </label>
            <div className="form-control rounded-pill px-3 py-2 bg-light">
              <div className="d-flex justify-content-between align-items-center">
                <span className={form.status ? "fw-bold" : "text-muted"}>
                  {form.status || "Status akan terisi otomatis"}
                </span>
                <span
                  className="rounded-circle"
                  style={{
                    width: 12,
                    height: 12,
                    backgroundColor:
                      form.status === "Dicari"
                        ? "#FFD600"
                        : form.status === "Ditemukan"
                        ? "#2979FF"
                        : "#00E676",
                  }}
                />
              </div>
            </div>
            <small className="text-muted">Status ditentukan berdasarkan pilihan Anda sebelumnya</small>
          </div>

          {/* Upload Gambar */}
          <div className="mb-3">
            <label className="fw-bold mb-2">
              Upload Gambar Barang <span className="text-danger">*</span>
            </label>
            <input
              type="file"
              className="form-control rounded-pill"
              name="gambar"
              onChange={handleChange}
              required
            />
            <small className="text-muted">Format: JPG, PNG, JPEG (Max 2MB)</small>
          </div>

          {/* Kategori */}
          <div className="mb-3">
            <label className="fw-bold mb-2">
              Kategori <span className="text-danger">*</span>
            </label>
            <select
              className="form-select rounded-pill px-3 py-2"
              name="kategori"
              value={form.kategori}
              onChange={handleChange}
              required
            >
              <option value="" disabled>Pilih kategori</option>
              {kategoriOptions.map((opt, i) => (
                <option key={i} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* Lokasi */}
          <div className="mb-3">
            <label className="fw-bold mb-2">
              Lokasi <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control rounded-pill px-3 py-2"
              name="lokasi"
              value={form.lokasi}
              onChange={handleChange}
              placeholder={
                postType === "found" 
                  ? "Lokasi ditemukannya barang" 
                  : "Lokasi terakhir barang dilihat"
              }
              required
            />
          </div>

          {/* Waktu */}
          <div className="mb-3">
            <label className="fw-bold mb-2">
              Waktu <span className="text-danger">*</span>
            </label>
            <input
              type="datetime-local"
              className="form-control rounded-pill px-3 py-2"
              name="waktu"
              value={form.waktu}
              onChange={handleChange}
              required
            />
          </div>

          {/* Metode Pengembalian - Hanya untuk barang ditemukan */}
          {postType === "found" && (
            <div className="mb-4">
              <label className="fw-bold mb-2">
                Metode Pengembalian <span className="text-danger">*</span>
              </label>
              <small className="text-muted d-block mb-2">Pilih cara pengembalian barang kepada pemilik</small>
              
              <div className="row g-3">
                {/* Opsi Resepsionis */}
                <div className="col-md-6">
                  <div 
                    className={`card border-2 cursor-pointer h-100 ${
                      form.metode_pengembalian === "resepsionis" ? "border-success" : "border-light"
                    } shadow-hover`}
                    style={{ 
                      transition: "all 0.3s ease",
                      cursor: "pointer"
                    }}
                    onClick={() => handleMetodePengembalianSelect("resepsionis")}
                  >
                    <div className="card-body text-center p-3">
                      <div className="bg-success bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-2"
                          style={{ width: "60px", height: "60px" }}>
                        <FaBuilding size={24} className="text-success" />
                      </div>
                      <h6 className="fw-bold">Dierahkan ke Resepsionis</h6>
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
                      form.metode_pengembalian === "chat" ? "border-info" : "border-light"
                    } shadow-hover`}
                    style={{ 
                      transition: "all 0.3s ease",
                      cursor: "pointer"
                    }}
                    onClick={() => handleMetodePengembalianSelect("chat")}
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
              {form.metode_pengembalian === "resepsionis" && (
                <div className="mt-3 p-3 border border-success rounded bg-success bg-opacity-5">
                  <h6 className="fw-bold text-success mb-2">
                    <FaBuilding className="me-2" />
                    Upload Bukti Penyerahan ke Resepsionis
                  </h6>
                  <input
                    type="file"
                    className="form-control"
                    name="bukti_penyerahan"
                    onChange={handleChange}
                    required
                  />
                  <small className="text-muted">
                    Upload foto bukti barang sudah diserahkan ke resepsionis (foto barang di resepsionis)
                  </small>
                </div>
              )}

              {form.metode_pengembalian === "chat" && (
                <div className="mt-3 p-3 border border-info rounded bg-info bg-opacity-5">
                  <h6 className="fw-bold text-info mb-2">
                    <FaWhatsapp className="me-2" />
                    Kontak WhatsApp untuk Dihubungi
                  </h6>
                  <input
                    type="text"
                    className="form-control rounded-pill"
                    name="kontak"
                    value={form.kontak}
                    onChange={handleChange}
                    placeholder="Contoh: 081234567890"
                    required
                  />
                  <small className="text-muted">
                    Nomor WhatsApp yang akan dihubungi oleh pemilik barang
                  </small>
                </div>
              )}
            </div>
          )}

          {/* Deskripsi - hanya wajib untuk status "Dicari" */}
          <div className="mb-4">
            <label className="fw-bold mb-2">
              Deskripsi Detail {isDeskripsiRequired && <span className="text-danger">*</span>}
            </label>
            <textarea
              className={`form-control px-3 py-2 ${
                !isDeskripsiRequired ? "bg-light text-muted" : ""
              }`}
              name="deskripsi"
              rows="3"
              value={form.deskripsi}
              onChange={handleChange}
              disabled={!isDeskripsiRequired}
              placeholder={
                postType === "found" 
                  ? "Deskripsi tidak diperlukan untuk barang yang ditemukan (opsional)" 
                  : "Tuliskan detail barang yang dicari: warna, merek, ukuran, ciri khusus, dll."
              }
              required={isDeskripsiRequired}
              style={{
                cursor: !isDeskripsiRequired ? "not-allowed" : "text",
              }}
            />
            {!isDeskripsiRequired && (
              <small className="text-muted">Untuk barang yang ditemukan, deskripsi bersifat opsional</small>
            )}
          </div>

          {/* Ciri-ciri Unik (Form Tambahan) */}
          <div className="mb-4">
            <div className="border-start border-3 border-primary ps-3 mb-3">
              <h6 className="fw-bold text-primary mb-1">Informasi Tambahan (Opsional)</h6>
              <small className="text-muted">
                Informasi ini hanya akan ditampilkan di halaman admin untuk keperluan verifikasi
              </small>
            </div>

            <div className="mb-3">
              <label className="fw-bold mb-2">Ciri-ciri Unik</label>
              <textarea
                className="form-control px-3 py-2"
                name="ciri_ciri_unik"
                rows="2"
                value={form.ciri_ciri_unik}
                onChange={handleChange}
                placeholder="Contoh: Ada stiker nama di samping, tombol power rusak, casing berwarna biru dengan goresan, dll."
              />
              <small className="text-muted">
                Tuliskan ciri-ciri khusus yang tidak terlihat dari foto
              </small>
            </div>

            <div className="mb-3">
              <label className="fw-bold mb-2">Informasi Tambahan Lainnya</label>
              <textarea
                className="form-control px-3 py-2"
                name="informasi_tambahan"
                rows="2"
                value={form.informasi_tambahan}
                onChange={handleChange}
                placeholder="Contoh: Barang ini memiliki kartu memori 64GB, baterai tahan 5 jam, dll."
              />
              <small className="text-muted">
                Informasi lain yang mungkin membantu dalam identifikasi
              </small>
            </div>

            {/* <div className="mb-3">
              <label className="fw-bold mb-2">Informasi Admin (Opsional)</label>
              <input
                type="text"
                className="form-control bg-light"
                name="info_admin"
                value={form.info_admin}
                onChange={handleChange}
                placeholder="Hanya diisi oleh admin"
                disabled
              />
              <small className="text-muted">Kolom ini otomatis diisi oleh admin.</small>
            </div> */}

          </div>

          {/* Submit Buttons */}
          <div className="text-end">
            <button
              type="button"
              className="btn btn-outline-secondary rounded-pill fw-bold fs-14-ss me-2"
              onClick={handleBackToSelection}
            >
              Kembali
            </button>
            <button
              type="submit"
              className="btn btn-ss btn-primary btn-primary-ss bg-gradient-primary rounded-pill fw-bold fs-14-ss shadow-primary-ss"
            >
              Submit Postingan
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return (
    <Layout>
      <AnimatePage>
        {step === 1 ? renderSelectionStep() : renderFormStep()}
      </AnimatePage>
    </Layout>
  );
};

export default Index;