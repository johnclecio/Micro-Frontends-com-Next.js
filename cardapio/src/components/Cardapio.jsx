



export default function Cardapio(){

    const produtos = [
        {
            nome: "Prato 1",
            descricao: "Arroz branco, feijão carioca, bife acebolado e batata frita."
        },
        {
            nome: "Prato 2",
            descricao: "Frango grelhado acompanhado de salada verde e purê de batatas."
        }
    ];
    return(
        <>
            
            <ul>
                {
                    produtos.map((p) => (
                       <li key={p.nome}>
                        <strong>{p.nome}</strong>
                        <p>{p.descricao}</p>
                       <button onClick={()=>{
                           window.dispatchEvent(
                            new CustomEvent("AdicionarCarrinho", {detail: p}))
                        }}>Adicionar</button>     
                        </li>
                    ))
                }
            </ul>
        </>

    )
} 