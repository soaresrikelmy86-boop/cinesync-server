const io = require("socket.io")(3000, {
    cors: {
        origin: "*",
    }
});

console.log("👻 Servidor de Voz CINESYNC rodando na porta 3000!");
console.log("Aguardando conexões...");

io.on("connection", (socket) => {
    console.log(`[+] Novo usuário conectado: ${socket.id}`);

    // Quando o usuário entra na sala do filme
    socket.on("join_room", (roomId) => {
        socket.join(roomId);
        console.log(`Socket ${socket.id} entrou na sala: ${roomId}`);
        
        // Avisa APENAS os outros que alguém novo chegou
        socket.broadcast.to(roomId).emit("user_joined", socket.id);
    });

    // 1. Recebe a oferta de conexão (Offer) e repassa
    socket.on("offer", (payload) => {
        console.log(`Encaminhando Oferta de ${socket.id} para ${payload.target}`);
        // Adiciona quem está mandando (senderId) para o outro saber quem responder
        payload.senderId = socket.id;
        io.to(payload.target).emit("offer", payload);
    });

    // 2. Recebe a resposta (Answer) e repassa
    socket.on("answer", (payload) => {
        console.log(`Encaminhando Resposta para ${payload.target}`);
        io.to(payload.target).emit("answer", payload);
    });

    // 3. Recebe candidatos de rede (ICE) e repassa
    socket.on("ice-candidate", (payload) => {
        io.to(payload.target).emit("ice-candidate", payload);
    });

    socket.on("disconnect", () => {
        console.log(`[-] Usuário saiu: ${socket.id}`);
    });
});