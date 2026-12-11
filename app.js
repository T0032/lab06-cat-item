const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const yarnTarget = document.querySelector('#yarn-target');
const catMotion = document.querySelector('#cat-motion');
const powerRing = document.querySelector('#power-ring');
const playRing = document.querySelector('#play-ring');
const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const yarnStatus = document.querySelector('#yarn-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');
// เก็บสถานะการ์ดแยกกัน ทำให้ส่องใบไหนก่อนก็ได้
const state = { catSeen: false, itemSeen: false, yarnSeen: false };
let mode = 'normal'; // normal | power | play | super

// แมว + ปลา → ได้พลัง (TODO ของ Lab 06)
function shouldPowerCat() {
  return state.catSeen && state.itemSeen;
}

// แมว + ไหมพรม → แมวเล่น (การ์ดใบที่ 3 ของฉัน)
function shouldPlayCat() {
  return state.catSeen && state.yarnSeen;
}

// เลือกโหมดจากการ์ดที่เห็นตอนนี้ ครบทั้งสามใบ = คอมโบ
function nextMode() {
  const power = demoMode ? state.catSeen && state.itemSeen : shouldPowerCat();
  const play = shouldPlayCat();
  if (power && play) return 'super';
  if (power) return 'power';
  if (play) return 'play';
  return 'normal';
}

function setMotion(newMode) {
  catMotion.removeAttribute('animation__power');
  catMotion.removeAttribute('animation__play');
  catMotion.setAttribute('position', '0 0 0');
  catMotion.setAttribute('rotation', '0 0 0');

  powerRing.setAttribute('visible', newMode === 'power' || newMode === 'super');
  playRing.setAttribute('visible', newMode === 'play' || newMode === 'super');

  if (newMode === 'power' || newMode === 'super') {
    // ลอยขึ้นลง (คอมโบลอยสูงและเร็วกว่า)
    const superMode = newMode === 'super';
    catMotion.setAttribute('animation__power', {
      property: 'position', from: '0 0 0', to: superMode ? '0 0.2 0' : '0 0.12 0',
      dur: superMode ? 300 : 420, dir: 'alternate', loop: true, easing: 'easeInOutSine'
    });
  }
  if (newMode === 'play' || newMode === 'super') {
    // หมุนตัวไล่ลูกไหมพรม
    catMotion.setAttribute('animation__play', {
      property: 'rotation', from: '0 0 0', to: '0 0 360',
      dur: newMode === 'super' ? 900 : 1600, loop: true, easing: 'linear'
    });
  }
}

function render() {
  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  yarnStatus.textContent = state.yarnSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  const newMode = nextMode();
  if (newMode !== mode) {
    mode = newMode;
    setMotion(mode);
  }
  message.classList.toggle('powered', mode !== 'normal');

  if (mode === 'super') {
    message.textContent = 'คอมโบ! แมวกินปลาแล้วเล่นไหมพรม พลังเต็ม!';
  } else if (mode === 'power') {
    message.textContent = 'แมวได้พลังแล้ว!';
  } else if (mode === 'play') {
    message.textContent = 'แมวกำลังเล่นไหมพรม!';
  } else if (state.catSeen) {
    message.textContent = 'แมวรอไอเท็ม · ลองการ์ดปลาหรือการ์ดไหมพรม';
  } else if (state.itemSeen || state.yarnSeen) {
    message.textContent = 'พบไอเท็ม · ขยับการ์ดแมวเข้ากล้อง';
  } else {
    message.textContent = 'ส่องการ์ดแมว ปลา หรือไหมพรม';
  }
}

// key ระบุว่าจะอัปเดตสถานะของการ์ดใบไหน
function watchTarget(target, key) {
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
watchTarget(yarnTarget, 'yarnSeen');
scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}
