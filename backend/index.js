import http from "http";
import dns from 'node:dns';
import jwt from 'jsonwebtoken';
import 'dotenv/config'; 
import { Server } from "socket.io"; 
import app from "./src/app.js";
import connectdb from "./src/config/db.js";
import User from "./src/model/user.model.js";
import Assignment from "./src/model/assignment.model.js";
import Campaign from "./src/model/campaign.model.js";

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
    socket.on('update_driver_location', async (data) => {
        const driverId = String(data?.driverId || userId || '').trim();
        const lat = Number(data?.lat);
        const lng = Number(data?.lng);
        if (!driverId || !Number.isFinite(lat) || !Number.isFinite(lng)) return;

        const accuracy = Number.isFinite(Number(data?.accuracy)) ? Number(data.accuracy) : null;
        const speed = Number.isFinite(Number(data?.speed)) ? Number(data.speed) : null;
        const heading = Number.isFinite(Number(data?.heading)) ? Number(data.heading) : null;
        const updatedAt = new Date();

        const payload = {
            driverId,
            lat,
            lng,
            accuracy,
            speed,
            heading,
            updatedAt: updatedAt.toISOString(),
        };

        try {
            await User.findByIdAndUpdate(driverId, {
                $set: {
                    lastLocation: {
                        lat,
                        lng,
                        accuracy,
                        speed,
                        heading,
                        updatedAt,
                    },
                },
            });

            // Scope live telemetry strictly to companies that have active/approved wraps with this driver
            const activeAssignments = await Assignment.find({
                driverId,
                status: { $in: ['approved', 'running'] },
            })
                .populate('campaignId', 'companyId')
                .lean();

            const companyRooms = new Set();
            activeAssignments.forEach((a) => {
                const cId = a?.campaignId?.companyId;
                if (cId) companyRooms.add(String(cId));
            });

            if (companyRooms.size > 0) {
                companyRooms.forEach((room) => {
                    io.to(room).emit('driver_location_updated', payload);
                });
            }
            io.to(driverId).emit('driver_location_updated', payload);
        } catch (err) {
            console.error('Driver location sync error:', err?.message);
        }
    });

    // Company dashboard requests immediate GPS ping from its assigned active drivers
    socket.on('request_driver_locations', async () => {
        if (userRole !== 'Company' || !userId) return;
        try {
            const companyCampaigns = await Campaign.find({ companyId: userId }).select('_id').lean();
            const campaignIds = companyCampaigns.map((c) => c._id);
            if (!campaignIds.length) return;

            const assignments = await Assignment.find({
                campaignId: { $in: campaignIds },
                status: { $in: ['approved', 'running'] },
            })
                .select('driverId')
                .lean();

            const driverIds = [...new Set(assignments.map((a) => String(a.driverId)).filter(Boolean))];
            driverIds.forEach((dId) => {
                io.to(dId).emit('ping_driver_location', { requestedBy: userId });
            });
        } catch (err) {
            console.error('Request driver locations error:', err?.message);
        }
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