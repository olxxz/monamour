const site = "https://olxxz.github.io/monamour/";
const nome = config.widgetFamily === "small" ? "estante-pequeno.jpg" : "estante-medio.jpg";

const fm = FileManager.local();
const copia = fm.joinPath(fm.documentsDirectory(), nome);
let imagem = null;
try {
  const pedido = new Request(site + "widget/" + nome);
  pedido.timeoutInterval = 15;
  const nova = await pedido.loadImage();
  if (pedido.response.statusCode === 200) {
    imagem = nova;
    fm.writeImage(copia, nova);
  }
} catch (erro) {}
if (!imagem && fm.fileExists(copia)) imagem = fm.readImage(copia);

const w = new ListWidget();
w.backgroundColor = new Color("#160d12");
w.url = site;
if (imagem) w.backgroundImage = imagem;
else w.addText("Quase...").textColor = Color.white();
w.refreshAfterDate = new Date(Date.now() + 21600000);

if (config.runsInWidget) Script.setWidget(w);
else await w.presentMedium();
Script.complete();
