import dynamic from 'next/dynamic';

const Cardapio = dynamic(
  () => import('cardapio/Cardapio'),
  { ssr: false }
);

const Pedido = dynamic(
  () => import('pedido/Pedido'),
  { ssr: false }
);

export default function Home() {
  return (
    <main>
      <h1>Restaurante - Container</h1>

      <section>
        <h2>Cardápio</h2>
        <Cardapio />
      </section>

      <section>
        <h2>Pedido</h2>
        <Pedido />
      </section>
    </main>
  );
}