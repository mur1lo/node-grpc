const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, 'proto/biblioteca.proto');

const LIVRO_STATUS = {
    DISPONIVEL: 'disponivel',
    EMPRESTADO: 'emprestado'
};

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
});

const bibliotecaProto = grpc.loadPackageDefinition(packageDefinition).biblioteca;

const acervo = {
    "O Senhor dos Anéis": { status: LIVRO_STATUS.DISPONIVEL, usuario: null },
    "Duna": { status: LIVRO_STATUS.DISPONIVEL, usuario: null },
    "Fundação": { status: LIVRO_STATUS.EMPRESTADO, usuario: "murilo" },
    "1984": { status: LIVRO_STATUS.DISPONIVEL, usuario: null },
    "O Guia do Mochileiro das Galáxias": { status: LIVRO_STATUS.EMPRESTADO, usuario: "murilo" },
};

console.log("Acervo inicial:", acervo);

const servidorBiblioteca = {
    listarLivrosDisponiveis: (_, callback) => {
        const livrosDisponiveis = Object.keys(acervo).filter(
            (titulo) => acervo[titulo].status === LIVRO_STATUS.DISPONIVEL
        );
        callback(null, { titulos: livrosDisponiveis });
    },

    reservarLivro: (call, callback) => {
        const { titulo, usuario } = call.request;
        const livro = acervo[titulo];

        if (livro && livro.status === LIVRO_STATUS.DISPONIVEL) {
            livro.status = LIVRO_STATUS.EMPRESTADO;
            livro.usuario = usuario;
            console.log(`[RESERVA] Livro "${titulo}" reservado para "${usuario}".`);
            callback(null, { sucesso: true, mensagem: "Livro reservado com sucesso!" });
        } else {
            console.log(`[FALHA RESERVA] Livro "${titulo}" indisponível ou inexistente.`);
            callback(null, { sucesso: false, mensagem: "Livro indisponível ou não encontrado." });
        }
    },

    devolverLivro: (call, callback) => {
        const { titulo, usuario } = call.request;
        const livro = acervo[titulo];

        if (livro && livro.status === LIVRO_STATUS.EMPRESTADO && livro.usuario === usuario) {
            livro.status = LIVRO_STATUS.DISPONIVEL;
            livro.usuario = null;
            console.log(`[DEVOLUÇÃO] Livro "${titulo}" devolvido por "${usuario}".`);
            callback(null, { sucesso: true, mensagem: "Livro devolvido com sucesso!" });
        } else {
            console.log(`[FALHA DEVOLUÇÃO] Livro "${titulo}" não pôde ser devolvido por "${usuario}".`);
            callback(null, { sucesso: false, mensagem: "Devolução falhou. Verifique o título e o usuário." });
        }
    },

    listarLivrosUsuario: (call, callback) => {
        const { usuario } = call.request;
        const livrosDoUsuario = Object.keys(acervo).filter(
            (titulo) => acervo[titulo].usuario === usuario
        );
        callback(null, { titulos: livrosDoUsuario });
    },
};

function main() {
    const server = new grpc.Server();
    server.addService(bibliotecaProto.BibliotecaService.service, servidorBiblioteca);

    const endereco = '0.0.0.0:50051';
    server.bindAsync(endereco, grpc.ServerCredentials.createInsecure(), (err, port) => {
        if (err) {
            console.error("erro ao iniciar o servidor:", err);
            return;
        }
        server.start();
        console.log(`servidor da biblioteca na porta ${endereco}`);
    });
}

main();