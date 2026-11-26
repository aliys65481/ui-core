import { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  YSAlert, YSAvatar, YSBadge, YSButton, YSCard, YSCheckbox, YSDatePicker,
  YSDivider, YSDrawer, YSFlex, YSForm, YSInput, YSInputNumber, YSModal,
  YSProgress, YSProvider, YSRadio, YSSegmented, YSSelect, YSSlider, YSSpace,
  YSSwitch, YSTable, YSTabs, YSTag, YSTooltip, YSTypography, useYSApp,
  type YSTableColumnsType, type YSThemeMode,
} from '../src/index.js';
import 'antd/dist/reset.css';
import './style.css';

interface Member { id: number; name: string; email: string; role: string; status: 'Active' | 'Invited' }
const members: Member[] = [
  { id: 1, name: 'Alex Morgan', email: 'alex@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Sam Taylor', email: 'sam@example.com', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Jordan Lee', email: 'jordan@example.com', role: 'Viewer', status: 'Invited' },
];
const columns: YSTableColumnsType<Member> = [
  { title: 'Member', dataIndex: 'name', sorter: (a, b) => a.name.localeCompare(b.name), render: (name: string, member) => <YSFlex gap={12} align="center"><YSAvatar style={{ background: '#eeebff', color: '#5b4de0' }}>{name[0]}</YSAvatar><div><strong>{name}</strong><div className="muted">{member.email}</div></div></YSFlex> },
  { title: 'Role', dataIndex: 'role', filters: ['Admin', 'Editor', 'Viewer'].map((text) => ({ text, value: text })), onFilter: (value, member) => member.role === value },
  { title: 'Status', dataIndex: 'status', render: (status: Member['status']) => <YSBadge status={status === 'Active' ? 'success' : 'processing'} text={status} /> },
];

function Showcase() {
  const { message, notification, modal } = useYSApp();
  const [dialog, setDialog] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('overview');
  const filtered = useMemo(() => members.filter((member) => `${member.name} ${member.email}`.toLowerCase().includes(query.toLowerCase())), [query]);

  return <>
    <YSTabs activeKey={tab} onChange={setTab} items={[
      { key: 'overview', label: 'Overview', children: <div className="showcase-grid">
        <YSCard title="Actions" extra={<code>YSButton</code>}>
          <p className="muted">A consistent starting point for every interaction.</p>
          <YSFlex wrap gap={10}>
            <YSButton type="primary" onClick={() => message.success('Your changes have been saved.')}>Save changes</YSButton>
            <YSButton onClick={() => setDialog(true)}>Open modal</YSButton>
            <YSButton type="dashed" onClick={() => setDrawer(true)}>Open drawer</YSButton>
            <YSButton danger onClick={() => modal.confirm({ title: 'Delete this item?', content: 'This is a playground confirmation.', okText: 'Delete', okButtonProps: { danger: true }, onOk: () => message.success('Item deleted') })}>Delete</YSButton>
            <YSTooltip title="Tooltips work with all YS controls"><YSButton type="text">Hover me</YSButton></YSTooltip>
            <YSButton disabled>Disabled</YSButton>
          </YSFlex>
          <YSDivider />
          <YSFlex gap={8} wrap><YSTag color="purple">Ant Design 6</YSTag><YSTag color="blue">TypeScript</YSTag><YSTag>Webpack 5</YSTag></YSFlex>
        </YSCard>
        <YSCard title="Feedback" extra={<code>useYSApp</code>}>
          <YSAlert title="Ready to build together" description="Messages, notifications, and dialogs inherit your theme." type="info" showIcon />
          <YSSpace wrap style={{ marginTop: 20 }}>
            <YSButton onClick={() => notification.success({ title: 'All caught up', description: 'Your components are ready for another application.' })}>Show notification</YSButton>
            <YSButton onClick={() => message.success('Everything looks good!')}>Show message</YSButton>
          </YSSpace>
          <YSProgress percent={72} style={{ marginTop: 24 }} />
        </YSCard>
        <YSCard title="Form controls" extra={<code>YSForm</code>}>
          <YSForm layout="vertical" initialValues={{ role: 'Editor', updates: true }} onFinish={() => message.success('Profile updated')}>
            <YSForm.Item name="name" label="Full name" rules={[{ required: true, message: 'Please enter your name' }]}><YSInput placeholder="e.g. Alex Morgan" /></YSForm.Item>
            <div className="form-grid">
              <YSForm.Item name="role" label="Role"><YSSelect options={['Admin', 'Editor', 'Viewer'].map((value) => ({ value, label: value }))} /></YSForm.Item>
              <YSForm.Item name="start" label="Start date"><YSDatePicker style={{ width: '100%' }} /></YSForm.Item>
            </div>
            <YSForm.Item name="updates" valuePropName="checked"><YSCheckbox>Send me product updates</YSCheckbox></YSForm.Item>
            <YSButton type="primary" htmlType="submit">Update profile</YSButton>
          </YSForm>
        </YSCard>
        <YSCard title="Selection & input" extra={<code>YSSelect</code>}>
          <YSSpace vertical size={24} style={{ width: '100%' }}>
            <div><label className="field-label">Plan</label><YSRadio.Group defaultValue="team" options={[{ label: 'Personal', value: 'personal' }, { label: 'Team', value: 'team' }, { label: 'Enterprise', value: 'enterprise' }]} /></div>
            <div><label className="field-label">Tags</label><YSSelect mode="multiple" aria-label="Tags" defaultValue={['Design', 'Engineering']} options={['Design', 'Engineering', 'Product'].map((value) => ({ value, label: value }))} style={{ width: '100%' }} /></div>
            <YSFlex gap={16} align="center"><YSSwitch defaultChecked aria-label="Enable notifications" /><span>Enable notifications</span><YSInputNumber aria-label="Seats" min={1} max={100} defaultValue={5} /></YSFlex>
            <div><label className="field-label">Storage allocation</label><YSSlider aria-label="Storage allocation" defaultValue={42} /></div>
          </YSSpace>
        </YSCard>
      </div> },
      { key: 'data', label: 'Data display', children: <YSCard title="Team members" extra={<YSInput.Search aria-label="Search members" placeholder="Search members…" allowClear value={query} onChange={(event) => setQuery(event.target.value)} />}><YSTable<Member> columns={columns} dataSource={filtered} rowKey="id" pagination={{ pageSize: 5 }} scroll={{ x: 520 }} /></YSCard> },
      { key: 'usage', label: 'Installation', children: <YSCard title="Bring YS to your application"><p>From the library directory:</p><pre>npm run build{'\n'}npm pack</pre><p>Then, in your React application:</p><pre>npm install /path/to/ys-ui-core-0.1.0.tgz antd@^6 react@^19 react-dom@^19</pre><pre>{`import { YSProvider, YSButton } from 'ys-ui-core';\n\nexport default function App() {\n  return (\n    <YSProvider>\n      <YSButton type="primary">Hello, YS</YSButton>\n    </YSProvider>\n  );\n}`}</pre><p className="muted">React 18 is also supported. See README.md for publishing and theming.</p></YSCard> },
    ]} />
    <YSModal title="A little more context" open={dialog} onCancel={() => setDialog(false)} onOk={() => { setDialog(false); message.success('Confirmed'); }}><p>YSModal supports all Ant Design modal props. Your application controls its state.</p></YSModal>
    <YSDrawer title="Details, at your fingertips" open={drawer} onClose={() => setDrawer(false)}><YSTypography.Paragraph>Build settings panels, detail views, and forms with YSDrawer.</YSTypography.Paragraph><YSInput.TextArea rows={4} placeholder="Add a note…" aria-label="Note" /><YSButton type="primary" style={{ marginTop: 16 }} onClick={() => { setDrawer(false); message.success('Note saved'); }}>Save note</YSButton></YSDrawer>
  </>;
}

function Playground() {
  const [mode, setMode] = useState<YSThemeMode>('light');
  const [compact, setCompact] = useState(false);
  const [rtl, setRtl] = useState(false);
  return <YSProvider mode={mode} compact={compact} direction={rtl ? 'rtl' : 'ltr'}>
    <div className={`playground ${mode}`}>
      <header className="topbar"><div className="brand"><span className="brand-mark">YS</span><span>UI Core <span className="brand-divider">/</span> <span className="muted">Playground</span></span></div><YSTag bordered={false} color="purple">v0.1.0</YSTag></header>
      <main>
        <div className="intro"><div><span className="eyebrow">YOUR SHARED UI FOUNDATION</span><h1>One library. Every application.</h1><p className="muted">Useful Ant Design components, a shared theme, and a familiar API.<br />All under the YS name.</p></div><div className="theme-controls"><YSSegmented value={mode} onChange={setMode} options={[{ label: 'Light', value: 'light' }, { label: 'Dark', value: 'dark' }]} /><YSFlex gap={16}><YSSpace><YSSwitch size="small" checked={compact} onChange={setCompact} aria-label="Compact mode" />Compact</YSSpace><YSSpace><YSSwitch size="small" checked={rtl} onChange={setRtl} aria-label="Right to left" />RTL</YSSpace></YSFlex></div></div>
        <Showcase />
        <footer>YS UI Core <span>52 components · Shared tokens · ESM + CommonJS</span></footer>
      </main>
    </div>
  </YSProvider>;
}

createRoot(document.getElementById('root')!).render(<Playground />);
