import { localeFor } from '../../app/languages';
import { translate, type Language } from '../../app/preferences';
import { Button, Icon } from '../../components/ui';
import type { Reading } from '../../domain/readings';

export type Metric = 'moisture' | 'temp';
const plot = { left: 38, right: 386, top: 16, bottom: 138 };

export function Trend({ readings, language, metric, onMetricChange }: {
  readings: Reading[];
  language: Language;
  metric: Metric;
  onMetricChange: (metric: Metric) => void;
}) {
  const t = translate(language);
  const locale = localeFor(language);
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const time = new Intl.DateTimeFormat(locale, { dateStyle: 'short', timeStyle: 'short' });
  const moisture = metric === 'moisture';
  const unit = moisture ? '%' : ' °C';
  const label = moisture ? t('Soil moisture', 'मिट्टी की नमी') : t('Temperature', 'तापमान');
  const usable = readings.filter(reading => Number.isFinite(reading.timestamp));
  const values = usable.map(reading => reading[metric]).filter((value): value is number => value != null && Number.isFinite(value));
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 0;
  const low = min === max ? min - 1 : min;
  const high = min === max ? max + 1 : max;
  const start = usable[0]?.timestamp ?? 0;
  const end = usable.at(-1)?.timestamp ?? 0;
  const ticks = [high, (high + low) / 2, low];
  const y = (value: number) => plot.bottom - (value - low) / (high - low) * (plot.bottom - plot.top);
  const x = (timestamp: number, index: number) => plot.left + (start === end
    ? index / Math.max(1, usable.length - 1) : (timestamp - start) / (end - start)) * (plot.right - plot.left);

  const points = usable.map((reading, index) => {
    const value = reading[metric];
    return value == null || !Number.isFinite(value) ? null : { x: x(reading.timestamp, index), y: y(value) };
  });
  const path = points.map((point, index) => point
    ? `${points[index - 1] ? 'L' : 'M'}${point.x},${point.y}` : '').join(' ');

  return <section className="history-trend" aria-labelledby="history-trend-title">
    <div className="history-trend-heading">
      <h2 id="history-trend-title">{t('Reading trend', 'रीडिंग का रुझान')}</h2>
      <div className="history-switch" role="group" aria-label={t('Trend measurement', 'रुझान की माप')}>
        <Button icon="water_drop" aria-pressed={moisture} onClick={() => onMetricChange('moisture')}>{t('Moisture', 'नमी')}</Button>
        <Button icon="thermometer" aria-pressed={!moisture} onClick={() => onMetricChange('temp')}>{t('Temperature', 'तापमान')}</Button>
      </div>
    </div>
    {values.length < 2 ? <div className="history-trend-empty">
      <Icon name={moisture ? 'water_drop' : 'thermometer'} />
      <p>{values.length
        ? t('A trend appears once there are at least two readings.', 'कम से कम दो रीडिंग मिलने पर रुझान दिखेगा।')
        : t('No readings for this measurement yet.', 'इस माप की कोई रीडिंग अभी नहीं है।')}</p>
    </div> : <>
      <figure className="history-figure">
        <svg viewBox="0 0 400 158" role="img" aria-label={`${label}: ${number.format(min)}${unit} – ${number.format(max)}${unit}`}>
          {ticks.map(value => <g className="history-axis" key={value}>
            <line x1={plot.left} y1={y(value)} x2={plot.right} y2={y(value)} />
            <text x={plot.left - 5} y={y(value) + 4} textAnchor="end">{number.format(value)}</text>
          </g>)}
          <path className="history-line" d={path} fill="none" />
          {points.map((point, index) => point && <circle className="history-point" key={index} cx={point.x} cy={point.y} r={2.5} />)}
        </svg>
        <figcaption><span>{time.format(start)}</span><span>{time.format(end)}</span></figcaption>
      </figure>
    </>}
  </section>;
}
