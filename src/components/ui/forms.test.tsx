// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import {
  AlertBanner,
  Button,
  ConfirmDialog,
  FormErrorSummary,
  TextField,
  useZodForm,
} from './index';

// Mesma abordagem de ui.test.tsx: elementos buscados pelo papel e nome acessível (como o
// leitor de tela encontra) e interação pelo teclado, via react-native-web.

afterEach(cleanup);

// Valor digitado em reais ("12,50") vira centavos inteiros (1250): dinheiro nunca em ponto flutuante.
const schema = z
  .object({
    description: z.string().trim().min(1, 'Informe a descrição.'),
    amount: z
      .string()
      .regex(/^\d+(,\d{2})?$/, 'Informe o valor no formato 12,50.')
      .transform((text) => {
        const [units = '0', cents = '00'] = text.split(',');
        return Number(units) * 100 + Number(cents);
      }),
  })
  .refine((data) => data.description.toLowerCase() !== 'teste', { message: 'Use uma descrição real.' });

function EntryForm({ onSave }: { onSave: (data: { description: string; amount: number }) => void }) {
  const form = useZodForm(schema, { description: '', amount: '' });
  return (
    <>
      <TextField
        label="Descrição"
        value={form.values.description}
        error={form.errors.description}
        onChangeText={(text) => form.setValue('description', text)}
      />
      <TextField
        label="Valor"
        value={form.values.amount}
        error={form.errors.amount}
        onChangeText={(text) => form.setValue('amount', text)}
      />
      <FormErrorSummary
        messages={form.errorList.map((error) => error.message)}
        submitCount={form.submitCount}
      />
      <Button label="Salvar" onPress={form.handleSubmit(onSave)} />
    </>
  );
}

describe('useZodForm + FormErrorSummary', () => {
  it('não mostra erro antes do primeiro envio', async () => {
    const user = userEvent.setup();
    render(<EntryForm onSave={() => {}} />);

    await user.type(screen.getByRole('textbox', { name: 'Descrição' }), 'a');
    await user.clear(screen.getByRole('textbox', { name: 'Descrição' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Descrição' })).not.toHaveAttribute('aria-invalid');
  });

  it('envio inválido: anuncia o resumo (role alert) e marca cada campo, sem chamar o salvar', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<EntryForm onSave={onSave} />);

    // Só teclado: Tab até o botão e Enter.
    await user.tab();
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Salvar' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(onSave).not.toHaveBeenCalled();
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Erro: Corrija 2 campos');
    expect(alert).toHaveTextContent('Informe a descrição.');
    expect(alert).toHaveTextContent('Informe o valor no formato 12,50.');

    const description = screen.getByRole('textbox', { name: 'Descrição' });
    expect(description).toHaveAttribute('aria-invalid', 'true');
    // O erro do campo fica ligado a ele: o leitor de tela lê a mensagem ao focar o campo.
    const message = screen.getByText('Erro: Informe a descrição.');
    expect(description.getAttribute('aria-describedby')).toBe(message.id);
    // A mensagem nasce dentro de uma região viva já montada: o leitor de tela anuncia o erro.
    expect(message.closest('[aria-live="polite"]')).not.toBeNull();
  });

  it('depois do envio, o erro some assim que o campo é corrigido', async () => {
    const user = userEvent.setup();
    render(<EntryForm onSave={() => {}} />);

    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    await user.type(screen.getByRole('textbox', { name: 'Descrição' }), 'Energia');

    expect(screen.getByRole('textbox', { name: 'Descrição' })).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('alert')).toHaveTextContent('Erro: Corrija 1 campo');

    await user.type(screen.getByRole('textbox', { name: 'Valor' }), '180,00');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('envio válido entrega os dados convertidos pelo Zod (valor em centavos)', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<EntryForm onSave={onSave} />);

    await user.type(screen.getByRole('textbox', { name: 'Descrição' }), '  Energia ');
    await user.type(screen.getByRole('textbox', { name: 'Valor' }), '180,50');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(onSave).toHaveBeenCalledWith({ description: 'Energia', amount: 18050 });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('erro do formulário inteiro (refine sem campo) aparece no resumo', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<EntryForm onSave={onSave} />);

    await user.type(screen.getByRole('textbox', { name: 'Descrição' }), 'Teste');
    await user.type(screen.getByRole('textbox', { name: 'Valor' }), '10');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Use uma descrição real.');
    expect(screen.getByRole('textbox', { name: 'Descrição' })).not.toHaveAttribute('aria-invalid');
  });

  it('cada novo envio com erro recria o alerta, para ser anunciado de novo', async () => {
    const user = userEvent.setup();
    render(<EntryForm onSave={() => {}} />);

    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    const first = screen.getByRole('alert');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(screen.getByRole('alert')).not.toBe(first);
  });
});

