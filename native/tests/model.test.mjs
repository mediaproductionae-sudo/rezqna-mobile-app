import {test} from 'node:test';
import assert from 'node:assert/strict';
import {quantity,subtotal,units,commission,products} from '../src/model.ts';
test('cart quantity bounded by available stock',()=>{const cart=quantity({},1,100);assert.equal(cart[1],products[0].stock);assert.deepEqual(quantity(cart,1,-100),{});assert.deepEqual(quantity({},999,1),{})});
test('cart totals with multiple products',()=>{const cart=quantity(quantity({},1,2),2,1);assert.equal(units(cart),3);assert.equal(subtotal(cart),215)});
test('5% commission applies to each unit',()=>{assert.equal(commission(85,2),8.5);assert.equal(commission(45,1),2.25);assert.equal(commission(19.99,1),1)});
