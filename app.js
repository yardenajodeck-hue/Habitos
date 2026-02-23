(() => {
  const LS_KEY = 'habits_v1'

  let habits = []
  let selectedHabitId = null
  let viewYear, viewMonth

  // Helpers
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6)
  const startOfMonth = (y,m)=> new Date(y,m,1)
  const daysInMonth = (y,m)=> new Date(y,m+1,0).getDate()
  const fmt = d=> d.toISOString().slice(0,10)

  // Storage
  function load(){
    try{habits = JSON.parse(localStorage.getItem(LS_KEY))||[] }catch(e){habits=[]}
  }
  function save(){ localStorage.setItem(LS_KEY, JSON.stringify(habits)) }

  // UI refs
  const el = id=> document.getElementById(id)

  function addHabit(name,color){
    if(!name) return
    const h = {id: uid(), name: name.trim(), color: color||'#4caf50', records: {}}
    habits.push(h); save(); renderHabits(); selectHabit(h.id)
  }

  function deleteHabit(id){
    habits = habits.filter(h=>h.id!==id); save(); if(selectedHabitId===id){ selectedHabitId = null }
    renderHabits(); renderCalendar(); renderOverview();
  }

  function selectHabit(id){
    selectedHabitId = id
    const h = habits.find(x=>x.id===id)
    document.querySelectorAll('.habit-item').forEach(li=>li.classList.remove('active'))
    const elLi = document.querySelector(`[data-id="${id}"]`)
    if(elLi) elLi.classList.add('active')
    renderCalendar()
  }

  function toggleDate(habit, dateStr, checked){
    if(checked) habit.records[dateStr]=true; else delete habit.records[dateStr]
    save(); renderOverview(); updateProgressFor(habit)
  }

  // Rendering
  function renderHabits(){
    const ul = el('habits'); ul.innerHTML=''
    habits.forEach(h=>{
      const li = document.createElement('li'); li.className='habit-item'; li.dataset.id = h.id
      li.innerHTML = `<div><span class="small-dot" style="background:${h.color}"></span><strong>${h.name}</strong></div>`
      const btns = document.createElement('div'); btns.className='habit-buttons'
      const selectBtn = document.createElement('button'); selectBtn.textContent='Ver'; selectBtn.onclick = ()=> selectHabit(h.id)
      const delBtn = document.createElement('button'); delBtn.textContent='Eliminar'; delBtn.onclick = ()=> { if(confirm('Eliminar hábito?')) deleteHabit(h.id) }
      btns.appendChild(selectBtn); btns.appendChild(delBtn); li.appendChild(btns)
      ul.appendChild(li)
      if(!selectedHabitId) selectHabit(h.id)
    })
  }

  function renderCalendar(){
    const cal = el('calendar'); cal.innerHTML = ''
    if(!viewYear) { const now = new Date(); viewYear = now.getFullYear(); viewMonth = now.getMonth() }
    el('monthLabel').textContent = new Date(viewYear,viewMonth,1).toLocaleString('es-ES',{month:'long', year:'numeric'})

    // week day headers
    const days = ['D','L','M','M','J','V','S']
    days.forEach(d=>{ const hd = document.createElement('div'); hd.className='day'; hd.style.background='#f0f0f0'; hd.style.fontWeight='600'; hd.textContent=d; cal.appendChild(hd) })

    const firstDay = new Date(viewYear,viewMonth,1).getDay() // 0 domingo
    const total = daysInMonth(viewYear, viewMonth)
    // pad empty
    for(let i=0;i<firstDay;i++){ const empty = document.createElement('div'); empty.className='day'; cal.appendChild(empty) }

    const habit = habits.find(h=>h.id===selectedHabitId)
    for(let d=1; d<=total; d++){
      const date = new Date(viewYear,viewMonth,d)
      const dateStr = fmt(date)
      const cell = document.createElement('div'); cell.className='day'
      const dateLabel = document.createElement('div'); dateLabel.className='date'; dateLabel.textContent = d
      cell.appendChild(dateLabel)
      if(habit){
        const cb = document.createElement('input'); cb.type='checkbox'; cb.checked = !!habit.records[dateStr]
        cb.onchange = ()=> { toggleDate(habit, dateStr, cb.checked) }
        cell.appendChild(cb)
      } else {
        const hint = document.createElement('div'); hint.style.color='#888'; hint.textContent = 'Seleccione un hábito'
        cell.appendChild(hint)
      }
      cal.appendChild(cell)
    }

    updateProgress()
  }

  function computeProgress(habit, y=viewYear, m=viewMonth){
    if(!habit) return 0
    const total = daysInMonth(y,m)
    let ok = 0
    for(let d=1; d<=total; d++){ const s = fmt(new Date(y,m,d)); if(habit.records[s]) ok++ }
    return Math.round((ok/total)*100)
  }

  function updateProgress(){
    const habit = habits.find(h=>h.id===selectedHabitId)
    updateProgressFor(habit)
  }

  function updateProgressFor(habit){
    const pText = el('progressText'), fill = el('progressFill')
    if(!habit){ pText.textContent='-'; fill.style.width='0%' ; return }
    const val = computeProgress(habit)
    pText.textContent = val + '%'
    fill.style.width = val + '%'
  }

  function renderOverview(){
    const wrap = el('overview'); wrap.innerHTML=''
    habits.forEach(h=>{
      const item = document.createElement('div'); item.className='overview-item'
      const left = document.createElement('div'); left.innerHTML = `<span class="small-dot" style="background:${h.color}"></span> ${h.name}`
      const right = document.createElement('div'); right.textContent = computeProgress(h) + '%'
      item.appendChild(left); item.appendChild(right); wrap.appendChild(item)
    })
  }

  // Events
  function attach(){
    el('addHabitBtn').onclick = ()=> { addHabit(el('habitName').value, el('habitColor').value); el('habitName').value = '' }
    el('prevMonth').onclick = ()=> { viewMonth--; if(viewMonth<0){ viewMonth=11; viewYear-- } renderCalendar() }
    el('nextMonth').onclick = ()=> { viewMonth++; if(viewMonth>11){ viewMonth=0; viewYear++ } renderCalendar() }
    // Export / Import
    const exportBtn = el('exportBtn')
    const saveFileBtn = el('saveFileBtn')
    const importBtn = el('importBtn')
    const importFile = el('importFile')
    if(exportBtn) exportBtn.onclick = exportJSON
    if(saveFileBtn) saveFileBtn.onclick = saveToFileSystem
    if(importBtn) importBtn.onclick = ()=> {
      const f = importFile.files && importFile.files[0]
      if(!f){ alert('Seleccione un archivo JSON para importar'); return }
      importFromFile(f)
    }
  }

  // Export: descarga un archivo JSON con los hábitos
  function exportJSON(){
    const dataStr = JSON.stringify(habits, null, 2)
    const blob = new Blob([dataStr], {type: 'application/json'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'habits.json'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  // Try File System Access API (optional). Fallback: prompt download.
  async function saveToFileSystem(){
    if(window.showSaveFilePicker){
      try{
        const handle = await window.showSaveFilePicker({suggestedName: 'habits.json', types:[{description:'JSON', accept:{'application/json':['.json']}}]})
        const writable = await handle.createWritable()
        await writable.write(JSON.stringify(habits, null, 2))
        await writable.close()
        alert('Archivo guardado.')
      }catch(err){
        console.warn('Save canceled or failed', err)
      }
    } else {
      // fallback to regular download
      exportJSON()
    }
  }

  // Import desde archivo: validad, reemplaza y recarga UI
  function importFromFile(file){
    const reader = new FileReader()
    reader.onload = ()=>{
      try{
        const parsed = JSON.parse(reader.result)
        if(!Array.isArray(parsed)) throw new Error('Formato inválido: se esperaba un array de hábitos')
        // basic validation
        const ok = parsed.every(h => h.id && h.name && typeof h.records === 'object')
        if(!ok) throw new Error('Estructura inválida en algunos hábitos')
        habits = parsed
        save()
        renderHabits(); renderCalendar(); renderOverview();
        alert('Importación completa')
      }catch(e){
        alert('Error importando JSON: ' + e.message)
      }
    }
    reader.onerror = ()=> alert('Error leyendo el archivo')
    reader.readAsText(file)
  }

  // Init
  function init(){ load(); const now=new Date(); viewYear = now.getFullYear(); viewMonth = now.getMonth(); attach(); renderHabits(); renderCalendar(); renderOverview();
  }

  window.addEventListener('DOMContentLoaded', init)
})();
