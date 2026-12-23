/**
 * O Expo Router cria sozinho a página `/_sitemap`, que lista todas as rotas do app. Este arquivo
 * ocupa o lugar dela com a página de endereço inexistente. A opção `sitemap: false` do plugin
 * não basta: ela só vale no servidor, e no navegador a lista continuaria abrindo.
 */
export { default } from './+not-found';
