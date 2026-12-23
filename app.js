// ===== 설정: 가게 운영에 맞게 여기만 고치면 됩니다 =====
const CONFIG = {
  chatUrl: 'https://pf.kakao.com/_xlFxhHn/chat',
  instagramUrl: 'https://www.instagram.com/koming.cake/',
  minDaysAhead: 3,          // 오늘 기준 며칠 뒤부터 픽업 가능
  closedDays: [0],          // 0=일 1=월 ... 6=토
  hours: { open: '11:00', close: '19:00', stepMin: 30 },
  lateOpen: { 1: '16:00' }, // 요일별 늦은 오픈 (월요일 16시~)
  maxPhotos: 4,
  // 임시 가격: 실제 가격표로 바꿔 주세요. sizes가 1개면 사이즈 선택칸이 숨겨집니다.
  cakes: {
    whole:       { name: '홀케이크', flavor: true, heart: true, sizes: { '미니(약 12cm)': 30000, '1호(약 15cm)': 38000, '2호(약 18cm)': 48000 } },
    roll:        { name: '롤케이크', sizes: { '30cm': 42000 } },
    miniroll:    { name: '미니롤케이크', sizes: { '15cm': 25000 } },
    bignancier:  { name: '빅낭시에', sizes: { '빅': 35000 } },
    mininancier: { name: '미니 휘낭시에', noReview: true, sizes: { '미니': 20000 } },
  },
  flavors: { '기본 바닐라': 0, '얼그레이 (+2,000~)': 2000, '발로나 초코 (+2,000~, 문의)': 2000 },
  options: { heart: 3000, dark: 2000, extraLetter: 1000, box: 4000, cooler: 3000 },
  // 시안: images 폴더에 사진을 넣고 여기 한 줄 추가. img가 없으면 임시 이미지가 나옵니다.
  designs: [
    { id: 'W01', cake: 'whole', name: '가든 생화', img: 'images/W01.jpg' },
    { id: 'W02', cake: 'whole', name: '화이트 실타래 생화', img: 'images/W02.jpg' },
    { id: 'W03', cake: 'whole', name: '연핑크 실타래 빨간 장미', img: 'images/W03.jpg' },
    { id: 'W04', cake: 'whole', name: '베리머치', img: 'images/W04.jpg' },
    { id: 'W05', cake: 'whole', name: '말차 포레누아', img: 'images/W05.jpg' },
    { id: 'W06', cake: 'whole', name: '🎄 딸기 클래식 빅토리아', img: 'images/W06.jpg' },
    { id: 'W07', cake: 'whole', name: '🎄 더블베리 빅토리아', img: 'images/W07.jpg' },
    { id: 'W08', cake: 'whole', name: '🎄 말차 크리스마스', img: 'images/W08.jpg' },
    { id: 'W09', cake: 'whole', name: '🎄 스노우 빌리지', img: 'images/W09.jpg' },
    { id: 'R01', cake: 'roll', name: '퓨어 생화 롤', img: 'images/R01.jpg' },
    { id: 'R02', cake: 'roll', name: '연핑크 그라데이션 생화', img: 'images/R02.jpg' },
    { id: 'R03', cake: 'roll', name: '포인트 생화 롤', img: 'images/R03.jpg' },
    { id: 'R04', cake: 'roll', name: '🎄 영차영차 산타', img: 'images/R04.jpg' },
    { id: 'M01', cake: 'miniroll', name: '랜덤초 롤', img: 'images/M01.jpg' },
    { id: 'M02', cake: 'miniroll', name: '생일 레터링 롤', img: 'images/M02.jpg' },
    { id: 'M03', cake: 'miniroll', name: '달력 롤', img: 'images/M03.jpg' },
    { id: 'M04', cake: 'miniroll', name: '리본 레터링 롤', img: 'images/M04.jpg' },
    { id: 'M05', cake: 'miniroll', name: '🎄 베리베리롤', img: 'images/M05.jpg' },
    { id: 'B01', cake: 'bignancier', name: '스노우 빅낭시에', img: 'images/B01.jpg' },
    { id: 'N01', cake: 'mininancier', name: '미니 휘낭시에', img: 'images/N01.jpg' },
  ],
};

// ===== 계산 로직 (test.js에서 검사) =====
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const won = (n) => n.toLocaleString('ko-KR') + '원';

