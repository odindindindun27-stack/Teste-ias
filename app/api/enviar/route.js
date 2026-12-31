import { put } from "@vercel/blob";

export const maxDuration = 60;

export async function POST(req) {
  const chave = new URL(req.url).searchParams.get("chave");
  if (!process.env.CHAVE || chave !== process.env.CHAVE)
    return new Response("Não autorizado", { status: 401 });

  const form = await req.formData();
  const id = Date.now();
  const arquivos = [];
  for (const f of form.getAll("arquivo")) {
    if (typeof f === "string") continue;
    const nome = f.name.replace(/[^\w.\-]+/g, "_");
    const b = await put(`arquivos/${id}/${nome}`, f, { access: "public", addRandomSuffix: true });
    arquivos.push({ nome, url: b.downloadUrl });
  }
  const texto = (c) => String(form.get(c) || "");
  const entrega = { id, titulo: texto("titulo"), mensagem: texto("mensagem"), o_que_fiz: texto("o_que_fiz"), arquivos, falhas: [] };
  await put(`entregas/${id}.json`, JSON.stringify(entrega), { access: "public", addRandomSuffix: true, contentType: "application/json" });
  return Response.json({ ok: true, arquivos: arquivos.length });
}
