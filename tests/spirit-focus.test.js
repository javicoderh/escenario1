import test from 'node:test';
import assert from 'node:assert/strict';
import {createSpiritFocus} from '../src/spirit-focus.js';
import {proficiencyStats} from '../src/proficiencies.js';

test('Spirit scores timing, rejects repeat hits and resumes after a ten second miss',()=>{
  const focus=createSpiritFocus();
  focus.update(.625,0,true);
  assert.equal(focus.attempt(),2);
  assert.equal(focus.attempt(),0);
  assert.equal(focus.cooldown,10);
  const stopped=focus.position;
  focus.update(9,0,true);
  assert.equal(focus.position,stopped);
  focus.update(1,0,false);
  assert.equal(focus.cooldown,0);
  focus.update(.55,0,true);
  assert.equal(focus.attempt(),1);
});

test('Spirit requires 25 then 55 points and speeds up by 0.3% per level',()=>{
  const stats=spirit=>proficiencyStats({spirit},'spirit');
  assert.equal(stats(24).level,0);
  assert.equal(stats(25).required,55);
  assert.equal(stats(79).level,1);
  assert.equal(stats(80).level,2);
  assert.equal(stats(80).required,85);
  const base=createSpiritFocus(), trained=createSpiritFocus();
  base.update(.5,0,true);trained.update(.5,1,true);
  assert.ok(Math.abs(trained.position/base.position-1.003)<1e-9);
});
