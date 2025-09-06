const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const prompt = require('prompt-sync')({ sigint: true });

const PROTO_PATH = path.join(__dirname, 'proto/biblioteca.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
});

const bibliotecaProto = grpc.loadPackageDefinition(packageDefinition).biblioteca;
const client = new bibliotecaProto.BibliotecaService('localhost:50051', grpc.credentials.createInsecure());

function exibirMenu() {
    console.log("\n--- Menu da Biblioteca ---");
    console.log("1. Listar livros disponíveis");
    console.log("2. Reservar um livro");
    console.log("3. Devolver um livro");
    console.log("4. Listar meus livros");
    console.log("5. Sair");
    return prompt("Escolha uma opção: ");
}

async function main() {
    let encerrar = false;

    while (!encerrar) {
        const escolha = exibirMenu();

        switch (escolha) {
            case '1':
                await listarDisponiveis();
                break;
            case '2':
                await reservar();
                break;
            case '3':
                await devolver();
                break;
            case '4':
                await listarMeusLivros();
                break;
            case '5':
                console.log("Até logo!");
                encerrar = true;
                break;
            default:
                console.log("Opção inválida. Tente novamente.");
        }
    }
}

function listarDisponiveis() {
    return new Promise((resolve) => {
        client.listarLivrosDisponiveis({}, (err, response) => {
            if (err) {
                console.error("Erro ao listar livros:", err.details);
            } else {
                console.log("\n--- Livros Disponíveis ---");
                if (response.titulos.length === 0) {
                    console.log("Nenhum livro disponível no momento.");
                } else {
                    response.titulos.forEach(titulo => console.log(`- ${titulo}`));
                }
            }
            resolve();
        });
    });
}

function reservar() {
    return new Promise((resolve) => {
        const titulo = prompt("Digite o título do livro que deseja reservar: ");
        const usuario = prompt("Digite seu nome de usuário: ");
        client.reservarLivro({ titulo, usuario }, (err, response) => {
            if (err) {
                console.error("Erro ao reservar:", err.details);
            } else {
                console.log(`\n> ${response.mensagem}`);
            }
            resolve();
        });
    });
}

function devolver() {
    return new Promise((resolve) => {
        const titulo = prompt("Digite o título do livro que deseja devolver: ");
        const usuario = prompt("Digite seu nome de usuário: ");
        client.devolverLivro({ titulo, usuario }, (err, response) => {
            if (err) {
                console.error("Erro ao devolver:", err.details);
            } else {
                console.log(`\n> ${response.mensagem}`);
            }
            resolve();
        });
    });
}

function listarMeusLivros() {
    return new Promise((resolve) => {
        const usuario = prompt("Digite seu nome de usuário para ver seus livros: ");
        client.listarLivrosUsuario({ usuario }, (err, response) => {
            if (err) {
                console.error("Erro ao listar seus livros:", err.details);
            } else {
                console.log(`\n--- Livros com ${usuario} ---`);
                if (response.titulos.length === 0) {
                    console.log("Você não possui nenhum livro emprestado.");
                } else {
                    response.titulos.forEach(titulo => console.log(`- ${titulo}`));
                }
            }
            resolve();
        });
    });
}

main();