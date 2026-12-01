import assert from 'node:assert/strict';
import {GAMES,createRound,tick,act} from '../public/arcade-model.js';
assert.equal(GAMES.length,15);assert.equal(new Set(GAMES.map(g=>g.id)).size,15);
const advance=(s,seconds)=>{for(let t=0;t<seconds&&s.status==='playing';t+=1/60)s=tick(s,1/60);return s;};
function solve(i,level){let s=createRound(i,level,31415),ticks=0;const send=a=>s=act(s,a);let lastProgress=-1,path=[],wp=0;
while(s.status==='playing'&&ticks++<4000){
 switch(i){
 case 0:if(!s.drop&&Math.abs(s.x-s.tx)<.02)send({type:'tap'});break;
 case 1:{const danger=s.obstacles.filter(o=>o.y>.55&&o.y<.94).map(o=>o.lane);if(danger.includes(s.lane))send({type:'choice',value:[0,1,2].find(l=>!danger.includes(l))??s.lane});break;}
 case 2:if(!s.held&&s.lock===0)send({type:'down',x:.5,y:.5});if(s.fill>.68)send({type:'up',x:.5,y:.5});break;
 case 3:{if(s.progress!==lastProgress){lastProgress=s.progress;wp=0;path=s.progress%2?[[.18,.2],[.18,.57],[.65,.57],[.65,.84],[.18,.84]]:[[.65,.84],[.65,.57],[.18,.57],[.18,.25],[.8,.25],[.8,.2]];}if(wp<path.length){const [x,y]=path[wp],dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy);send({type:'move',x:s.x+dx/Math.max(d,.02)*.02,y:s.y+dy/Math.max(d,.02)*.02});if(d<.025)wp++;}break;}
 case 4:send({type:'spin',value:.22});break;
 case 5:{const n=[0,1,2,3].find(x=>!s.done.includes(x));if(n!==undefined){send({type:'down',x:.16,y:.25+n*.17});send({type:'up',x:.83,y:.25+s.order.indexOf(n)*.17});}break;}
 case 6:{const n=s.cards.findIndex((_,j)=>!s.done.includes(j));if(n>=0){send({type:'choice',value:n});send({type:'choice',value:s.cards.findIndex((v,j)=>v===s.cards[n]&&j!==n)});}break;}
 case 7:for(const n of s.notes)if(Math.abs(n.y-.8)<.02)send({type:'choice',value:n.lane});break;
 case 8:if(s.lock===0)send({type:'choice',value:s.kind});break;
 case 9:if(s.phase==='input')send({type:'choice',value:s.seq[s.entered]});break;
 case 10:send({type:'move',x:Math.max(0,Math.min(1,.5-((s.x-.5)*4+s.v*2+Math.sin(s.t*1.7)*(.28+s.level*.09))/2.6)),y:.8});break;
 case 11:{const target=s.bricks.filter(b=>b.alive).sort((a,b)=>Math.abs(a.x+a.w/2-s.ball.x)-Math.abs(b.x+b.w/2-s.ball.x))[0];const vx=target?Math.max(-.3,Math.min(.3,(target.x+target.w/2-s.ball.x)/1.1)):.1;send({type:'move',x:Math.max(.01,Math.min(.99,s.ball.x-vx/2.5)),y:.84});break;}
 case 12:{if(!s.drawing)send({type:'down',...s.tip});const p=s.path[s.progress+1];if(p){const dx=p.x-s.tip.x,dy=p.y-s.tip.y,d=Math.hypot(dx,dy);send({type:'move',x:s.tip.x+dx/Math.max(d,.02)*.02,y:s.tip.y+dy/Math.max(d,.02)*.02});}break;}
 case 13:if(Math.abs(s.x-s.stack.at(-1).x)<.008)send({type:'tap'});break;
 case 14:if(s.t>=s.readyAt)send({type:'tap'});break;
 }
 s=tick(s,1/60);
}
return s;}
for(let level=1;level<=3;level++)for(let i=0;i<15;i++){
 const initial=createRound(i,level,42),snap=JSON.stringify(initial);tick(initial,.016);act(initial,{type:'tap'});assert.equal(JSON.stringify(initial),snap,'mutated '+i);
 assert.equal(act(initial,{type:'move',x:NaN,y:.5}),initial);assert.equal(act(initial,{type:'move',x:2,y:.5}),initial);
 const solved=solve(i,level);console.log(GAMES[i].id,level,solved.status,Math.round(solved.t*10)/10,solved.progress+'/'+solved.target);
 assert.equal(solved.status,'won','not reachable '+GAMES[i].id+' level '+level);assert.equal(tick(solved,.01),solved);assert.equal(act(solved,{type:'tap'}),solved);
 const expired=advance(initial,65);assert.notEqual(expired.status,'playing','round never ends '+i);
}
// Negative-path guarantees.
let coffee=createRound(2);coffee=act(coffee,{type:'down',x:.5,y:.5});coffee=act(coffee,{type:'up',x:.5,y:.5});assert.equal(coffee.mistakes,1);
let reaction=act(createRound(14),{type:'tap'});assert.equal(reaction.mistakes,1);
let memory=createRound(6);memory=act(memory,{type:'choice',value:0});memory=act(memory,{type:'choice',value:0});assert.equal(memory.open.length,1);
let welding=createRound(12);welding=act(welding,{type:'down',...welding.tip});welding=act(welding,{type:'move',x:.82,y:.18});assert.equal(welding.progress,0);assert.equal(welding.mistakes,1);
console.log('PASS: 45 reachable rounds, immutability, bounds, terminal states, timeouts and negative inputs.');
