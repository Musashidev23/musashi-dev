# Modelo visual do Musashi.dev

Escuro e monocromático, com granulado fino, títulos grandes e finos, o nome em pontos que reage ao cursor, carrossel de trabalhos e linhas com +. O vermelho do selo aparece só em detalhes.

As duas páginas (`index.html` e `en/index.html`) usam os mesmos arquivos:

- `assets/musashi.css`: cores, tipos e todos os componentes.
- `assets/musashi.js`: abertura, tema claro e escuro, menu, nome em pontos (WebGL), vitrine em pixels, carrossel, contador dos passos, títulos que sobem e botão de copiar.

O orçamento de cada página continua num script dentro do próprio HTML, porque os preços e a forma de envio mudam por idioma (WhatsApp no PT, e-mail no EN).

## Tokens

| Token | Escuro | Claro | Uso |
|---|---|---|---|
| `--bg` | `#0b0b0c` | `#f3f2ee` | fundo |
| `--bg-2` | `#141416` | `#e9e7e1` | caixas e áreas de toque |
| `--fg` | `#eeeeea` | `#111113` | texto e botão cheio |
| `--muted` | `#8f8f8b` | `#5d5d5a` | texto secundário |
| `--line` | 12% do texto | 13% do texto | linhas finas |
| `--accent` | `#e0483d` | `#c22f2a` | selo, ponto do nome, erros |

Tipos: Inter Tight (títulos, peso 450), Inter (texto) e JetBrains Mono (números e rótulos pequenos).

## Componentes

- **Abertura** (`.loader`): só no PT, com `data-loader` no `<html>`. Some sozinha em até 3,5 s.
- **Cabeçalho** (`.head`): logo, menu central com sublinhado na seção visível, idioma, tema e botão de orçamento. No celular vira menu de tela cheia.
- **Hero** (`.hero`): o nome é desenhado em pontos a partir de `data-lines` (e `data-lines-narrow` no celular). O ponto `.` sai na cor `--accent`. Sem WebGL, aparece o nome em texto.
- **Faixa** (`.marquee`), **seção** (`.sec`, `.sec__rule`, `.sec__label`, `.title`, `.lead`).
- **Apresentação** (`.intro`, `.pix`, `.say`, `.facts`): as telas dos sites se montam em pixels; a frase acende palavra por palavra ao rolar.
- **Passos** (`.steps`): lista com contador fixo ao lado.
- **Trabalhos** (`[data-carousel]`, `.track`, `.wcard`): carrossel com setas, arrastar e contador.
- **Orçamento** (`.q`), **preços** (`.rows`, `.offers`), **perguntas** (`.acc`), **contato** (`.talk__title`, `.talk__row`, `.copy`) e **rodapé** (`.foot`).

## Como usar num site de cliente

1. Copie `assets/` e um dos `index.html`.
2. Troque os tokens em `:root` no começo do `musashi.css`: as cores da marca do cliente em `--bg`, `--fg` e `--accent`, e as fontes em `--display` e `--text` (troque também o link do Google Fonts no `<head>`).
3. No hero, troque `data-lines` pelo nome do negócio (use `|` para quebrar a linha).
4. Troque os textos, fotos, preços e links. Os componentes não mudam.
5. Confira no celular, no tablet e no computador, só com o teclado e nos dois temas.

Quem prefere pouco movimento (ajuste do sistema) vê tudo parado: o nome fica montado, a vitrine mostra uma tela e os títulos aparecem sem animação.
