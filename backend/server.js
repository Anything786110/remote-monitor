const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Store connected devices
let devices = {};

io.on('connection', (socket) => {
    console.log(`Device connected: ${socket.id}`);
    
    // Handle Pairing Request (Controller asks to pair with Client)
    socket.on('pair_request', (data) => {
        const { clientId, controllerId } = data;
        
        // Generate a simple session token
        const sessionToken = uuidv4();
        
        // Store mapping
        devices[clientId] = { 
            id: clientId, 
            controllerId: controllerId, 
            status: 'paired',
            token: sessionToken
        };
        
        // Notify Controller that pairing is successful
        io.to(controllerId).emit('pair_success', { clientId, sessionToken });
    });

    // Handle Commands from Controller to Client
    socket.on('command', (data) => {
        const { clientId, command, payload } = data;
        // Forward command to the specific client
        io.to(clientId).emit('execute_command', { command, payload });
    });

    // Handle WebRTC Signaling (Offer/Answer)
    socket.on('webrtc_offer', (data) => {
        io.to(data.controllerId).emit('webrtc_offer', data.offer);
    });

    socket.on('webrtc_answer', (data) => {
        io.to(data.clientId).emit('webrtc_answer', data.answer);
    });

    socket.on('disconnect', () => {
        console.log(`Device disconnected: ${socket.id}`);
        delete devices[socket.id];
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
