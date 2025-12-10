// GANTI PORT INI SESUAI BACKEND ANDA
const API_BASE_URL = "http://localhost:5252/api"; 

document.addEventListener("DOMContentLoaded", () => {
    loadBarang();
    loadPemesanan();
});

// 1. Mengambil Data Barang untuk Dropdown
async function loadBarang() {
    try {
        const response = await fetch(`${API_BASE_URL}/barang`);
        const data = await response.json();
        
        const select = document.getElementById("selectBarang");
        select.innerHTML = '<option value="">-- Pilih Barang --</option>';

        data.forEach(barang => {
            const option = document.createElement("option");
            option.value = barang.idBarang;
            // Menampilkan Nama dan Harga serta Stok
            option.textContent = `${barang.namaBarang} (Stok: ${barang.stok}) - Rp ${barang.harga}`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error("Gagal memuat barang:", error);
    }
}

// 2. Mengambil Data Pemesanan untuk Tabel
async function loadPemesanan() {
    try {
        const response = await fetch(`${API_BASE_URL}/pemesanan`);
        const data = await response.json();

        const tableBody = document.getElementById("tableBody");
        tableBody.innerHTML = ""; // Bersihkan tabel

        data.forEach(pesanan => {
            const row = document.createElement("tr");

            // Format Tanggal
            const date = new Date(pesanan.tanggalPemesanan).toLocaleDateString("id-ID", {
                day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
            });

            // Format Rupiah
            const total = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(pesanan.totalBayar);

            row.innerHTML = `
                <td>${pesanan.idPemesanan}</td>
                <td>${pesanan.namaBarang}</td>
                <td>${pesanan.namaPembeli}</td>
                <td>${pesanan.jumlah}</td>
                <td>${total}</td>
                <td>${date}</td>
                <td>
                    <button class="btn-danger" onclick="hapusPesanan(${pesanan.idPemesanan})">Hapus</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        console.error("Gagal memuat pesanan:", error);
    }
}

// 3. Menangani Submit Form (Buat Pesanan Baru)
document.getElementById("orderForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const idBarang = document.getElementById("selectBarang").value;
    const namaPembeli = document.getElementById("inputNama").value;
    const jumlah = document.getElementById("inputJumlah").value;
    const errorMsg = document.getElementById("errorMessage");

    if (!idBarang) {
        alert("Harap pilih barang!");
        return;
    }

    const payload = {
        idBarang: parseInt(idBarang),
        namaPembeli: namaPembeli,
        jumlah: parseInt(jumlah)
    };

    try {
        const response = await fetch(`${API_BASE_URL}/pemesanan`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            // Jika error (misal stok habis)
            const errorData = await response.json();
            throw new Error(errorData.message || "Gagal membuat pesanan");
        }

        // Reset Form
        document.getElementById("orderForm").reset();
        errorMsg.style.display = "none";
        
        // Refresh Data
        alert("Pesanan berhasil dibuat!");
        loadPemesanan(); // Refresh tabel pesanan
        loadBarang();    // Refresh dropdown barang (karena stok berkurang)

    } catch (error) {
        errorMsg.textContent = error.message;
        errorMsg.style.display = "block";
    }
});

// 4. Fungsi Hapus Pesanan
async function hapusPesanan(id) {
    if (!confirm("Apakah Anda yakin ingin menghapus pesanan ini? Stok akan dikembalikan.")) return;

    try {
        const response = await fetch(`${API_BASE_URL}/pemesanan/${id}`, {
            method: "DELETE"
        });

        if (response.ok) {
            alert("Pesanan berhasil dihapus.");
            loadPemesanan();
            loadBarang(); // Refresh dropdown barang (karena stok bertambah)
        } else {
            alert("Gagal menghapus pesanan.");
        }
    } catch (error) {
        console.error("Error:", error);
    }
}