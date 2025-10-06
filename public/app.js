(function(){
  const el = (sel) => document.querySelector(sel);
  const removeChildren = (node) => { while(node.firstChild) node.removeChild(node.firstChild); };
  const normalize = (s='') => s.normalize ? s.normalize('NFD').replace(/[^\w\s-]/g,'').toLowerCase() : (s+'').toLowerCase();
  const download = (filename, text) => {
    const blob = new Blob([text], {type: 'text/csv;charset=utf-8;'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const state = { patients:[], doctors:[], specialties:[], appointments:[], medications:[] };

  async function loadData(){
    const urls = ['/api/patients','/api/doctors','/api/specialties','/api/appointments','/api/medications'];
    const keys = ['patients','doctors','specialties','appointments','medications'];
    for(let i=0;i<urls.length;i++){
      try{
        const res = await fetch(urls[i]);
        state[keys[i]] = await res.json();
      }catch(e){
        console.error('Error loading', urls[i], e);
      }
    }
  }

  function createCardPerson(p){
    const div = document.createElement('div'); div.className='card-item';
    const img = document.createElement('img'); img.src = '/images/' + (p.image || 'paciente_ana.jpg');
    const info = document.createElement('div');
    const name = document.createElement('div'); name.style.fontWeight = '700'; name.textContent = p.firstName + ' ' + p.lastName;
    const dob = document.createElement('div'); dob.className='small'; dob.textContent = 'Nac: ' + p.dob;
    const phone = document.createElement('div'); phone.className='small'; phone.textContent = 'Tel: ' + p.phone;
    info.appendChild(name); info.appendChild(dob); info.appendChild(phone);
    div.appendChild(img); div.appendChild(info);
    return div;
  }

  function createCardDoctor(d){
    const div = document.createElement('div'); div.className='card-item';
    const img = document.createElement('img'); img.src = '/images/' + (d.image || 'medico_lorena.jpg');
    const info = document.createElement('div');
    const name = document.createElement('div'); name.style.fontWeight = '700'; name.textContent = 'Dr(a). ' + d.firstName + ' ' + d.lastName;
    const specialty = document.createElement('div'); specialty.className='small'; specialty.textContent = 'Especialidad: ' + d.specialty;
    const phone = document.createElement('div'); phone.className='small'; phone.textContent = 'Tel: ' + d.phone;
    info.appendChild(name); info.appendChild(specialty); info.appendChild(phone);
    div.appendChild(img); div.appendChild(info);
    return div;
  }

  function createCardSimple(title, subtitle, small){ const div=document.createElement('div'); div.className='card-item'; const info=document.createElement('div'); const t=document.createElement('div'); t.style.fontWeight='700'; t.textContent=title; const s=document.createElement('div'); s.className='small'; s.textContent=subtitle; const sm=document.createElement('div'); sm.style.marginTop='8px'; sm.style.color='#475569'; sm.textContent=small; info.appendChild(t); info.appendChild(s); info.appendChild(sm); div.appendChild(info); return div; }

  function sortByName(arr, getter){
    return [...arr].sort((a,b)=> {
      const A = normalize(getter(a)); const B = normalize(getter(b));
      if(A>B) return 1; if(A<B) return -1; return 0;
    });
  }

  function renderPatients(){
    const content = el('#content'); removeChildren(content);
    const wrapper = document.createElement('div');
    const searchRow = document.createElement('div'); searchRow.className='search-row';
    const input = document.createElement('input'); input.placeholder='Buscar paciente...';
    searchRow.appendChild(input);
    wrapper.appendChild(searchRow);

    const exportRow = document.createElement('div'); exportRow.className='export-row';
    const csvBtn = document.createElement('button'); csvBtn.className='export-btn'; csvBtn.textContent='Exportar CSV';
    csvBtn.onclick = ()=>{
      const rows = [['firstName','lastName','dob','phone']].concat(state.patients.map(p=>[p.firstName,p.lastName,p.dob,p.phone]));
      const csv = rows.map(r=>r.map(v=>`"${(v||'').toString().replace(/"/g,'""')}"`).join(',')).join('\n');
      download('pacientes.csv', csv);
    };
    exportRow.appendChild(csvBtn);
    wrapper.appendChild(exportRow);

    const grid = document.createElement('div'); grid.className='grid-cards';
    let list = sortByName(state.patients, p => p.lastName + ' ' + p.firstName);
    function refresh(){
      removeChildren(grid);
      const q = normalize(input.value || '');
      const filtered = q ? list.filter(p => normalize(p.firstName + ' ' + p.lastName + ' ' + p.phone).includes(q)) : list;
      filtered.forEach(p=> grid.appendChild(createCardPerson(p)));
    }
    input.addEventListener('input', refresh);
    refresh();
    wrapper.appendChild(grid);
    content.appendChild(wrapper);
  }

  function renderDoctors(){
    const content = el('#content'); removeChildren(content);
    const wrapper = document.createElement('div');
    const searchRow = document.createElement('div'); searchRow.className='search-row';
    const input = document.createElement('input'); input.placeholder='Buscar médico...';
    searchRow.appendChild(input);
    wrapper.appendChild(searchRow);

    const exportRow = document.createElement('div'); exportRow.className='export-row';
    const csvBtn = document.createElement('button'); csvBtn.className='export-btn'; csvBtn.textContent='Exportar CSV';
    csvBtn.onclick = ()=>{
      const rows = [['firstName','lastName','specialty','phone']].concat(state.doctors.map(d=>[d.firstName,d.lastName,d.specialty,d.phone]));
      const csv = rows.map(r=>r.map(v=>`"${(v||'').toString().replace(/"/g,'""')}"`).join(',')).join('\n');
      download('medicos.csv', csv);
    };
    exportRow.appendChild(csvBtn);
    wrapper.appendChild(exportRow);

    const grid = document.createElement('div'); grid.className='grid-cards';
    let list = sortByName(state.doctors, d => d.lastName + ' ' + d.firstName);
    function refresh(){
      removeChildren(grid);
      const q = normalize(input.value || '');
      const filtered = q ? list.filter(d => normalize(d.firstName + ' ' + d.lastName + ' ' + d.specialty + ' ' + d.phone).includes(q)) : list;
      filtered.forEach(d=> grid.appendChild(createCardDoctor(d)));
    }
    input.addEventListener('input', refresh);
    refresh();
    wrapper.appendChild(grid);
    content.appendChild(wrapper);
  }

  function renderSpecialties(){
    const content = el('#content'); removeChildren(content);
    const wrapper = document.createElement('div');
    const searchRow = document.createElement('div'); searchRow.className='search-row';
    const input = document.createElement('input'); input.placeholder='Buscar especialidad...';
    searchRow.appendChild(input);
    wrapper.appendChild(searchRow);

    const exportRow = document.createElement('div'); exportRow.className='export-row';
    const csvBtn = document.createElement('button'); csvBtn.className='export-btn'; csvBtn.textContent='Exportar CSV';
    csvBtn.onclick = ()=>{
      const rows = [['name','description']].concat(state.specialties.map(s=>[s.name,s.description]));
      const csv = rows.map(r=>r.map(v=>`"${(v||'').toString().replace(/"/g,'""')}"`).join(',')).join('\n');
      download('especialidades.csv', csv);
    };
    exportRow.appendChild(csvBtn);
    wrapper.appendChild(exportRow);

    const grid = document.createElement('div'); grid.className='grid-cards';
    let list = sortByName(state.specialties, s => s.name);
    function refresh(){
      removeChildren(grid);
      const q = normalize(input.value || '');
      const filtered = q ? list.filter(s => normalize(s.name + ' ' + s.description).includes(q)) : list;
      filtered.forEach(s=> grid.appendChild(createCardSimple(s.name, s.description, '')));
    }
    input.addEventListener('input', refresh);
    refresh();
    wrapper.appendChild(grid);
    content.appendChild(wrapper);
  }

  function renderAppointments(){
    const content = el('#content'); removeChildren(content);
    const wrapper = document.createElement('div');
    const searchRow = document.createElement('div'); searchRow.className='search-row';
    const input = document.createElement('input'); input.placeholder='Buscar cita...';
    searchRow.appendChild(input);
    wrapper.appendChild(searchRow);

    const exportRow = document.createElement('div'); exportRow.className='export-row';
    const csvBtn = document.createElement('button'); csvBtn.className='export-btn'; csvBtn.textContent='Exportar CSV';
    csvBtn.onclick = ()=>{
      const rows = [['patientId','doctorId','specialty','datetime','notes']].concat(state.appointments.map(c=>[c.patientId,c.doctorId,c.specialty,c.datetime,c.notes]));
      const csv = rows.map(r=>r.map(v=>`"${(v||'').toString().replace(/"/g,'""')}"`).join(',')).join('\n');
      download('citas.csv', csv);
    };
    exportRow.appendChild(csvBtn);
    wrapper.appendChild(exportRow);

    const grid = document.createElement('div'); grid.className='grid-cards';
    let list = sortByName(state.appointments, c => {
      const p = state.patients.find(x=>x.id===c.patientId) || {};
      return (p.lastName || '') + ' ' + (p.firstName || '');
    });
    function refresh(){
      removeChildren(grid);
      const q = normalize(input.value || '');
      const filtered = q ? list.filter(c => {
        const p = state.patients.find(x=>x.id===c.patientId) || {};
        const d = state.doctors.find(x=>x.id===c.doctorId) || {};
        return normalize(p.firstName+' '+p.lastName+' '+d.firstName+' '+d.lastName+' '+c.specialty+' '+c.notes).includes(q);
      }) : list;
      filtered.forEach(c=>{
        const p = state.patients.find(x=>x.id===c.patientId) || {};
        const d = state.doctors.find(x=>x.id===c.doctorId) || {};
        const title = (p.firstName||'') + ' ' + (p.lastName||'');
        const subtitle = (d.firstName?('Dr(a). '+d.firstName+' '+d.lastName):'');
        const small = c.specialty + ' — ' + new Date(c.datetime).toLocaleString();
        const card = createCardSimple(title, subtitle, small);
        const notes = document.createElement('div'); notes.style.marginTop='8px'; notes.style.color='#475569'; notes.textContent = c.notes;
        card.appendChild(notes);
        grid.appendChild(card);
      });
    }
    input.addEventListener('input', refresh);
    refresh();
    wrapper.appendChild(grid);
    content.appendChild(wrapper);
  }

  function renderDatetime(){
    const content = el('#content'); removeChildren(content);
    const wrapper = document.createElement('div');
    const searchRow = document.createElement('div'); searchRow.className='search-row';
    const input = document.createElement('input'); input.placeholder='Buscar...';
    searchRow.appendChild(input);
    wrapper.appendChild(searchRow);

    const exportRow = document.createElement('div'); exportRow.className='export-row';
    const csvBtn = document.createElement('button'); csvBtn.className='export-btn'; csvBtn.textContent='Exportar CSV';
    csvBtn.onclick = ()=>{
      const rows = [['datetime','patientId','doctorId','specialty']].concat(state.appointments.map(c=>[c.datetime,c.patientId,c.doctorId,c.specialty]));
      const csv = rows.map(r=>r.map(v=>`"${(v||'').toString().replace(/"/g,'""')}"`).join(',')).join('\n');
      download('fechas.csv', csv);
    };
    exportRow.appendChild(csvBtn);
    wrapper.appendChild(exportRow);

    const grid = document.createElement('div'); grid.className='grid-cards';
    let list = [...state.appointments].map(a=>({...a, dt:new Date(a.datetime)})).sort((a,b)=> a.dt - b.dt);
    function refresh(){
      removeChildren(grid);
      const q = normalize(input.value || '');
      const filtered = q ? list.filter(c => {
        const p = state.patients.find(x=>x.id===c.patientId) || {};
        const d = state.doctors.find(x=>x.id===c.doctorId) || {};
        return normalize(p.firstName+' '+p.lastName+' '+d.firstName+' '+d.lastName+' '+c.specialty+' '+c.notes).includes(q);
      }) : list;
      filtered.forEach(c=>{
        const p = state.patients.find(x=>x.id===c.patientId) || {};
        const d = state.doctors.find(x=>x.id===c.doctorId) || {};
        const title = new Date(c.datetime).toLocaleString();
        const subtitle = (p.firstName||'') + ' ' + (p.lastName||'') + ' — ' + (d.firstName?('Dr(a). '+d.firstName+' '+d.lastName):'');
        const small = c.specialty + ' — ' + c.notes;
        const card = createCardSimple(title, subtitle, small);
        grid.appendChild(card);
      });
    }
    input.addEventListener('input', refresh);
    refresh();
    wrapper.appendChild(grid);
    content.appendChild(wrapper);
  }

  function renderMedications(){
    const content = el('#content'); removeChildren(content);
    const wrapper = document.createElement('div');
    const searchRow = document.createElement('div'); searchRow.className='search-row';
    const input = document.createElement('input'); input.placeholder='Buscar medicamento...';
    searchRow.appendChild(input);
    wrapper.appendChild(searchRow);

    const exportRow = document.createElement('div'); exportRow.className='export-row';
    const csvBtn = document.createElement('button'); csvBtn.className='export-btn'; csvBtn.textContent='Exportar CSV';
    csvBtn.onclick = ()=>{
      const rows = [['name','dosage','indications']].concat(state.medications.map(m=>[m.name,m.dosage,m.indications]));
      const csv = rows.map(r=>r.map(v=>`"${(v||'').toString().replace(/"/g,'""')}"`).join(',')).join('\n');
      download('medicamentos.csv', csv);
    };
    exportRow.appendChild(csvBtn);
    wrapper.appendChild(exportRow);

    const grid = document.createElement('div'); grid.className='grid-cards';
    let list = sortByName(state.medications, m => m.name);
    function refresh(){
      removeChildren(grid);
      const q = normalize(input.value || '');
      const filtered = q ? list.filter(m => normalize(m.name+' '+m.dosage+' '+m.indications).includes(q)) : list;
      filtered.forEach(m=>{
        const card = createCardSimple(m.name, m.dosage, m.indications);
        grid.appendChild(card);
      });
    }
    input.addEventListener('input', refresh);
    refresh();
    wrapper.appendChild(grid);
    content.appendChild(wrapper);
  }

  function showView(view){
    if(view === 'patients') renderPatients();
    else if(view === 'doctors') renderDoctors();
    else if(view === 'specialties') renderSpecialties();
    else if(view === 'appointments') renderAppointments();
    else if(view === 'datetime') renderDatetime();
    else if(view === 'medications') renderMedications();
    else {
      const content = el('#content'); removeChildren(content);
      const div = document.createElement('div'); div.className='center'; div.textContent='Selecciona una sección para ver la lista completa.';
      content.appendChild(div);
    }
  }

  async function init(){
    await loadData();
    document.querySelectorAll('.menu-btn').forEach(btn=>{
      btn.addEventListener('click', ()=> showView(btn.dataset.view));
    });
    document.getElementById('homeBtn').addEventListener('click', ()=> showView(null));
    // initial view empty
    showView(null);
  }

  window.addEventListener('load', init);
})(); 
