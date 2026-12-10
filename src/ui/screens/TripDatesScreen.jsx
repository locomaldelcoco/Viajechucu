import React from 'react';
import { getActivities } from '../../data/activityRepository';
import { changeTripDates } from '../../application/changeTripDates';
import { tripStatus, TRIP_STATUS } from '../../domain/trip';
import { parseTripDate } from '../../domain/tripDates';
import { planDateChange } from '../../domain/tripDateChange';
import { DateRangePicker } from '../components/DateRangePicker';
import { Icon } from '../components/Icon';
import { AppScreen } from '../components/AppScreen';
import { formatTripRange } from '../format';
import { PAL } from '../theme';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const names  = list => list.map(a => a.title).join(', ');

function summaryLines(plan) {
  const lines = [];
  if (plan.removesDates) {
    lines.push(plan.unscheduled.length
      ? `${plural(plan.unscheduled.length, 'actividad pasa', 'actividades pasan')} a "Sin día": ${names(plan.unscheduled)}. Los votos y las notas se conservan.`
      : 'El viaje queda sin fechas.');
    return lines;
  }
  if (plan.shiftDays) {
    const n = Math.abs(plan.shiftDays);
    lines.push(`El viaje se ${plan.shiftDays > 0 ? 'posterga' : 'adelanta'} ${plural(n, 'día', 'días')}${plan.moved.length ? ' y las actividades se mueven con él' : ''}.`);
  }
  if (plan.unscheduled.length) {
    lines.push(`${plural(plan.unscheduled.length, 'actividad queda', 'actividades quedan')} sin día asignado: ${names(plan.unscheduled)}.`);
  }
  return lines;
}

