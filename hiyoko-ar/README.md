# つくえにひよこ（AR）
印刷したカードにカメラを向けると、机の上でひよこが生まれて歩くWebアプリ。
- `detect.js` カードの検出と位置の計算（自作） / `tracker.js` 追跡とカードのならび / `world.js` ひよこたちの行動 / `models.js` 3Dの形 / `cards.html` 印刷用カード
- カメラの映像は端末の中だけで使い、送信も保存もしない
- three.js (MIT)、BIZ UDPGothic・Dela Gothic One (SIL OFL 1.1)

## どうぶつ
ぱんだ・ひつじ・コーギーのモデル（glb/）は sorafjah/threejs のものを使っています。読み込みは lib/ の three.js 付属 GLTFLoader・SkeletonUtils。