// 기본 레터링: 영문 20자 / 한글(혼합 포함) 10자, 공백 제외, 하트·특수문자 포함
function letterInfo(text) {
  const len = [...(text || '').replace(/\s/g, '')].length;
  const limit = /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(text || '') ? 10 : 20;
  return { len, limit, over: len > limit };
}

function estimate(o) {
  const cake = CONFIG.cakes[o.cake];
  const base = cake && cake.sizes[o.size];
  if (!base) return 0;
  const op = CONFIG.options;
  return base
    + (cake.flavor ? CONFIG.flavors[o.flavor] || 0 : 0)
    + (cake.heart && o.heart ? op.heart : 0)
    + (o.dark ? op.dark : 0)
    + (letterInfo(o.letter).over ? op.extraLetter : 0)
    + (o.box ? op.box : 0)
    + (o.cooler ? op.cooler : 0);
}

const parseDate = (s) => new Date(s + 'T00:00');

function pickupError(dateStr, now = new Date()) {
  if (!dateStr) return '픽업 날짜를 선택해 주세요.';
  const d = parseDate(dateStr);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (Math.round((d - today) / 864e5) < CONFIG.minDaysAhead) return `픽업은 오늘부터 ${CONFIG.minDaysAhead}일 뒤부터 가능해요.`;
  if (CONFIG.closedDays.includes(d.getDay())) return `${DAYS[d.getDay()]}요일은 휴무예요.`;
  return '';
}

function timeSlots(dateStr) {
  if (!dateStr) return [];
  const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const pad = (n) => String(n).padStart(2, '0');
  const { open, close, stepMin } = CONFIG.hours;
  const slots = [];
  for (let m = toMin(CONFIG.lateOpen[parseDate(dateStr).getDay()] || open); m <= toMin(close); m += stepMin) {
    slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  }
  return slots;
}