describe('AlertBanner', () => {
  it.each([
    ['error', 'alert', 'Erro'],
    ['warning', 'alert', 'Atenção'],
    ['info', 'status', 'Informação'],
    ['success', 'status', 'Sucesso'],
  ] as const)('%s: papel %s e tom escrito em texto (%s)', (tone, role, prefix) => {
    render(<AlertBanner tone={tone} title="Fatura de dezembro" message="Detalhe do alerta." />);

    const banner = screen.getByRole(role);
    expect(banner).toHaveTextContent(`${prefix}: Fatura de dezembro`);
    expect(banner).toHaveTextContent('Detalhe do alerta.');
  });

  it('o símbolo é decorativo (oculto do leitor de tela)', () => {
    render(<AlertBanner tone="success" title="Lançamento salvo" />);
    expect(screen.getByText('✓')).toHaveAttribute('aria-hidden', 'true');
  });

  it('botão de fechar diz qual alerta fecha e funciona pelo teclado', async () => {
    const user = userEvent.setup();
    function Screen() {
      const [open, setOpen] = useState(true);
      return open ? (
        <AlertBanner tone="info" title="Conciliação pendente" onDismiss={() => setOpen(false)} />
      ) : null;
    }
    render(<Screen />);

    const close = screen.getByRole('button', { name: 'Fechar alerta: Conciliação pendente' });
    await user.tab();
    expect(close).toHaveFocus();
    expect(close.style.outlineWidth).toBe('2px');
    expect(getComputedStyle(close).minHeight).toBe('44px');
    // react-native-web aciona role=button com espaço.
    await user.keyboard(' ');
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('sem onDismiss não há botão de fechar', () => {
    render(<AlertBanner tone="error" title="Falha ao salvar" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('ConfirmDialog', () => {
  function Screen({ onConfirm }: { onConfirm: () => void }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button label="Excluir lançamento" variant="danger" onPress={() => setOpen(true)} />
        <ConfirmDialog
          visible={open}
          title="Excluir o lançamento Energia?"
          message="O lançamento sai de dezembro. Isso não pode ser desfeito."
          confirmLabel="Excluir"
          onConfirm={() => {
            onConfirm();
            setOpen(false);
          }}
          onCancel={() => setOpen(false)}
        />
      </>
    );
  }

  async function openDialog(user: ReturnType<typeof userEvent.setup>) {
    await user.tab();
    expect(screen.getByRole('button', { name: 'Excluir lançamento' })).toHaveFocus();
    await user.keyboard('{Enter}');
    return screen.findByRole('dialog');
  }

  it('fechado, não aparece', () => {
    render(<Screen onConfirm={() => {}} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('abre como dialog modal com nome e descrição, e foca o Cancelar', async () => {
    const user = userEvent.setup();
    render(<Screen onConfirm={() => {}} />);

    const dialog = await openDialog(user);
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName('Excluir o lançamento Energia?');
    expect(dialog).toHaveAccessibleDescription('O lançamento sai de dezembro. Isso não pode ser desfeito.');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus());
  });

  it('Tab fica preso dentro do diálogo', async () => {
    const user = userEvent.setup();
    render(<Screen onConfirm={() => {}} />);
    await openDialog(user);
    const cancel = screen.getByRole('button', { name: 'Cancelar' });
    const confirm = screen.getByRole('button', { name: 'Excluir' });
    await waitFor(() => expect(cancel).toHaveFocus());

    await user.tab();
    expect(confirm).toHaveFocus();
    await user.tab();
    expect(cancel).toHaveFocus();
    await user.tab({ shift: true });
    expect(confirm).toHaveFocus();
  });

  it('Escape cancela, não confirma, e devolve o foco a quem abriu', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<Screen onConfirm={onConfirm} />);
    await openDialog(user);

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Excluir lançamento' })).toHaveFocus();
  });

  it('Enter logo ao abrir aciona o Cancelar (o seguro), não a exclusão', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<Screen onConfirm={onConfirm} />);
    await openDialog(user);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus());

    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('confirmar chama onConfirm uma vez e fecha', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<Screen onConfirm={onConfirm} />);
    await openDialog(user);

    await user.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('carregando: bloqueia Cancelar e marca o confirmar como ocupado', () => {
    render(
      <ConfirmDialog
        visible
        loading
        title="Arquivar a conta?"
        message="A conta some das listas."
        confirmLabel="Arquivar"
        destructive={false}
        onConfirm={() => {}}
        onCancel={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Arquivar' })).toHaveAttribute('aria-busy', 'true');
  });

  it('carregando: Escape não cancela (a ação em andamento não some da tela)', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog
        visible
        loading
        title="Excluir a conta?"
        message="A conta e o histórico somem."
        confirmLabel="Excluir"
        onConfirm={() => {}}
        onCancel={onCancel}
      />,
    );
    await screen.findByRole('dialog');

    await user.keyboard('{Escape}');
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('sem carregar, Escape chama onCancel', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog
        visible
        title="Excluir a conta?"
        message="A conta e o histórico somem."
        confirmLabel="Excluir"
        onConfirm={() => {}}
        onCancel={onCancel}
      />,
    );
    await screen.findByRole('dialog');

    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe('FormErrorSummary', () => {
  it('mensagens repetidas (dois campos obrigatórios) aparecem todas, sem aviso de chave duplicada', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<FormErrorSummary messages={['Campo obrigatório.', 'Campo obrigatório.']} submitCount={1} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Erro: Corrija 2 campos');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});

describe('useZodForm: alterações no mesmo ciclo', () => {
  it('duas chamadas de setValue seguidas (ex.: autocompletar) mantêm as duas', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    function Autofill() {
      const form = useZodForm(schema, { description: '', amount: '' });
      return (
        <>
          <Button
            label="Preencher"
            onPress={() => {
              form.setValue('description', 'Energia');
              form.setValue('amount', '180,00');
            }}
          />
          <Button label="Salvar" onPress={form.handleSubmit(onSave)} />
        </>
      );
    }
    render(<Autofill />);

    await user.click(screen.getByRole('button', { name: 'Preencher' }));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(onSave).toHaveBeenCalledWith({ description: 'Energia', amount: 18000 });
  });
});
