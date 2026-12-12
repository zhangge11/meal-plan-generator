// Run with node --test planner.test.mjs. The shipping HTML needs no Node.js runtime.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const engine=html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const {period,shift,defaults,buildPlan,compatible,shopping,alternatives,dishes,
  cleanSettings,isTuna,workout}=new Function(engine+
  '\nreturn {period,shift,defaults,buildPlan,compatible,shopping,alternatives,dishes,cleanSettings,isTuna,workout}')();

test('three calendar months, including leap years, short months and year boundaries',()=>{
  for(const [start,end,count] of [
    ['2026-12-12','2027-03-11',90],['2027-01-01','2027-03-31',90],
    ['2028-01-01','2028-03-31',91],['2027-01-31','2027-04-30',90],
    ['2027-11-30','2028-02-29',92],['2028-02-29','2028-05-28',90],
    ['2027-03-01','2027-05-31',92],['2027-02-01','2027-04-30',89]
  ]){
    const r=period(start);
    assert.equal(r.end,end,start);
    assert.equal(r.length,count,start);
    assert.equal(r.days[0],start);
    assert.equal(r.phase(count-1),2);
    r.days.forEach((d,i)=>assert.equal(d,shift(start,i)));
  }
  assert.deepEqual(period('2027-01-31').limits,['2027-01-31','2027-03-01','2027-03-31','2027-05-01']);
});
const range=period('2026-12-12'),cfg={...defaults(),start:range.start};
test('the full menu is reproducible, varied and respects weekly limits',()=>{
  assert.equal(dishes.length,40);
  const plan=buildPlan(cfg,range);
  assert.deepEqual(plan,buildPlan(cfg,range));
  for(let i=0;i<plan.length;i++){
    assert.equal(plan[i].filter(Boolean).length,4);
    if(i) plan[i].forEach((d,m)=>assert.notEqual(d,plan[i-1][m]));
    if(i%7===0)assert.ok(plan.slice(i,i+7).flat().filter(isTuna).length<=2);
  }
  assert.ok(new Set(plan.flat()).size>=30);
});
test('replacements survive a reload and stay within the same limits',()=>{
  const plan=buildPlan(cfg,range);
  for(let i=0;i<7;i++)for(let m=0;m<4;m++){
    const choices=alternatives(plan,cfg,range,i,m);
    assert.ok(choices.length);
    assert.ok(!choices.includes(plan[i][m]));
    plan[i][m]=choices.find(isTuna)||choices[0];
  }
  assert.ok(plan.slice(0,7).flat().filter(isTuna).length<=2);
  const saved=Object.fromEntries(plan.map((row,i)=>[range.days[i],row.map(d=>d.id)]));
  assert.deepEqual(buildPlan(cfg,range,saved),plan);
});
test('no diet conflicts even when every recipe is excluded',()=>{
  const strict={...cfg,avoid:'不要牛奶，不吃鱼，鸡蛋、鸡肉、西红柿、坚果',snack:false};
  const plan=buildPlan(strict,range,{[range.start]:['oat-egg','tuna-rice']});
  for(const d of plan.flat().filter(Boolean)) assert.doesNotMatch(d.name+JSON.stringify(d.ingredients),/牛奶|鱼|鸡蛋|鸡腿|鸡胸|番茄|坚果/);
  assert.ok(plan.every(r=>r[3]===null));
  const none={...cfg,avoid:'豆、饭、面、番茄、鸡、坚果、奶、香蕉、红薯、燕麦、青菜、黄瓜'};
  assert.ok(buildPlan(none,range).flat().every(d=>!d));
  assert.ok(compatible({...cfg,cookTime:10,appliances:[]}).flat().every(d=>d.time<=10 && !d.appliances.length));
});
test('shopping scales fractions and tracks pantry items',()=>{
  const oat=dishes.find(d=>d.id==='oat-egg');
  const items=shopping([[oat,null],[oat]],{...cfg,pantry:['香蕉']});
  assert.equal(items.find(t=>t.name==='牛奶').qty,500);
  assert.equal(items.find(t=>t.name==='香蕉').qty,1);
  assert.ok(items.find(t=>t.name==='香蕉').owned);
  assert.equal(shopping([[oat]],{...cfg,people:3}).find(t=>t.name==='燕麦').qty,120);
});
test('settings migration and phase-specific movement',()=>{
  const old=cleanSettings({people:2,pantry:['米饭','鸡腿鸡胸'],appliances:['pan'],avoid:'牛奶'});
  assert.deepEqual(old.pantry,['熟米饭','鸡腿或鸡胸']);
  assert.equal(old.people,2);
  assert.equal(old.avoid,'牛奶');
  assert.notEqual(workout(0,0,'normal')[0],workout(0,2,'normal')[0]);
  assert.match(workout(6,1,'normal')[0],/休息/);
});
