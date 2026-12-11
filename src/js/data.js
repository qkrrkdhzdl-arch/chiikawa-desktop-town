/* 치이카와 도트마을 — game data */
window.CT = window.CT || {};
(function (CT) {
  'use strict';

  /* ---------- file categories ---------- */
  CT.CATS = {
    doc: {
      key: 'doc', label: '글', exts: ['txt', 'doc', 'docx', 'pdf', 'xls', 'xlsx', 'ppt', 'pptx', 'hwp', 'hwpx', 'csv', 'md', 'rtf', 'key', 'pages', 'numbers', 'json'],
      line: 'TXT DOC DOCX PDF XLS', color: '#5b8fc7'
    },
    music: {
      key: 'music', label: '음악', exts: ['mp3', 'wav', 'flac', 'ogg', 'm4a', 'aac', 'aiff', 'alac', 'wma'],
      line: 'MP3 WAV FLAC OGG M4A', color: '#c78fb0'
    },
    video: {
      key: 'video', label: '공연', exts: ['mp4', 'mkv', 'mov', 'avi', 'webm', 'm4v', 'mpg', 'mpeg'],
      line: 'MP4 MKV MOV AVI WEBM', color: '#8f7fc7'
    },
    image: {
      key: 'image', label: '그림', exts: ['jpg', 'jpeg', 'png', 'gif', 'heic', 'webp', 'tiff', 'bmp', 'svg'],
      line: 'JPG PNG GIF HEIC', color: '#8fbf7f'
    },
    other: {
      key: 'other', label: '탐험', exts: [],
      line: '모두', color: '#c7a76f'
    }
  };
  CT.CAT_ORDER = ['doc', 'music', 'video', 'image', 'other'];

  CT.catOf = function (ext) {
    ext = (ext || '').toLowerCase();
    for (const k of CT.CAT_ORDER) {
      if (k === 'other') continue;
      if (CT.CATS[k].exts.indexOf(ext) >= 0) return k;
    }
    return 'other';
  };

  /* ---------- villagers ---------- */
  CT.CHARS = {
    chiikawa: {
      id: 'chiikawa', name: '치이카와', sprite: 'chiikawa', house: 'house', speed: 4.4,
      lines: ['와~', '무, 무섭다…', '훈와리~', '오늘도 청소!', '히잉…', '같이 갈래?', '배고파…', '여기 좋다!'],
      acts: ['walk', 'walk', 'sweep', 'eat', 'talk', 'sasumata']
    },
    hachiware: {
      id: 'hachiware', name: '하치와레', sprite: 'hachiware', house: 'cave', speed: 5.2,
      lines: ['좋았어!', '라면 먹자!', '이거 뭐야?', '치이카와~', '내가 할게!', '토벌이다!'],
      acts: ['walk', 'walk', 'walk', 'sasumata', 'eat', 'talk']
    },
    usagi: {
      id: 'usagi', name: '우사기', sprite: 'usagi', house: 'school', speed: 7.4,
      lines: ['야하!', '우라!', '푸루루루!', '야핫!', '우라우라!'],
      acts: ['walk', 'walk', 'walk', 'talk', 'eat', 'sasumata']
    },
    momonga: {
      id: 'momonga', name: '모몽가', sprite: 'momonga', house: 'castle', speed: 5.8,
      lines: ['모몽~', '날아갈래', '쿠리만주 줄까?', '반짝반짝!'],
      acts: ['walk', 'walk', 'talk', 'eat']
    },
    kurimanju: {
      id: 'kurimanju', name: '쿠리만주', sprite: 'kurimanju', house: 'stand', speed: 2.8,
      lines: ['후후, 그래그래', '마을이 좋아졌구나', '밥은 먹었니', '고생했어'],
      acts: ['walk', 'talk', 'talk', 'eat', 'sweep']
    },
    rakko: {
      id: 'rakko', name: '라꼬', sprite: 'rakko', house: 'ramen', speed: 3.4,
      lines: ['…(끄덕)', '조용한 게 좋아', '두고 가도 돼', '따뜻하다'],
      acts: ['walk', 'talk', 'eat', 'walk']
    }
  };
  CT.CHAR_ORDER = ['chiikawa', 'hachiware', 'rakko', 'kurimanju', 'usagi', 'momonga'];

  /* ---------- buildings (unlocked by cleaned files) ---------- */
  CT.BUILDINGS = [
    { id: 'house', name: '치이카와의 작은 집', desc: '굴뚝에서 연기가 나는 조그만 집. 치이카와가 산다.', need: 0, w: 54 },
    { id: 'cave', name: '하치와레의 동굴 집', desc: '바위를 파서 만든 동굴. 문 앞에 낚싯대가 놓여 있다.', need: 4, w: 56 },
    { id: 'ramen', name: '라면집 랑(郎)', desc: '라꼬가 차리는 라면집. 밤에도 김이 오른다.', need: 10, w: 58 },
    { id: 'stand', name: '요로이상 가판대', desc: '쿠리만주가 지키는 가판대. 과일 상자가 쌓여 있다.', need: 18, w: 50 },
    { id: 'school', name: '토벌 학교 · 게시판', desc: '토벌 연습을 하는 마당. 게시판에 모집 공고가 붙는다.', need: 28, w: 58 },
    { id: 'castle', name: '별사탕 성', desc: '마을이 크게 자라면 나타나는 사탕 성. 모몽가가 좋아한다.', need: 42, w: 62 }
  ];

  /* ---------- village stages ---------- */
  CT.STAGES = [
    { lv: 1, name: '작은 촌락', need: 0, blurb: '집 몇 채가 모인 조용한 마을' },
    { lv: 2, name: '작은 고을', need: 12, blurb: '길이 깔리고 깃발이 걸린 마을' },
    { lv: 3, name: '큰 고을', need: 28, blurb: '가로등이 켜지고 사람이 늘어난 마을' },
    { lv: 4, name: '별사탕 마을', need: 48, blurb: '성이 보이는, 제법 번화한 마을' }
  ];

  /* ---------- 도감: discoveries ---------- */
  CT.DISCOVERIES = [
    // 글
    { id: 'd-note', cat: 'doc', need: 1, name: '접힌 쪽지', desc: '누군가 남긴 짧은 쪽지. "라면 끓여줘"라고 적혀 있다.' },
    { id: 'd-homework', cat: 'doc', need: 2, name: '숙제 노트', desc: '한 장만 채운 노트. 나머지는 하얗다.' },
    { id: 'd-receipt', cat: 'doc', need: 4, name: '영수증', desc: '편의점 영수증. 마지막 품목은 별사탕.' },
    { id: 'd-letter', cat: 'doc', need: 7, name: '편지', desc: '봉투에 이름이 없다. 그래도 따뜻한 문장이 있다.' },
    { id: 'd-exam', cat: 'doc', need: 11, name: '찢어진 시험지', desc: '점수는 지워져 있다. 아마 잘 봤을 거야.' },
    { id: 'd-contract', cat: 'doc', need: 16, name: '계약서 사본', desc: '읽지 않고 서명한 페이지. 그래도 괜찮았던 것 같다.' },
    { id: 'd-diary', cat: 'doc', need: 23, name: '일기장', desc: '"오늘 청소했다. 뿌듯하다." 딱 한 줄.' },
    { id: 'd-label', cat: 'doc', need: 32, name: '성분표', desc: '작은 글씨가 가득하다. 결론은 맛있다.' },
    // 음악
    { id: 'm-hum', cat: 'music', need: 1, name: '허밍 녹음', desc: '3초짜리 콧노래. 끊겨서 더 좋다.' },
    { id: 'm-radio', cat: 'music', need: 3, name: '라디오 녹음', desc: '잡음 사이로 흘러나오는 옛 노래.' },
    { id: 'm-rain', cat: 'music', need: 6, name: '빗소리', desc: '창문에 부딪히는 소리를 그대로 담았다.' },
    { id: 'm-bird', cat: 'music', need: 10, name: '새소리', desc: '아침 다섯 시의 새. 이름은 모른다.' },
    { id: 'm-ramen', cat: 'music', need: 15, name: '라면집 BGM', desc: '랑(郎)의 작은 스피커에서 나오던 노래.' },
    { id: 'm-cheer', cat: 'music', need: 21, name: '토벌 응원가', desc: '"우라! 우라!" 목소리만 있는 곡.' },
    { id: 'm-usagi', cat: 'music', need: 28, name: '우사기의 노래', desc: '가사가 없다. 박자도 없다. 신난다.' },
    { id: 'm-lullaby', cat: 'music', need: 38, name: '밤의 자장가', desc: '누가 불러준 것 같은 기억만 남은 소리.' },
    // 공연
    { id: 'v-clip', cat: 'video', need: 1, name: '짧은 영상', desc: '2초. 손을 흔드는 장면이 전부다.' },
    { id: 'v-training', cat: 'video', need: 3, name: '토벌 연습', desc: '사스마타를 든 채 뒤로 자빠지는 영상.' },
    { id: 'v-dance', cat: 'video', need: 6, name: '댄스 연습', desc: '거실에서 찍은 화면. 발이 다 보인다.' },
    { id: 'v-ad', cat: 'video', need: 10, name: '요로이상 광고', desc: '30초 내내 같은 대사를 반복한다.' },
    { id: 'v-fish', cat: 'video', need: 15, name: '낚시 기록', desc: '아무것도 못 잡았지만 즐거운 영상.' },
    { id: 'v-festival', cat: 'video', need: 21, name: '여름 축제', desc: '폭죽 소리와 웃음소리가 겹친다.' },
    { id: 'v-castle', cat: 'video', need: 28, name: '별사탕 성 다큐', desc: '성을 소개하는 내레이션이 끝까지 진지하다.' },
    { id: 'v-trip', cat: 'video', need: 38, name: '잊힌 여행', desc: '어디였는지는 기억나지 않는다. 좋았던 건 기억난다.' },
    // 탐험
    { id: 'x-old', cat: 'other', need: 1, name: '오래된 파일', desc: '이름이 없고 열리지 않는다. 그래도 아깝다.' },
    { id: 'x-trashbit', cat: 'other', need: 2, name: '휴지통 조각', desc: '무엇의 일부였는지 알 수 없는 조각.' },
    { id: 'x-photo', cat: 'other', need: 5, name: '이름 없는 사진', desc: '흐릿한 하늘. 아마 좋은 날이었을 것이다.' },
    { id: 'x-installer', cat: 'other', need: 9, name: '설치 파일', desc: '이미 지워진 프로그램의 설치 파일. 한 번도 실행되지 않았다.' },
    { id: 'x-archive', cat: 'other', need: 14, name: '압축 더미', desc: '압축 안에 압축. 열어도 열어도 끝이 없다.' },
    { id: 'x-backup', cat: 'other', need: 20, name: '잊힌 백업', desc: '2021년의 나. 지금보다 부지런했다.' },
    { id: 'x-empty', cat: 'other', need: 27, name: '빈 폴더', desc: '비어 있는데도 0바이트가 아니다. 신기하다.' },
    { id: 'x-unknown', cat: 'other', need: 36, name: '정체불명 파일', desc: '확장자도 없다. 탐험의 끝에서만 만날 수 있다.' }
  ];

  CT.DISCOVERY_BY_ID = {};
  CT.DISCOVERIES.forEach(function (d) { CT.DISCOVERY_BY_ID[d.id] = d; });

  CT.DEX_CATS = [
    { key: 'doc', title: '글', line: 'TXT DOC DOCX PDF XLS' },
    { key: 'music', title: '음악', line: 'MP3 WAV FLAC OGG M4A' },
    { key: 'video', title: '공연', line: 'MP4 MKV MOV AVI WEBM' },
    { key: 'other', title: '탐험', line: '모두' }
  ];

  /* ---------- 업적 ---------- */
  CT.ACHIEVEMENTS = [
    { id: 'a-first', name: '첫 청소', desc: '파일 1개를 정리했다', test: function (s) { return s.cleaned >= 1; } },
    { id: 'a-10', name: '손이 빨라', desc: '파일 10개를 정리했다', test: function (s) { return s.cleaned >= 10; } },
    { id: 'a-50', name: '마을 청소부', desc: '파일 50개를 정리했다', test: function (s) { return s.cleaned >= 50; } },
    { id: 'a-100', name: '정리의 달인', desc: '파일 100개를 정리했다', test: function (s) { return s.cleaned >= 100; } },
    { id: 'a-big', name: '한 번에 와르르', desc: '한 번에 20개 이상 정리했다', test: function (s) { return (s.bestRun || 0) >= 20; } },
    { id: 'a-trash', name: '휴지통 개척자', desc: '휴지통을 한 번 비웠다', test: function (s) { return (s.trashPurged || 0) >= 1; } },
    { id: 'a-doc', name: '글의 수집가', desc: '글 도감 4종 발견', test: function (s) { return CT.countFound(s, 'doc') >= 4; } },
    { id: 'a-music', name: '음악의 수집가', desc: '음악 도감 4종 발견', test: function (s) { return CT.countFound(s, 'music') >= 4; } },
    { id: 'a-video', name: '공연의 수집가', desc: '공연 도감 4종 발견', test: function (s) { return CT.countFound(s, 'video') >= 4; } },
    { id: 'a-village', name: '마을의 주인', desc: '건물 6채를 모두 세웠다', test: function (s) { return CT.buildingCount(s) >= 6; } },
    { id: 'a-dex', name: '도감 절반', desc: '발견 16종을 모았다', test: function (s) { return s.found.length >= 16; } },
    { id: 'a-night', name: '새벽의 청소', desc: '새벽 0~5시에 청소했다', test: function (s) { return !!s.nightCleaned; } }
  ];

  CT.countFound = function (s, cat) {
    var n = 0;
    CT.DISCOVERIES.forEach(function (d) { if (d.cat === cat && s.found.indexOf(d.id) >= 0) n++; });
    return n;
  };
  CT.buildingCount = function (s) {
    var n = 0;
    CT.BUILDINGS.forEach(function (b) { if (s.cleaned >= b.need) n++; });
    return n;
  };
  CT.stageOf = function (s) {
    var lv = 1;
    CT.STAGES.forEach(function (st) { if (s.cleaned >= st.need) lv = st.lv; });
    return lv;
  };

  /* ---------- demo file pools (web / simulation) ---------- */
  CT.DEMO_FILES = {
    doc: ['보고서_초안.docx', '회의록.pdf', '예산안.xlsx', '지원서_최종.hwp', '메모.txt', '계약서_스캔.pdf', '발표자료.pptx', '독후감.docx', '영수증_모음.pdf'],
    music: ['녹음 (1).m4a', '녹음 (2).m4a', '새소리.wav', '빗소리.flac', '허밍.mp3', '라디오_녹음.ogg', '토벌응원가.mp3', '자장가.wav'],
    video: ['영상_01.mp4', '댄스연습.mov', '토벌연습.MOV', '축제.webm', '낚시.mkv', '광고.mp4', '여행.avi'],
    image: ['IMG_2231.HEIC', '스크린샷.png', '사진.jpg', '썸네일.gif', '포스터.webp', '아이콘.svg'],
    other: ['설치.dmg', 'archive.zip', 'backup.7z', '파일', '데이터.bin', 'plugin.pkg']
  };
})(window.CT);
