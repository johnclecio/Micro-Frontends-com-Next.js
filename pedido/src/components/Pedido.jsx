import { useEffect, useState } from "react";

export default function Pedido() {
  const [itens, setItens] = useState([]);

  useEffect(() => {
    const adicionarItem = (e) => {
      const payload = e.detail;
      const novoItem =
        typeof payload === "string"
          ? { nome: payload, descricao: "" }
          : payload;

      setItens((prev) => {
        const indexExistente = prev.findIndex(
          (item) => item.nome === novoItem.nome
        );

        if (indexExistente !== -1) {
          return prev.map((item, idx) =>
            idx === indexExistente
              ? { ...item, quantidade: (item.quantidade || 1) + 1 }
              : item
          );
        }

        return [...prev, { ...novoItem, quantidade: 1 }];
      });
    };

    window.addEventListener("AdicionarCarrinho", adicionarItem);
    return () => {
      window.removeEventListener("AdicionarCarrinho", adicionarItem);
    };
  }, []);

  function removerItem(index) {
    setItens((prev) =>
      prev
        .map((item, i) => {
          if (i !== index) return item;

          const qtdAtual = item.quantidade || 1;
          return { ...item, quantidade: qtdAtual - 1 };
        })
        .filter((item) => item.quantidade > 0)
    );
  }

  return (
    <>
      {itens.length === 0 ? (
        <p>Nenhum item no carrinho</p>
      ) : (
        <ul>
          {itens.map((item, idx) => (
            <li key={item.nome || idx}>
              <strong>
                {item.nome} {item.quantidade > 1 && `(x${item.quantidade})`}
              </strong>
              {item.descricao && <p>{item.descricao}</p>}
              <button className="btn-remover" onClick={() => removerItem(idx)}>
                Remover
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}