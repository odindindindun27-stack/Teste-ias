import "./estilo.css";
export const metadata = { title: "Entregas do ChatGPT", robots: { index: false } };
export default function Layout({ children }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
