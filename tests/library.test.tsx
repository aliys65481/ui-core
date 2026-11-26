import { createRef, useContext } from 'react';
import { ConfigProvider, theme } from 'antd';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  YSButton, YSForm, YSInput, YSProvider, YSTable, useYSApp,
  type YSInputRef, type YSTableColumnsType,
} from '../src/index.js';

describe('consumer integration', () => {
  it('forwards native button events and input refs', async () => {
    const onClick = vi.fn();
    const ref = createRef<YSInputRef>();
    render(<YSProvider><YSInput ref={ref} aria-label="Name" /><YSButton onClick={onClick}>Save</YSButton></YSProvider>);
    ref.current?.focus();
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('preserves compound components and form validation', async () => {
    const onFinish = vi.fn();
    function Form() {
      const [form] = YSForm.useForm<{ email: string }>();
      return <YSForm form={form} onFinish={onFinish}>
        <YSForm.Item name="email" label="Email" rules={[{ required: true, message: 'Email is required' }]}>
          <YSInput />
        </YSForm.Item>
        <YSButton htmlType="submit">Submit</YSButton>
      </YSForm>;
    }
    render(<YSProvider><Form /></YSProvider>);
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(onFinish).not.toHaveBeenCalled();
    await userEvent.type(screen.getByLabelText('Email'), 'hello@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ email: 'hello@example.com' }));
  });

  it('applies dark and compact algorithms, caller tokens, component overrides, and RTL', () => {
    function Probe() {
      const { token } = theme.useToken();
      const config = useContext(ConfigProvider.ConfigContext);
      return <output data-testid="theme">{JSON.stringify({
        primary: token.colorPrimary, radius: token.borderRadius, background: token.colorBgContainer,
        height: token.controlHeight, direction: config.direction, button: config.theme?.components?.Button,
        seed: config.theme?.token?.colorPrimary,
      })}</output>;
    }
    render(<YSProvider mode="dark" compact direction="rtl" theme={{ token: { colorPrimary: '#ff8800' }, components: { Button: { fontWeight: 600 } } }}><Probe /></YSProvider>);
    const tokens = JSON.parse(screen.getByTestId('theme').textContent!);
    expect(tokens).toMatchObject({ seed: '#ff8800', radius: 8, direction: 'rtl', button: { fontWeight: 600 } });
    expect(tokens.primary).toBe(theme.getDesignToken({ algorithm: [theme.darkAlgorithm, theme.compactAlgorithm], token: { colorPrimary: '#ff8800' } }).colorPrimary);
    expect(tokens.background).not.toBe('#ffffff');
    expect(tokens.height).toBeLessThan(32);
  });

  it('renders typed table data and opens context-aware feedback', async () => {
    interface Person { id: number; name: string }
    const columns: YSTableColumnsType<Person> = [{ title: 'Name', dataIndex: 'name' }];
    function Content() {
      const { message } = useYSApp();
      return <>
        <YSTable<Person> rowKey="id" columns={columns} dataSource={[{ id: 1, name: 'Alex' }]} pagination={false} />
        <YSButton onClick={() => message.success('Saved successfully')}>Notify</YSButton>
      </>;
    }
    render(<YSProvider><Content /></YSProvider>);
    expect(screen.getByRole('cell', { name: 'Alex' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Notify' }));
    expect(await screen.findByText('Saved successfully')).toBeInTheDocument();
  });
});
