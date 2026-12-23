// 실행: node test.js
const assert = require('assert');
const A = require('./app.js');

// 레터링 글자 수: 공백 제외, 한글 섞이면 10자 기준
assert.deepStrictEqual(A.letterInfo('생일 축하해'), { len: 5, limit: 10, over: false });
assert.strictEqual(A.letterInfo('HAPPY BIRTHDAY MY LOVE♥♥').over, true); // 21자
assert.strictEqual(A.letterInfo('사랑해 HAPPY♥').over, false);         // 혼합 9자
assert.strictEqual(A.letterInfo('').len, 0);

// 금액: 기본 + 얼그레이 + 하트 + 박스
const o = { cake: 'whole', size: '1호(약 15cm)', flavor: '얼그레이 (+2,000~)', heart: true, box: true, letter: '축하해' };
assert.strictEqual(A.estimate(o), 38000 + 2000 + 3000 + 4000);
// 롤에는 맛·하트 요금이 붙지 않음
assert.strictEqual(A.estimate({ cake: 'roll', size: '30cm', flavor: '얼그레이 (+2,000~)', heart: true }), 42000);
assert.strictEqual(A.estimate({ cake: 'roll', size: '없는 사이즈' }), 0);

// 픽업 날짜 (2026-12-23 수요일 기준)
const now = new Date(2026, 11, 23, 9);
assert.match(A.pickupError('2026-12-25', now), /3일 뒤/);
assert.strictEqual(A.pickupError('2026-12-26', now), '');      // 토
assert.match(A.pickupError('2026-12-27', now), /일요일/);
assert.match(A.pickupError('', now), /선택/);

// 시간대: 월요일은 16시부터
assert.strictEqual(A.timeSlots('2026-12-28')[0], '16:00');
assert.strictEqual(A.timeSlots('2026-12-29')[0], '11:00');
assert.strictEqual(A.timeSlots('2026-12-29').at(-1), '19:00');

assert.strictEqual(A.reviewAllowed({ cake: 'mininancier' }), false);
assert.strictEqual(A.reviewAllowed({ cake: 'bignancier' }), true);
// 모든 시안이 존재하는 케이크를 가리킴
A.CONFIG.designs.forEach((d) => assert.ok(A.CONFIG.cakes[d.cake], d.id));
assert.match(A.buildOrderText({ cake: 'roll', size: '30cm', design: 'MY', photoCount: 2, date: '2026-12-29', letterPos: '레터링 없음' }), /직접 첨부 사진 2장/);

const text = A.buildOrderText({ ...o, design: 'W01', name: '홍길동', phone: '010-1234-5678', date: '2026-12-29', time: '13:00',
  bg: '연핑크', letterColor: '', letterPos: '케이크 윗면', review: '참여', source: '인스타그램', memo: '' });
assert.match(text, /선택 시안 : W01/);
assert.match(text, /2026-12-29\(화\) 13:00/);
assert.match(text, /47,000원/);
console.log(text + '\n\nall tests passed');

// 레터링 위치 기타(직접 입력)
assert.match(A.buildOrderText({ cake: 'whole', size: '1호(약 15cm)', flavor: '기본 바닐라', design: 'W01', date: '2026-12-29',
  letter: 'LOVE', letterPos: '기타', letterPosEtc: '케이크 옆면' }), /"LOVE" \/ 기타: 케이크 옆면/);
console.log('lettering etc ok');

// 휴대폰 번호 자동 하이픈
assert.strictEqual(A.formatPhone('01011111111'), '010-1111-1111');
assert.strictEqual(A.formatPhone('010-1111-1111'), '010-1111-1111');
assert.strictEqual(A.formatPhone('010 1111 11112222'), '010-1111-1111');
assert.strictEqual(A.formatPhone('0111234567'), '011-123-4567');
assert.strictEqual(A.formatPhone('0101'), '010-1');
assert.strictEqual(A.formatPhone('01'), '01');
console.log('phone ok');
