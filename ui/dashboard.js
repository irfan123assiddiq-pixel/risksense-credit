const icons = {
  logo: '<rect x="1" y="10" width="16" height="10" rx="1.5"/><path d="M7 12V4h16v10h-4"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  arrow: '<path d="M5 19 19 5M6 5h13v13"/>',
  chart: '<path fill="currentColor" stroke="none" d="M4 14h4v7H4zm6-5h4v12h-4zm6-6h4v18h-4z"/>',
  layers: '<path d="m1 7 11-5 11 5-11 5zM1 12l11 5 11-5M1 17l11 5 11-5"/>',
  check: '<rect x="2.5" y="3" width="19" height="19" rx="3"/><rect x="9" y="1" width="6" height="4" rx="1" fill="#0b0c10"/><path d="m8 13 3 3 5-6"/>',
  network: '<circle cx="12" cy="4" r="2.7"/><circle cx="3.5" cy="19" r="2.7"/><circle cx="20.5" cy="19" r="2.7"/><path d="M12 7v5l-8 4M12 12l8 4"/>',
  card: '<rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 9h22M5 15h3M16 15h3"/>',
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">${icons[name]}</svg>`;
const fmt = (value, places = 0) => Number(value).toLocaleString("id-ID",
  {minimumFractionDigits: places, maximumFractionDigits: places});
const money = n => 'NT$ ' + fmt(n, Number.isInteger(n) ? 0 : 2);

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function table(container, headers, rows, label) {
  const t = element('table');
  t.setAttribute('aria-label', label);
  const head = t.createTHead().insertRow();
  for (const name of headers) {
    const th = element('th', name);
    th.scope = 'col';
    head.append(th);
  }
  const body = t.createTBody();
  for (const [name, ...values] of rows) {
    const tr = body.insertRow();
    const th = element('th', name);
    th.scope = 'row';
    tr.append(th);
    values.forEach(value => tr.append(element('td',value)));
  }
  container.replaceChildren(t);
}

function billing(figure, row, history) {
  const chronological=[...history].reverse();
  const months=chronological.map(entry=>entry.month.slice(0,3));
  const values=chronological.map(entry=>row[entry.bill]);
  const min = Math.min(...values), range = Math.max(...values)-min;
  const points = values.map((n,i) => [27+i*62, range ? 97-50*(n-min)/range : 67]);
  const d = points.map(([x,y],i) => i ? 'L'+x+' '+y : 'M'+x+' '+y).join(' ');
  const grid = Array.from({length:15},(_,i)=>'M'+i*26+' 0v134')
    .concat(Array.from({length:6},(_,i)=>'M0 '+i*26.8+'h364')).join(' ');
  // Only geometry enters the SVG markup. All labels use textContent.
  figure.innerHTML = `<svg aria-hidden="true">
    <svg viewBox="0 0 364 134" preserveAspectRatio="none">
    <path d="${grid}" stroke="#303239" stroke-width=".8"/>
    <path d="${d}" stroke="#f1f3f6" stroke-width="1.3" fill="none"/>
    </svg>
    ${points.map(([x,y],i) => `<rect x="${x/364*100}%" y="${y-3.4}" transform="translate(-3.4 0)" width="6.8" height="6.8" stroke-width="1.5"
     stroke="${i===5?'#c5f83c':'#fff'}" fill="${i===5?'#c5f83c':'#0b0c10'}"/>`).join('')}
    </svg>`;
  const legend = element('figcaption');
  months.forEach((month,i)=>{
    const item = element('span',month);
    item.setAttribute('role','img');
    item.setAttribute('aria-label',month+' '+money(values[i]));
    item.append(element('span',' '+money(values[i])));
    item.tabIndex=0;
    legend.append(item);
  });
  figure.append(legend);
}

function reportTables($, data) {
  const six = data.models.filter(row => row.six);
  const missing = 'Hasil uji belum lengkap. Periksa reports/hasil_uji.csv.';
  if (six.length === 3) {
    table($('#compare-table'),['Model','F1','ROC-AUC','Recall'], six.map(r=>[
      r.title, fmt(r.F1*100,2)+'%',fmt(r.ROC_AUC,4),fmt(r.recall*100,2)+'%'
    ]),'Perbandingan hasil uji enam bulan');
  } else $('#compare-table').textContent=missing;
  if (data.page==='Evaluasi') evaluation($,data,missing);
  if (data.page==='Faktor Model') factors($,data);
}

function evaluation($,data,missing) {
  const metrics=['threshold','accuracy','precision','recall','F1','ROC_AUC'];
  const percent=value=>fmt(value*100,2)+'%';
  const complete=data.models.length===5;
  const active=data.models.find(r=>r.model===data.name);
  $('#test-count').textContent=complete ? '5 eksperimen' : '';
  $('.export-row .hint').hidden=!complete;
  if (complete) {
    table($('#test-table'),['Model','F1','ROC-AUC','Recall','Precision','Akurasi','Ambang'],
      data.models.map(r=>[r.title,percent(r.F1),fmt(r.ROC_AUC,4),percent(r.recall),
        percent(r.precision),percent(r.accuracy),fmt(r.threshold,4)]),'Lima eksperimen uji');
    const current=$('#test-table tbody').rows[data.models.indexOf(active)];
    if (current) {
      current.className='current';
      current.cells[0].setAttribute('aria-label',active.title+' · Model aktif');
    }
  } else $('#test-table').textContent=missing;

  const candidate=data.name.split('_').at(-1);
  const selected=data.validation.find(r=>r.kandidat===candidate);
  const best=data.validation[0];
  const comparable=selected && data.validation.length>1;
  $('#candidates').hidden=!comparable;
  if (comparable) {
    $('#validation').textContent=best===selected ?
      candidate+' dipilih karena F1 validasinya paling tinggi ('+percent(selected.F1)+'). Pemilihan ini dilakukan sebelum pengujian.' :
      'F1 validasi tertinggi dimiliki '+best.kandidat+'. Periksa kesesuaian laporan dengan model aktif.';
    $('#candidate-label').textContent='Bandingkan '+data.validation.length+' kandidat validasi';
    table($('#validation-table'),['Kandidat','F1','Recall','ROC-AUC','Ambang'],
      data.validation.map(r=>[r.kandidat,percent(r.F1),percent(r.recall),fmt(r.ROC_AUC,4),fmt(r.threshold,4)]),
      'Kandidat diurutkan menurut F1 validasi');
    $('#validation-table tbody').rows[data.validation.indexOf(selected)].className='current';
  } else $('#validation').textContent='Data validasi tidak lengkap. Periksa reports/tuning_validasi.csv.';

  const comparison=$('#f1-comparison');
  comparison.replaceChildren();
  for (const [label,row] of [['Validasi',selected],['Uji',active]]) {
    const line=element('div');
    line.append(element('span',label),element('strong',row ? percent(row.F1) : '—'));
    comparison.append(line);
  }
  $('#export').disabled=!complete;
  $('#export').onclick=()=>{
    const csv=[['model',...metrics],...data.models.map(r=>[r.model,...metrics.map(k=>r[k])])]
      .map(line=>line.join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
    const link=element('a');
    link.download='hasil_uji.csv';
    link.href=url;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
}

function factors($,data) {
  const entries=data.factors;
  const complete=entries.length===data.features.length && entries.every(r=>data.features.includes(r.fitur));
  $('#top-factor').hidden=!complete;
  if (!complete) {
    $('#importance').textContent='Laporan fitur tidak lengkap. Periksa reports/feature_importance.csv.';
    return;
  }
  const names={LIMIT_BAL:'Limit kredit',AGE:'Usia',SEX:'Jenis kelamin',MARRIAGE:'Pernikahan',EDUCATION:'Pendidikan'};
  for (const {month,status,bill,paid} of data.history) {
    names[status]='Status '+month;
    names[bill]='Tagihan '+month;
    names[paid]='Pembayaran '+month;
  }
  const top=entries[0];
  $('#factor-name').textContent=names[top.fitur]+' · '+top.fitur;
  $('#factor-value').textContent=fmt(top.rata_rata,6);
  table($('#importance'),['Fitur','Rata-rata','Simpangan'],
    entries.map(r=>[r.fitur,fmt(r.rata_rata,6),fmt(r.simpangan,6)]),'Penurunan ROC-AUC akibat permutasi');
  const largest=Math.max(...entries.map(r=>Math.abs(r.rata_rata))) || 1;
  entries.forEach((row,i)=>{
    const cells=$('#importance tbody').rows[i].cells;
    cells[0].append(element('span',names[row.fitur]));
    const bar=element('span');
    bar.className='magnitude';
    bar.setAttribute('aria-hidden','true');
    bar.style.setProperty('--size',Math.abs(row.rata_rata)/largest*100+'%');
    if (row.rata_rata<0) bar.classList.add('negative');
    cells[1].prepend(bar);
  });
}

function readForm(form,features) {
  return Object.fromEntries(features.map(key=>{
    const value=form.elements.namedItem(key).value;
    return [key,value==='' ? null : Number(value)];
  }));
}

function simulation($, data, send) {
  const form=$('form'), status=$('#draft-status'), error=$('#form-error');
  const {active,features,codes}=data;
  const controls=key=>form.elements.namedItem(key);
  const names={
    SEX:['','Laki-laki','Perempuan'],
    EDUCATION:['','Pascasarjana','Universitas','Sekolah menengah','Lainnya'],
    MARRIAGE:['','Menikah','Lajang','Lainnya']
  };
  function field(key,label,month) {
    const input=element(codes[key] ? 'select' : 'input');
    input.name=key;
    input.required=true;
    input.setAttribute('aria-describedby','form-error');
    if (codes[key]) {
      for (const code of codes[key]) {
        const text=names[key]?.[code];
        const option=element('option',text ? code+' · '+text : String(code));
        option.value=code;
        input.append(option);
      }
    } else {
      input.type='number';
      const whole=key==='AGE' || key==='LIMIT_BAL';
      input.step=whole ? '1' : 'any';
      input.min=whole ? '1' : key.startsWith('PAY_AMT') ? '0' : String(-Number.MAX_SAFE_INTEGER);
      input.max=String(Number.MAX_SAFE_INTEGER);
    }
    input.setAttribute('aria-label',month ? label+' '+month+' 2005' : label);
    const wrap=element('label');
    wrap.append(element('span',label),input);
    return wrap;
  }
  if (!controls('AGE')) {
    const profile={LIMIT_BAL:'Limit kredit (NT$)', AGE:'Usia (tahun)', SEX:'Jenis kelamin',
      EDUCATION:'Pendidikan', MARRIAGE:'Pernikahan'};
    for (const [key,label] of Object.entries(profile)) $('.fields').append(field(key,label));
    for (const {month,status,bill,paid} of data.history) {
      const group=element('div');
      group.append(element('strong',month),field(status,'Status (kode)',month),
        field(bill,'Tagihan (NT$)',month),field(paid,'Pembayaran (NT$)',month));
      $('.months').append(group);
    }
  }
  $('#previous-title').textContent=active.title;
  $('#previous-score').textContent=fmt(active.score,4);
  $('#previous-label').textContent='Kelas '+active.label+' · '+$('#class-name').textContent;
  $('.previous').dataset.label=active.label;
  if (form.dataset.revision!==String(data.revision)) {
    features.forEach(key=>{
      const input=controls(key);
      input.value=data.draft[key] ?? '';
      input.setCustomValidity('');
      input.removeAttribute('aria-invalid');
    });
    form.dataset.revision=String(data.revision);
  }
  function markDraft() {
    const row=readForm(form,features);
    const dirty=features.some(key=>row[key]!==active.row[key]);
    const message=dirty ? 'Draf belum dihitung. Skor dan grafik masih memakai hasil terakhir.' :
      'Gunakan data sintetis. Tekan Hitung risiko untuk memperbarui hasil.';
    if (status.textContent!==message) status.textContent=message;
    status.dataset.dirty=String(dirty);
  }
  markDraft();
  error.textContent=data.error;
  form.oninput=e=>{
    e.target.setCustomValidity('');
    e.target.removeAttribute('aria-invalid');
    error.textContent='';
    markDraft();
  };
  form.onsubmit=e=>{
    e.preventDefault();
    const first=form.querySelector('input:invalid,select:invalid');
    if (first) {
      const {badInput,valueMissing,rangeOverflow,rangeUnderflow,stepMismatch}=first.validity;
      let message;
      if (badInput) message='Masukkan angka yang valid.';
      else if (valueMissing) message='Wajib diisi.';
      else if (rangeOverflow || (rangeUnderflow && first.min.startsWith('-')))
        message='Angka di luar rentang yang didukung.';
      else if (rangeUnderflow && first.min==='0') message='Pembayaran tidak boleh negatif.';
      else if (stepMismatch || first.min==='1') message='Gunakan bilangan bulat positif.';
      else message='Pilih salah satu kode yang tersedia.';
      error.textContent=first.getAttribute('aria-label')+' — '+message;
      first.setAttribute('aria-invalid','true');
      first.setCustomValidity(message);
      first.reportValidity();
      return;
    }
    send('submit',readForm(form,features));
  };
  $('#reset').onclick=()=>send('reset');
}

function navigation($, app, data, send, signal) {
  const dialog=$('#drawer'), sidebar=$('#sidebar'), toggle=$('#collapse'), open=$('#menu');
  const mobile=matchMedia('(max-width: 767.98px)'), compact=matchMedia('(max-width: 1279px)');
  let rail = data.rail;
  function layout() {
    const small=mobile.matches, folded=!small && (rail ?? compact.matches);
    if (small && sidebar.parentElement!==dialog) dialog.append(sidebar);
    if (!small && sidebar.parentElement!==app) {
      dialog.close();
      app.prepend(sidebar);
    }
    app.dataset.layout=small?'mobile':folded?'rail':'wide';
    toggle.innerHTML=icon(small?'close':folded?'right':'left');
    toggle.title=small?'Tutup navigasi':folded?'Buka sidebar':'Lipat sidebar';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.setAttribute('aria-expanded',String(!folded));
  }
  layout();
  for (const query of [compact,mobile]) query.addEventListener('change',layout,{signal});
  open.onclick=()=>{dialog.showModal();open.setAttribute('aria-expanded','true');toggle.focus()};
  dialog.onclose=()=>{
    open.setAttribute('aria-expanded','false');
    if (mobile.matches && !$('#page-title').matches(':focus')) open.focus();
  };
  dialog.onclick=e=>{if(e.target===dialog) dialog.close()};
  toggle.onclick=()=>{
    if (mobile.matches) return dialog.close();
    rail=app.dataset.layout!=='rail';
    layout();
    send('rail',rail);
  };
  for (const button of sidebar.querySelectorAll('[data-page]')) {
    const page=button.dataset.page;
    button.setAttribute('aria-current',page===data.page?'page':'false');
    button.title=page;
    button.setAttribute('aria-label',page);
    button.onclick=()=>{
      if (dialog.open) dialog.close();
      if (page!==data.page) send('page',page);
    };
  }
}

export default function({parentElement, data, setTriggerValue}) {
  const $=selector=>parentElement.querySelector(selector);
  const app=$('.app');
  // Streamlit menggunakan kembali DOM pada rerun tanpa selalu melakukan unmount.
  // Lepaskan kedua pendengar breakpoint milik render sebelumnya.
  app.navigationController?.abort();
  const controller=new AbortController();
  app.navigationController=controller;
  const send=(type,value=null)=>{
    const action={type,value};
    if (data.page==='Simulasi' && (type==='page' || type==='rail'))
      action.draft=readForm($('form'),data.features);
    setTriggerValue('action',action);
  };
  if (!$('.figure svg')) {
    for (const item of app.querySelectorAll('[data-icon]')) {
      const label=item.textContent;
      item.innerHTML=icon(item.dataset.icon);
      if (label) item.append(element('span',label));
    }
    $('.figure').innerHTML=creditCard();
    $('.figure svg').setAttribute('aria-hidden','true');
    app.querySelectorAll('.wave').forEach((node,i)=>{node.innerHTML=miniWave(i)});
  }
  navigation($,app,data,send,controller.signal);
  const pages={'Ringkasan':'summary','Simulasi':'simulation','Evaluasi':'evaluation','Faktor Model':'factors'};
  for(const [page,section] of Object.entries(pages)) $('#'+section).hidden=data.page!==page;
  $('#scenario-detail').hidden=!['Ringkasan','Simulasi'].includes(data.page);
  $('#detail-source').hidden=data.page!=='Simulasi';
  $('#evaluation-detail').hidden=data.page!=='Evaluasi';
  $('#factor-detail').hidden=data.page!=='Faktor Model';
  $('#page-title').textContent=data.page==='Ringkasan'?'Risiko kartu kredit':data.page;
  if(app.dataset.page && app.dataset.page!==data.page) {
    $('#page-title').focus({preventScroll:true});
    $('.heading').scrollIntoView({block:'start'});
  }
  app.dataset.page=data.page;
  const {active,selected}=data, row=active.row;
  const modelName=data.name.replace('_6bln_',' ');
  $('#model-name').textContent=modelName;
  app.querySelectorAll('.active-model').forEach(node=>{node.textContent=modelName});
  $('.model-id').textContent=modelName.replace(' ',' · ');
  $('.count').textContent=data.features.length+' fitur';
  $('.model').title='Model aktif · '+modelName+' · '+$('.count').textContent;
  $('#scenario').textContent=active.title;
  $('#score').textContent=fmt(active.score,4);
  $('#threshold').textContent=fmt(data.threshold,4);
  $('#class-name').textContent=active.label?'Gagal bayar':'Tidak gagal bayar';
  $('.outcome').dataset.label=active.label;
  $('#class-name').setAttribute('aria-label','Kelas '+active.label+' · '+$('#class-name').textContent);
  $('#last-class').textContent=data.page==='Ringkasan'?'Kelas '+active.label+' · ':'';
  $('#edit').onclick=()=>send('edit');
  $('#pending').hidden=!data.features.some(key=>data.draft[key]!==row[key]);
  $('#resume').onclick=()=>send('page','Simulasi');
  const modal=$('#feature-modal');
  $('#view-features').onclick=()=>{modal.showModal();modal.scrollTop=0};
  $('#close-features').onclick=()=>modal.close();
  modal.onclose=()=>$('#view-features').focus();
  app.querySelectorAll('[data-preset]').forEach((button,i)=>{
    const preset=data.presets[i];
    button.querySelector('.preset-text span').textContent=preset.title.replace(' terakhir','');
    button.querySelector('strong').textContent=fmt(preset.score,4);
    button.setAttribute('aria-label',preset.title+' · '+fmt(preset.score,4));
    button.setAttribute('aria-pressed',String(selected===i));
    button.onclick=()=>{if(selected!==i)send('preset',i)};
  });
  $('#limit').textContent=money(row.LIMIT_BAL);
  $('#age').textContent=row.AGE+' tahun';
  $('#latest').textContent=money(row.BILL_AMT1);
  billing($('#billing'),row,data.history);
  table($('#features'),['Fitur','Nilai'],data.features.map(k=>[k,row[k]]),'Masukan prediksi terakhir');
  reportTables($,data);
  simulation($,data,send);
  const releaseCard=mountCard($('.figure'),active.label,data.revision,data.page==='Ringkasan');
  return ()=>{
    controller.abort();
    releaseCard();
  };
}
