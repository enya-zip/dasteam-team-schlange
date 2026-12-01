import assert from 'node:assert/strict';
import {setup,applyAction,validateAction,isGameOver} from '../src/logic.js';
const step=(s,dir)=>applyAction(s,s.players[0],{type:'step',dir});
let s=setup(['test']);const original=JSON.stringify(s);
assert.equal(validateAction(s,'intruder',{type:'step',dir:'right'}).ok,false);
assert.equal(validateAction(s,'test',{type:'step',dir:'left'}).ok,false);
assert.equal(validateAction(s,'test',{type:'step',dir:'bad'}).ok,false);
assert.equal(validateAction(s,'test',{type:'step',dir:'right',score:1000}).ok,false);
assert.equal(JSON.stringify(step(s,'left')),original);
for(let i=0;i<4;i++)s=step(s,'right');
assert.equal(s.body.length,4);assert.equal(s.hired,1);assert.equal(s.score,10);assert.equal(s.over,false);
assert.equal(JSON.stringify(setup(['test'])),original);
let wall=setup(['wall']);for(let i=0;i<9;i++)wall=step(wall,'up');assert.equal(wall.reason,'wall');assert.equal(isGameOver(wall).over,true);
let cone={...setup(['test']),cones:[{x:4,y:8}]};assert.equal(step(cone,'right').reason,'cone');
let coffee={...setup(['test']),coffee:{x:4,y:8}};coffee=step(coffee,'right');assert.equal(coffee.boost,28);assert.equal(coffee.score,30);assert.equal(coffee.event,'coffee');
let self={...setup(['test']),dir:'up',body:[{x:4,y:4},{x:3,y:4},{x:3,y:3},{x:4,y:3},{x:5,y:3}]};assert.equal(step(self,'up').reason,'self');
let tail={...setup(['test']),dir:'left',body:[{x:4,y:4},{x:5,y:4},{x:5,y:3},{x:4,y:3}]};assert.equal(step(tail,'up').over,false);
let full=setup(['mass']);
for(let i=0;i<2500;i++){
 if(full.over)full=setup(['mass'+i]);
 const before=JSON.stringify(full);
 const valid=['up','right','down','left'].map(d=>({d,next:step(full,d)})).filter(({d,next})=>validateAction(full,full.players[0],{type:'step',dir:d}).ok&&!next.over);
 assert.equal(JSON.stringify(full),before,'step mutated source');
 if(!valid.length){full={...full,over:true};continue;}
 valid.sort((a,b)=>Math.abs(a.next.body[0].x-full.food.x)+Math.abs(a.next.body[0].y-full.food.y)-Math.abs(b.next.body[0].x-full.food.x)-Math.abs(b.next.body[0].y-full.food.y));
 full=valid[0].next;
 assert(!full.body.some(b=>full.food&&b.x===full.food.x&&b.y===full.food.y));
 assert(!full.cones.some(b=>full.food&&b.x===full.food.x&&b.y===full.food.y));
 assert.equal(JSON.stringify(full),JSON.stringify(JSON.parse(JSON.stringify(full))));
}
console.log('PASS: input validation, reverse rejection, immutability, growth, collisions, coffee, tail-vacate and 2500 simulation steps');
