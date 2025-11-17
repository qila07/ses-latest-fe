import { useRouter } from "next/router";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaPen, FaTrash, FaEye, FaCheck, FaTimes, FaArchive, FaChartBar, FaBox, FaUsers, FaFlag, FaCog, FaSearch } from "react-icons/fa";
import swal from "sweetalert";
import Layout from "../../../../components/Layout/Layout";
import AnimatePage from "../../../../components/Shared/AnimatePage/AnimatePage";
import useUser from "../../../../hooks/useUser";
import { 
  getLostFoundItems, 
  getArchivedLostFoundItems,
  deleteLostFoundItem,
  updateLostFoundStatus,
  getAllKategori,
  // getLostFoundClaims,
  // updateClaimStatus
} from "../../../../client/LostFoundClient";

const Index = () => {
  const { user } = useUser();
  const router = useRouter();

  const [tab, setTab] = useState("dashboard");
  const [stats, setStats] = useState({
    totalPosts: 0,
    foundCount: 0,
    lostCount: 0,
    completedCount: 0,
    pendingClaims: 0,
    approvedClaims: 0,
    rejectedClaims: 0,
  });

  const [postList, setPostList] = useState([]);
  const [archivedPosts, setArchivedPosts] = useState([]);
  const [claims, setClaims] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Check admin role
  useEffect(() => {
    if (user && user.role !== "admin") {
      toast.error("Akses ditolak. Hanya admin yang dapat mengakses halaman ini.");
      router.push("/smartschool/lost-found");
    }
  }, [user, router]);

  // Fetch all data
  useEffect(() => {
    if (user?.role === "admin") {
      fetchAllData();
    }
  }, [user]);

  const fetchAllData = async () => {
    try {
      setLoading(true);

      const [posts, archived, categories] = await Promise.all([
        getLostFoundItems(),
        getArchivedLostFoundItems(),
        getAllKategori(),
      ]);

      setPostList(posts || []);
      setArchivedPosts(archived || []);
      setClaims([]); // belum didukung backend
      setKategoriList(categories || []);

      const found = (posts || []).filter(p => p.status === "Ditemukan").length;
      const lost = (posts || []).filter(p => p.status === "Dicari").length;
      const completed = (posts || []).filter(p => p.status === "Selesai").length;

      setStats({
        totalPosts: posts?.length || 0,
        foundCount: found,
        lostCount: lost,
        completedCount: completed,
        pendingClaims: 0,
        approvedClaims: 0,
        rejectedClaims: 0,
      });
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Gagal memuat data dashboard");
    } finally {
      setLoading(false);
    }
  };

  // Handle delete post
  const handleDeletePost = async (id) => {
    const result = await swal({
      title: "Apakah Anda yakin?",
      text: "Postingan akan dihapus permanen!",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    });

    if (result) {
      try {
        await deleteLostFoundItem(id);
        toast.success("Postingan berhasil dihapus");
        fetchAllData();
      } catch (error) {
        toast.error("Gagal menghapus postingan");
      }
    }
  };

  // Handle update status
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await updateLostFoundStatus(id, { status: newStatus });
      toast.success(`Status berhasil diubah menjadi ${newStatus}`);
      fetchAllData();
    } catch (error) {
      toast.error("Gagal mengubah status");
    }
  };

  // Handle claim approval
  const handleClaimAction = async (claimId, action) => {
    try {
      await updateClaimStatus(claimId, action);
      
      if (action === "approved") {
        toast.success("Klaim disetujui! Pelapor akan diberitahu.");
      } else {
        toast.success("Klaim ditolak.");
      }
      
      fetchAllData();
    } catch (error) {
      toast.error("Gagal memproses klaim");
    }
  };

  // Filter posts based on search
  const filteredPosts = postList.filter(post =>
    post.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.deskripsi.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.lokasi.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Dashboard Utama - DESAIN BARU
  const DashboardUtama = () => (
    <div className="container py-4">
      {/* Header dengan Data dan Cari */}
      <div className="row mb-4">
        <div className="col-md-6">
          <h5 className="fw-bold mb-3">Data</h5>
        </div>
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text">
              <FaSearch />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Cari..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Stats Cards - DESAIN BARU */}
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card border-primary shadow-sm h-100">
            <div className="card-body text-center py-3">
              <h4 className="text-primary mb-1">{stats.totalPosts}</h4>
              <p className="fw-bold mb-0 small">Total Postingan</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-info shadow-sm h-100">
            <div className="card-body text-center py-3">
              <h4 className="text-info mb-1">{stats.foundCount}</h4>
              <p className="fw-bold mb-0 small">Barang Ditemukan</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-warning shadow-sm h-100">
            <div className="card-body text-center py-3">
              <h4 className="text-warning mb-1">{stats.lostCount}</h4>
              <p className="fw-bold mb-0 small">Barang Dicari</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-success shadow-sm h-100">
            <div className="card-body text-center py-3">
              <h4 className="text-success mb-1">{stats.completedCount}</h4>
              <p className="fw-bold mb-0 small">Selesai</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabel Postingan - DESAIN BARU */}
      <div className="card shadow-sm">
        <div className="card-body">
          <h6 className="fw-bold mb-3">Daftar Postingan</h6>
          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead className="table-light">
                <tr>
                  <th>No</th>
                  <th>Nama</th>
                  <th>Foto</th>
                  <th>Whatsapp</th>
                  <th>Informasi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredPosts.slice(0, 5).map((post, index) => (
                  <tr key={post.id}>
                    <td>{index + 1}</td>
                    <td>
                      <strong>{post.judul}</strong>
                    </td>
                    <td>
                      <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" 
                           style={{ width: '40px', height: '40px', fontSize: '14px' }}>
                        {post.judul.charAt(0)}
                      </div>
                    </td>
                    <td>
                      <span className="text-muted">-</span>
                    </td>
                    <td>
                      <small>{post.deskripsi?.substring(0, 30)}...</small>
                    </td>
                    <td>
                      <div className="btn-group btn-group-sm">
                        <Link href={`/smartschool/lost-found/detail?id=${post.id}`}>
                          <a className="btn btn-info">
                            <FaEye />
                          </a>
                        </Link>
                        <button className="btn btn-success">
                          <FaCheck />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  // Manajemen Postingan - DESAIN BARU
  const ManajemenPostingan = () => (
    <div className="container py-4">
      {/* Header dengan Daftar Postingan dan Cari */}
      <div className="row mb-4">
        <div className="col-md-6">
          <h5 className="fw-bold mb-3">Daftar Postingan</h5>
        </div>
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text">
              <FaSearch />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Cari Postingan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead className="table-light">
                <tr>
                  <th>No</th>
                  <th>Nama</th>
                  <th>Foto</th>
                  <th>Whatsapp</th>
                  <th>Informasi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredPosts.map((post, index) => (
                  <tr key={post.id}>
                    <td>{index + 1}</td>
                    <td>
                      <strong>{post.judul}</strong>
                    </td>
                    <td>
                      <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" 
                           style={{ width: '40px', height: '40px', fontSize: '14px' }}>
                        {post.judul.charAt(0)}
                      </div>
                    </td>
                    <td>
                      <span className="text-muted">-</span>
                    </td>
                    <td>
                      <div>
                        <small className="text-muted">Status: </small>
                        <span className={`badge ${
                          post.status === "Ditemukan" ? "bg-primary" : 
                          post.status === "Dicari" ? "bg-warning text-dark" : "bg-success"
                        }`}>
                          {post.status}
                        </span>
                        <br />
                        <small className="text-muted">{post.deskripsi?.substring(0, 50)}...</small>
                      </div>
                    </td>
                    <td>
                      <div className="btn-group btn-group-sm">
                        <Link href={`/smartschool/lost-found/detail?id=${post.id}`}>
                          <a className="btn btn-info">
                            <FaEye />
                          </a>
                        </Link>
                        <Link href={`/smartschool/lost-found/edit/${post.id}`}>
                          <a className="btn btn-warning">
                            <FaPen />
                          </a>
                        </Link>
                        <Link href={`/smartschool/lost-found/${post.id}/edit`}>
                          <a className="btn btn-warning">
                            <FaPen />
                          </a>
                        </Link>
                      </div>
                      {post.status !== "Selesai" && (
                        <button
                          className="btn btn-success btn-sm mt-1"
                          onClick={() => handleUpdateStatus(post.id, "Selesai")}
                        >
                          <FaCheck className="me-1" />
                          Selesai
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  // Manajemen Klaim - TAMPILAN TABEL SAMA
  const ManajemenKlaim = () => (
    <div className="container py-4">
      <div className="row mb-4">
        <div className="col-md-6">
          <h5 className="fw-bold mb-3">Daftar Klaim</h5>
        </div>
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text">
              <FaSearch />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Cari Klaim..."
            />
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead className="table-light">
                <tr>
                  <th>No</th>
                  <th>Nama</th>
                  <th>Foto</th>
                  <th>Whatsapp</th>
                  <th>Informasi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {claims.map((claim, index) => (
                  <tr key={claim.id}>
                    <td>{index + 1}</td>
                    <td>
                      <strong>{claim.nama_lengkap}</strong>
                    </td>
                    <td>
                      <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" 
                           style={{ width: '40px', height: '40px', fontSize: '14px' }}>
                        {claim.nama_lengkap?.charAt(0) || "U"}
                      </div>
                    </td>
                    <td>
                      {claim.kontak_whatsapp || "-"}
                    </td>
                    <td>
                      <div>
                        <small className="text-muted">Status: </small>
                        <span className={`badge ${
                          claim.status_klaim === "pending" ? "bg-warning" :
                          claim.status_klaim === "approved" ? "bg-success" : "bg-danger"
                        }`}>
                          {claim.status_klaim === "pending" ? "Menunggu" :
                           claim.status_klaim === "approved" ? "Disetujui" : "Ditolak"}
                        </span>
                        <br />
                        <small className="text-muted">Post: {postList.find(p => p.id === claim.post_id)?.judul || "-"}</small>
                      </div>
                    </td>
                    <td>
                      <div className="btn-group btn-group-sm">
                        {claim.status_klaim === "pending" ? (
                          <>
                            <button
                              className="btn btn-success"
                              onClick={() => handleClaimAction(claim.id, "approved")}
                            >
                              <FaCheck />
                            </button>
                            <button
                              className="btn btn-danger"
                              onClick={() => handleClaimAction(claim.id, "rejected")}
                            >
                              <FaTimes />
                            </button>
                          </>
                        ) : (
                          <span className="text-muted small">Sudah diproses</span>
                        )}
                        <button
                          className="btn btn-info"
                          onClick={() => swal({
                            title: "Detail Klaim",
                            text: `Alasan klaim: ${claim.alasan_klaim}\nLokasi terakhir: ${claim.lokasi_terakhir}`,
                            icon: "info"
                          })}
                        >
                          <FaEye />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  // Pengaturan Sistem - TAMPILAN SEDERHANA
  const PengaturanSistem = () => (
    <div className="container py-4">
      <div className="row mb-4">
        <div className="col-md-6">
          <h5 className="fw-bold mb-3">Pengaturan Sistem</h5>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6">
          <div className="card p-3 mb-3">
            <h6 className="fw-bold mb-2">Kategori Barang</h6>
            <ul className="list-group list-group-flush mb-2">
              {kategoriList.map((kategori, i) => (
                <li key={i} className="list-group-item d-flex justify-content-between align-items-center">
                  {kategori}
                  <button className="btn btn-sm btn-outline-danger">Hapus</button>
                </li>
              ))}
            </ul>
            <div className="input-group">
              <input type="text" className="form-control" placeholder="Kategori baru..." />
              <button className="btn btn-primary">Tambah</button>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card p-3">
            <h6 className="fw-bold mb-2">Statistik Sistem</h6>
            <ul className="list-group list-group-flush">
              <li className="list-group-item d-flex justify-content-between">
                <span>Total Postingan Aktif:</span>
                <strong>{stats.totalPosts}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span>Postingan Diarsipkan:</span>
                <strong>{archivedPosts.length}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span>Total Klaim:</span>
                <strong>{claims.length}</strong>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span>Kategori Tersedia:</span>
                <strong>{kategoriList.length}</strong>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <Layout>
        <AnimatePage>
          <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Memuat...</span>
            </div>
            <span className="ms-3">Memuat dashboard...</span>
          </div>
        </AnimatePage>
      </Layout>
    );
  }

  return (
    <Layout>
      <AnimatePage>
        <div className="container-fluid py-3">
          <div className="row">
            <div className="col-12">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h3 className="fw-bold mb-1">Admin Lost & Found</h3>
                  <p className="text-muted mb-0">Kelola semua aktivitas Lost & Found</p>
                </div>
                <Link href="/smartschool/lost-found">
                  <a className="btn btn-outline-primary">
                    Kembali ke Lost & Found
                  </a>
                </Link>
              </div>

              <ul className="nav nav-pills justify-content-center mb-4">
                {[
                  { key: "dashboard", label: "Dashboard", icon: <FaChartBar /> },
                  { key: "post", label: "Postingan", icon: <FaBox /> },
                  { key: "claim", label: "Klaim", icon: <FaFlag /> },
                  { key: "setting", label: "Pengaturan", icon: <FaCog /> },
                ].map((t) => (
                  <li className="nav-item" key={t.key}>
                    <button
                      className={`nav-link d-flex align-items-center ${tab === t.key ? "active fw-bold" : ""}`}
                      onClick={() => setTab(t.key)}
                    >
                      {t.icon}
                      <span className="ms-2">{t.label}</span>
                    </button>
                  </li>
                ))}
              </ul>

              {tab === "dashboard" && <DashboardUtama />}
              {tab === "post" && <ManajemenPostingan />}
              {tab === "claim" && <ManajemenKlaim />}
              {tab === "setting" && <PengaturanSistem />}
            </div>
          </div>
        </div>
      </AnimatePage>
    </Layout>
  );
};

export default Index;