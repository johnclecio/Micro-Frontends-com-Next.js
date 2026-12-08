# 🍽️ Restaurante — Micro Frontends com Next.js e Module Federation

Projeto desenvolvido como atividade prática de Engenharia de Software, com o objetivo de aplicar os conceitos de **Micro Frontends**, utilizando React, Next.js e Module Federation.

A aplicação simula um sistema de restaurante no qual o usuário pode visualizar pratos disponíveis, adicionar produtos ao carrinho, controlar quantidades e remover itens.

O projeto foi dividido em três aplicações independentes que se comunicam por meio do Module Federation e de eventos personalizados do navegador.

---

# 📌 1. Objetivo do projeto

O principal objetivo é compreender como diferentes aplicações Front-end podem funcionar de maneira independente e, ao mesmo tempo, integrar-se para formar uma única aplicação.

A arquitetura foi dividida em três partes:

- **Container:** aplicação principal, responsável por reunir os Micro Frontends.
- **Cardápio:** aplicação responsável pela apresentação dos pratos disponíveis.
- **Pedido:** aplicação responsável pelo gerenciamento do carrinho.

Cada aplicação possui suas próprias dependências, configurações e servidor de desenvolvimento.

# 🏗️ 2. Arquitetura do projeto

A estrutura geral está organizada da seguinte maneira:

```text
Atividade MF/
│
├── container/
│   ├── pages/
│   │   ├── _app.js
│   │   └── index.js
│   ├── styles/
│   ├── next.config.mjs
│   └── package.json
│
├── cardapio/
│   ├── src/
│   │   └── components/
│   │       └── Cardapio.jsx
│   ├── next.config.mjs
│   └── package.json
│
└── pedido/
    ├── src/
    │   └── components/
    │       └── Pedido.jsx
    ├── next.config.mjs
    └── package.json
```

## Responsabilidade de cada aplicação

| Aplicação | Função | Porta |
|---|---|---|
| Container | Integração das aplicações | 3000 |
| Cardápio | Exibição dos pratos | 3001 |
| Pedido | Gerenciamento do carrinho | 3002 |

O Container funciona como aplicação hospedeira (Host), enquanto Cardápio e Pedido são aplicações remotas (Remotes).

# 🛠️ 3. Tecnologias utilizadas

| Tecnologia | Versão | Utilização |
|---|---|---|
| JavaScript | ES Modules | Lógica da aplicação |
| React | 19.3.1 | Componentes e estados |
| React DOM | 19.3.1 | Renderização |
| Next.js | 15.5.29 | Estrutura das aplicações |
| Module Federation | 8.9.4 | Integração dos Micro Frontends |
| Webpack | Integrado ao Next.js | Empacotamento dos módulos |
| npm | Gerenciador de pacotes | Instalação das dependências |

# ⚙️ 4. Instalação do projeto

Cada aplicação possui seu próprio `package.json`, portanto é necessário instalar as dependências individualmente.

Acesse a pasta principal:

```bash
cd "Atividade MF"
```

### Instalação do Container

```bash
cd container
npm install
```

### Instalação do Cardápio

```bash
cd ../cardapio
npm install
```

### Instalação do Pedido

```bash
cd ../pedido
npm install
```

# 🔗 5. Configuração do Module Federation

O Module Federation permite que uma aplicação carregue módulos disponibilizados por outra aplicação em tempo de execução.

Neste projeto, o Container importa os componentes disponibilizados pelos projetos Cardápio e Pedido.

## 5.1. Configuração do Container

Arquivo: `container/next.config.mjs`

O Container registra os endereços dos projetos remotos:

```javascript
remotes: {
  cardapio:
    'cardapio@http://localhost:3001/_next/static/chunks/remoteEntry.js',

  pedido:
    'pedido@http://localhost:3002/_next/static/chunks/remoteEntry.js',
},
```

Com isso, o Container consegue localizar os arquivos `remoteEntry.js` disponibilizados pelas aplicações remotas.

## 5.2. Exposição do Cardápio

Arquivo: `cardapio/next.config.mjs`

```javascript
name: 'cardapio',
filename: 'static/chunks/remoteEntry.js',

exposes: {
  './Cardapio': './src/components/Cardapio.jsx',
},
```

