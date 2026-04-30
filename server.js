const express = require('express');
const fs = require('fs');
const app = express();

const DATA_FILE = 'links.json';

// =======================
// Helper
// =======================
function readLinks() {
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, '{}');
    }
    return JSON.parse(fs.readFileSync(DATA_FILE));
}

function saveLinks(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// =======================
// Routes
// =======================

// Home
app.get('/', (req, res) => {
    res.send("🚀 Server aktif");
});

// Create link
// /create?code=test&url=https://youtube.com
app.get('/create', (req, res) => {
    const { code, url } = req.query;

    if (!code || !url) {
        return res.send("❌ Isi: ?code=nama&url=link");
    }

    let links = readLinks();

    if (links[code]) {
        return res.send("⚠️ Code sudah dipakai");
    }

    links[code] = {
        url: url,
        clicks: 0
    };

    saveLinks(links);

    res.send(`✅ Link: http://localhost:3000/${code}`);
});

// Statistik sederhana
app.get('/stats/:code', (req, res) => {
    let links = readLinks();
    const code = req.params.code;

    if (!links[code]) {
        return res.send("❌ Link tidak ada");
    }

    res.send(`
        <h2>Statistik</h2>
        <p>Code: ${code}</p>
        <p>URL: ${links[code].url}</p>
        <p>Clicks: ${links[code].clicks}</p>
    `);
});

// Redirect + hitung klik
app.get('/:code', (req, res) => {
    let links = readLinks();
    const code = req.params.code;

    if (!links[code]) {
        return res.send("❌ Link tidak ditemukan");
    }

    // tambah klik
    links[code].clicks += 1;
    saveLinks(links);

    const target = links[code].url;

    res.send(`
<!DOCTYPE html>
<html>
<head>
    <title>Loading...</title>
    <style>
        body {
            font-family: Arial;
            text-align: center;
            background: #0f172a;
            color: white;
            padding-top: 100px;
        }
        .box {
            background: #1e293b;
            padding: 30px;
            border-radius: 10px;
            display: inline-block;
        }
        button {
            padding: 10px 20px;
            font-size: 16px;
            background: #22c55e;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            display: none;
        }
    </style>
</head>
<body>

    <div class="box">
    <h2>⏳ Tunggu <span id="count">5</span> detik...</h2>
    <p>Menuju link tujuan</p>

    <!-- SLOT IKLAN -->
    <div style="margin:20px 0; padding:15px; background:#0ea5e9; border-radius:8px;">
        <p>📢 Iklan akan tampil di sini</p>
    </div>

    <button id="skipBtn" onclick="goLink()">Skip</button>
    </div>

    <script>
        let time = 5;

        const countdown = setInterval(() => {
            time--;
            document.getElementById("count").innerText = time;

            if (time <= 0) {
                clearInterval(countdown);
                document.getElementById("skipBtn").style.display = "inline-block";
            }
        }, 1000);

        function goLink() {
            window.location.href = "${target}";
        }
    </script>

</body>
</html>
`);
});

// =======================
app.listen(3000, () => {
    console.log("🔥 Server jalan di http://localhost:3000");
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Server jalan di port " + PORT);
});
});