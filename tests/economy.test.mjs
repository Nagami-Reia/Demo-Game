import {test} from 'node:test';
import assert from 'node:assert/strict';
import {costs,bonuses,round_budget,upgrade_price,starting_price} from '../web/js/economy.js';

test('fixed grant with prior round bonus, no interest',()=>{
 for(let r=1;r<=9;r++)for(const gap of [-10,0,9.9,10,11])for(const income of [-1,0,2])
 assert.equal(round_budget(r,income,gap),8+Math.max(0,income)+Number(r>=4&&gap>=10));
});
test('upgrade ages at one euro per elapsed round, never free',()=>{
 assert.equal(upgrade_price(1,1),6);
 assert.equal(upgrade_price(1,2),5);
 assert.equal(upgrade_price(1,8),4);
 assert.equal(upgrade_price(5,1),22);
 assert.equal(upgrade_price(5,5),18);
 assert.equal(upgrade_price(5,8),15);
 assert.equal(upgrade_price(6,8),null);
});
test('paid upgrade resets the next tier clock without carrying old discount',()=>{
 assert.equal(upgrade_price(1,4),4);
 assert.equal(upgrade_price(2,4,4),costs[1]);
 assert.equal(upgrade_price(2,5,4),costs[1]-1);
 assert.equal(upgrade_price(2,8,4),5);
 assert.equal(upgrade_price(3,2,4),costs[2]);
});
test('fixed tier prices compress high tier costs but retain minimum bid',()=>{
 assert.deepEqual(Array.from({length:6},(_,i)=>starting_price({tier:i+1})),[2,3,3,3,4,4]);
 assert.equal(starting_price({tier:6}),4);
 assert.equal(starting_price({tier:0}),2);
 assert.equal(starting_price({tier:NaN}),2);
 assert.equal(starting_price(null),2);
 assert.deepEqual([...bonuses],[1,1,1,2,2]);
});
test('score gap is ignored before round four and permanent income paid once',()=>{
 assert.equal(round_budget(2,1,9),9);
 assert.equal(round_budget(2,1,90)-round_budget(2,1,9),0);
 assert.equal(round_budget(3,1,22),9);
 assert.equal(round_budget(4,2,35),11);
 assert.equal(round_budget(2,0,-1),8);
 assert.equal(round_budget(2,0,NaN),8);
});