O componente Cardápio é disponibilizado para outras aplicações por meio do identificador:

```javascript
cardapio/Cardapio
```

## 5.3. Exposição do Pedido

Arquivo: `pedido/next.config.mjs`

```javascript
name: 'pedido',
filename: 'static/chunks/remoteEntry.js',

exposes: {
  './Pedido': './src/components/Pedido.jsx',
},
```

O componente Pedido é disponibilizado por meio do identificador:

```javascript
pedido/Pedido
```

# ⚠️ 6. Compartilhamento das dependências React

Durante o desenvolvimento, ocorreu um problema ao utilizar o Hook `useState` no componente Pedido.

Erro apresentado:

```text
TypeError: Cannot read properties of null
(reading 'useState')
```

O problema indicava uma falha na execução dos Hooks do React.

## 6.1. Investigação das versões

Primeiro, verificamos as dependências dos três projetos:

```bash
npm ls react react-dom
```

O resultado mostrou que todos utilizavam:

```text
React: 19.3.1
React DOM: 19.3.1
```

Também verificamos que as dependências estavam deduplicadas em cada projeto.

Mesmo com versões iguais, ainda era necessário investigar como o Module Federation compartilhava as instâncias do React durante a execução.

## 6.2. Ajuste da configuração shared

Para solucionar o problema, ajustamos a configuração `shared` nos três arquivos `next.config.mjs`.

Configuração utilizada:

```javascript
shared: {
  react: {
    singleton: true,
    eager: true,
    requiredVersion: false,
  },

  'react-dom': {
    singleton: true,
    eager: true,
    requiredVersion: false,
  },

  'react/': {
    singleton: true,
    requiredVersion: false,
  },

  'react/jsx-runtime': {
    singleton: true,
    requiredVersion: false,
  },

  'react/jsx-dev-runtime': {
    singleton: true,
    requiredVersion: false,
  },

  'react-dom/': {
    singleton: true,
    requiredVersion: false,
  },
},
```

### Entendendo as propriedades

- `singleton: true`: solicita uma única instância compartilhada da dependência no compartilhamento do Federation.
- `eager: true`: solicita o carregamento antecipado da dependência.
- `requiredVersion: false`: desativa a validação obrigatória de uma versão específica nessa configuração.

Também adicionamos explicitamente os submódulos do React, incluindo `jsx-runtime` e `jsx-dev-runtime`.

## 6.3. Limpeza do cache

Depois das alterações, interrompemos os servidores com `Ctrl + C`.

Em cada projeto, executamos:

```bash
rm -rf .next
```

Esse comando remove os arquivos gerados pelo Next.js, permitindo uma nova compilação com as configurações atualizadas.

Após reiniciar os três projetos, o componente Pedido voltou a funcionar com `useState` e `useEffect`.

# 🖥️ 7. Integração dos componentes no Container

O Container utiliza o Pages Router do Next.js.

Arquivo: `container/pages/index.js`

```javascript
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
```

Utilizamos `next/dynamic` para carregar os componentes remotos.

A opção `ssr: false` desativa a renderização desses componentes no servidor, permitindo que a integração utilize recursos disponíveis no navegador.

# 🍽️ 8. Desenvolvimento do Cardápio

Arquivo: `cardapio/src/components/Cardapio.jsx`

O Cardápio apresenta dois pratos cadastrados em um array de objetos.

Cada objeto contém o nome e a descrição do prato.

## 8.1. Produtos disponíveis

### Prato 1

**Nome:** Prato 1

**Descrição:** Arroz branco, feijão carioca, bife acebolado e batata frita.

### Prato 2

**Nome:** Prato 2

**Descrição:** Frango grelhado acompanhado de salada verde e purê de batatas.

## 8.2. Código do componente

```jsx
export default function Cardapio() {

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

    return (
        <>
            <ul>
                {
                    produtos.map((p) => (
                        <li key={p.nome}>
                            <strong>{p.nome}</strong>

                            <p>{p.descricao}</p>

                            <button onClick={() => {
                                window.dispatchEvent(
                                    new CustomEvent("AdicionarCarrinho", {
                                        detail: p
                                    })
                                );
                            }}>
                                Adicionar
                            </button>
                        </li>
                    ))
                }
            </ul>
        </>
    );
}
```

