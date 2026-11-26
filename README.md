# YS UI Core

[راهنمای کوتاه فارسی (راست‌به‌چپ)](./README.fa.html) — open the HTML file in a browser.

A reusable React component library built with **Webpack 5**, **TypeScript**, and **Ant Design 6**. All public components start with `YS`. The npm package name is `ys-ui-core`.

## Develop

Requires Node.js 20+ and npm. Consumer apps need React 18 or 19 and Ant Design 6.

```bash
npm install
npm run dev
```

Open http://localhost:3000 for the interactive component playground, including light/dark, compact, and RTL controls.

```bash
npm run build              # ESM, CommonJS, declarations, optional reset CSS
npm run typecheck          # Library, playground, and test types
npm test                   # Consumer interaction tests
npm run test:package       # Install a real tarball in an isolated consumer (build first)
npm run build:playground   # Static playground in playground-dist/
npm run check             # All checks above
```

## Install in another application

Create an installable tarball in this directory. `npm pack` builds the library automatically through `prepack`.

```bash
npm pack
```

Then, **from your other React application's directory**:

```bash
npm install /absolute/path/to/ui-core/ys-ui-core-0.1.0.tgz antd@^6
```

Keep your existing React 18/19 and matching React DOM versions. For a new app, also install `react@^19 react-dom@^19`. React, React DOM, and Ant Design are peer dependencies and are not bundled into this library, so your app shares one copy.

```tsx
import { YSButton, YSInput, YSProvider, YSSpace, useYSApp } from 'ys-ui-core';
// Optional global browser reset; import once in your application entry.
// import 'ys-ui-core/reset.css';

function SaveButton() {
  const { message } = useYSApp();
  return (
    <YSButton type="primary" onClick={() => message.success('Saved!')}>
      Save
    </YSButton>
  );
}

export default function App() {
  return (
    <YSProvider>
      <YSSpace>
        <YSInput placeholder="Your name" />
        <SaveButton />
      </YSSpace>
    </YSProvider>
  );
}
```

There is no required global stylesheet: Ant Design generates component styles at runtime, and the provider scopes its base styles through Ant Design's `App`. `reset.css` is opt-in because it changes global HTML element styles. When upgrading a tarball, pack a new version and install it again in the consuming app.

CommonJS also works:

```js
const { YSButton, YSProvider } = require('ys-ui-core');
```

## Components

These are direct aliases of Ant Design components, so their original props, refs, generic types, compound components, and static hooks are preserved. For example, use `YSInput.Password`, `YSDatePicker.RangePicker`, `YSForm.Item`, `YSForm.useForm()`, and `YSTypography.Title`. Named imports in ESM applications support tree shaking.

| Category | Exports |
| --- | --- |
| Actions & text | `YSButton`, `YSTypography` |
| Layout | `YSLayout`, `YSRow`, `YSCol`, `YSFlex`, `YSSpace`, `YSDivider` |
| Navigation | `YSBreadcrumb`, `YSMenu`, `YSDropdown`, `YSPagination`, `YSSteps`, `YSTabs` |
| Forms | `YSForm`, `YSInput`, `YSInputNumber`, `YSSelect`, `YSAutoComplete`, `YSCascader`, `YSCheckbox`, `YSRadio`, `YSSwitch`, `YSDatePicker`, `YSTimePicker`, `YSSlider`, `YSRate`, `YSUpload`, `YSTreeSelect`, `YSSegmented` |
| Data display | `YSTable`, `YSCard`, `YSAvatar`, `YSBadge`, `YSTag`, `YSDescriptions`, `YSCollapse`, `YSTooltip`, `YSPopover`, `YSTree`, `YSTimeline`, `YSStatistic`, `YSEmpty` |
| Feedback | `YSAlert`, `YSModal`, `YSDrawer`, `YSPopconfirm`, `YSProgress`, `YSSpin`, `YSSkeleton`, `YSResult` |
| Configuration | `YSProvider`, `YSConfigProvider`, `useYSApp`, `ysTheme` |

Corresponding prop types have the same prefix, such as `YSButtonProps`, `YSFormProps`, and `YSTableProps<T>`. Additional types include `YSInputRef`, `YSTableColumnsType<T>`, `YSUploadFile`, `YSThemeConfig`, `YSProviderProps`, and `YSThemeMode`. For typography props, use React's `ComponentProps<typeof YSTypography>` or the specific compound component.

```tsx
import { YSTable, type YSTableColumnsType } from 'ys-ui-core';

interface User { id: number; name: string }
const columns: YSTableColumnsType<User> = [{ title: 'Name', dataIndex: 'name' }];

export function Users() {
  return <YSTable<User> rowKey="id" columns={columns} dataSource={[{ id: 1, name: 'Alex' }]} />;
}
```

See the [Ant Design component documentation](https://ant.design/components/overview/) for the underlying APIs.

## Theme, locale, and direction

Place `YSProvider` once near the root of your application. It combines `YSConfigProvider` with Ant Design's `App`, making messages, notifications, and confirmation dialogs aware of your theme and locale.

```tsx
<YSProvider
  mode="dark"
  compact
  direction="rtl"
  componentSize="middle"
  theme={{
    token: { colorPrimary: '#087f8c', borderRadius: 6 },
    components: { Button: { fontWeight: 600 } },
  }}
>
  <YourApplication />
</YSProvider>
```

`mode` defaults to `light`; `compact` defaults to `false`. Caller tokens override the shared defaults. A supplied `theme.algorithm` overrides the algorithms selected by `mode` and `compact`. Standard ConfigProvider props, including `locale`, `prefixCls`, and `getPopupContainer`, pass through. `appProps` configures Ant Design's App wrapper (for example, `appProps={{ message: { maxCount: 3 } }}`).

For date localization, import the matching Day.js locale as described in [Ant Design's locale guide](https://ant.design/docs/react/i18n/). Install Day.js explicitly if your application imports it.

Call `useYSApp()` **inside a child of `YSProvider`** for `{ message, notification, modal }`. Static methods such as `YSModal.confirm()` retain Ant Design's behavior but do not inherit provider context; prefer `useYSApp().modal.confirm()` when theme or locale matters.

The Webpack entry points include a `'use client'` boundary for React Server Component frameworks. Framework-specific server style extraction is outside this package; follow [Ant Design's Next.js integration guide](https://ant.design/docs/react/use-with-next/) when using server rendering.

## Add or customize a component

- Add a direct `YS` export and its prop type in `src/components.ts` to expose another Ant Design component.
- Change `ysTheme` in `src/YSProvider.tsx` for shared design tokens.
- When custom behavior is needed, replace that component's alias with a typed wrapper and export it from `src/index.ts`. Preserve its ref and compound API when applicable.
- Keep React, React DOM, and Ant Design as peers. `webpack.config.cjs` automatically externalizes their subpath imports too.

## Publish to a registry

This package is ready to pack locally; it has not been published. Before publishing, choose an available name in `package.json` (for example, `@your-org/ui-core`) and update the imports in this README. Configure the registry for your organization if needed, then:

```bash
npm run check
npm login
npm publish --access public
```

Omit `--access public` when publishing a private package to a registry that supports private packages. Consumers can then install the chosen name with npm. Bump the version before each subsequent release.
