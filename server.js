// File: server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.static('public'));

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Mengizinkan akses dari mana saja (HP/Web)
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('Klien baru terhubung dengan ID:', socket.id);

    // 1. Klien (PC atau HP) bergabung ke dalam Room yang sama
    socket.on('join-room', (data) => {
        socket.join(data.roomId);
        console.log(`[${data.role}] bergabung ke room: ${data.roomId}`);
        // Memberitahu klien lain di room yang sama
        socket.to(data.roomId).emit('user-joined', { id: socket.id, role: data.role });
    });

    // 2. Meneruskan data WebRTC untuk streaming layar (Offer, Answer, ICE)
    socket.on('offer', (data) => {
        socket.to(data.roomId).emit('offer', data.offer);
    });

    socket.on('answer', (data) => {
        socket.to(data.roomId).emit('answer', data.answer);
    });

    socket.on('ice-candidate', (data) => {
        socket.to(data.roomId).emit('ice-candidate', data.candidate);
    });

    // 3. Meneruskan kontrol Mouse dan Keyboard dari HP ke PC
    socket.on('mouse-event', (data) => {
        socket.to(data.roomId).emit('mouse-event', data);
    });

    socket.on('key-event', (data) => {
        socket.to(data.roomId).emit('key-event', data);
    });
// Meneruskan streaming gambar layar dari PC ke HP
    socket.on('screen-data', (data) => {
        // Meneruskan seluruh data (gambar + koordinat kursor)
        socket.to(data.roomId).emit('screen-data', data);
    });

    socket.on('disconnect', () => {
        console.log('Klien terputus:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Signaling Server berjalan dengan baik di port ${PORT}`);
});