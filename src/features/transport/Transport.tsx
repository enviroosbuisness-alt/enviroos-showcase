import { useState } from 'react';
import { translate, type Profile } from '../../app/preferences';
import { readStored, writeStored } from '../../app/storage';
import { Button, Icon } from '../../components/ui';
import { PickupForm } from './PickupForm';
import { RequestList } from './RequestList';
import type { TransportRequest } from './request';

const key = 'enviroos.transport.requests';

export function Transport({ profile }: { profile: Profile }) {
  const t = translate(profile.language);
  const [requests, setRequests] = useState(() => readStored<TransportRequest[]>(key, []));
  const [view, setView] = useState<'plan' | 'requests'>('plan');
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null);

  function save(next: TransportRequest[]) {
    if (!writeStored(key, next)) {
      setFeedback({ error: true, text: t('Request could not be saved.', 'अनुरोध सेव नहीं हुआ।') });
      return false;
    }
    setRequests(next);
    return true;
  }
  function show(view: 'plan' | 'requests') {
    setView(view);
    setFeedback(null);
  }
  return <div className="transport-page">
    <header className="transport-heading"><h1><span><Icon name="local_shipping" /></span>{t('Crop transport', 'फसल का परिवहन')}</h1></header>
    <div className="transport-views" role="group" aria-label={t('Transport sections', 'परिवहन के भाग')}>
      <Button icon="route" aria-pressed={view === 'plan'} onClick={() => show('plan')}>{t('Plan a pickup', 'पिकअप की योजना')}</Button>
      <Button icon="receipt_long" aria-pressed={view === 'requests'} onClick={() => show('requests')}>{t('Saved requests', 'सेव किए अनुरोध')}
        {!!requests.length && <span className="transport-count">{requests.length}</span>}
      </Button>
    </div>
    {feedback && <p className={feedback.error ? 'transport-error' : 'transport-note'} role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
    <div hidden={view !== 'plan'}><PickupForm profile={profile} onSave={request => {
      if (!save([request, ...requests])) return false;
      setView('requests');
      setFeedback({ error: false, text: t('Pickup request saved on this device.', 'फसल उठाने का अनुरोध इस डिवाइस पर सेव हो गया।') });
      return true;
    }} /></div>
    {view === 'requests' && <RequestList requests={requests} language={profile.language} onPlan={() => show('plan')} onCancel={id => {
      const saved = save(requests.map(request => request.id === id ? { ...request, status: 'cancelled' } : request));
      if (saved) setFeedback({ error: false, text: t('Request cancelled.', 'अनुरोध रद्द हो गया।') });
      return saved;
    }} />}
  </div>;
}
