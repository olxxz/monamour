// Nossa árvore: três widgets num script só.
//
// Como usar
// 1. No app Scriptable, crie um script novo chamado "Nossa árvore" e cole tudo isto.
// 2. Preencha SITE e FOTOS (e HORAS, se quiser mudar o ritmo) logo abaixo.
// 3. Na Tela de Início, adicione um widget do Scriptable (pequeno ou médio), segure nele,
//    toque em Editar Widget, escolha "Nossa árvore" em Script e escreva em Parameter:
//      quarto    a sala com a árvore no meio
//      bola      a bola de vidro, que troca de foto ao longo do dia
//      estante   o globo de neve na estante
//    Para ter os três, adicione três widgets, cada um com a sua palavra.

const SITE = "https://olxxz.github.io/monamour/"; // endereço do site, com a barra no fim
const FOTOS = 12;                                              // quantas fotos existem
const HORAS = 3;                                               // de quantas em quantas horas a foto troca (24 = uma por dia)

const pedido = String(args.widgetParameter || "bola").trim().toLowerCase();
const qual = ["quarto", "bola", "estante"].includes(pedido) ? pedido : "bola";
const tamanho = config.widgetFamily === "medium" ? "medio" : "pequeno";

const agora = new Date();
const horaLocal = Math.floor((agora.getTime() - agora.getTimezoneOffset() * 60000) / 3600000);
const vez = Math.floor(horaLocal / HORAS); // muda sempre nos mesmos horários: 0h, 3h, 6h...
const numero = String((vez % FOTOS) + 1).padStart(2, "0");
const nome = qual === "bola" ? `bola-${tamanho}-${numero}.jpg` : `${qual}-${tamanho}.jpg`;

// Guarda a imagem no aparelho, para o widget continuar aparecendo sem internet
const fm = FileManager.local();
const pasta = fm.joinPath(fm.documentsDirectory(), "nossa-arvore");
if (!fm.fileExists(pasta)) fm.createDirectory(pasta);
const arquivo = fm.joinPath(pasta, nome);

let imagem = null;
try {
  const busca = new Request(SITE + "widget/" + nome);
  busca.timeoutInterval = 15;
  const baixada = await busca.loadImage();
  if (busca.response.statusCode === 200) {
    imagem = baixada;
    fm.writeImage(arquivo, imagem);
  }
} catch (erro) {
  console.log("Sem conexão com o site: " + erro);
}
if (!imagem && fm.fileExists(arquivo)) imagem = fm.readImage(arquivo);

const widget = new ListWidget();
widget.setPadding(0, 0, 0, 0);
widget.backgroundColor = new Color("#160d12");
widget.url = SITE; // tocar no widget abre a árvore 3D
if (imagem) {
  widget.backgroundImage = imagem;
} else {
  const texto = widget.addText("A imagem ainda não carregou");
  texto.textColor = new Color("#f8ebe2");
  texto.font = Font.systemFont(14);
  texto.centerAlignText();
}

// Pede a próxima foto quando chega a hora da troca (o iPhone escolhe o momento exato)
widget.refreshAfterDate = new Date(((vez + 1) * HORAS * 60 + agora.getTimezoneOffset() + 1) * 60000);

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentSmall(); // ao tocar no play dentro do app, mostra uma prévia
Script.complete();
