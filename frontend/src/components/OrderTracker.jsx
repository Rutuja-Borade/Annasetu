const STEPS = ['placed', 'accepted', 'preparing', 'ready', 'out-for-delivery', 'delivered'];

export default function OrderTracker({ status, type }) {
  const steps = type === 'delivery' ? STEPS : STEPS.filter(s => s !== 'out-for-delivery');
  const idx = steps.indexOf(status);
  return (
    <div className="tracker">
      {steps.map((s, i) => (
        <div key={s} className={`step ${i <= idx ? 'done' : ''}`} title={s} />
      ))}
    </div>
  );
}