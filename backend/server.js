const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'my-secret-pw',
    database: 'yuedustore'
});

db.connect(err => {
    if (err) {
        console.error('Gagal koneksi:', err);
        return;
    };
    console.log('Koneksi database berhasil');
});

// --- GET ALL PRODUCTS ---
app.get("/products", (req, res) => {
    db.query("SELECT * FROM products", (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

// --- ADD NEW PRODUCT ---
app.post("/products", (req, res) => {
    const { name, price, stock, image } = req.body;
    const sql = "INSERT INTO products (name, price, stock, image) VALUES (?, ?, ?, ?)";
    
    db.query(sql, [name, price, stock, image || ""], (err, result) => {
        if (err) {
            console.error("Error MySQL:", err);
            return res.status(500).json(err); 
        }
        res.status(201).send("Produk berhasil masuk");
    });
});

// --- DELETE PRODUCT (TAMBAHAN BARU) ---
// Route ini menangani penghapusan berdasarkan ID
app.delete("/products/:id", (req, res) => {
    const { id } = req.params; // Mengambil ID dari URL (contoh: /products/5)
    const sql = "DELETE FROM products WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error("Error saat menghapus:", err);
            return res.status(500).json({ error: "Gagal menghapus data dari database" });
        }
        
        // Cek apakah ada baris yang terhapus
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Produk tidak ditemukan" });
        }

        res.json({ message: "Produk berhasil dihapus" });
    });
});

app.listen(5000, () => console.log("Server running on port 5000 | Yuedu Store Backend"));