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
    const routes = Object.fromEntries(
      settingsSections.map((s) => [s.id, settingsSectionHref(s.id, 'fixture-family')]),
    );
    expect(routes).toEqual({
      members: '/w/fixture-family/settings/members',
      categories: '/w/fixture-family/settings/categories',
      security: '/settings/security?workspace=fixture-family',
      alerts: '/w/fixture-family/settings/alerts',
      backups: '/w/fixture-family/backups',
      reports: '/w/fixture-family/reports',
    });
    expect(settingsHref('fixture-family')).toBe('/w/fixture-family/settings');
  });

  it('codifica o id do ambiente para não quebrar a URL', () => {
    expect(settingsSectionHref('backups', 'a/b c')).toBe('/w/a%2Fb%20c/backups');
  });

  it('toda seção diz em que etapa chega e o que vai ter', () => {
    for (const s of settingsSections) {
      expect(s.stage).toMatch(/^Etapas? \d{2}/);
      expect(s.plannedContent.length).toBeGreaterThan(0);
    }
  });

  it('getSettingsSection acha a seção ou acusa id inválido', () => {
    expect(getSettingsSection('alerts').title).toBe('Alertas e e-mail');
    expect(() => getSettingsSection('nothing' as SettingsSectionId)).toThrow(/desconhecida/);
  });
});
