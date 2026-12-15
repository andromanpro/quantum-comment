export const copy = {
 ru:{
  lab:'Лаборатория',title:'Последний комментарий',payload:'Сообщение',proof:'Подпись',bytes:'байт',
  vault:'Сейф',cryo:'Криостат',lattice:'Решётка',locked:'Заблокировано',unlocking:'Проверка…',valid:'Подлинник',changed:'Подмена',
  opening:['Ригели отведены','Охлаждение чипа','Сборка из узлов'],
  align:'Совмести метки',temperature:'Настрой охлаждение',alignHint:'Передвинь ползунок в золотую зону',
  ready:'Есть контакт',again:'Повторить',waiting:'Подожди',human:'Я человек',pick:'Где пропущена скобка?',memory:'Повтори последовательность',
  look:'Запомни порядок',decode:'Выбери код с дисплея',retry:'Ещё раз',mismatch:'Попробуй ещё раз',jump:'Сразу в чат ↗',chat:'Обсудить статью в Telegram ↗',
  ok:'✓ Подпись верна',fail:'× Подпись неверна',edit:'Заменить ! на ?',restore:'Вернуть !',
  validText:'Подписано «Первый!». Поменяй один знак и посмотри, примет ли браузер новый текст.',
  changedText:'Подписано «Первый!», а на проверку пришло «Первый?». Один байт изменился, подпись осталась прежней.',
  restored:'Снова «Первый!». Все 13 байт совпали с подписанным сообщением.',
  get:'Скачать подписанный пример',signed:'Электронная подпись',inside:'Что под капотом',
  explain:'Проверка ML-DSA-65 выполняется на этом устройстве. В файле лежат исходное сообщение, его подпись и открытый ключ. Закрытый ключ использовался только при сборке.',
  kemTitle:'Обмен ключами',kemText:'Обе стороны работают здесь, в браузере. ML-KEM-768 даёт им общий секрет, а AES-256-GCM шифрует и проверяет сообщение. Каждый запуск создаёт новую пару ключей.',
  try:'Передать «Первый!»',transfer:'Ключи совпали. Капсула',cipher:'Шифротекст с тегом',plain:'Получено',auth:'Изменённый шифротекст отклонён',error:'Проверка не удалась. Перезагрузи страницу.',
  last:'Последний байт',pause:'Остановить движение',play:'Продолжить движение',discussion:'Комментарии закрыты. Обсуждение — в чате.'
 },
 en:{
  lab:'Lab',title:'The last comment',payload:'Message',proof:'Signature',bytes:'bytes',
  vault:'Vault',cryo:'Cryostat',lattice:'Lattice',locked:'Locked',unlocking:'Checking…',valid:'Original',changed:'Altered',
  opening:['Bolts released','Cooling the chip','Folding the grid'],
  align:'Align the markers',temperature:'Adjust the cooling',alignHint:'Move the slider into the gold band',
  ready:'Aligned',again:'Replay',waiting:'Wait',human:'I am human',pick:'Which line is missing a bracket?',memory:'Repeat the sequence',
  look:'Watch the sequence',decode:'Match the code on the display',retry:'Try again',mismatch:'Try again',jump:'Go straight to the chat ↗',chat:'Discuss on Telegram ↗',
  ok:'✓ Valid signature',fail:'× Invalid signature',edit:'Replace ! with ?',restore:'Restore !',
  validText:'The signature covers “Первый!” (“First!”). Change one character to test it.',
  changedText:'The signed message ends with ! and the current text ends with ?. One byte changed. The original signature no longer matches.',
  restored:'“Первый!” again. All 13 bytes match the original signed message.',
  get:'Download signed sample',signed:'Digital signature',inside:'Under the hood',
  explain:'Your device verifies an ML-DSA-65 signature locally. Download the original text, signature and public key. The private key was used only during the build.',
  kemTitle:'Key exchange',kemText:'Both peers run in this browser. ML-KEM-768 establishes a shared secret. AES-256-GCM encrypts the message and checks its authenticity. Each run uses a fresh key pair.',
  try:'Send “Первый!”',transfer:'Shared secrets match. Encapsulation',cipher:'Ciphertext and tag',plain:'Received',auth:'Altered ciphertext rejected',error:'Verification failed. Reload the page.',
  last:'Final byte',pause:'Pause motion',play:'Resume motion',discussion:'Comments are closed. Join the discussion in the chat.'
 }
};
