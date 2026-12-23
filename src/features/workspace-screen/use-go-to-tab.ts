import { useRouter } from 'expo-router';

import { useShell } from '@/components/shell/shell-context';

/** Abre outra aba do ambiente e leva o foco ao título dela, como faz o menu principal. */
export function useGoToTab() {
  const router = useRouter();
  const shell = useShell();
  return (tab: 'home' | 'monthly' | 'new' | 'cards' | 'accounts') => {
    shell.requestHeadingFocus();
    router.navigate(`/w/${shell.workspace.id}/${tab}`);
  };
}
