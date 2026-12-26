import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/**
 * "Casca" HTML de todas as páginas na web (o Expo Router só usa este arquivo no servidor).
 * Existe por dois motivos de acessibilidade:
 * - `lang="pt-BR"`: o leitor de tela lê com pronúncia em português e o navegador não oferece
 *   tradução. O padrão do Expo é `en`;
 * - `<title>` inicial, até cada tela pôr o próprio nome (`useDocumentTitle`).
 *
 * `headNodes`, `bodyNodes` e os atributos vêm do Expo Router: sem eles a página não hidrata.
 */
export default function RootHtml({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

  return (
    <html {...htmlAttributes} lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>Mette Money</title>
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