export const TripDatesScreen = ({ navigate = () => {}, currentTrip = null, currentUser = null, onTripUpdate = () => {} }) => {
  const status   = tripStatus(currentTrip);
  const ongoing  = status === TRIP_STATUS.ONGOING;
  const hasDates = !!currentTrip?.startDate;
  const [range, setRange]           = React.useState({ startDate: currentTrip?.startDate || '', endDate: currentTrip?.endDate || '' });
  const [activities, setActivities] = React.useState(null);
  const [confirm, setConfirm]       = React.useState(null); // 'remove' | 'finish'
  const [typedName, setTypedName]   = React.useState('');
  const [saving, setSaving]         = React.useState(false);
  const [error, setError]           = React.useState(null);

  React.useEffect(() => {
    getActivities(currentTrip.id).then(setActivities).catch(() => setActivities([]));
  }, [currentTrip.id]);

  const unchanged = range.startDate === (currentTrip.startDate || '') && range.endDate === (currentTrip.endDate || '');
  const complete  = range.startDate && range.endDate;
  const plan      = activities && complete && !unchanged ? planDateChange(currentTrip, activities, range.startDate, range.endDate) : null;
  const canSave   = plan && !plan.error && !saving;

  const save = async (startDate, endDate, opts) => {
    setSaving(true);
    setError(null);
    try {
      onTripUpdate(await changeTripDates(currentTrip, currentUser.uid, startDate, endDate, opts));
      navigate('plan');
    } catch (e) {
      setError(e.message || 'No se pudieron guardar las fechas.');
      setSaving(false);
    }
  };

  const onSave = () => {
    if (!canSave) return;
    if (plan.finishesNow) { setTypedName(''); setConfirm('finish'); return; }
    save(range.startDate, range.endDate);
  };

  const removePlan = activities && hasDates && !ongoing ? planDateChange(currentTrip, activities, '', '') : null;
  const card = { background:PAL.white, borderRadius:16, border:`1px solid ${PAL.line}`, padding:'13px 15px' };

  return (
    <AppScreen bg={PAL.bg}>
      <div style={{ padding:'12px 18px', display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        <div onClick={() => navigate('plan')} style={{ width:38, height:38, borderRadius:11, background:PAL.white, border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          <Icon name="back" size={18} color={PAL.ink}/>
        </div>
        <div>
          <div style={{ fontSize:11, color:PAL.inkSoft, fontWeight:600, textTransform:'uppercase', letterSpacing:0.4 }}>{currentTrip.name}</div>
          <div style={{ fontSize:17, fontWeight:700 }}>Fechas del viaje</div>
        </div>
      </div>

      <div style={{ flex:1, overflowY:'auto', padding:'4px 20px 12px', display:'flex', flexDirection:'column', gap:12 }}>
        <div style={{ ...card, display:'flex', alignItems:'center', gap:12 }}>
          <Icon name="calendar" size={18} color={PAL.primary}/>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:11, color:PAL.inkSoft, fontWeight:700, textTransform:'uppercase', letterSpacing:0.4 }}>Fechas actuales</div>
            <div style={{ fontSize:14, fontWeight:700, marginTop:2 }}>{hasDates ? formatTripRange(currentTrip.startDate, currentTrip.endDate) : 'Sin fechas'}</div>
          </div>
        </div>

        {ongoing && (
          <div style={{ fontSize:12, color:PAL.inkSoft, lineHeight:1.5, padding:'0 4px' }}>
            El viaje ya empezó: la salida queda fija y solo podés cambiar el regreso.
          </div>
        )}

        <DateRangePicker
          startDate={range.startDate}
          endDate={range.endDate}
          onChange={dr => { setRange(dr); setError(null); }}
          fixedStart={ongoing ? currentTrip.startDate : null}
          minDate={ongoing ? parseTripDate(currentTrip.startDate) : null}
        />

        {plan?.error && <div style={{ fontSize:12, color:PAL.red, fontWeight:600, textAlign:'center' }}>{plan.error}</div>}

        {plan && !plan.error && plan.finishesNow && (
          <div style={{ ...card, borderColor:PAL.red, background:PAL.redSoft }}>
            <div style={{ fontSize:13, fontWeight:700, color:PAL.red }}>Este regreso finaliza el viaje ahora</div>
            <div style={{ fontSize:12, color:PAL.ink, marginTop:4, lineHeight:1.5 }}>Vas a tener que confirmarlo en el próximo paso.</div>
          </div>
        )}

        {plan && !plan.error && !plan.finishesNow && summaryLines(plan).length > 0 && (
          <div style={{ ...card, background:PAL.primarySoft, borderColor:PAL.primarySoft }}>
            {summaryLines(plan).map(line => (
              <div key={line} style={{ fontSize:12, color:PAL.primaryDeep, lineHeight:1.5 }}>{line}</div>
            ))}
          </div>
        )}

        {error && <div style={{ fontSize:12, color:PAL.red, fontWeight:600, textAlign:'center' }}>{error}</div>}

        {removePlan && !removePlan.error && (
          <div onClick={() => setConfirm('remove')} style={{ fontSize:13, fontWeight:700, color:PAL.red, textAlign:'center', padding:'6px 0', cursor:'pointer' }}>
            Quitar las fechas
          </div>
        )}
      </div>

      <div style={{ padding:'10px 20px 18px', flexShrink:0 }}>
        <div onClick={onSave} style={{ background: canSave ? PAL.primary : PAL.line, color:'#fff', borderRadius:16, padding:'15px', textAlign:'center', fontWeight:700, fontSize:15, cursor: canSave ? 'pointer' : 'default' }}>
          {saving ? 'Guardando…' : 'Guardar fechas'}
        </div>
      </div>

      {confirm && (
        <div onClick={() => !saving && setConfirm(null)} style={{ position:'absolute', inset:0, background:'rgba(18,24,38,0.5)', zIndex:50, display:'flex', alignItems:'center', padding:'0 22px' }}>
          <div onClick={e => e.stopPropagation()} style={{ width:'100%', background:PAL.white, borderRadius:20, padding:'22px 20px' }}>
            {confirm === 'remove' ? (
              <>
                <div style={{ fontSize:17, fontWeight:700 }}>¿Quitar las fechas?</div>
                <div style={{ fontSize:13, color:PAL.inkSoft, marginTop:8, lineHeight:1.5 }}>
                  {summaryLines(removePlan).join(' ')}
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize:17, fontWeight:700, color:PAL.red }}>⚠️ Esto finaliza el viaje ahora</div>
                <div style={{ fontSize:13, color:PAL.ink, marginTop:8, lineHeight:1.5 }}>
                  {currentTrip.name} pasará al historial y nadie podrá volver a modificarlo. Esta acción no se puede deshacer.
                </div>
                {plan.deleted.length > 0 && (
                  <div style={{ fontSize:13, color:PAL.ink, marginTop:10, lineHeight:1.5 }}>
                    Se eliminan {plural(plan.deleted.length, 'actividad que no se realizó', 'actividades que no se realizaron')}: <b>{names(plan.deleted)}</b>.
                  </div>
                )}
                <div style={{ fontSize:12, color:PAL.inkSoft, marginTop:14, marginBottom:6 }}>Escribí <b>{currentTrip.name}</b> para confirmar.</div>
                <input value={typedName} onChange={e => setTypedName(e.target.value)} placeholder={currentTrip.name} style={{ width:'100%', boxSizing:'border-box', padding:'11px 14px', borderRadius:12, border:`1.5px solid ${PAL.line}`, fontSize:16, fontFamily:'inherit' }}/>
              </>
            )}
            {(() => {
              const ready = confirm === 'remove' || typedName.trim() === currentTrip.name.trim();
              const run = () => confirm === 'remove'
                ? save('', '')
                : save(range.startDate, range.endDate, { confirmFinish: true });
              return (
                <div style={{ display:'flex', gap:8, marginTop:18 }}>
                  <div onClick={() => setConfirm(null)} style={{ flex:1, padding:'12px', borderRadius:12, border:`1px solid ${PAL.line}`, textAlign:'center', fontWeight:700, fontSize:14, cursor:'pointer' }}>Cancelar</div>
                  <div onClick={ready && !saving ? run : undefined} style={{ flex:1, padding:'12px', borderRadius:12, background: ready ? PAL.red : PAL.line, color:'#fff', textAlign:'center', fontWeight:700, fontSize:14, cursor: ready ? 'pointer' : 'default' }}>
                    {saving ? '…' : confirm === 'remove' ? 'Quitar fechas' : 'Finalizar viaje'}
                  </div>
                </div>
              );
            })()}
            {error && <div style={{ fontSize:12, color:PAL.red, fontWeight:600, marginTop:10, textAlign:'center' }}>{error}</div>}
          </div>
        </div>
      )}
    </AppScreen>
  );
};
