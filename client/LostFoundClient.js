import axios from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8001";

/* ============================================================
   ✅ BAGIAN UTAMA: Lost & Found Posting
============================================================ */

// Ambil semua postingan Lost & Found
export async function getLostFoundItems() {
  try {
    const res = await axios.get(`${baseURL}/lostfound`);
    if (res.data.success && Array.isArray(res.data.data)) {
      return res.data.data;
    } else {
      console.error("Format data tidak sesuai:", res.data);
      return [];
    }
  } catch (error) {
    console.error("Gagal ambil Lost & Found:", error);
    throw new Error("Gagal mengambil data Lost & Found");
  }
}

// Ambil semua arsip (status: Selesai)
export async function getArchivedLostFoundItems() {
  try {
    const res = await axios.get(`${baseURL}/lostfound/arsip`);
    return Array.isArray(res.data?.data) ? res.data.data : [];
  } catch (error) {
    console.error("Gagal ambil arsip:", error);
    return [];
  }
}

// Ambil satu postingan berdasarkan ID
export async function getLostFoundById(id) {
  try {
    const res = await axios.get(`${baseURL}/lostfound/${id}`);
    if (res.data.success && res.data.data) {
      return res.data.data;
    } else {
      console.error("Data tidak ditemukan:", res.data);
      throw new Error("Data tidak ditemukan");
    }
  } catch (error) {
    console.error(`Gagal ambil data Lost & Found ID ${id}:`, error);
    throw new Error(`Gagal mengambil data: ${error.response?.data?.message || error.message}`);
  }
}

// Ambil semua kategori Lost & Found
export async function getAllKategori() {
  try {
    const res = await axios.get(`${baseURL}/lostfound/kategori`);
    if (res.data.success && Array.isArray(res.data.data)) {
      return res.data.data;
    }
    return ["Barang", "Buku", "Elektronik", "Dokumen", "Kunci", "Dompet", "Tas", "Sepatu", "HP", "Lainnya"];
  } catch (error) {
    console.error("Gagal ambil kategori:", error);
    return ["Barang", "Buku", "Elektronik", "Dokumen", "Kunci", "Dompet", "Tas", "Sepatu", "HP", "Lainnya"];
  }
}

// Tambah postingan baru Lost & Found
export async function createLostFound(data) {
  try {
    const res = await axios.post(`${baseURL}/lostfound`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.data;
  } catch (error) {
    console.error("Gagal membuat postingan:", error);
    throw new Error("Gagal membuat postingan Lost & Found");
  }
}

// Update postingan Lost & Found
export const updateLostFound = async (id, formData) => {
  try {
    if (!formData.has('metode_pengembalian')) formData.append('metode_pengembalian', '');
    if (!formData.has('bukti_penyerahan')) formData.append('bukti_penyerahan', '');
    if (!formData.has('ciri_ciri_unik')) formData.append('ciri_ciri_unik', '');
    if (!formData.has('informasi_tambahan')) formData.append('informasi_tambahan', '');

    const res = await axios.put(`${baseURL}/lostfound/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (res.data.success) return res.data.data;
    throw new Error(res.data.message || "Gagal update data");
  } catch (error) {
    console.error("Error update lost found:", error);
    throw new Error(error.response?.data?.message || "Gagal mengupdate postingan");
  }
};

// Hapus postingan Lost & Found
export const deleteLostFoundItem = async (id) => {
  try {
    const response = await axios.delete(`${baseURL}/lostfound/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error delete item:", error);
    throw new Error(error.response?.data?.message || "Gagal menghapus postingan");
  }
};

// Update status Lost & Found
export const updateLostFoundStatus = async (id, { status }) => {
  try {
    const current = await getLostFoundById(id);

    const formData = new FormData();
    formData.append('judul', current.judul || '');
    formData.append('status', status);
    formData.append('kategori', current.kategori || '');
    formData.append('lokasi', current.lokasi || '');
    formData.append('waktu', current.waktu || '');
    formData.append('kontak', current.kontak || '');
    formData.append('deskripsi', current.deskripsi || '-');
    formData.append('created_by', current.created_by || '');
    formData.append('metode_pengembalian', current.metode_pengembalian || '');
    formData.append('bukti_penyerahan', current.bukti_penyerahan || '');
    formData.append('ciri_ciri_unik', current.ciri_ciri_unik || '');
    formData.append('informasi_tambahan', current.informasi_tambahan || '');

    const res = await axios.put(`${baseURL}/lostfound/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  } catch (error) {
    console.error("Error update status:", error);
    throw new Error(error.response?.data?.message || "Gagal mengupdate status");
  }
};

/* ============================================================
   ✅ BAGIAN BARU: Tabel lostfound_laporan_pengembalian
============================================================ */

// Ambil semua laporan pengembalian (admin)
export const getLaporanPengembalian = async () => {
  try {
    const res = await axios.get(`${baseURL}/lostfound/laporan`);
    return Array.isArray(res.data?.data) ? res.data.data : [];
  } catch (error) {
    console.error("Gagal ambil laporan pengembalian:", error);
    return [];
  }
};

// Ambil laporan pengembalian berdasarkan ID Lost & Found
export const getLaporanByLostFoundId = async (lostFoundId) => {
  try {
    const res = await axios.get(`${baseURL}/lostfound/laporan/${lostFoundId}`);
    return res.data?.data || null;
  } catch (error) {
    console.error("Gagal ambil laporan item:", error);
    return null;
  }
};

// Kirim laporan klaim barang hilang
export const submitKlaimBarang = async (formData) => {
  try {
    formData.append("jenis_form", "Klaim");
    const res = await axios.post(`${baseURL}/lostfound/laporan`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    console.error("Gagal kirim klaim:", error);
    throw new Error(error.response?.data?.message || "Gagal mengirim klaim barang");
  }
};


// Kirim laporan penemuan barang
export const submitLaporanPenemuan = async (formData) => {
  try {
    if (!formData.has("lost_and_found_id")) throw new Error("ID barang tidak ditemukan!");
    formData.append("jenis_form", "Penemuan");

    const res = await axios.post(`${baseURL}/lostfound/laporan`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return res.data;
  } catch (error) {
    console.error("Gagal kirim laporan penemuan:", error);
    throw new Error(error.response?.data?.message || "Gagal mengirim laporan penemuan");
  }
};
