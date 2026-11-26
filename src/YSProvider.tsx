import { App, ConfigProvider, theme as antdTheme } from 'antd';
import type { ComponentProps, ReactNode } from 'react';
import type { ConfigProviderProps, ThemeConfig } from 'antd';

export type YSThemeMode = 'light' | 'dark';

export interface YSProviderProps extends Omit<ConfigProviderProps, 'children'> {
  children: ReactNode;
  mode?: YSThemeMode;
  compact?: boolean;
  /** Configuration for context-aware messages, notifications, and modals. */
  appProps?: Omit<ComponentProps<typeof App>, 'children'>;
}

export const ysTheme: ThemeConfig = {
  token: {
    colorPrimary: '#5b4de0',
    borderRadius: 8,
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
};

export function YSProvider({
  children,
  mode = 'light',
  compact = false,
  theme,
  appProps,
  ...config
}: YSProviderProps) {
  const algorithms = [mode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm];
  if (compact) algorithms.push(antdTheme.compactAlgorithm);

  const mergedTheme: ThemeConfig = {
    ...ysTheme,
    algorithm: algorithms,
    ...theme,
    token: { ...ysTheme.token, ...theme?.token },
  };

  return (
    <ConfigProvider {...config} theme={mergedTheme}>
      <App {...appProps}>{children}</App>
    </ConfigProvider>
  );
}

/** Call inside YSProvider to keep feedback in sync with theme and locale. */
export const useYSApp = App.useApp;
