export const meta = { game: "TEAM-SCHLANGE", minPlayers: 1, maxPlayers: 1 };
const W=12,H=16;
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const opp={up:"down",down:"up",left:"right",right:"left"};
function rnd(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
function eq(a,b){return !!a&&!!b&&a.x===b.x&&a.y===b.y;}
function free(s,min=0){
 const choices=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const c={x,y};
  if(s.body.some(b=>eq(b,c))||s.cones.some(b=>eq(b,c))||eq(s.food,c)||eq(s.coffee,c))continue;
  if(Math.abs(x-s.body[0].x)+Math.abs(y-s.body[0].y)<min)continue;
  choices.push(c);
 }
 return choices.length?choices[Math.floor(rnd(s)*choices.length)]:null;
}
export function setup(players){
 let seed=52713;for(const c of (players[0]||"solo"))seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
 return {players:[players[0]||"solo"],seed,body:[{x:3,y:8},{x:2,y:8},{x:1,y:8}],dir:"right",food:{x:7,y:8},foodKind:1,coffee:null,cones:[],hired:0,score:0,tick:0,boost:0,stepMs:235,over:false,reason:null,event:null};
}
export function validateAction(s,id,a){
 if(!s||s.over)return {ok:false,error:"Die Runde ist beendet."};
 if(!s.players.includes(id))return {ok:false,error:"Du spielst hier nicht mit."};
 if(!a||a.type!=="step"||Object.keys(a).some(k=>!["type","dir"].includes(k)))return {ok:false,error:"Ungültige Aktion."};
 if(!Object.hasOwn(dirs,a.dir))return {ok:false,error:"Ungültige Richtung."};
 if(a.dir===opp[s.dir])return {ok:false,error:"Direktes Umdrehen geht nicht."};
 return {ok:true};
}
export function applyAction(state,id,a){
 if(!validateAction(state,id,a).ok)return state;
 const s={...state,body:state.body.map(b=>({...b})),cones:state.cones.map(c=>({...c})),tick:state.tick+1,dir:a.dir,event:null,boost:Math.max(0,state.boost-1)};
 const [dx,dy]=dirs[a.dir],head={x:s.body[0].x+dx,y:s.body[0].y+dy};
 const eat=eq(head,s.food);
 const hit=head.x<0||head.x>=W||head.y<0||head.y>=H?"wall":s.cones.some(c=>eq(c,head))?"cone":s.body.slice(0,eat?s.body.length:-1).some(c=>eq(c,head))?"self":null;
 if(hit)return {...s,over:true,reason:hit,event:"crash"};
 s.body.unshift(head);if(!eat)s.body.pop();
 if(eq(head,s.coffee)){s.coffee=null;s.boost=28;s.score+=30;s.event="coffee";}
 if(eat){
  s.hired++;s.score+=s.boost>0?20:10;s.food=null;s.event="hire";
  if(s.hired>=4&&s.hired%4===0&&s.cones.length<10){const cone=free(s,6);if(cone)s.cones.push(cone);}
  s.food=free(s,3)||free(s);
  s.foodKind=1+Math.floor(rnd(s)*3);
  if(s.hired%5===0&&!s.coffee)s.coffee=free(s,4)||free(s);
  if(!s.food){s.over=true;s.reason="full";s.event="win";}
 }
 s.stepMs=Math.max(112,235-s.hired*5)+(s.boost>0?55:0);
 return s;
}
export function isGameOver(s){return s.over?{over:true,winner:s.reason==="full"?s.players[0]:null,score:s.score}:{over:false};}
export function viewFor(s){return s;}