// 숫자만 남겨 010-1111-1111 형태로 (10자리면 011-111-1111)
function formatPhone(v) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length < 4) return d;
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`;
  const mid = d.length === 10 ? 6 : 7;
  return `${d.slice(0, 3)}-${d.slice(3, mid)}-${d.slice(mid)}`;
}

const reviewAllowed = (o) => !(CONFIG.cakes[o.cake] || {}).noReview;

function buildOrderText(o) {
  const cake = CONFIG.cakes[o.cake];
  const design = CONFIG.designs.find((d) => d.id === o.design);
  const kind = [cake.name + ' / ' + o.size, cake.flavor && o.flavor.replace(/ \(.*\)/, ''), cake.heart && o.heart && '하트 모양'].filter(Boolean).join(' · ');
  const li = letterInfo(o.letter);
  const pos = o.letterPos === '기타' ? `기타: ${o.letterPosEtc}` : o.letterPos;
  const lettering = o.letterPos === '레터링 없음' ? '없음'
    : `${o.letterColor || '기본색'} / "${o.letter}" / ${pos}${li.over ? ` (${li.len}자, 추가요금)` : ''}`;
  const yn = (b) => (b ? '추가' : '추가 안 함');
  return [
    '[코밍 케이크 주문서]',
    `■ 선택 시안 : ${design ? `${design.id} (${design.name})` : `직접 첨부 사진 ${o.photoCount || 0}장 (이 메시지와 함께 보낼게요)`}`,
    `1. 성함 : ${o.name}`,
    `2. 핸드폰 번호 : ${o.phone}`,
    `3. 픽업 날짜 / 시간 : ${o.date}(${DAYS[parseDate(o.date).getDay()]}) ${o.time}`,
    `4. 케이크 종류 / 사이즈 : ${kind}`,
    `5. 케이크 바탕색상 : ${o.bg}${o.dark ? ' (진한 색상)' : ''}`,
    `6. 레터링 색상 & 문구 & 위치 : ${lettering}`,
    `7. 투명박스+리본포장 : ${yn(o.box)} / 보냉백 : ${yn(o.cooler)}`,
    '8. 필독 안내사항 및 생화케이크 주의사항, 픽업/환불 규정 확인 및 동의 : 동의함',
    `9. 네이버 리뷰 참여 여부 : ${o.review}`,
    `10. 알게된 경로 : ${o.source}`,
    o.memo && `■ 요청사항 : ${o.memo}`,
    `■ 예상 금액 : ${won(estimate(o))} (최종 금액은 상담 후 확정)`,
  ].filter(Boolean).join('\n');
}

if (typeof module !== 'undefined') module.exports = { CONFIG, formatPhone, letterInfo, estimate, pickupError, timeSlots, reviewAllowed, buildOrderText };

// ===== 화면 =====
if (typeof document !== 'undefined') {
  const $ = (id) => document.getElementById(id);
  const f = $('f');
  let photos = []; // 고객이 올린 시안 스크린샷 (File)
  const placeholder = (label) => 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#f5ece8"/><text x="100" y="108" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#999">${label}</text></svg>`);
  const firstImg = (key) => (CONFIG.designs.find((d) => d.cake === key && d.img) || {}).img || placeholder('이미지 준비 중');

  // 1단계: 케이크 종류
  $('cakes').innerHTML = Object.entries(CONFIG.cakes).map(([k, c]) => `
    <label class="card"><input type="radio" name="cake" value="${k}" required>
      <img src="${firstImg(k)}" alt=""><span><b>${c.name}</b><br>${Object.keys(c.sizes).length > 1 ? '사이즈 선택' : Object.keys(c.sizes)[0]} · ${won(Math.min(...Object.values(c.sizes)))}~</span></label>`).join('');

  // 2단계: 선택한 케이크의 시안 + "이 외 시안"
  const renderDesigns = () => {
    const key = f.cake.value;
    $('designStep').hidden = !key;
    if (!key) return;
    $('designs').innerHTML = CONFIG.designs.filter((d) => d.cake === key).map((d) => `
      <label class="card"><input type="radio" name="design" value="${d.id}" required>
        <img src="${d.img || placeholder(d.id)}" alt="${d.name}" loading="lazy"><span>${d.id} ${d.name}</span></label>`).join('')
      + `<label class="card"><input type="radio" name="design" value="MY" id="designMy">
        <div class="my" id="myThumb">＋</div><span id="myLabel">이 외 시안</span></label>`;
    renderPhotos();
  };

  const renderPhotos = () => {
    $('photoList').innerHTML = photos.map((p, i) => `<figure><img src="${URL.createObjectURL(p)}" alt="첨부 시안 ${i + 1}"><button type="button" data-rm="${i}" aria-label="사진 ${i + 1} 삭제">×</button></figure>`).join('');
    $('photoList').hidden = !photos.length;
    if ($('myLabel')) $('myLabel').textContent = photos.length ? `직접 첨부 ${photos.length}장` : '이 외 시안';
  };

  // 라디오 칩 묶음 (첫 항목 required로 그룹 전체 필수)
  const chips = (name, items, checked) => items.map(([value, label], i) => `<label><input type="radio" name="${name}" value="${value}"${i ? '' : ' required'}${value === checked ? ' checked' : ''}><span>${label}</span></label>`).join('');
  $('flavor').innerHTML = chips('flavor', Object.keys(CONFIG.flavors).map((k) => [k, k]), Object.keys(CONFIG.flavors)[0]);
  const min = new Date(); min.setDate(min.getDate() + CONFIG.minDaysAhead);
  $('date').max = '9999-12-31'; // 연도 4자리까지만 입력되게
  $('date').min = `${min.getFullYear()}-${String(min.getMonth() + 1).padStart(2, '0')}-${String(min.getDate()).padStart(2, '0')}`;
  $('igLink').href = CONFIG.instagramUrl;
  $('openChat').href = CONFIG.chatUrl;

  const read = () => {
    const v = (id) => $(id).value.trim();
    const c = (id) => $(id).checked;
    const r = (name) => (f.querySelector(`input[name="${name}"]:checked`) || {}).value || '';
    return {
      cake: f.cake.value, design: f.design ? f.design.value : '', size: r('size'), flavor: r('flavor'), heart: c('heart'),
      bg: v('bg'), dark: c('dark'), letter: v('letter'), letterColor: v('letterColor'), letterPos: r('letterPos'), letterPosEtc: v('letterPosEtc'),
      date: v('date'), time: r('time'), box: c('box'), cooler: c('cooler'), name: v('name'), phone: v('phone'),
      review: f.review.value, source: r('source'), memo: v('memo'), photoCount: photos.length,
    };
  };

  const renderSizes = () => {
    const cake = CONFIG.cakes[f.cake.value];
    if (!cake) return;
    const sizes = Object.entries(cake.sizes);
    $('size').innerHTML = chips('size', sizes.map(([s, p]) => [s, `${s} · ${won(p)}~`]), sizes.length === 1 ? sizes[0][0] : '');
    $('sizeWrap').hidden = sizes.length < 2;
    $('flavorWrap').hidden = !cake.flavor;
    $('heartWrap').hidden = !cake.heart;
  };

  const update = () => {
    const o = read();
    const li = letterInfo(o.letter);
    $('letterCount').textContent = `${li.len} / ${li.limit}자${li.over ? ' · 초과분 추가요금(+1,000~)' : ''}`;
    $('letterCount').className = li.over ? 'warn' : '';
    const noReview = !reviewAllowed(o);
    $('reviewYes').disabled = noReview;
    if (noReview && $('reviewYes').checked) $('reviewNo').checked = true;
    $('reviewNote').hidden = !noReview;
    $('total').textContent = won(estimate(o));
  };

  // "이 외 시안" 팝업
  const pick = $('pick');
  f.addEventListener('click', (e) => {
    if (e.target.closest('#designMy') || e.target.closest('label')?.querySelector('#designMy')) {
      e.preventDefault();
      if (photos.length) $('designMy').checked = true; // 이미 올린 사진이 있으면 선택 유지, 팝업에선 추가만
      pick.showModal();
    }
    const rm = e.target.dataset && e.target.dataset.rm;
    if (rm !== undefined) {
      photos.splice(Number(rm), 1);
      if (!photos.length && $('designMy')) $('designMy').checked = false;
      renderPhotos(); update();
    }
  });
  $('pickClose').addEventListener('click', () => pick.close());
  pick.addEventListener('click', (e) => { if (e.target === pick) pick.close(); }); // 바깥 탭하면 닫기
  $('igLink').addEventListener('click', () => pick.close());
  $('uploadBtn').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', () => {
    photos = [...photos, ...$('file').files].filter((p) => p.type.startsWith('image/')).slice(0, CONFIG.maxPhotos);
    $('file').value = '';
    if (photos.length) $('designMy').checked = true;
    pick.close();
    renderPhotos(); update();
  });

  f.addEventListener('change', (e) => {
    if (e.target.name === 'cake') { renderDesigns(); renderSizes(); $('designStep').scrollIntoView({ behavior: 'smooth' }); }
    if (e.target.id === 'date') {
      const err = pickupError(e.target.value);
      $('dateErr').textContent = err;
      e.target.setCustomValidity(err);
      $('time').innerHTML = err ? '<small>날짜를 먼저 선택해 주세요</small>' : chips('time', timeSlots(e.target.value).map((t) => [t, t]));
    }
    if (e.target.name === 'letterPos') {
      $('letterFields').hidden = e.target.value === '레터링 없음';
      $('letterPosEtc').hidden = !($('letterPosEtc').required = e.target.value === '기타');
    }
    update();
  });
  $('phone').addEventListener('input', (e) => { e.target.value = formatPhone(e.target.value); });
  f.addEventListener('input', update);

  let orderText = '';
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    $('date').setCustomValidity(pickupError($('date').value));
    $('letter').required = read().letterPos !== '레터링 없음';
    if (!f.reportValidity()) return;
    if (f.design.value === 'MY' && !photos.length) { pick.showModal(); return; }
    orderText = buildOrderText(read());
    $('out').value = orderText;
    let copied = false;
    try { await navigator.clipboard.writeText(orderText); copied = true; } catch {
      $('out').select(); copied = document.execCommand('copy'); // 구형·인앱 브라우저 대비
    }
    const canShare = photos.length && navigator.canShare && navigator.canShare({ files: photos });
    $('shareBtn').hidden = !canShare;
    $('copyMsg').textContent = (copied ? '주문서가 복사됐어요! 채팅방에 붙여넣기 후 보내주세요.' : '자동 복사가 안 됐어요. 아래 내용을 길게 눌러 복사해 주세요.')
      + (photos.length ? ` 첨부한 시안 사진 ${photos.length}장도 채팅방에 꼭 함께 보내주세요.` : '');
    $('done').showModal();
  });
  // 휴대폰: 사진+주문서를 공유 시트로 카톡에 한 번에 보내기
  $('shareBtn').addEventListener('click', () => navigator.share({ files: photos, text: orderText }).catch(() => {}));
  $('recopy').addEventListener('click', () => { $('out').select(); navigator.clipboard ? navigator.clipboard.writeText($('out').value) : document.execCommand('copy'); });
  $('close').addEventListener('click', () => $('done').close());

  renderDesigns();
  update();
}
