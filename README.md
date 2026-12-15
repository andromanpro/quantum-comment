# Последний комментарий · The last comment

[Открыть стенд](https://andromanpro.github.io/quantum-comment/?lang=ru) · [Launch in English](https://andromanpro.github.io/quantum-comment/?lang=en) · [English notes](#english)

Для защиты комментариев в блоге я отключил комментарии. Для испытания защиты пришлось написать один самому.

![Сейф раскрывается, криостат охлаждает чип, узлы решётки складываются в бумажный самолётик](preview.webp)

## Эксперимент

1. Выберите [сейф](https://andromanpro.github.io/quantum-comment/?scene=vault), [криостат](https://andromanpro.github.io/quantum-comment/?scene=cryo) или [решётку](https://andromanpro.github.io/quantum-comment/?scene=lattice). Передвиньте ползунок в золотую область.
2. Замените в «Первый!» восклицательный знак на вопросительный. Последний байт меняется с `21` на `3f`. Подпись остаётся прежней. Верните исходный знак и повторите проверку.
3. Откройте «Что под капотом». Скачайте подписанное сообщение или запустите обмен с ML-KEM-768. Обе стороны работают в одной вкладке. Каждый раз создаётся новая пара ключей. Браузер сверяет общий секрет, шифрует сообщение с AES-256-GCM и проверяет отказ при порче шифротекста.

[ML-DSA-65](https://csrc.nist.gov/pubs/fips/204/final) даёт 3 309 байт подписи и 1 952 байта открытого ключа на 13 байт текста. Капсула [ML-KEM-768](https://csrc.nist.gov/pubs/fips/203/final) занимает 1 088 байт. Трёхмерная решётка служит иллюстрацией. За математику отвечают Node.js и библиотеки Noble.

## Запуск / Local build

Node.js 24.7+ with ML-DSA support.

```sh
npm ci
npm test
npm run build
npm start
```

[http://127.0.0.1:8174/](http://127.0.0.1:8174/) · Static output in `dist/`. The builder creates an ephemeral key pair, signs the UTF-8 sample, checks it with two implementations and discards the private key. The public build has no chat address. An optional `QC_CHAT` environment variable accepts a public Telegram group handle at build time.

| Query | Options |
| --- | --- |
| `lang` | `ru`, `en` |
| `scene` | `vault`, `cryo`, `lattice` |
| `discussion=1` | random scene and puzzle |
| `game` | `scrub`, `heat`, `bug`, `sequence`, `decoder`, `timer` |

## Проверка файлов / Offline verification

```sh
node verify.mjs comment.ml-dsa.json
node verify.mjs article.ml-dsa.json "$TRUSTED_KEY_SHA256"
node verify.mjs archive.zip.ml-dsa.json "$TRUSTED_KEY_SHA256" archive.zip
```

Первая команда проверяет пример с вложенным ключом. Для второй и третьей понадобится отпечаток открытого ключа, полученный независимо от проверяемого файла. Хешируется двоичный открытый ключ, SHA-256 записывается в виде 64 строчных шестнадцатеричных цифр. Проверка подписанного исходника статьи не охватывает оформление, переводы, внешние файлы и поведение сайта.

## English

Open a machine, move the slider into the gold zone and change the final byte of “Первый!” (“First!”). The demo keeps the exact Russian UTF-8 bytes in both languages. Watch verification fail, then restore the exclamation mark. Under the hood you can download the sample and run a local key exchange. The animations use Three.js with a pause control, reduced motion and static fallbacks.

The sample verifies against its own key. For an article or archive, supply a separately trusted lowercase SHA-256 fingerprint of the 1,952 raw public key bytes. The JSON envelope contains `algorithm` (ML-DSA-65), base64 `publicKey`, `signature`, `payload` and a hex SHA-256 `digest` of the payload. The signed UTF-8 payload is one of these two exact byte strings, with LF separators and no extra newline added.

- `granka-post-v1\n<slug>\n<title>\n<source HTML>`
- `granka-archive-v1\n<lowercase SHA-256 of archive bytes>`

The viewer cannot establish trust on a compromised host. Keep a trusted verifier and key fingerprint separately. This educational demo runs in the browser, leaves TLS configuration untouched and offers optional games for a public link. There is no access control. Dependency notices ship in `dist/licenses.txt`.