## 8.3. Como funciona o botão Adicionar

Quando o usuário clica em Adicionar, o navegador dispara um evento personalizado:

```javascript
window.dispatchEvent(
    new CustomEvent("AdicionarCarrinho", {
        detail: p
    })
);
```

A propriedade `detail` transporta o objeto completo do produto.

Exemplo do objeto enviado para o Pedido:

```javascript
{
    nome: "Prato 1",
    descricao: "Arroz branco, feijão carioca, bife acebolado e batata frita."
}
```

Assim, o Cardápio consegue enviar as informações do produto sem precisar importar diretamente o componente Pedido.

# 🛒 9. Desenvolvimento do Pedido

Arquivo: `pedido/src/components/Pedido.jsx`

O componente Pedido é responsável por receber os produtos enviados pelo Cardápio e controlar o carrinho.

Para isso, utilizamos os Hooks `useState` e `useEffect`.

## 9.1. Gerenciamento de estado

```javascript
const [itens, setItens] = useState([]);
```

O estado `itens` armazena os produtos adicionados ao carrinho.

Inicialmente, a lista começa vazia.

## 9.2. Recebimento dos produtos

O Hook `useEffect` registra um listener para acompanhar os eventos enviados pelo Cardápio.

```javascript
window.addEventListener(
    "AdicionarCarrinho",
    adicionarItem
);
```

Quando um produto é adicionado, seus dados são recuperados:

```javascript
const payload = e.detail;
```

O componente também mantém compatibilidade com eventos que enviem apenas uma string, transformando-a em um objeto com nome e descrição vazia.

## 9.3. Evitando produtos duplicados

Uma melhoria implementada foi impedir que o mesmo prato apareça repetidamente em várias linhas.

O sistema procura um produto com o mesmo nome:

```javascript
const indexExistente = prev.findIndex(
    (item) => item.nome === novoItem.nome
);
```

Se o produto já existir, sua quantidade é incrementada:

```javascript
return prev.map((item, idx) =>
    idx === indexExistente
        ? {
            ...item,
            quantidade: (item.quantidade || 1) + 1
        }
        : item
);
```

Se não existir, ele é adicionado com quantidade inicial igual a 1.

## 9.4. Botão Remover

O botão Remover diminui a quantidade do prato em uma unidade.

Quando a quantidade chega a zero, o produto é retirado completamente do carrinho.

```javascript
function removerItem(index) {
    setItens((prev) =>
        prev
            .map((item, i) => {
                if (i !== index) return item;

                const qtdAtual = item.quantidade || 1;

                return {
                    ...item,
                    quantidade: qtdAtual - 1
                };
            })
            .filter((item) => item.quantidade > 0)
    );
}
```

## 9.5. Exibição do carrinho

Cada produto apresenta:

- Nome do prato.
- Descrição.
- Quantidade.
- Botão Remover.

Quando a quantidade é maior que 1, ela aparece ao lado do nome.

Exemplo:

```text
Prato 1 (x2)
Arroz branco, feijão carioca, bife acebolado e batata frita.

[Remover]
```

Quando o carrinho está vazio, é apresentada a mensagem:

```text
Nenhum item no carrinho
```

## 9.6. Código completo do Pedido

```jsx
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
                            ? {
                                ...item,
                                quantidade: (item.quantidade || 1) + 1
                            }
                            : item
                    );
                }

                return [
                    ...prev,
                    {
                        ...novoItem,
                        quantidade: 1
                    }
                ];
            });
        };

        window.addEventListener(
            "AdicionarCarrinho",
            adicionarItem
        );

        return () => {
            window.removeEventListener(
                "AdicionarCarrinho",
                adicionarItem
            );
        };
    }, []);

    function removerItem(index) {
        setItens((prev) =>
            prev
                .map((item, i) => {
                    if (i !== index) return item;

                    const qtdAtual = item.quantidade || 1;

                    return {
                        ...item,
                        quantidade: qtdAtual - 1
                    };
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
                                {item.nome}
                                {item.quantidade > 1 &&
                                    `(x${item.quantidade})`}
                            </strong>

                            {item.descricao && (
                                <p>{item.descricao}</p>
                            )}

                            <button
                                className="btn-remover"
                                onClick={() => removerItem(idx)}
                            >
                                Remover
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}
```

