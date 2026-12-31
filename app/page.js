import { list } from "@vercel/blob";
export const dynamic = "force-dynamic";

export default async function Home({ searchParams }) {
  const { chave } = await searchParams;
  if (!process.env.CHAVE || chave !== process.env.CHAVE)
    return <main><h1>Acesso fechado</h1><p>Abra com ?chave=SUA_CHAVE no fim do endereço.</p></main>;
  const { blobs } = await list({ prefix: "entregas/", limit: 1000 });
  const ultimas = blobs.sort((a, b) => b.pathname.localeCompare(a.pathname)).slice(0, 30);
  const itens = await Promise.all(ultimas.map(async (b) => (await fetch(b.url, { cache: "no-store" })).json()));
  return (
    <main>
      <h1>Entregas do ChatGPT</h1>
      <p><a href={`/?chave=${encodeURIComponent(chave)}`}>Atualizar</a></p>
      {!itens.length && <p>Nada ainda. Peça uma tarefa ao ChatGPT e para enviar ao site.</p>}
      {itens.map((e, i) => (
        <details key={e.id} open={i === 0}>
          <summary>{e.titulo}<small>{new Date(e.id).toLocaleString("pt-BR", { timeZone: "America/Bahia" })}</small></summary>
          <h2>Mensagem</h2><pre>{e.mensagem}</pre>
          <h2>O que foi feito</h2><pre>{e.o_que_fiz}</pre>
          {e.arquivos.map((a) => <a className="arq" key={a.url} href={a.url}>Baixar {a.nome}</a>)}
          {e.falhas.length > 0 && <p>Não foi possível salvar: {e.falhas.join(", ")}</p>}
        </details>
      ))}
    </main>
  );
}
