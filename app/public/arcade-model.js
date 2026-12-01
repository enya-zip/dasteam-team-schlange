export const GAMES=[
 ['kran','Kran-Profi','Timing','Tippe auf Abladen, wenn die Kiste über der markierten Palette hängt.','Vier Kisten sauber absetzen.'],
 ['kurier','Express-Schicht','Ausweichen','Tippe auf eine Fahrspur oder wische nach links und rechts. Meide die Kegel.','18 Sekunden heil durchkommen.'],
 ['kaffee','Kaffeerunde','Dosieren','Halte Einschenken gedrückt. Lass los, sobald der Kaffee im goldenen Bereich steht.','Drei Tassen, kein Überlaufen.'],
 ['stapler','Einpark-Profi','Geschick','Ziehe den Stapler zur goldenen Parkfläche. Umfahre die Regale und bleib kurz im Ziel stehen.','Drei Lieferungen einparken.'],
 ['schrauben','Fest sitzt’s','Drehen','Fahre mit dem Finger im Uhrzeigersinn um die grosse Schraube. Zwei Umdrehungen ziehen sie fest.','Drei Schrauben festziehen.'],
 ['kabel','Gut verbunden','Verbinden','Ziehe vom linken Anschluss zum rechten mit demselben Buchstaben.','Alle vier Kabel verbinden.'],
 ['memory','Team-Memory','Merken','Decke zwei Karten auf. Finde die gleichen Berufe und merke dir ihre Plätze.','Alle Paare finden.'],
 ['takt','Schicht im Takt','Rhythmus','Tippe die passende Taste, wenn ein Block die goldene Linie erreicht.','Acht saubere Treffer.'],
 ['pakete','Richtig geliefert','Sortieren','Wische Pakete zur passenden Abteilung: Werkzeug nach links, Bürosachen nach rechts.','Zehn Pakete richtig sortieren.'],
 ['schalter','Schaltzentrale','Gedächtnis','Merke dir die leuchtenden Tasten. Wiederhole die Reihenfolge erst bei «Du bist dran».','Drei Folgen nachspielen.'],
 ['balance','Ruhige Hand','Balance','Bewege deinen Finger links und rechts unter der Wasserwaage. Steuere die Kugel in die Mitte zurück.','Zehn Sekunden im Mittelbereich.'],
 ['breakout','Feierabend-Kick','Ballgefühl','Ziehe den Balken nach links und rechts. Halte den Ball im Feld und räume die Kisten ab.','Alle Kisten abräumen.'],
 ['schweissen','Saubere Naht','Präzision','Beginne am grossen Startpunkt. Ziehe die Naht entlang, Punkt für Punkt, ohne abzukürzen.','Die ganze Naht verschweissen.'],
 ['stapeln','Hoch hinaus','Stapeln','Tippe auf Absetzen, wenn der bewegte Balken über dem Turm liegt. Überstände fallen weg.','Sieben Etagen aufbauen.'],
 ['reaktion','Startklar','Reaktion','Warte, bis das Signal START zeigt. Dann sofort tippen. Bei WARTEN die Finger stillhalten.','Fünf schnelle Starts.']
].map((a,i)=>({id:a[0],name:a[1],type:a[2],how:a[3],goal:a[4],index:i}));
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),copy=s=>structuredClone(s);
function rnd(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
function shuffle(s,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const hit=(p,r,pad=0)=>p.x>r.x-pad&&p.x<r.x+r.w+pad&&p.y>r.y-pad&&p.y<r.y+r.h+pad;
function fail(s){s.mistakes++;s.event='bad';if(s.mistakes>=3)s.status='lost';}
function gain(s,n=1){s.progress+=n;s.event='good';if(s.progress>=s.target){s.status='won';s.event='win';}}
function nextParcel(s){s.kind=Math.floor(rnd(s)*2);s.item=Math.floor(rnd(s)*3);s.deadline=s.t+3.2-s.level*.35;}
function sequence(s){s.seq=Array.from({length:2+s.level+s.progress},()=>Math.floor(rnd(s)*4));s.phase='show';s.phaseAt=s.t;s.entered=0;}
function reactWait(s){s.readyAt=s.t+1.1+rnd(s)*2.4;s.reacted=false;}
export function createRound(index,level=1,seed=1){
 if(!Number.isInteger(index)||index<0||index>=15)throw Error('Unknown game');
 level=clamp(Math.floor(level)||1,1,3);
 const s={index,level,seed:seed>>>0,t:0,limit:30,status:'playing',progress:0,target:4,mistakes:0,event:null,held:false,x:.5,y:.85,lock:0};
 switch(index){
 case 0:s.drop=null;s.tx=.25+rnd(s)*.5;s.limit=26;break;
 case 1:s.lane=1;s.obstacles=[];s.next=.8;s.target=18;s.limit=21;s.inv=0;break;
 case 2:s.fill=0;s.target=3;s.limit=22;break;
 case 3:s.x=.18;s.y=.84;s.dock={x:.8,y:.2};s.target=3;s.limit=38-(level-1)*6;s.park=0;s.walls=[{x:.34,y:.42,w:.55,h:.09},{x:.08,y:.65,w:.38,h:.07}];break;
 case 4:s.rotation=0;s.target=3;s.limit=32-(level-1)*6;break;
 case 5:s.order=shuffle(s,[0,1,2,3]);s.done=[];s.selected=-1;s.limit=24-(level-1)*4;break;
 case 6:{let n=3+level;s.cards=shuffle(s,Array.from({length:n*2},(_,i)=>i%n));s.open=[];s.done=[];s.target=n;s.limit=42-level*2;break;}
 case 7:s.notes=[];s.next=.5;s.target=8;s.limit=28;break;
 case 8:s.target=10;s.limit=30;nextParcel(s);break;
 case 9:s.target=3;s.limit=38;sequence(s);break;
 case 10:s.x=.5;s.v=0;s.control=.5;s.target=10;s.limit=28;break;
 case 11:s.x=.5;s.ball={x:.5,y:.68,vx:.24,vy:-(.48+level*.04)};s.bricks=Array.from({length:8+(level-1)*4},(_,i)=>({x:.09+(i%4)*.215,y:.17+Math.floor(i/4)*.1,w:.18,h:.065,alive:true}));s.target=s.bricks.length;s.limit=45;break;
 case 12:s.path=[{x:.18,y:.8},{x:.18,y:.6},{x:.4,y:.6},{x:.4,y:.35},{x:.65,y:.35},{x:.65,y:.7},{x:.82,y:.7},{x:.82,y:.18}];s.target=s.path.length-1;s.tip={...s.path[0]};s.drawing=false;s.limit=30;break;
 case 13:s.stack=[{x:.2,w:.6}];s.target=7;s.x=.2;s.width=.6;s.limit=30;break;
 case 14:s.target=5;s.limit=28;reactWait(s);break;
 }
 return s;
}
export function tick(state,dt){
 if(state.status!=='playing'||!Number.isFinite(dt)||dt<=0)return state;
 const s=copy(state);dt=clamp(dt,0,.05);s.t+=dt;s.event=null;s.lock=Math.max(0,s.lock-dt);
 switch(s.index){
 case 0:s.x=.5+Math.sin(s.t*(1.5+s.level*.35))*.36;if(s.drop){s.drop.y+=dt*1.2;if(s.drop.y>=.76){if(Math.abs(s.drop.x-s.tx)<.105-s.level*.012){gain(s);s.tx=.2+rnd(s)*.6;}else fail(s);s.drop=null;}}break;
 case 1:{s.progress=Math.min(s.target,s.t);if(s.t>=s.next){s.obstacles.push({lane:Math.floor(rnd(s)*3),y:-.12});s.next+=1.05-s.level*.1;}for(const o of s.obstacles){o.y+=dt*(.29+s.level*.035);if(Math.abs(o.y-.82)<.085&&o.lane===s.lane&&s.t>s.inv){fail(s);s.inv=s.t+1;}}s.obstacles=s.obstacles.filter(o=>o.y<1.12);if(s.t>=18&&s.status==='playing')s.status='won';break;}
 case 2:if(s.held){s.fill+=dt*(.31+s.level*.07);if(s.fill>1){fail(s);s.fill=0;s.held=false;s.lock=.25;}}break;
 case 3:if(Math.hypot(s.x-s.dock.x,s.y-s.dock.y)<.075){s.park+=dt;if(s.park>.55){gain(s);s.park=0;s.dock=s.progress%2?{x:.18,y:.84}:{x:.8,y:.2};}}else s.park=0;break;
 case 4:if(s.held){s.rotation+=dt*5;if(s.rotation>=Math.PI*4){gain(s);s.rotation=0;}}break;
 case 6:if(s.open.length===2&&s.lock===0){s.open=[];}break;
 case 7:if(s.t>=s.next){s.notes.push({lane:Math.floor(rnd(s)*3),y:0});s.next+=.9-s.level*.1;}for(const n of s.notes)n.y+=dt*(.33+s.level*.04);for(const n of s.notes.filter(n=>n.y>.94)){fail(s);}s.notes=s.notes.filter(n=>n.y<=.94);break;
 case 8:if(s.t>s.deadline){fail(s);nextParcel(s);}break;
 case 9:if(s.phase==='show'&&s.t-s.phaseAt>(s.seq.length+.5)*.7){s.phase='input';s.event='ready';}break;
 case 10:s.v+=((s.control-.5)*2.6+Math.sin(s.t*1.7)*(.28+s.level*.09))*dt;s.v*=Math.pow(.5,dt);s.x+=s.v*dt;if(Math.abs(s.x-.5)<.19)s.progress+=dt;if(s.x<.04||s.x>.96){fail(s);s.x=.5;s.v=0;}if(s.progress>=s.target)s.status='won';break;
 case 11:{const b=s.ball;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<.04){b.x=.04;b.vx=Math.abs(b.vx);}if(b.x>.96){b.x=.96;b.vx=-Math.abs(b.vx);}if(b.y<.1){b.y=.1;b.vy=Math.abs(b.vy);}if(b.vy>0&&b.y>.81&&b.y<.87&&Math.abs(b.x-s.x)<.16){b.y=.81;b.vy=-Math.abs(b.vy);b.vx=(b.x-s.x)*2.5;if(Math.abs(b.vx)<.08)b.vx=b.vx<0?-.08:.08;s.event='bounce';}for(const r of s.bricks){if(r.alive&&hit(b,r,.02)){r.alive=false;b.vy=-b.vy;gain(s);break;}}if(b.y>1.02){fail(s);s.ball={x:s.x,y:.7,vx:.22,vy:-(.48+s.level*.04)};}break;}
 case 13:{const w=s.stack.at(-1).w;s.width=w;s.x=(.5+.5*Math.sin(s.t*(1.5+s.level*.3+s.progress*.1)))*(1-w);break;}
 case 14:if(s.t>s.readyAt+(.8-s.level*.1)){fail(s);reactWait(s);}break;
 }
 if(s.t>=s.limit&&s.status==='playing'){s.status='lost';s.event='timeout';}
 return s;
}
export function act(state,a){
 if(state.status!=='playing'||!a||!['down','move','up','tap','choice','spin','cancel'].includes(a.type))return state;
 if(['down','move','up'].includes(a.type)&&(!Number.isFinite(a.x)||!Number.isFinite(a.y)||a.x<0||a.x>1||a.y<0||a.y>1))return state;
 const s=copy(state);s.event=null;
 if(a.type==='cancel'){s.held=false;s.drawing=false;s.selected=-1;return s;}
 if(s.lock>0&&s.index!==6)return s;
 const press=a.type==='tap'||a.type==='down'||a.type==='choice';
 switch(s.index){
 case 0:if(press&&!s.drop){s.drop={x:s.x,y:.23};s.event='drop';}break;
 case 1:if(a.type==='choice'&&Number.isInteger(a.value))s.lane=clamp(a.value,0,2);else if(a.type==='down'||a.type==='move')s.lane=clamp(Math.floor(a.x*3),0,2);break;
 case 2:if(a.type==='down')s.held=true;if(a.type==='up'&&s.held){s.held=false;if(s.fill>=.62&&s.fill<=.8-s.level*.015)gain(s);else fail(s);s.fill=0;s.lock=.3;}break;
 case 3:if(a.type==='move'){const dx=a.x-s.x,dy=a.y-s.y,len=Math.hypot(dx,dy),n=Math.ceil(len/.015);let blocked=false;for(let i=1;i<=n;i++){const p={x:s.x+dx*i/n,y:s.y+dy*i/n};if(s.walls.some(r=>hit(p,r,.045))){blocked=true;break;}}if(!blocked){s.x=clamp(a.x,.06,.94);s.y=clamp(a.y,.12,.92);}else{s.event='blocked';}}break;
 case 4:if(a.type==='spin'&&Number.isFinite(a.value)){s.rotation+=clamp(a.value,0,.4);if(s.rotation>=Math.PI*4){gain(s);s.rotation=0;}}else if(a.type==='down'&&a.hold)s.held=true;else if(a.type==='up')s.held=false;break;
 case 5:if(a.type==='down'&&a.x<.3){const row=Math.round((a.y-.25)/.17);s.selected=row>=0&&row<4&&!s.done.includes(row)?row:-1;}if(a.type==='up'&&s.selected>=0){const row=Math.round((a.y-.25)/.17);if(a.x>.7&&row>=0&&row<4&&s.order[row]===s.selected){s.done.push(s.selected);gain(s);}else fail(s);s.selected=-1;}break;
 case 6:if(a.type==='choice'&&Number.isInteger(a.value)&&a.value>=0&&a.value<s.cards.length&&!s.done.includes(a.value)&&!s.open.includes(a.value)&&s.open.length<2){s.open.push(a.value);s.event='flip';if(s.open.length===2){if(s.cards[s.open[0]]===s.cards[s.open[1]]){s.done.push(...s.open);s.open=[];gain(s);}else{s.lock=.7;s.event='bad';}}}break;
 case 7:if(a.type==='choice'){const i=s.notes.findIndex(n=>n.lane===a.value&&Math.abs(n.y-.8)<.12-s.level*.012);if(i>=0){s.notes.splice(i,1);gain(s);}else fail(s);}break;
 case 8:if(a.type==='choice'&&(a.value===0||a.value===1)){if(a.value===s.kind)gain(s);else fail(s);nextParcel(s);s.lock=.18;}break;
 case 9:if(s.phase==='input'&&a.type==='choice'&&Number.isInteger(a.value)&&a.value>=0&&a.value<4){if(a.value===s.seq[s.entered]){s.entered++;s.event='good';if(s.entered===s.seq.length){gain(s);if(s.status==='playing')sequence(s);}}else{fail(s);s.entered=0;s.phase='show';s.phaseAt=s.t;}}break;
 case 10:if(a.type==='down'||a.type==='move')s.control=a.x;if(a.type==='up')s.control=.5;break;
 case 11:if(a.type==='down'||a.type==='move')s.x=clamp(a.x,.14,.86);break;
 case 12:{if(a.type==='down'&&Math.hypot(a.x-s.tip.x,a.y-s.tip.y)<.1)s.drawing=true;if(a.type==='up')s.drawing=false;if(a.type==='move'&&s.drawing){const prev=s.path[s.progress],next=s.path[s.progress+1];if(!next)break;const dx=next.x-prev.x,dy=next.y-prev.y,t=clamp(((a.x-prev.x)*dx+(a.y-prev.y)*dy)/(dx*dx+dy*dy)),dist=Math.hypot(a.x-prev.x-t*dx,a.y-prev.y-t*dy);if(dist>.075-(s.level-1)*.012||Math.hypot(a.x-s.tip.x,a.y-s.tip.y)>.15){fail(s);s.drawing=false;s.tip={...prev};}else{s.tip={x:a.x,y:a.y};if(Math.hypot(a.x-next.x,a.y-next.y)<.045){gain(s);s.tip={...next};}}}break;}
 case 13:if(press){const prev=s.stack.at(-1),left=Math.max(s.x,prev.x),right=Math.min(s.x+s.width,prev.x+prev.w);if(right-left<.075){fail(s);}else{s.stack.push({x:left,w:right-left});gain(s);}s.lock=.25;}break;
 case 14:if(press){const delta=s.t-s.readyAt;if(delta>=0&&delta<.8-s.level*.1){gain(s);s.reaction=Math.round(delta*1000);}else fail(s);reactWait(s);s.lock=.25;}break;
 }
 return s;
}
