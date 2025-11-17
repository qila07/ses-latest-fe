import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import swal from "sweetalert";
import Layout from "../../../../../components/Layout/Layout";
import AnimatePage from "../../../../../components/Shared/AnimatePage/AnimatePage";
import { getLostFoundById, updateLostFound, getAllKategori } from "../../../../../client/LostFoundClient";
import useUser from "../../../../../hooks/useUser";

const Index = () => {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useUser();

  const [form, setForm] = useState({
    judul: "",
    status: "",
    kategori: "",
    lokasi: "",
    waktu: "",
    kontak: "",
    deskripsi: "",
    gambar: null,
  });

  const [oldGambar, setOldGambar] = useState(null);
  const [kategoriOptions, setKategoriOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const statusOptions = ["Dicari", "Ditemukan", "Selesai"];
  const isDeskripsiRequired = form.status === "Dicari";

  // Ambil kategori dari API
  useEffect(() => {
    const fetchKategori = async () => {
      try {
        const list = await getAllKategori();
        setKategoriOptions(list);
      } catch (err) {
        console.error("Gagal mengambil kategori:", err);
      }
    };
    fetchKategori();
  }, []);

  // Ambil data by ID untuk edit
  useEffect(() => {
    if (!id) return;
    
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getLostFoundById(id);
        
        console.log("Data received:", data);

        if (!data) {
          swal("Error", "Data tidak ditemukan", "error");
          router.push("/smartschool/lost-found");
          return;
        }

        // Format waktu untuk input datetime-local
        const waktuFormatted = data.waktu 
          ? new Date(data.waktu).toISOString().slice(0, 16)
          : "";

        setForm({
          judul: data.judul || "",
          status: data.status || "",
          kategori: data.kategori || "",
          lokasi: data.lokasi || "",
          waktu: waktuFormatted,
          kontak: data.kontak || "",
          deskripsi: data.deskripsi || "",
          gambar: null,
        });
        setOldGambar(data.gambar || null);
      } catch (error) {
        console.error("Error fetching data:", error);
        swal("Gagal", error.message || "Gagal memuat data", "error");
        router.push("/smartschool/lost-found");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [id, router]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "gambar") {
      setForm(prev => ({ ...prev, gambar: files[0] }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const { judul, status, kategori, lokasi, waktu, kontak, deskripsi, gambar } = form;

      // Validasi
      if (!judul.trim() || !status.trim() || !kategori.trim() || !lokasi.trim() || !waktu.trim()) {
        swal("Oops!", "Harap lengkapi semua form yang wajib!", "error");
        return;
      }

      if (isDeskripsiRequired && !deskripsi.trim()) {
        swal("Oops!", "Deskripsi wajib diisi untuk status Dicari!", "error");
        return;
      }

      const formData = new FormData();
      formData.append("judul", judul);
      formData.append("status", status);
      formData.append("kategori", kategori);
      formData.append("lokasi", lokasi);
      formData.append("waktu", waktu);
      formData.append("kontak", kontak || "-");
      formData.append("deskripsi", isDeskripsiRequired ? deskripsi : "-");
      formData.append("created_by", user?.id || 1);

      if (gambar) {
        formData.append("gambar", gambar);
      } else if (oldGambar) {
        formData.append("oldGambar", oldGambar);
      }

      console.log("Updating data for ID:", id);
      
      await updateLostFound(id, formData);
      
      swal("Berhasil", "Data berhasil diperbarui", "success").then(() => {
        router.push("/smartschool/lost-found");
      });
    } catch (error) {
      console.error("Error updating:", error);
      swal("Gagal", error.message || "Gagal update data", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <AnimatePage>
          <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Memuat...</span>
            </div>
            <span className="ms-3">Memuat data...</span>
          </div>
        </AnimatePage>
      </Layout>
    );
  }

  return (
    <Layout>
      <AnimatePage>
        <div className="container py-4">
          <div className="card shadow-sm p-4 mx-auto" style={{ maxWidth: "600px" }}>
            <div className="d-flex align-items-center mb-4">
              <h5 className="fw-extrabold color-dark title-border mb-0">
                Edit Postingan Lost & Found
              </h5>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Judul */}
              <div className="mb-3">
                <label htmlFor="judul" className="form-label">
                  Judul <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="judul"
                  value={form.judul}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Status */}
              <div className="mb-3">
                <label className="form-label">
                  Status <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih Status</option>
                  {statusOptions.map((item, index) => (
                    <option key={index} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* Upload Gambar Baru */}
              <div className="mb-3">
                <label className="form-label">Upload Gambar Baru (Opsional)</label>
                <input
                  type="file"
                  className="form-control"
                  name="gambar"
                  onChange={handleChange}
                  accept="image/*"
                />
                {oldGambar && (
                  <small className="text-muted">
                    Gambar lama akan dipertahankan jika tidak diganti.
                  </small>
                )}
              </div>

              {/* Kategori */}
              <div className="mb-3">
                <label className="form-label">
                  Kategori <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select"
                  name="kategori"
                  value={form.kategori}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih kategori</option>
                  {kategoriOptions.map((opt, i) => (
                    <option key={i} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Lokasi */}
              <div className="mb-3">
                <label className="form-label">
                  Lokasi <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="lokasi"
                  value={form.lokasi}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Waktu */}
              <div className="mb-3">
                <label className="form-label">
                  Waktu <span className="text-danger">*</span>
                </label>
                <input
                  type="datetime-local"
                  className="form-control"
                  name="waktu"
                  value={form.waktu}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Kontak WhatsApp */}
              <div className="mb-3">
                <label className="form-label">Kontak WhatsApp</label>
                <input
                  type="text"
                  className="form-control"
                  name="kontak"
                  value={form.kontak}
                  onChange={handleChange}
                  placeholder="Contoh: 081234567890"
                />
              </div>

              {/* Deskripsi */}
              <div className="mb-4">
                <label className="form-label">
                  Deskripsi Detail {isDeskripsiRequired && <span className="text-danger">*</span>}
                </label>
                <textarea
                  className={`form-control ${!isDeskripsiRequired ? "bg-light" : ""}`}
                  name="deskripsi"
                  rows="3"
                  value={form.deskripsi}
                  onChange={handleChange}
                  disabled={!isDeskripsiRequired}
                  placeholder={
                    isDeskripsiRequired 
                      ? "Tuliskan detail barang yang dicari: warna, merek, ukuran, ciri khusus, dll."
                      : "Deskripsi tidak diperlukan untuk barang yang ditemukan (opsional)"
                  }
                  required={isDeskripsiRequired}
                />
                {!isDeskripsiRequired && (
                  <small className="text-muted">
                    Untuk barang yang ditemukan, deskripsi bersifat opsional
                  </small>
                )}
              </div>

              <div className="text-end">
                <button
                  type="button"
                  className="btn btn-ss btn-secondary rounded-pill fw-bold fs-14-ss shadow-primary-ss me-2"
                  onClick={() => router.push("/smartschool/lost-found")}
                  disabled={submitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-ss btn-primary btn-primary-ss bg-gradient-primary rounded-pill fw-bold fs-14-ss shadow-primary-ss"
                  disabled={submitting}
                >
                  {submitting ? "Memperbarui..." : "Update Postingan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </AnimatePage>
    </Layout>
  );
};

export default Index;