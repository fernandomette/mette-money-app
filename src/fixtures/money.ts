// DADOS FICTÍCIOS — auxiliar das fixtures da Etapa 01. Nada aqui é dado real.
import { money, type Money } from '@/domain/money';

/** Reais em centavos exatos: `brl(48000n)` = R$ 480,00. Só para escrever fixtures. */
export function brl(cents: bigint): Money {
  return money(cents, 'BRL');
}
