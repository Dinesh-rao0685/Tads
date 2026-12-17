import http from "http";
import dns from 'node:dns';
import jwt from 'jsonwebtoken';
import 'dotenv/config'; 
import { Server } from "socket.io"; 
import app from "./src/app.js";
import connectdb from "./src/config/db.js";

dns.setDefaultResultOrder('ipv4first');

// 🏗️ एक्सप्रेस ऐप को HTTP सर्वर में रैप करें
const server = http.createServer(app);

// 🔌 Socket.io सर्वर कॉन्फ़िगरेशन
const io = new Server(server, {
    cors: {
        origin: (origin, callback) => callback(null, true),
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        credentials: true
    }
});

// 🛡️ सॉकेट ऑथेंटिकेशन (JWT का उपयोग करके)
io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication error: Token missing"));

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) return next(new Error("Authentication error: Invalid token"));
        socket.user = decoded; // यूजर आईडी सॉकेट के साथ अटैच करें
        next();
    });
});

// 📡 लाइव कनेक्शन मॉनिटर
io.on('connection', (socket) => {
    const rawId = socket.user?._id || socket.user?.id;
    const userId = rawId ? String(rawId) : null;
    const rawRole = String(socket.user?.role || '').trim();
    const userRole =
        rawRole.toLowerCase() === 'company'
            ? 'Company'
            : rawRole.toLowerCase() === 'driver'
            ? 'Driver'
            : rawRole || null;

    if (userId) {
        socket.join(userId);
    }
    if (userRole) {
        socket.join(`role:${userRole}`);
    }

    console.log(`📡 User connected: ${socket.id} (User: ${userId}, Role: ${userRole})`);
    
    // 🚗 ड्राइवर का पर्सनल रूम जॉइन करना
    socket.on('join_driver_room', (driverId) => {
        if (driverId) {
            socket.join(driverId.toString());
            console.log(`🔒 Driver joined private room: ${driverId}`);
        }
    });

    socket.on('join_company_room', (companyId) => {
        if (companyId) {
            socket.join(companyId.toString());
        }
    });

    // 📍 ड्राइवर से लोकेशन अपडेट रिसीव करना
    socket.on('update_driver_location', (data) => {
        if (!data?.driverId) return;
        const driverId = String(data.driverId);
        // कंपनी डैशबोर्ड और ड्राइवर रूम को लाइव लोकेशन ब्रॉडकास्ट करें
        io.to('role:Company').emit('driver_location_updated', data);
        io.to(driverId).emit('driver_location_updated', data);
    });

    socket.on('disconnect', () => {
        console.log('🔌 User disconnected');
    });
});

// 🎯 'io' को app में सेट करें ताकि कंट्रोलर्स में use कर सकें
app.set('io', io);

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    connectdb();
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`⚡ Real-time WebSockets & Auth enabled`);
});