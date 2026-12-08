const test=require('node:test');const assert=require('node:assert/strict');
const {parseGitHub,parseLeetCodeCalendar,days}=require('../api/activity');
test('GitHub tooltip counts and zeros, reject incomplete calendars',()=>{
const html=Array.from({length:365},(_,i)=>{const d=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);return '<td id="d'+i+'" data-date="'+d+'" data-level="'+(i===0?'2':'0')+'"></td><tool-tip for="d'+i+'">'+(i===0?'3 contributions on January 1st':'No contributions')+'</tool-tip>'}).join('');
const map=parseGitHub('<table><tbody><tr>'+html+'</tr></tbody></table>');assert.equal(map['2026-01-01'],3);assert.equal(map['2026-01-02'],0);assert.throws(()=>parseGitHub('<html>error</html>'));
});
test('LeetCode decodes timestamp and rejects error responses',()=>{assert.deepEqual(parseLeetCodeCalendar({data:{matchedUser:{userCalendar:{submissionCalendar:'{"1767225600":4}'}}}}),{'2026-01-01':4});assert.throws(()=>parseLeetCodeCalendar({errors:[{}]}));});
test('missing GitHub dates are unknown, absent LeetCode dates in successful calendar are zero',()=>{assert.deepEqual(days({'2026-01-01':2},'2026-01-01','2026-01-02',false).map(d=>d.count),[2,null]);assert.deepEqual(days({},'2026-01-01','2026-01-02',true).map(d=>d.count),[0,0]);});