# 🔄 10. Fluxo de funcionamento

O funcionamento completo ocorre da seguinte maneira:

1. O usuário acessa o Container.
2. O Container carrega os componentes Cardápio e Pedido.
3. O Cardápio apresenta os dois pratos disponíveis.
4. O usuário seleciona o botão Adicionar.
5. O Cardápio dispara o evento `AdicionarCarrinho`.
6. O objeto contendo nome e descrição é enviado pelo `detail`.
7. O Pedido recebe os dados por meio do `addEventListener`.
8. O sistema verifica se o prato já existe no carrinho.
9. Se existir, incrementa a quantidade.
10. Se não existir, adiciona o prato.
11. O usuário pode remover unidades utilizando o botão Remover.
12. Quando a quantidade chega a zero, o prato desaparece do carrinho.

# ▶️ 11. Como executar o projeto

Para executar corretamente, é necessário iniciar os três servidores em terminais separados.

### Terminal 1 — Cardápio

```bash
cd "Atividade MF/cardapio"
npm run dev
```

Endereço:

http://localhost:3001

### Terminal 2 — Pedido

```bash
cd "Atividade MF/pedido"
npm run dev
```

Endereço:

http://localhost:3002

### Terminal 3 — Container

```bash
cd "Atividade MF/container"
npm run dev
```

Endereço principal:

http://localhost:3000

**Importante:** inicie primeiro os projetos remotos e depois o Container, garantindo que os arquivos `remoteEntry.js` estejam disponíveis para carregamento.

# 🧪 12. Testes e validações

Durante o desenvolvimento, foram realizados testes para verificar a comunicação e a integração das aplicações.

### Verificação das dependências

```bash
npm ls react react-dom
```

Resultado: os três projetos utilizam React 19.3.1 e React DOM 19.3.1.

### Verificação do Remote Entry do Cardápio

```bash
curl -I http://localhost:3001/_next/static/chunks/remoteEntry.js
```

Resultado observado:

```text
HTTP/1.1 200 OK
```

### Verificação do Remote Entry do Pedido

```bash
curl -I http://localhost:3002/_next/static/chunks/remoteEntry.js
```

Resultado observado:

```text
HTTP/1.1 200 OK
```

### Testes funcionais

- Carregamento do Cardápio no Container.
- Carregamento do Pedido no Container.
- Comunicação por eventos personalizados.
- Envio de nome e descrição dos pratos.
- Adição de produtos ao carrinho.
- Incremento da quantidade de produtos repetidos.
- Exibição das descrições.
- Remoção de unidades.
- Exclusão de produtos quando a quantidade chega a zero.
- Exibição de mensagem quando o carrinho está vazio.

# 📚 13. Principais aprendizados

Durante a atividade, foram praticados conceitos importantes:

- Arquitetura de Micro Frontends.
- Module Federation.
- Integração entre aplicações independentes.
- Exposição e consumo de módulos remotos.
- Compartilhamento de dependências com `singleton`.
- Gerenciamento de estados com `useState`.
- Controle de efeitos com `useEffect`.
- Comunicação por `CustomEvent`.
- Manipulação de eventos com `addEventListener` e `dispatchEvent`.
- Renderização de listas com `map()`.
- Atualização imutável de arrays e objetos.
- Carregamento dinâmico com `next/dynamic`.
- Investigação e resolução de problemas de integração.

# 🚀 14. Conclusão

A atividade permitiu compreender, na prática, como a arquitetura de Micro Frontends pode dividir uma aplicação em partes independentes, facilitando a organização e a separação de responsabilidades.

O Container centraliza a experiência do usuário, enquanto Cardápio e Pedido executam funções específicas.

A integração por meio do Module Federation permite que os componentes sejam disponibilizados e consumidos entre aplicações diferentes.

A comunicação por eventos personalizados possibilita o envio dos dados dos pratos sem criar dependência direta entre os componentes.

Por fim, a implementação do carrinho com controle de quantidade, descrição e remoção tornou a aplicação mais organizada e funcional.

**Projeto desenvolvido para fins de estudo e prática de Micro Frontends com React, Next.js e Module Federation.**