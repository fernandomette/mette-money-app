import { describe, expect, it } from 'vitest';

import {
  getSettingsSection,
  settingsHref,
  settingsSectionHref,
  settingsSections,
  type SettingsSectionId,
} from './sections';

describe('seções de Configurações', () => {
  it('tem as seis seções da spec, na ordem da seção 10.5', () => {
    expect(settingsSections.map((s) => s.title)).toEqual([
      'Ambiente e membros',
      'Categorias e recorrências',
      'Dispositivos e segurança',
      'Alertas e e-mail',
      'Backup e recuperação',
      'Relatórios e histórico',
    ]);
  });

  it('monta as rotas da spec seção 11 com o id do ambiente', () => {
    const rotas = Object.fromEntries(
      settingsSections.map((s) => [s.id, settingsSectionHref(s.id, 'ficticio-familia')]),
    );
    expect(rotas).toEqual({
      members: '/w/ficticio-familia/settings/members',
      categories: '/w/ficticio-familia/settings/categories',
      security: '/settings/security?ambiente=ficticio-familia',
      alerts: '/w/ficticio-familia/settings/alerts',
      backups: '/w/ficticio-familia/backups',
      reports: '/w/ficticio-familia/reports',
    });
    expect(settingsHref('ficticio-familia')).toBe('/w/ficticio-familia/settings');
  });

  it('codifica o id do ambiente para não quebrar a URL', () => {
    expect(settingsSectionHref('backups', 'a/b c')).toBe('/w/a%2Fb%20c/backups');
  });

  it('toda seção diz em que etapa chega e o que vai ter', () => {
    for (const s of settingsSections) {
      expect(s.etapa).toMatch(/^Etapas? \d{2}/);
      expect(s.plannedContent.length).toBeGreaterThan(0);
    }
  });

  it('getSettingsSection acha a seção ou acusa id inválido', () => {
    expect(getSettingsSection('alerts').title).toBe('Alertas e e-mail');
    expect(() => getSettingsSection('nada' as SettingsSectionId)).toThrow(/desconhecida/);
  });
});
