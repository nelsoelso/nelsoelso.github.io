'use strict';
const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], params=new URLSearchParams(location.search);
const val=(k,options,fallback)=>options.includes(params.get(k))?params.get(k):fallback;
const menu=one('.menu'),nav=one('nav');
function closeMenus(except){for(const btn of all('.drop')) if(btn!==except){btn.setAttribute('aria-expanded','false');btn.nextElementSibling.hidden=true}}
function mobile(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');closeMenus()}
menu.onclick=()=>mobile(!nav.classList.contains('open'));
for(const btn of all('.drop'))btn.onclick=()=>{closeMenus(btn);let show=btn.nextElementSibling.hidden;btn.nextElementSibling.hidden=!show;btn.setAttribute('aria-expanded',String(show))};
document.addEventListener('click',e=>{if(!e.target.closest('.navdrop'))closeMenus();if(!e.target.closest('header'))mobile(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){let b=one('.drop[aria-expanded=true]');if(b){closeMenus();b.focus()}else if(nav.classList.contains('open')){mobile(false);menu.focus()}}});
document.addEventListener('focusin',e=>{if(!e.target.closest('.navdrop'))closeMenus();if(!e.target.closest('header'))mobile(false)});
const plans={
 abteilung:{t:'Eine Lehrabteilung',base:100,add:50,scope:['Terminbuchung, Check-in und Lehrnachweise','Digitales Logbuch, EPAs und Feedback','Statistiken für eine Abteilung']},
 haus:{t:'Lehrkrankenhaus',base:750,add:250,scope:['Alle Funktionen der Abteilungslizenz','Beliebig viele Abteilungen an einem Haus','Hausweite Statistiken und Diktierfunktion','Einführung und Support']},
 uni:{t:'Universitätsklinik',base:1000,add:500,scope:['Alle Leistungen der Hauslizenz','Universitätsweite EPA-Auswertung','Digitale PJ-Gespräche und Terminverwaltung durch die Lehrorganisation','Externe Lehrkrankenhäuser gegen Aufpreis']},
 verbund:{t:'Klinikverbund',scope:['Umfang nach Standorten und Abteilungen','Rollen und Zuständigkeiten je Haus','Individuell geplante Einführung']}
};
const euro=n=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:0}).format(n)+' €';
let p=val('typ',Object.keys(plans),'haus');
const total=(typ,wb,cm)=>plans[typ].base+plans[typ].add*(Number(wb)+Number(cm));
if(one('#receipt')){
 const wb=one('#wb'),cm=one('#cm');
 wb.checked=params.get('wb')==='1';cm.checked=params.get('cm')==='1';
 function update(){
 const s=plans[p],unit=total(p,wb.checked,cm.checked),custom=p==='verbund';
 for(const btn of all('[data-plan]'))btn.setAttribute('aria-pressed',String(btn.dataset.plan===p));
 one('#planTitle').textContent=s.t;
 one('#base').innerHTML='<ul class="checks">'+s.scope.map(t=>'<li><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg><span>'+t+'</span></li>').join('')+'</ul>';
 for(const b of all('.inc'))b.textContent=custom?'Nach Umfang':'+ '+euro(s.add);
 one('#receipt').innerHTML=custom?'<h3>Ihre Konfiguration</h3><div class="amount">Auf Anfrage</div><p>Wir erstellen ein Angebot für die beteiligten Häuser mit den ausgewählten Modulen.</p>':'<h3>Gesamtpreis für Ihre Auswahl</h3><div class="amount">'+euro(unit)+' <small>/ Monat</small></div><div class="costrow"><span>6 Monate</span><b>'+euro(unit*6)+'</b></div><div class="costrow"><span>12 Monate</span><b>'+euro(unit*12)+'</b></div><p>Alle Preise netto zzgl. gesetzlicher Umsatzsteuer. Die Zeiträume dienen als Rechenbeispiele.</p>';
 const q=new URLSearchParams({typ:p,wb:+wb.checked,cm:+cm.checked});
 one('#offer').href='demo.html?thema=angebot&'+q;
 try{history.replaceState(null,'','?'+q)}catch{}
 }
 for(const btn of all('[data-plan]'))btn.onclick=()=>{p=btn.dataset.plan;update()};
 wb.onchange=cm.onchange=update;one('#print').onclick=()=>window.print();update()
}
if(one('#tour')){
const info={
 weiterbildung:['Weiterbildungsbefugte','Wer braucht noch Anleitung?','Wählen Sie eine Person aus. Vergleichen Sie Richtzahlen und Rückmeldungen und legen Sie ein Ziel für das Gespräch fest.'],
 verbund:['Klinikverbund','Welcher Abschnitt ist abgeschlossen?','Filtern Sie nach Weiterbildung und öffnen Sie einen Verlauf. Prüfen Sie vor der Rotation, ob eine Prüfung dokumentiert wurde.'],
 fakultaet:['Lehrkoordination','Wo fehlt Feedback?','Wechseln Sie den Zeitraum. Vergleichen Sie Teilnahme, Feedback und die Abdeckung der Lernziele für den Unterricht am Krankenbett.'],
 lehre:['Studierende','Vom UaK zum Lernziel','Wählen Sie eine Tätigkeit, buchen Sie den passenden Unterricht und probieren Sie die Rückmeldung nach der Visite aus.']
};
let k=val('bereich',Object.keys(info),'weiterbildung'),step=0,who=0,filter=0,period=0,task=0,goal=0;
const options=(items,cmd,index)=>'<div class="switch">'+items.map((v,i)=>'<button data-c="'+cmd+'" data-v="'+i+'" aria-pressed="'+(index===i)+'">'+v+'</button>').join('')+'</div>';
const line=(a,b)=>'<div class="ledger"><span>'+a+'</span><b>'+b+'</b></div>';
const action=(cmd,label,i=0)=>'<button class="btn" data-c="'+cmd+'" data-v="'+i+'">'+label+'</button>';
const pick=(i,name,sub,num)=>'<button class="pick" data-c="person" data-v="'+i+'"><span><strong>'+name+'</strong><small>'+sub+'</small></span><b>'+num+'</b></button>';
const progress=(label,n,m)=>line(label,n+' / '+m)+'<div class="track"><div style="width:'+100*n/m+'%"></div></div>';
const note=t=>'<div class="result">'+t+'</div>';
function paint(focus){
 all('[data-track]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.track===k)));
 const [tag,title,copy]=info[k];all('header a[href^="demo.html"],footer a[href^="demo.html"]').forEach(a=>a.href='demo.html?thema='+k);
 one('#explain').innerHTML='<button class="uline" id="returnShot">Zur Testansicht</button><div class="eyebrow">'+tag+'</div><h2>'+title+'</h2><p>'+copy+'</p><a class="uline" href="demo.html?thema='+k+'">Persönliche Demo anfragen</a>';
 let html='',heading='',crumb='',next='';
 if(k==='weiterbildung'){
 const name=['Dr. Lea Berg','Dr. Tom West'][who],goals=who?['OP-Planung selbst vorstellen','Übergabe strukturieren']:['Naht unter Anleitung üben','OP-Schritte vorab erklären'];
 crumb='Statistik / Weiterbildung';heading=['Weiterbildungsstand',name,'Mitarbeitergespräch','Vereinbartes Lernziel'][step];
 if(!step)html='<p>Viszeralchirurgie · Erreichte Richtzahlen</p>'+pick(0,'Dr. Lea Berg','3. Jahr · 84 Logbucheinträge','8 / 12')+pick(1,'Dr. Tom West','4. Jahr · 106 Logbucheinträge','10 / 12')+note('Person auswählen und den individuellen Fortschritt öffnen.');
 if(step===1){html=progress('Richtzahlen erreicht',who?10:8,12)+progress('EPAs abgeschlossen',who?16:12,20)+line('Letztes Gespräch',who?'10. April':'12. März')+note(who?'OP-Vorbereitung · Indirekte Aufsicht<br>Die Indikation klarer begründen.':'Wundverschluss · Direkte Anleitung<br>Bei der Naht noch auf gleichmäßige Abstände achten.');next='Gespräch vorbereiten'}
 if(step===2){html=line('Weiterbildung',name)+'<p>Was soll beim nächsten Einsatz im Mittelpunkt stehen?</p>'+options(goals,'goal',goal);next='Lernziel festhalten'}
 if(step===3)html=line('Vereinbart mit',name)+note(goals[goal])+line('Wiedervorlage','Nächstes Gespräch')+'<p>Die Betreuung kann den nächsten Einsatz danach ausrichten.</p>'
 }
 if(k==='verbund'){
 crumb='Weiterbildung / Verlauf';heading=step?['Dr. Sam Kern','Dr. Iris Lind','Dr. Noah Wolf'][who]:'Weiterbildung im Team';
 if(!step){html=options(['Alle','Facharzt','Zusatz'],'filter',filter);
 if(filter!==1)html+=pick(0,'Dr. Sam Kern','Spezielle Viszeralchirurgie','ZWB');
 if(filter!==2)html+=pick(1,'Dr. Iris Lind','Viszeralchirurgie','FA')+pick(2,'Dr. Noah Wolf','Weiterbildungsabschnitt beendet','FA');
 html+='<p>FA · Facharztweiterbildung<br>ZWB · Zusatzweiterbildung</p>'}
 if(step===1){html=line('Facharztweiterbildung','Viszeralchirurgie')+line('Status',['Abgeschlossen','Aktiv','Beendet'][who])+line('Prüfungsdatum',who?'Kein Eintrag':'14.05.2025')+(who?'':line('Zusatzweiterbildung','Spezielle Viszeralchirurgie')+line('Aktiv seit','01.06.2025'))+note(['Der Abschluss ist mit Prüfungsdatum hinterlegt.','Aktiver Abschnitt im dritten Jahr.','Das Ende eines Abschnitts allein belegt keine bestandene Prüfung.'][who]);next='Übergabe besprechen'}
 if(step===2){heading='Planung im Verbund';html='<p>Beispiel für die interne Abstimmung</p>'+note(['Welche komplexen Eingriffe kann das zweite Haus im Rahmen der Zusatzweiterbildung anbieten?','Welche offenen Tätigkeiten kann die Ärztin am nächsten Einsatzort unter Anleitung üben?','Vor der Einsatzplanung den tatsächlichen Abschluss mit der Person klären.'][who])+'<p>Die beteiligten Teams stimmen den Einsatz selbst ab. Zugriffe richten sich nach den eingerichteten Rollen.</p>'}
 }
 if(k==='fakultaet'){
 crumb='Statistik / Studentische Lehre';heading=step?'EPA-Abdeckung':'Unterricht am Krankenbett';
 const [n,m,f]=period?[104,96,60]:[96,88,22];
 html=options(['Oktober','November'],'period',period);
 if(!step){html+=progress('Teilnahmen / Buchungen',m,n)+progress('Mit Feedback / bewertbar',f,m)+note((period?'63 %':'25 %')+' der bewertbaren Teilnahmen mit Feedback.');next='Kompetenzen ansehen'}
 else html+=line('Studierende','24')+'<p>Ausreichend dokumentiert</p>'+progress('Anamnese und Untersuchung',period?23:19,24)+progress('Fallvorstellung',period?15:6,24)+progress('Diagnostischer Arbeitsplan',period?18:14,24)+note('Für die Lehrkonferenz · Bei der nächsten Visite Zeit für eine Fallvorstellung mit Feedback reservieren.');
 }
 if(k==='lehre'){
 crumb='Mein Fortschritt / EPA';heading=['Lernziel wählen','Unterricht am Krankenbett','Teilnahme bestätigt','Mini-CEX','Mein Fortschritt'][step];
 const topic=task?'Untersuchung':'Fallvorstellung';
 if(!step){html=options(['Fallvorstellung','Untersuchung'],'task',task)+line('Beobachtungen',task?'2':'1')+note(task?'Nächster Schritt · Untersuchung strukturiert ankündigen.':'Nächster Schritt · Die zwei wichtigsten Befunde zuerst nennen.');next='Passenden UaK ansehen'}
 if(step===1){html=line('Aufgabe',topic)+line('Station 3',task?'Do · 09:00':'Di · 08:15')+progress('Plätze belegt',3,4);next='Platz buchen'}
 if(step===2){html=line('Buchung','Bestätigt')+line('Check-in','Durch Lehrperson')+note('Zeitsprung im Beispiel · Die Visite hat stattgefunden. Ihre Lehrperson hat die Teilnahme bestätigt und Feedback gegeben.');next='Feedback lesen'}
 if(step===3){html=line('Tätigkeit',topic)+note(task?'Stärke · Klare Erklärung des Ablaufs.':'Stärke · Relevante Befunde zuerst genannt.')+'<p>'+(task?'Beim nächsten Mal den Abschluss zusammenfassen.':'Beim nächsten Mal die eigene Einschätzung ergänzen.')+'</p>';next='Fortschritt ansehen'}
 if(step===4)html=line('EPA',topic)+line('Beobachtungen',task?'3':'2')+note('Nächstes Lernziel · '+(task?'Ergebnis kurz zusammenfassen.':'Eigene Einschätzung begründen.'))
 }
 const panel=one('#training');
 panel.innerHTML='<div class="tiny">BEAT &nbsp; / &nbsp; '+crumb+'</div><h3 tabindex="-1">'+heading+'</h3>'+html+'<div class="controlrow">'+(step?'<button class="uline" data-c="back">Zurück</button>':'')+(next?action('next',next):step?action('reset','Von vorn'):'')+'</div><div class="mfoot">Interaktives Beispiel · Fiktive Daten</div>';
 if(focus){let el=panel.querySelector(focus)||panel.querySelector('h3');el.focus({preventScroll:true});if(innerWidth<851&&focus==='h3')panel.scrollIntoView({block:'start'})}
}
function reset(){step=who=filter=period=task=goal=0}
const records={
weiterbildung:['Weiterbildung','Wen sollten Sie zum Gespräch einladen?','In der Zeile von Dr. Iris Lind fehlt ein Gesprächseintrag. Bei Dr. Lea Berg sind 12 von 20 Kompetenzen auf der geforderten Stufe dokumentiert. Im Beispiel bereiten Sie ihr Gespräch vor.','Weiterbildungsstand und letztes Gespräch je Person'],
verbund:['Verbund','Wer ist in der Zusatzweiterbildung?','Das Kürzel ZWB markiert die Zusatzweiterbildung von Dr. Sam Kern. Der Filter unterscheidet sie von der Facharztweiterbildung (FA). In der Übung prüfen Sie den Verlauf vor dem Standortwechsel.','Abteilung mit Facharzt- und Zusatzweiterbildung'],
fakultaet:['Fakultaet','Welche Tätigkeit kommt zu kurz?','Bei der strukturierten Fallvorstellung (EPA02) erreichen 25 % die vorgesehene Abdeckung, bei der Anamnese und Untersuchung 79 %. Welche Aufgabe sollte das Lehrteam häufiger beobachten?','EPA-Abdeckung in der Lehre'],
lehre:['Studium','Was übe ich bei der nächsten Visite?','Anamnese und Untersuchung sind bereits ausreichend dokumentiert. Die Fallvorstellung ist noch in Bearbeitung. Wählen Sie in der Übung den passenden Unterricht und verfolgen Sie das Feedback.','Persönlicher Kompetenzfortschritt mit Mini-CEX']
}
function view(mode){
 let play=mode==='play';one('#exercise').hidden=!play;one('#preview').hidden=play;
 if(play){paint();one('#exercise').scrollIntoView({block:'nearest'});one('#returnShot').focus({preventScroll:true})}
 else{let [file,title,desc,alt]=records[k],src='assets/BEAT-'+file+'-Demo.jpg';
 one('#preview').innerHTML='<div class="shotintro"><div><div class="eyebrow">BEAT · Testansicht</div><h2>'+title+'</h2></div><div><p>'+desc+'</p><button class="btn" id="try">Beispiel durchspielen</button></div></div><a class="capture" href="'+src+'" target="_blank" rel="noopener"><img src="'+src+'" alt="'+alt+'"></a><p class="minor">Screenshot einer BEAT-Komponente · Fiktive Daten · <a class="uline" href="'+src+'" target="_blank" rel="noopener">Bild vergrößern</a></p>';
 one('#try').onclick=()=>view('play');paint()
 }
}
one('#explain').addEventListener('click',e=>{if(e.target.closest('#returnShot')){view('shot');one('#try').focus()}})
all('[data-track]').forEach(b=>b.onclick=()=>{reset();k=b.dataset.track;history.replaceState(null,'','?bereich='+k);view('shot')});

one('#training').onclick=e=>{let b=e.target.closest('[data-c]');if(!b)return;let c=b.dataset.c,v=+b.dataset.v;
if(c==='next')step++;
if(c==='person'){who=v;goal=0;step=1}
if(c==='back')step--;
if(c==='reset')reset();
if(c==='goal')goal=v;
if(c==='period')period=v;
if(c==='filter')filter=v;
if(c==='task')task=v;
paint(['goal','period','filter','task'].includes(c)?'[data-c="'+c+'"][aria-pressed=true]':'h3')
};view('shot')
}

if(one('#request')){
 const form=one('#request'),topic=one('#topic'),date=one('#datePick'),today=new Date();
 date.min=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(today);
 topic.value=val('thema',[...topic.options].map(q=>q.value),'weiterbildung');
 let pack='';
 if(Object.hasOwn(plans,params.get('typ'))){
  const w=params.get('wb')==='1',m=params.get('cm')==='1';
  pack=plans[p].t+' · Lehre'+(w?' + Weiterbildung':'')+(m?' + CanMEDS':'')+(p==='verbund'?'':' · '+euro(total(p,w,m))+' netto pro Monat');
  one('#selectedPlan').textContent=pack
 }
 const mode={it:['Unterlagen für Ihre IT','Für Ihre Prüfung können Sie Angaben zu Hosting, Rollen, Auftragsverarbeitung und optionalen KI-Diensten anfordern.','Unterlagen anfragen'],angebot:['Ihr individuelles Angebot','Wir berücksichtigen Ihre Einrichtung, die gewünschten Module und den Umfang der Einführung. Nennen Sie bei Bedarf die Zahl der Standorte.','Angebot anfragen'],support:['Hilfe bei der Nutzung','Beschreiben Sie kurz, an welcher Stelle Sie Unterstützung brauchen. Bitte keine Passwörter oder Patientendaten übermitteln.','Support kontaktieren']};
 const start=[one('#demoTitle').innerHTML,one('#demoText').textContent,one('#reqHead').textContent];
 function topicChanged(){let x=mode[topic.value]||start;one('#demoTitle').innerHTML=x[0];one('#demoText').textContent=x[1];one('#reqHead').textContent=x[2];one('#demoDetails').hidden=one('#times').hidden=x!==start;date.disabled=x!==start;one('#selectedPlan').hidden=topic.value!=='angebot'||!pack}
 topic.onchange=topicChanged;topicChanged();
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(form),v=k=>String(data.get(k)||'').trim();
  const subj='BEAT | '+one('#reqHead').textContent+' – '+v('einrichtung');
  const lbl=topic.selectedOptions[0].textContent;
  let text=['Guten Tag,','',({it:'bitte senden Sie uns Informationen für die IT- und Datenschutzprüfung.',angebot:'bitte erstellen Sie uns ein Angebot für BEAT.',support:'ich benötige Unterstützung bei der Nutzung von BEAT.'})[topic.value]||('ich interessiere mich für eine 20-minütige Online-Demo zum Thema '+lbl+'.'),'','Einrichtung: '+v('einrichtung'),'Kontakt: '+v('email')];
  if(topic.value==='angebot'&&pack)text.push('Auswahl: '+pack);
  if(!date.disabled){if(v('tag'))text.push('Wunschtag: '+v('tag').split('-').reverse().join('.'));text.push('Zeitfenster: '+v('zeit')+' (Deutschland)','Bitte stimmen Sie den genauen Termin mit mir ab.')}
  if(v('frage'))text.push('',v('frage'));text.push('','Mit freundlichen Grüßen',v('ansprechpartner'));
  one('#draft').textContent='Betreff: '+subj+'\n\n'+text.join('\n');
  one('#send').href='mailto:support@beat.education?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(text.join('\r\n'));
  one('#copied').textContent='';form.hidden=true;one('#prepared').hidden=false;one('#prepared').focus()
 });
 one('#edit').onclick=()=>{one('#prepared').hidden=true;form.hidden=false;topic.focus()};
 one('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(one('#draft').textContent);one('#copied').textContent='Anfragetext kopiert.'}catch{let r=document.createRange();r.selectNodeContents(one('#draft'));getSelection().removeAllRanges();getSelection().addRange(r);one('#copied').textContent='Der Text ist markiert. Wählen Sie „Kopieren“.'}}
 form.hidden=false;
}

if(one('#printValue'))one('#printValue').onclick=()=>window.print();
const zoomDialog = one('#zoom');
if(zoomDialog && zoomDialog.showModal){
 all('.enlarge').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();zoomDialog.showModal();zoomDialog.querySelector('div').scrollTo(0,0)
 });
 zoomDialog.onclick=e=>{if(e.target===zoomDialog)zoomDialog.close()}
}
