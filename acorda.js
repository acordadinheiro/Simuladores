window.AD = (() => {
  const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 });
  const PCT = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function byId(id){ return document.getElementById(id); }
  function q(sel, root=document){ return root.querySelector(sel); }
  function qa(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }
  function fmtBRL(v){ return BRL.format(Number(v || 0)); }
  function fmtPct(v){ return `${PCT.format(Number(v || 0))}%`; }

  function parseBRL(text){
    if (text == null) return 0;
    let s = String(text).trim();
    if (!s) return 0;
    s = s.replace(/[^\d,.-]/g, '');
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    const n = Number(s);
    return Number.isFinite(n) ? n : 0;
  }

  function monthlyRateFromPercent(percentValue, periodicity){
    const p = Number(percentValue || 0) / 100;
    if (periodicity === 'anual') return Math.pow(1 + p, 1/12) - 1;
    return p;
  }

  function bindCurrencyInput(el){
    if (!el) return;
    el.addEventListener('focus', () => {
      const v = parseBRL(el.value);
      el.value = v ? String(v).replace('.', ',') : '';
    });
    el.addEventListener('blur', () => {
      el.value = fmtBRL(parseBRL(el.value));
    });
  }

  function bindCurrencyInputs(ids){
    ids.forEach(id => bindCurrencyInput(byId(id)));
  }

  function safeNumber(value, fallback=0){
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function clamp(n, min, max){
    return Math.min(Math.max(n, min), max);
  }

  function destroyChart(chartRef){
    if (chartRef && typeof chartRef.destroy === 'function') chartRef.destroy();
    return null;
  }

  function chartMoneyTooltip(){
    return {
      callbacks: {
        label(ctx){
          const y = ctx.parsed && (ctx.parsed.y ?? ctx.parsed);
          return `${ctx.dataset?.label || ctx.label}: ${fmtBRL(y)}`;
        }
      }
    };
  }

  function moneyTick(value){ return fmtBRL(value); }

  function downloadCSV(filename, rows){
    const csv = rows.map(row => row.map(v => String(v).replace(/;/g, ',')).join(';')).join('\n');
    const blob = new Blob(["\ufeff" + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function showMessage(el, html, type='info'){
    if (!el) return;
    el.innerHTML = html;
    el.style.display = 'block';
    el.dataset.type = type;
  }

  function hide(el){
    if (!el) return;
    el.style.display = 'none';
  }

  function toSnapshotsMonthly(rows, step=12){
    if (!Array.isArray(rows)) return [];
    const out = [];
    rows.forEach((r, i) => {
      if (i === 0 || (i+1) % step === 0 || i === rows.length - 1) out.push(r);
    });
    return out;
  }

  return {
    byId,q,qa,fmtBRL,fmtPct,parseBRL,monthlyRateFromPercent,
    bindCurrencyInput,bindCurrencyInputs,safeNumber,clamp,destroyChart,
    chartMoneyTooltip,moneyTick,downloadCSV,showMessage,hide,toSnapshotsMonthly
  };
})();
