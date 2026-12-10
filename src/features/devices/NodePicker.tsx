import { translate, type Language } from '../../app/preferences';

export type NodeSelection = 'main' | 'second';

export function NodePicker({ language, value, onChange }: {
  language: Language;
  value: NodeSelection;
  onChange: (node: NodeSelection) => void;
}) {
  const t = translate(language);
  return <label className="node-picker">
    {t('Sensor node', 'सेंसर नोड')}
    <select value={value} onChange={event => onChange(event.target.value === 'second' ? 'second' : 'main')}>
      <option value="main">{t('Main node', 'मुख्य नोड')}</option>
      <option value="second">{t('Second node', 'दूसरा नोड')}</option>
    </select>
  </label>;
}
