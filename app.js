// ============ STATE & TEMPLATES ============
const STORAGE_KEY = 'skfit_v1';

const exercisesByGroup = {
  "Р“СЂСѓРґСЊ": [
    "Р–РёРј РѕС‚ РіСЂСѓРґРё СЃРёРґСЏ РІ С‚СЂРµРЅР°Р¶РµСЂРµ",
    "Р–РёРј С€С‚Р°РЅРіРё 0В°",
    "Р–РёРј С€С‚Р°РЅРіРё 45В°",
    "РџСѓР»РѕРІРµСЂ",
    "Р Р°Р·РІРѕРґ РіР°РЅС‚РµР»РµР№ Р»С‘Р¶Р° РЅР° РґРѕСЃРєРµ",
    "РЎРІРµРґРµРЅРёРµ СЂСѓРє РїРµСЂРµРґ СЃРѕР±РѕР№ СЃРёРґСЏ РІ С‚СЂРµРЅР°Р¶РµСЂРµ"
  ],
  "Р‘РёС†РµРїСЃ": [
    "Р‘РёС†РµРїСЃ СЃРёРґСЏ РІ С‚СЂРµРЅР°Р¶РµСЂРµ",
    "Р“Р°РЅС‚РµР»Рё РЅР° Р±РёС†РµРїСЃ СЃРёРґСЏ РЅР° СЃРєР°РјСЊРµ РёР· РІРёСЃР°",
    "РњРѕР»РѕС‚РѕС‡РєРё СЃРёРґСЏ",
    "РњРѕР»РѕС‚РѕС‡РєРё СЃС‚РѕСЏ",
    "Z-С€С‚Р°РЅРіР° РЅР° Р±РёС†РµРїСЃ СЃРёРґСЏ",
    "Z-С€С‚Р°РЅРіР° РЅР° Р±РёС†РµРїСЃ СЃС‚РѕСЏ"
  ],
  "РЎРїРёРЅР°": [
    "Р“РёРїРµСЂСЌРєСЃС‚РµРЅР·РёСЏ",
    "РџРѕРґС‚СЏРіРёРІР°РЅРёСЏ",
    "РЎС‚Р°РЅРѕРІР°СЏ",
    "РўСЏРіР° Рє РіСЂСѓРґРё СЃРёРґСЏ",
    "РўСЏРіР° С€С‚Р°РЅРіРё Рє РїРѕСЏСЃСѓ СЃС‚РѕСЏ",
    "РЁСЂР°РіРё"
  ],
  "РўСЂРёС†РµРїСЃ": [
    "Р–РёРј РіР°РЅС‚РµР»Рё СЃРёРґСЏ РЅР° СЃРєР°РјСЊРµ С‚СЂРёС†РµРїСЃ РІРІРµСЂС…",
    "РўСЂРёС†РµРїСЃ СЃС‚РѕСЏ РЅР° С‡РµС‚РІРµСЂРµРЅСЊРєР°С… РЅР° РґРѕСЃРєРµ РіР°РЅС‚РµР»СЏ",
    "РўСЏРіР° РІРЅРёР· РЅР° С‚СЂРµРЅР°Р¶РµСЂРµ С‚СЂРёС†РµРїСЃ",
    "Р¤СЂР°РЅС†СѓР·СЃРєРёР№ Р¶РёРј"
  ],
  "РџР»РµС‡Рё": [
    "Р‘Р°Р±РѕС‡РєР° СЃС‚РѕСЏ",
    "Р–РёРј РіР°РЅС‚РµР»РµР№ СЃРёРґСЏ",
    "Р–РёРј С€С‚Р°РЅРіРё СЃС‚РѕСЏ",
    "РџРѕРґСЉРµРј РіР°РЅС‚РµР»Рё РїРµСЂРµРґ СЃРѕР±РѕР№ РЅР° РїСЂСЏРјРѕР№ СЂСѓРєРµ",
    "РџРѕРґСЉРµРј Z-С€С‚Р°РЅРіРё РїРµСЂРµРґ СЃРѕР±РѕР№ С‚СЏРіР° РїР»РµС‡Рё"
  ],
  "РќРѕРіРё": [
    "Р’С‹РїР°РґС‹ СЃ РіР°РЅС‚РµР»СЏРјРё",
    "Р—Р°РґРЅРёР№ РєРІР°РґСЂРёС†РµРїСЃ РІ С‚СЂРµРЅР°Р¶РµСЂРµ",
    "РРєСЂС‹",
    "РџРµСЂРµРґРЅРёР№ РєРІР°РґСЂРёС†РµРїСЃ РІ С‚СЂРµРЅР°Р¶РµСЂРµ",
    "РџСЂРёСЃРµРґ"
  ],
  "РџСЂРµСЃСЃ": [
    "РџР»Р°РЅРєР°",
    "РџСЂРµСЃСЃ"
  ]
};

// РЈРїСЂР°Р¶РЅРµРЅРёСЏ, РїСЂРµРґР»Р°РіР°РµРјС‹Рµ РІ РєР°Р¶РґРѕР№ С‚СЂРµРЅРёСЂРѕРІРєРµ РЅРµР·Р°РІРёСЃРёРјРѕ РѕС‚ С‚РёРїР°
const universalExercises = {
  "РљР°СЂРґРёРѕ": ["Р‘РµРі", "РџСЂРµСЃСЃ", "РЎРєР°РєР°Р»РєР°"]
};

// ============ РњР•Р”РРђ Р РћРџРРЎРђРќРРЇ РЈРџР РђР–РќР•РќРР™ ============
// РђРЅРёРјР°С†РёРё Р»РµР¶Р°С‚ РІ СЂРµРїРѕР·РёС‚РѕСЂРёРё: assets/exercises/<img>.gif
// Р•СЃР»Рё С„Р°Р№Р»Р° РЅРµС‚ вЂ” РІ РїСЂРµРІСЊСЋ РїРѕРєР°Р·С‹РІР°РµС‚СЃСЏ С‚РѕР»СЊРєРѕ РѕРїРёСЃР°РЅРёРµ.
const exerciseMedia = {
  "Р–РёРј РѕС‚ РіСЂСѓРґРё СЃРёРґСЏ РІ С‚СЂРµРЅР°Р¶РµСЂРµ": { img: "chest-press-machine", desc: "РЎСЏРґСЊ РІ С‚СЂРµРЅР°Р¶С‘СЂ, РІРѕР·СЊРјРёСЃСЊ Р·Р° СЂСѓРєРѕСЏС‚Рё РЅР° СѓСЂРѕРІРЅРµ РіСЂСѓРґРё. Р–РјРё РѕС‚ СЃРµР±СЏ РґРѕ РїРѕС‡С‚Рё РїСЂСЏРјС‹С… СЂСѓРє Рё РїР»Р°РІРЅРѕ РІРѕР·РІСЂР°С‰Р°Р№. РџР»РµС‡Рё Рё СЃРїРёРЅР° РїСЂРёР¶Р°С‚С‹ Рє СЃРїРёРЅРєРµ." },
  "Р–РёРј С€С‚Р°РЅРіРё 0В°": { img: "bench-press-flat", desc: "Р›С‘Р¶Р° РЅР° РіРѕСЂРёР·РѕРЅС‚Р°Р»СЊРЅРѕР№ СЃРєР°РјСЊРµ РѕРїСѓСЃС‚Рё С€С‚Р°РЅРіСѓ Рє СЃРµСЂРµРґРёРЅРµ РіСЂСѓРґРё Рё РІС‹Р¶РјРё РІРІРµСЂС…. Р›РѕРїР°С‚РєРё СЃРІРµРґРµРЅС‹, СЃС‚РѕРїС‹ РїР»РѕС‚РЅРѕ РЅР° РїРѕР»Сѓ." },
  "Р–РёРј С€С‚Р°РЅРіРё 45В°": { img: "bench-press-incline", desc: "РќР° СЃРєР°РјСЊРµ СЃ РЅР°РєР»РѕРЅРѕРј 45В° Р¶РјРё С€С‚Р°РЅРіСѓ РІРІРµСЂС… РїРµСЂРµРґ РїР»РµС‡Р°РјРё. РђРєС†РµРЅС‚ РЅР° РІРµСЂС… РіСЂСѓРґРё." },
  "РџСѓР»РѕРІРµСЂ": { img: "pullover", desc: "Р›С‘Р¶Р° РґРµСЂР¶Рё РіР°РЅС‚РµР»СЊ РЅР°Рґ РіСЂСѓРґСЊСЋ РЅР° РїСЂСЏРјС‹С… СЂСѓРєР°С… Рё РѕРїСѓСЃРєР°Р№ Р·Р° РіРѕР»РѕРІСѓ, СЂР°СЃС‚СЏРіРёРІР°СЏ РіСЂСѓРґРЅС‹Рµ. Р’РµСЂРЅРё РѕР±СЂР°С‚РЅРѕ С‚РµРј Р¶Рµ РїСѓС‚С‘Рј." },
  "Р Р°Р·РІРѕРґ РіР°РЅС‚РµР»РµР№ Р»С‘Р¶Р° РЅР° РґРѕСЃРєРµ": { img: "dumbbell-fly", desc: "Р›С‘Р¶Р° СЂР°Р·РІРѕРґРё РіР°РЅС‚РµР»Рё РІ СЃС‚РѕСЂРѕРЅС‹ РґРѕ Р»С‘РіРєРѕРіРѕ СЂР°СЃС‚СЏР¶РµРЅРёСЏ Рё СЃРІРѕРґРёС‚Рµ РѕР±СЂР°С‚РЅРѕ. Р›РѕРєС‚Рё С‡СѓС‚СЊ СЃРѕРіРЅСѓС‚С‹ РІСЃС‘ РґРІРёР¶РµРЅРёРµ." },
  "РЎРІРµРґРµРЅРёРµ СЂСѓРє РїРµСЂРµРґ СЃРѕР±РѕР№ СЃРёРґСЏ РІ С‚СЂРµРЅР°Р¶РµСЂРµ": { img: "pec-deck", desc: "РЎРёРґСЏ РІ С‚СЂРµРЅР°Р¶С‘СЂРµ СЃРІРѕРґРёС‚Рµ СЂСѓРєРѕСЏС‚Рё РїРµСЂРµРґ РіСЂСѓРґСЊСЋ, Р·Р°РґРµСЂР¶РёСЃСЊ РЅР° СЃРµРєСѓРЅРґСѓ Рё РїР»Р°РІРЅРѕ РІРµСЂРЅРё. Р“СЂСѓРґСЊ СЂР°СЃРїСЂР°РІР»РµРЅР°." },
  "Р‘РёС†РµРїСЃ СЃРёРґСЏ РІ С‚СЂРµРЅР°Р¶РµСЂРµ": { img: "biceps-machine", desc: "РЎСЏРґСЊ РІ С‚СЂРµРЅР°Р¶С‘СЂ, РїРѕР»РѕР¶Рё СЂСѓРєРё РЅР° РїРѕРґСѓС€РєРё. РЎРіРёР±Р°Р№ Р»РѕРєС‚Рё, РїРѕРґРЅРёРјР°СЏ СЂС‹С‡Р°Рі, Рё РїР»Р°РІРЅРѕ РѕРїСѓСЃРєР°Р№." },
  "Р“Р°РЅС‚РµР»Рё РЅР° Р±РёС†РµРїСЃ СЃРёРґСЏ РЅР° СЃРєР°РјСЊРµ РёР· РІРёСЃР°": { img: "dumbbell-curl-seated", desc: "РЎРёРґСЏ РЅР° СЃРєР°РјСЊРµ, СЂСѓРєРё СЃ РіР°РЅС‚РµР»СЏРјРё СЃРІРѕР±РѕРґРЅРѕ СЃРІРёСЃР°СЋС‚. РЎРіРёР±Р°Р№ Р»РѕРєС‚Рё, РїРѕРґРЅРёРјР°СЏ РіР°РЅС‚РµР»Рё, Р±РµР· СЂР°СЃРєР°С‡РєРё РєРѕСЂРїСѓСЃР°." },
  "РњРѕР»РѕС‚РѕС‡РєРё СЃРёРґСЏ": { img: "hammer-curl-seated", desc: "РЎРёРґСЏ РїРѕРґРЅРёРјР°Р№ РіР°РЅС‚РµР»Рё РЅРµР№С‚СЂР°Р»СЊРЅС‹Рј С…РІР°С‚РѕРј (Р»Р°РґРѕРЅРё РІРЅСѓС‚СЂСЊ). РќР°РіСЂСѓР¶Р°РµС‚ Р±РёС†РµРїСЃ Рё Р±СЂР°С…РёР°Р»РёСЃ." },
  "РњРѕР»РѕС‚РѕС‡РєРё СЃС‚РѕСЏ": { img: "hammer-curl-standing", desc: "РЎС‚РѕСЏ РїРѕРґРЅРёРјР°Р№ РіР°РЅС‚РµР»Рё РЅРµР№С‚СЂР°Р»СЊРЅС‹Рј С…РІР°С‚РѕРј вЂ” РІРјРµСЃС‚Рµ РёР»Рё РїРѕРїРµСЂРµРјРµРЅРЅРѕ. РљРѕСЂРїСѓСЃ РЅРµ СЂР°СЃРєР°С‡РёРІР°Р№." },
  "Z-С€С‚Р°РЅРіР° РЅР° Р±РёС†РµРїСЃ СЃРёРґСЏ": { img: "ez-bar-curl-seated", desc: "РЎРёРґСЏ СЃРіРёР±Р°Р№ СЂСѓРєРё СЃ Z-С€С‚Р°РЅРіРѕР№. Р›РѕРєС‚Рё РїСЂРёР¶Р°С‚С‹, РєРѕСЂРїСѓСЃ РЅРµРїРѕРґРІРёР¶РµРЅ." },
  "Z-С€С‚Р°РЅРіР° РЅР° Р±РёС†РµРїСЃ СЃС‚РѕСЏ": { img: "ez-bar-curl-standing", desc: "РЎС‚РѕСЏ РїРѕРґРЅРёРјР°Р№ Z-С€С‚Р°РЅРіСѓ СЃРіРёР±Р°РЅРёРµРј Р»РѕРєС‚РµР№. Р›РѕРєС‚Рё Сѓ РєРѕСЂРїСѓСЃР°, Р±РµР· СЂР°СЃРєР°С‡РєРё." },
  "Р“РёРїРµСЂСЌРєСЃС‚РµРЅР·РёСЏ": { img: "hyperextension", desc: "Р›С‘Рі Р»РёС†РѕРј РІРЅРёР· РЅР° С‚СЂРµРЅР°Р¶С‘СЂ, РЅРѕРіРё Р·Р°РєСЂРµРїР»РµРЅС‹. РџРѕРґРЅРёРјР°Р№ РєРѕСЂРїСѓСЃ РґРѕ РїСЂСЏРјРѕР№ Р»РёРЅРёРё СЃ РЅРѕРіР°РјРё, Р±РµР· РїРµСЂРµСЂР°Р·РіРёР±Р°РЅРёСЏ РІ РїРѕСЏСЃРЅРёС†Рµ." },
  "РџРѕРґС‚СЏРіРёРІР°РЅРёСЏ": { img: "pull-ups", desc: "Р’РѕР·СЊРјРёСЃСЊ Р·Р° РїРµСЂРµРєР»Р°РґРёРЅСѓ С…РІР°С‚РѕРј С‡СѓС‚СЊ С€РёСЂРµ РїР»РµС‡. РџРѕРґС‚СЏРЅРёСЃСЊ, РІС‹РІРѕРґСЏ РіСЂСѓРґСЊ Рє РїРµСЂРµРєР»Р°РґРёРЅРµ, Рё РїР»Р°РІРЅРѕ РѕРїСѓСЃС‚РёСЃСЊ." },
  "РЎС‚Р°РЅРѕРІР°СЏ": { img: "deadlift", desc: "РќР°РєР»РѕРЅРёСЃСЊ Рє С€С‚Р°РЅРіРµ СЃ РїСЂСЏРјРѕР№ СЃРїРёРЅРѕР№, РІРѕР·СЊРјРёСЃСЊ Рё РІСЃС‚Р°РЅСЊ, СЂР°Р·РіРёР±Р°СЏ С‚Р°Р· Рё РєРѕР»РµРЅРё. РЎРїРёРЅР° РїСЂСЏРјР°СЏ РІСЃС‘ РґРІРёР¶РµРЅРёРµ." },
  "РўСЏРіР° Рє РіСЂСѓРґРё СЃРёРґСЏ": { img: "lat-pulldown", desc: "РЎРёРґСЏ РІ С‚СЂРµРЅР°Р¶С‘СЂРµ С‚СЏРЅРё СЂСѓРєРѕСЏС‚СЊ Рє РІРµСЂС…РЅРµР№ С‡Р°СЃС‚Рё РіСЂСѓРґРё, СЃРІРѕРґСЏ Р»РѕРїР°С‚РєРё. Р’РµСЂРЅРё РїР»Р°РІРЅРѕ." },
  "РўСЏРіР° С€С‚Р°РЅРіРё Рє РїРѕСЏСЃСѓ СЃС‚РѕСЏ": { img: "barbell-row", desc: "РќР°РєР»РѕРЅРёСЃСЊ СЃ РїСЂСЏРјРѕР№ СЃРїРёРЅРѕР№ Рё С‚СЏРЅРё С€С‚Р°РЅРіСѓ Рє РїРѕСЏСЃСѓ, РѕС‚РІРѕРґСЏ Р»РѕРєС‚Рё РЅР°Р·Р°Рґ. РљРѕСЂРїСѓСЃ СЃС‚Р°Р±РёР»РµРЅ." },
  "РЁСЂР°РіРё": { img: "shrugs", desc: "Р”РµСЂР¶Рё РІРµСЃ РІ РїСЂСЏРјС‹С… СЂСѓРєР°С… Рё РїРѕРґРЅРёРјР°Р№ РїР»РµС‡Рё Рє СѓС€Р°Рј, Р·Р°С‚РµРј РїР»Р°РІРЅРѕ РѕРїСѓСЃРєР°Р№. Р СѓРєРё РЅРµ СЃРіРёР±Р°СЋС‚СЃСЏ." },
  "Р–РёРј РіР°РЅС‚РµР»Рё СЃРёРґСЏ РЅР° СЃРєР°РјСЊРµ С‚СЂРёС†РµРїСЃ РІРІРµСЂС…": { img: "overhead-triceps-extension", desc: "РЎРёРґСЏ РґРµСЂР¶Рё РіР°РЅС‚РµР»СЊ РЅР°Рґ РіРѕР»РѕРІРѕР№ РЅР° РїСЂСЏРјС‹С… СЂСѓРєР°С…. РћРїСѓСЃРєР°Р№ Р·Р° РіРѕР»РѕРІСѓ, СЃРіРёР±Р°СЏ Р»РѕРєС‚Рё, Рё РІС‹Р¶РёРјР°Р№ РѕР±СЂР°С‚РЅРѕ." },
  "РўСЂРёС†РµРїСЃ СЃС‚РѕСЏ РЅР° С‡РµС‚РІРµСЂРµРЅСЊРєР°С… РЅР° РґРѕСЃРєРµ РіР°РЅС‚РµР»СЏ": { img: "triceps-kickback", desc: "Р’ СѓРїРѕСЂРµ РЅР° СЃРєР°РјСЊРµ РѕС‚РІРѕРґРё РіР°РЅС‚РµР»СЊ РЅР°Р·Р°Рґ, СЂР°Р·РіРёР±Р°СЏ СЂСѓРєСѓ РґРѕ РєРѕРЅС†Р°. Р Р°Р±РѕС‚Р°РµС‚ С‚РѕР»СЊРєРѕ Р»РѕРєРѕС‚СЊ." },
  "РўСЏРіР° РІРЅРёР· РЅР° С‚СЂРµРЅР°Р¶РµСЂРµ С‚СЂРёС†РµРїСЃ": { img: "triceps-pushdown", desc: "РЎС‚РѕСЏ Сѓ Р±Р»РѕРєР° Р¶РјРё СЂСѓРєРѕСЏС‚СЊ РІРЅРёР·, СЂР°Р·РіРёР±Р°СЏ СЂСѓРєРё РґРѕ РїРѕР»РЅРѕРіРѕ РІС‹РїСЂСЏРјР»РµРЅРёСЏ. Р›РѕРєС‚Рё РїСЂРёР¶Р°С‚С‹ Рє РєРѕСЂРїСѓСЃСѓ." },
  "Р¤СЂР°РЅС†СѓР·СЃРєРёР№ Р¶РёРј": { img: "french-press", desc: "Р›С‘Р¶Р° РѕРїСѓСЃРєР°Р№ С€С‚Р°РЅРіСѓ РёР»Рё РіР°РЅС‚РµР»СЊ РєРѕ Р»Р±Сѓ, СЃРіРёР±Р°СЏ Р»РѕРєС‚Рё, Рё СЂР°Р·РіРёР±Р°Р№ РѕР±СЂР°С‚РЅРѕ. Р›РѕРєС‚Рё СЃРјРѕС‚СЂСЏС‚ РІРІРµСЂС…." },
  "Р‘Р°Р±РѕС‡РєР° СЃС‚РѕСЏ": { img: "lateral-raise", desc: "РЎС‚РѕСЏ СЂР°Р·РІРѕРґРё СЂСѓРєРё РІ СЃС‚РѕСЂРѕРЅС‹ РґРѕ СѓСЂРѕРІРЅСЏ РїР»РµС‡, СЃР»РµРіРєР° СЃРѕРіРЅСѓРІ Р»РѕРєС‚Рё, Рё РїР»Р°РІРЅРѕ РѕРїСѓСЃРєР°Р№." },
  "Р–РёРј РіР°РЅС‚РµР»РµР№ СЃРёРґСЏ": { img: "dumbbell-shoulder-press", desc: "РЎРёРґСЏ РІС‹Р¶РёРјР°Р№ РіР°РЅС‚РµР»Рё РЅР°Рґ РіРѕР»РѕРІРѕР№ РґРѕ РїРѕС‡С‚Рё РїСЂСЏРјС‹С… СЂСѓРє Рё РѕРїСѓСЃРєР°Р№ РґРѕ СѓСЂРѕРІРЅСЏ СѓС€РµР№. РЎРїРёРЅР° РїСЂРёР¶Р°С‚Р° Рє СЃРєР°РјСЊРµ." },
  "Р–РёРј С€С‚Р°РЅРіРё СЃС‚РѕСЏ": { img: "barbell-shoulder-press", desc: "РЎС‚РѕСЏ РІС‹Р¶РёРјР°Р№ С€С‚Р°РЅРіСѓ РЅР°Рґ РіРѕР»РѕРІРѕР№ РѕС‚ РїР»РµС‡. РљРѕСЂРїСѓСЃ РЅРµ РѕС‚РєР»РѕРЅСЏР№ РЅР°Р·Р°Рґ, Р¶РёРІРѕС‚ РЅР°РїСЂСЏР¶С‘РЅ." },
  "РџРѕРґСЉРµРј РіР°РЅС‚РµР»Рё РїРµСЂРµРґ СЃРѕР±РѕР№ РЅР° РїСЂСЏРјРѕР№ СЂСѓРєРµ": { img: "front-raise", desc: "РЎС‚РѕСЏ РїРѕРґРЅРёРјР°Р№ РїСЂСЏРјСѓСЋ СЂСѓРєСѓ СЃ РіР°РЅС‚РµР»СЊСЋ РїРµСЂРµРґ СЃРѕР±РѕР№ РґРѕ СѓСЂРѕРІРЅСЏ РїР»РµС‡ Рё РїР»Р°РІРЅРѕ РѕРїСѓСЃРєР°Р№." },
  "РџРѕРґСЉРµРј Z-С€С‚Р°РЅРіРё РїРµСЂРµРґ СЃРѕР±РѕР№ С‚СЏРіР° РїР»РµС‡Рё": { img: "ez-bar-front-raise", desc: "Р”РµСЂР¶Рё Z-С€С‚Р°РЅРіСѓ РїРµСЂРµРґ СЃРѕР±РѕР№ Рё РїРѕРґРЅРёРјР°Р№ РЅР° РїСЂСЏРјС‹С… СЂСѓРєР°С… РґРѕ СѓСЂРѕРІРЅСЏ РїР»РµС‡. РљРѕСЂРїСѓСЃ РЅРµРїРѕРґРІРёР¶РµРЅ." },
  "Р’С‹РїР°РґС‹ СЃ РіР°РЅС‚РµР»СЏРјРё": { img: "lunges", desc: "РЁР°РіРЅРё РІРїРµСЂС‘Рґ Рё РѕРїСѓСЃРєР°Р№ Р·Р°РґРЅРµРµ РєРѕР»РµРЅРѕ Рє РїРѕР»Сѓ, РїРµСЂРµРґРЅСЏСЏ РЅРѕРіР° РїРѕРґ СѓРіР»РѕРј 90В°. Р’РµСЂРЅРёСЃСЊ Рё РјРµРЅСЏР№ РЅРѕРіСѓ." },
  "Р—Р°РґРЅРёР№ РєРІР°РґСЂРёС†РµРїСЃ РІ С‚СЂРµРЅР°Р¶РµСЂРµ": { img: "leg-curl", desc: "Р›С‘Рі Р»РёС†РѕРј РІРЅРёР· РЅР° СЃРєР°РјСЊСЋ, Р·Р°РІРѕРґРё РїСЏС‚РєРё Рє СЏРіРѕРґРёС†Р°Рј, СЃРіРёР±Р°СЏ РєРѕР»РµРЅРё, Рё РїР»Р°РІРЅРѕ РІРѕР·РІСЂР°С‰Р°Р№." },
  "РРєСЂС‹": { img: "calf-raise", desc: "Р’СЃС‚Р°РЅСЊ РЅРѕСЃРєР°РјРё РЅР° РїР»Р°С‚С„РѕСЂРјСѓ Рё РїРѕРґРЅРёРјР°Р№СЃСЏ РЅР° РЅРѕСЃРєРё РґРѕ РјР°РєСЃРёРјСѓРјР°, Р·Р°С‚РµРј РѕРїСѓСЃРєР°Р№СЃСЏ РЅРёР¶Рµ СѓСЂРѕРІРЅСЏ СЃС‚СѓРїРЅРµР№." },
  "РџРµСЂРµРґРЅРёР№ РєРІР°РґСЂРёС†РµРїСЃ РІ С‚СЂРµРЅР°Р¶РµСЂРµ": { img: "leg-extension", desc: "РЎРёРґСЏ РІ С‚СЂРµРЅР°Р¶С‘СЂРµ СЂР°Р·РіРёР±Р°Р№ РєРѕР»РµРЅРё, РїРѕРґРЅРёРјР°СЏ СЂС‹С‡Р°Рі, РґРѕ РїРѕР»РЅРѕРіРѕ РІС‹РїСЂСЏРјР»РµРЅРёСЏ РЅРѕРі. РћРїСѓСЃРєР°Р№ РїР»Р°РІРЅРѕ." },
  "РџСЂРёСЃРµРґ": { img: "squat", desc: "РћРїСѓСЃРєР°Р№СЃСЏ, РѕС‚РІРѕРґСЏ С‚Р°Р· РЅР°Р·Р°Рґ, РґРѕ РїР°СЂР°Р»Р»РµР»Рё Р±РµРґСЂР° СЃ РїРѕР»РѕРј. РЎРїРёРЅР° РїСЂСЏРјР°СЏ, РєРѕР»РµРЅРё РїРѕ Р»РёРЅРёРё СЃС‚РѕРї. Р’СЃС‚Р°РІР°Р№ С‡РµСЂРµР· РїСЏС‚РєРё." },
  "РџР»Р°РЅРєР°": { img: "plank", desc: "РЈРїРѕСЂ РЅР° РїСЂРµРґРїР»РµС‡СЊСЏ Рё РЅРѕСЃРєРё, С‚РµР»Рѕ вЂ” РїСЂСЏРјР°СЏ Р»РёРЅРёСЏ. Р”РµСЂР¶Рё РЅР°РїСЂСЏР¶РµРЅРёРµ РєРѕСЂРїСѓСЃР°, РЅРµ РїСЂРѕРІРёСЃР°СЏ РІ РїРѕСЏСЃРЅРёС†Рµ." },
  "РџСЂРµСЃСЃ": { img: "crunches", desc: "Р›С‘Р¶Р° РЅР° СЃРїРёРЅРµ СЃРєСЂСѓС‡РёРІР°Р№ РєРѕСЂРїСѓСЃ, РѕС‚СЂС‹РІР°СЏ Р»РѕРїР°С‚РєРё РѕС‚ РїРѕР»Р°. РџРѕРґР±РѕСЂРѕРґРѕРє РЅРµ С‚СЏРЅРё Рє РіСЂСѓРґРё." },
  "Р‘РµРі": { img: "running", desc: "Р‘РµРіРё РІ СЃРїРѕРєРѕР№РЅРѕРј С‚РµРјРїРµ, РґС‹С€Р° СЂРѕРІРЅРѕ. РљРѕСЂРїСѓСЃ СЃР»РµРіРєР° РІРїРµСЂС‘Рґ, С€Р°РіРё РјСЏРіРєРёРµ." },
  "РЎРєР°РєР°Р»РєР°": { img: "jump-rope", desc: "РџСЂС‹РіР°Р№ РЅР° РЅРѕСЃРєР°С… РЅРµРІС‹СЃРѕРєРѕ, РІСЂР°С‰Р°Р№ СЃРєР°РєР°Р»РєСѓ РєРёСЃС‚СЏРјРё. Р”РµСЂР¶Рё С‚РµРјРї СЂРѕРІРЅС‹Рј." }
};

function getExerciseDesc(name) {
  const m = exerciseMedia[name];
  return m ? m.desc : 'РћРїРёСЃР°РЅРёРµ РґР»СЏ СЌС‚РѕРіРѕ СѓРїСЂР°Р¶РЅРµРЅРёСЏ РїРѕРєР° РЅРµ РґРѕР±Р°РІР»РµРЅРѕ.';
}

// РўРёРїС‹ С‚СЂРµРЅРёСЂРѕРІРѕРє, РґРѕСЃС‚СѓРїРЅС‹Рµ РїСЂРё СЃРѕР·РґР°РЅРёРё
const TRAINING_TYPES = ["Р“СЂСѓРґСЊ - Р‘РёС†РµРїСЃ", "РЎРїРёРЅР° - РўСЂРёС†РµРїСЃ", "Р“СЂСѓРґСЊ - РџР»РµС‡Рё", "РќРѕРіРё - Р‘РёС†РµРїСЃ", "РЎРїРёРЅР° - РџР»РµС‡Рё", "РќРѕРіРё - РўСЂРёС†РµРїСЃ"];

// Р•РґРёРЅС‹Р№ С„РѕСЂРјР°С‚ РЅР°Р·РІР°РЅРёР№: РїСЂРѕР±РµР»С‹ РЅРѕСЂРјР°Р»РёР·РѕРІР°РЅС‹, С‚РёСЂРµ РІСЃРµРіРґР° " - ",
// РєР°Р¶РґР°СЏ С‡Р°СЃС‚СЊ РЅР°С‡РёРЅР°РµС‚СЃСЏ СЃ Р±РѕР»СЊС€РѕР№ Р±СѓРєРІС‹
function formatTitle(title) {
  return String(title || '')
    .replace(/\s+/g, ' ').trim()
    .replace(/\s*[-вЂ“вЂ”]\s*/g, ' - ')
    .split(' - ')
    .map(part => part.trim() ? part.trim().charAt(0).toUpperCase() + part.trim().slice(1) : '')
    .filter(Boolean)
    .join(' - ');
}

// РўРёРїС‹ С‚СЂРµРЅРёСЂРѕРІРѕРє, РґРѕСЃС‚СѓРїРЅС‹Рµ РїРѕ РЅРѕСЂРјР°Р»РёР·РѕРІР°РЅРЅРѕРјСѓ РЅР°Р·РІР°РЅРёСЋ
const TEMPLATES_BY_TITLE = {};
for (const t of TRAINING_TYPES) {
  TEMPLATES_BY_TITLE[formatTitle(t)] = true;
}

const state = {
  trainings: [],
  view: 'home',
  currentTrainingId: null,
  currentExerciseId: null,
  timer: { deadline: null, total: 0, intervalId: null },
  progressExercise: null,
  modal: null,
  calendarDate: new Date(),
};

// ============ UTILS ============
const $ = (sel, root = document) => root.querySelector(sel);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function formatDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  const days = ['Р’СЃ','РџРЅ','Р’С‚','РЎСЂ','Р§С‚','РџС‚','РЎР±'];
  const months = ['СЏРЅРІ','С„РµРІ','РјР°СЂ','Р°РїСЂ','РјР°СЏ','РёСЋРЅ','РёСЋР»','Р°РІРі','СЃРµРЅ','РѕРєС‚','РЅРѕСЏ','РґРµРє'];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function formatShortDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  const months = ['СЏРЅРІ','С„РµРІ','РјР°СЂ','Р°РїСЂ','РјР°СЏ','РёСЋРЅ','РёСЋР»','Р°РІРі','СЃРµРЅ','РѕРєС‚','РЅРѕСЏ','РґРµРє'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ============ Р“Р›РћР‘РђР›Р¬РќР«Р™ РћРўРљР›РРљ РљРќРћРџРћРљ ============
// РћРґРЅРѕ РїСЂР°РІРёР»Рѕ РЅР° РІСЃРµ РєРЅРѕРїРєРё РїСЂРёР»РѕР¶РµРЅРёСЏ: РЅР°Р¶Р°С‚РёРµ С‡СѓС‚СЊ СѓС‚Р°РїР»РёРІР°РµС‚
// Рё РїСЂРёС‚РµРјРЅСЏРµС‚ РєРЅРѕРїРєСѓ, РІРѕР·РІСЂР°С‚ РїР»Р°РІРЅС‹Р№. Р Р°Р±РѕС‚Р°РµС‚ Рё РґР»СЏ Р±СѓРґСѓС‰РёС… РєРЅРѕРїРѕРє.
(function () {
  const s = document.createElement('style');
  s.id = 'global-button-press';
  s.textContent = `
    button {
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
      transition: transform .08s ease, filter .08s ease, opacity .08s ease !important;
    }
    button:active { transform: scale(0.97); filter: brightness(0.8); }
    button:disabled { opacity: .5; transform: none; filter: none; }
  `;
  document.head.appendChild(s);
})();

// ============ РџР›РђР’РќРћР• РЈР”РђР›Р•РќРР• РЎРўР РћРљ ============
// РЎС‚СЂРѕРєР° СѓРµР·Р¶Р°РµС‚ РІР»РµРІРѕ Р·Р° РєСЂР°СЃРЅСѓСЋ РїР°РЅРµР»СЊ, Р·Р°С‚РµРј СЃС…Р»РѕРїС‹РІР°РµС‚СЃСЏ РїРѕ РІС‹СЃРѕС‚Рµ,
// РѕСЃС‚Р°Р»СЊРЅС‹Рµ СЃС‚СЂРѕРєРё РїР»Р°РІРЅРѕ РїРѕРґС‚СЏРіРёРІР°СЋС‚СЃСЏ РІРІРµСЂС…. Р Р°Р±РѕС‚Р°РµС‚ РґР»СЏ РІСЃРµС… СЃРІР°Р№Рї-СЃРїРёСЃРєРѕРІ.
(function () {
  const s = document.createElement('style');
  s.id = 'swipe-remove-anim';
  s.textContent = `
    .swipe-container { transition: height .26s cubic-bezier(0.2,0.8,0.2,1), margin-bottom .26s cubic-bezier(0.2,0.8,0.2,1), opacity .24s ease; }
    .swipe-container.removing { pointer-events: none; }
    .swipe-container.removing .swipe-content {
      transform: translateX(-110%) !important;
      opacity: 0;
      transition: transform .2s cubic-bezier(0.4,0,1,1), opacity .2s ease;
    }
    .swipe-container.removing .delete-action { opacity: 0; transition: opacity .2s ease; }
    /* РІРѕ РІСЂРµРјСЏ РїРµСЂРµС‚Р°СЃРєРёРІР°РЅРёСЏ РїР°Р»СЊС†РµРј РїР»Р°РІРЅРѕСЃС‚СЊ РѕС‚РєР»СЋС‡РµРЅР° вЂ” РїР»Р°С€РєР° СЃР»РµРґСѓРµС‚ Р·Р° РїР°Р»СЊС†РµРј 1:1 */
    .swipe-content.dragging { transition: none !important; }
  `;
  document.head.appendChild(s);
})();

function animateRemove(container, after) {
  if (!container || !container.classList) { after(); return; }
  container.style.height = container.offsetHeight + 'px';
  container.style.overflow = 'hidden';
  container.classList.add('removing');
  setTimeout(() => {
    container.style.height = '0px';
    container.style.marginBottom = '0px';
    container.style.opacity = '0';
  }, 210);
  setTimeout(after, 470);
}

// ============ AUTH + STORAGE (Supabase) ============
const SUPABASE_URL = 'https://lndhlbcqmyglckulqpik.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_D5O2wazuuM4F1OwjOpbKaA_Ne0G62K5';
const MIGRATION_ID = 'default';
const MIGRATION_MARKER = 'skfit_migrated_v1';

let sb = null;
try {
  if (typeof supabase !== 'undefined') {
    sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
} catch (e) { console.error('supabase init error', e); }

let currentUser = null;
let authReady = false;
let cloudSyncTimer = null;

// РљСЌС€ РІ localStorage вЂ” СЃРІРѕР№ РЅР° РєР°Р¶РґС‹Р№ Р°РєРєР°СѓРЅС‚
function cacheKey() { return currentUser ? `skfit_v1_${currentUser.id}` : STORAGE_KEY; }

function normalizeTitles() {
  let changed = false;
  state.trainings.forEach(t => {
    const formatted = formatTitle(t.title);
    if (formatted !== t.title) { t.title = formatted; changed = true; }
  });
  if (changed) persistLocal();
}

async function initAuth() {
  if (!sb) { authReady = true; render(); return; }
  try {
    const { data } = await sb.auth.getSession();
    if (data && data.session && data.session.user) {
      currentUser = data.session.user;
      loadLocal();
      render();
      syncFromCloud();
    }
  } catch (e) { console.error('auth check error', e); }
  authReady = true;
  render();
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(cacheKey());
    if (raw) {
      state.trainings = JSON.parse(raw).trainings || [];
      normalizeTitles();
    }
  } catch (e) { console.error('load error', e); }
}

// Р›РѕРєР°Р»СЊРЅС‹Р№ РєСЌС€: СЂР°Р±РѕС‚Р°РµС‚ РјРіРЅРѕРІРµРЅРЅРѕ Рё РѕС„Р»Р°Р№РЅ
function persistLocal() {
  try {
    localStorage.setItem(cacheKey(), JSON.stringify({ trainings: state.trainings, version: 1 }));
  } catch (e) { console.error('save error', e); }
}

// persist РІС‹Р·С‹РІР°РµС‚СЃСЏ РёР· РІСЃРµС… РјРµСЃС‚ РёР·РјРµРЅРµРЅРёСЏ РґР°РЅРЅС‹С…
function persist() {
  persistLocal();
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(pushToCloud, 1500); // РґРµР±Р°СѓРЅСЃ: РЅРµ СЃРїР°РјРёРј Р±Р°Р·Сѓ РЅР° РєР°Р¶РґРѕРµ РЅР°Р¶Р°С‚РёРµ
}

async function syncFromCloud() {
  if (!sb || !currentUser) return;
  try {
    const { data, error } = await sb.from('user_state')
      .select('data').eq('user_id', currentUser.id).maybeSingle();
    if (error) throw error;
    if (data && data.data && Array.isArray(data.data.trainings)) {
      // РѕР±Р»Р°РєРѕ вЂ” РёСЃС‚РѕС‡РЅРёРє РёСЃС‚РёРЅС‹ РїСЂРё СЃС‚Р°СЂС‚Рµ
      state.trainings = data.data.trainings;
      normalizeTitles();
      persistLocal();
      render();
    } else if (state.trainings.length) {
      // РІ РѕР±Р»Р°РєРµ РїСѓСЃС‚Рѕ вЂ” РІС‹РіСЂСѓР¶Р°РµРј Р»РѕРєР°Р»СЊРЅС‹Рµ РґР°РЅРЅС‹Рµ
      pushToCloud();
    } else {
      await migrateFromShared();
    }
  } catch (e) {
    console.error('cloud sync error', e);
    // РѕС„Р»Р°Р№РЅ РёР»Рё РѕС€РёР±РєР° СЃРµС‚Рё вЂ” РїСЂРёР»РѕР¶РµРЅРёРµ РїСЂРѕРґРѕР»Р¶Р°РµС‚ СЂР°Р±РѕС‚Р°С‚СЊ РЅР° localStorage
  }
}

// РћРґРЅРѕСЂР°Р·РѕРІР°СЏ РјРёРіСЂР°С†РёСЏ: РїРµСЂРµРЅРѕСЃРёРј РѕР±С‰РёРµ РґР°РЅРЅС‹Рµ РёР· СЃС‚Р°СЂРѕР№ С‚Р°Р±Р»РёС†С‹ app_state РІ Р°РєРєР°СѓРЅС‚
async function migrateFromShared() {
  if (!sb || !currentUser) return;
  if (localStorage.getItem(MIGRATION_MARKER)) return;
  try {
    const { data, error } = await sb.from('app_state')
      .select('data').eq('id', MIGRATION_ID).maybeSingle();
    localStorage.setItem(MIGRATION_MARKER, '1'); // РІ Р»СЋР±РѕРј СЃР»СѓС‡Р°Рµ Р±РѕР»СЊС€Рµ РЅРµ СЃРїСЂР°С€РёРІР°РµРј
    if (error) return;
    if (data && data.data && Array.isArray(data.data.trainings) && data.data.trainings.length) {
      if (!confirm(`РќР°Р№РґРµРЅС‹ РѕР±С‰РёРµ РґР°РЅРЅС‹Рµ (${data.data.trainings.length} С‚СЂРµРЅРёСЂРѕРІРѕРє). РџРµСЂРµРЅРµСЃС‚Рё РёС… РІ СЌС‚РѕС‚ Р°РєРєР°СѓРЅС‚?`)) return;
      state.trainings = data.data.trainings;
      normalizeTitles();
      persistLocal();
      await pushToCloud();
      render();
    }
  } catch (e) { console.error('migration error', e); }
}

async function pushToCloud() {
  if (!sb || !currentUser) return;
  try {
    await sb.from('user_state').upsert({
      user_id: currentUser.id,
      email: currentUser.email || null,
      data: { trainings: state.trainings, version: 1 },
      updated_at: new Date().toISOString()
    });
  } catch (e) { console.error('cloud push error', e); }
}

async function signUp() {
  if (!sb) return alert('Р‘РёР±Р»РёРѕС‚РµРєР° Supabase РЅРµ Р·Р°РіСЂСѓР·РёР»Р°СЃСЊ');
  const email = $('#auth-email').value.trim();
  const password = $('#auth-password').value;
  if (!email || !password) return alert('Р—Р°РїРѕР»РЅРёС‚Рµ РїРѕС‡С‚Сѓ Рё РїР°СЂРѕР»СЊ');
  if (password.length < 6) return alert('РџР°СЂРѕР»СЊ вЂ” РјРёРЅРёРјСѓРј 6 СЃРёРјРІРѕР»РѕРІ');
  const { error } = await sb.auth.signUp({ email, password });
  if (error) return alert('РћС€РёР±РєР° СЂРµРіРёСЃС‚СЂР°С†РёРё: ' + error.message);
  // РµСЃР»Рё РїРѕРґС‚РІРµСЂР¶РґРµРЅРёРµ РїРѕС‡С‚С‹ РІС‹РєР»СЋС‡РµРЅРѕ, СЃРµСЃСЃРёСЏ СѓР¶Рµ СЃРѕР·РґР°РЅР° вЂ” РІС…РѕРґРёРј СЃСЂР°Р·Сѓ
  await signIn();
}

async function signIn() {
  if (!sb) return alert('Р‘РёР±Р»РёРѕС‚РµРєР° Supabase РЅРµ Р·Р°РіСЂСѓР·РёР»Р°СЃСЊ');
  const email = $('#auth-email').value.trim();
  const password = $('#auth-password').value;
  if (!email || !password) return alert('Р—Р°РїРѕР»РЅРёС‚Рµ РїРѕС‡С‚Сѓ Рё РїР°СЂРѕР»СЊ');
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return alert('РћС€РёР±РєР° РІС…РѕРґР°: ' + error.message);
  const { data } = await sb.auth.getSession();
  currentUser = data.session.user;
  state.trainings = [];
  state.view = 'home';
  loadLocal();
  render();
  syncFromCloud();
}

async function signOut() {
  if (!sb) return;
  try { await sb.auth.signOut(); } catch (e) { console.error('signout error', e); }
  currentUser = null;
  state.trainings = [];
  state.view = 'home';
  closeModal();
  render();
}

// ============ DATA HELPERS ============
function getCurrentTraining() { return state.trainings.find(t => t.id === state.currentTrainingId); }
function getCurrentExercise() {
  const t = getCurrentTraining();
  return t ? t.exercises.find(e => e.id === state.currentExerciseId) : null;
}
function allExerciseNames() {
  const s = new Set();
  for (const t of state.trainings) for (const e of t.exercises) s.add(e.name);
  return [...s].sort();
}
function getPreviousSetsForExercise(name, excludeTrainingId) {
  const list = [...state.trainings]
    .filter(t => t.id !== excludeTrainingId && t.exercises.some(e => e.name === name))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  for (const t of list) {
    const ex = t.exercises.find(e => e.name === name);
    if (ex && ex.sets.length) return { date: t.date, sets: ex.sets };
  }
  return null;
}

function setText(s) {
  if (s.distance) return `${s.distance} Рј`;
  if (s.weight && s.reps) return `${s.weight} РєРі Г— ${s.reps}`;
  if (s.reps) return `${s.reps} СЂР°Р·`;
  return 'вЂ”';
}
function summarySets(sets) {
  const items = sets.slice(0, 3).map(setText);
  return items.join(', ') + (sets.length > 3 ? 'вЂ¦' : '');
}

// ============ STATS & GROUPING ============
function getWeightDynamics() {
  const sorted = state.trainings
    .filter(t => t.bodyWeight)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const last5 = sorted.slice(-5);
  if (last5.length === 0) return { historyHtml: '<span class="weight-empty">РќРµС‚ РґР°РЅРЅС‹С…</span>', diffHtml: 'вЂ”' };

  const historyHtml = last5
    .map(t => `<span class="weight-point"><span class="weight-point-value">${t.bodyWeight.toFixed(1)}</span><span class="weight-point-date">${formatShortDate(t.date)}</span></span>`)
    .join('<span class="weight-arrow">в†’</span>');

  const diff = last5.length >= 2 ? last5[last5.length - 1].bodyWeight - last5[0].bodyWeight : 0;

  let diffHtml = 'вЂ”';
  if (diff > 0) diffHtml = `<span class="trend-up">в†‘ +${diff.toFixed(1)} РєРі</span>`;
  else if (diff < 0) diffHtml = `<span class="trend-down">в†“ ${Math.abs(diff).toFixed(1)} РєРі</span>`;

  return { historyHtml, diffHtml };
}

function getLatestPR() {
  const maxWeights = {};
  let latestPR = null;

  const sorted = [...state.trainings].sort((a, b) => new Date(a.date) - new Date(b.date));

  for (const t of sorted) {
    for (const ex of t.exercises) {
      let hasPR = false;
      let bestInWorkout = 0;
      for (const s of ex.sets) {
        if (s.weight) {
          if (!maxWeights[ex.name] || s.weight > maxWeights[ex.name]) {
            maxWeights[ex.name] = s.weight;
            hasPR = true;
          }
          if (s.weight > bestInWorkout) bestInWorkout = s.weight;
        }
      }
      if (hasPR) {
        latestPR = { name: ex.name, weight: bestInWorkout, date: t.date };
      }
    }
  }
  return latestPR;
}

function getHeatmap() {
  const d = state.calendarDate;
  const year = d.getFullYear();
  const month = d.getMonth();
  const monthNames = ['РЇРЅРІР°СЂСЊ', 'Р¤РµРІСЂР°Р»СЊ', 'РњР°СЂС‚', 'РђРїСЂРµР»СЊ', 'РњР°Р№', 'РСЋРЅСЊ', 'РСЋР»СЊ', 'РђРІРіСѓСЃС‚', 'РЎРµРЅС‚СЏР±СЂСЊ', 'РћРєС‚СЏР±СЂСЊ', 'РќРѕСЏР±СЂСЊ', 'Р”РµРєР°Р±СЂСЊ'];

  const now = new Date();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;
  const todayDay = now.getDate();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const activeDates = {}; // day -> trainingId
  state.trainings.forEach(t => {
    const [y, m, dd] = t.date.split('-');
    if (parseInt(y) === year && parseInt(m) === month + 1) {
      activeDates[parseInt(dd)] = t.id;
    }
  });

  let html = '<div class="heatmap-grid">';
  const firstDay = new Date(year, month, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  for (let i = 0; i < offset; i++) {
    html += '<div class="heatmap-cell" style="background:transparent"></div>';
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const isActive = activeDates[day];
    const isToday = isCurrentMonth && day === todayDay;
    let cls = 'heatmap-cell';
    if (isActive) cls += ' active';
    if (isToday) cls += ' today';
    const onClick = isActive ? ` onclick="openWorkoutPreview('${isActive}')"` : '';
    html += `<div class="${cls}"${onClick}>${day}</div>`;
  }
  html += '</div>';

  return `
    <div class="heatmap-card" id="calendar-card">
      <div class="calendar-header">
        <div class="calendar-title">${monthNames[month]} ${year}</div>
        <button class="calendar-today-btn" style="visibility:${isCurrentMonth ? 'hidden' : 'visible'}" onclick="goToTodayMonth()">РЎРµРіРѕРґРЅСЏ</button>
      </div>
      <div class="calendar-weekdays">
        <div>РџРЅ</div><div>Р’С‚</div><div>РЎСЂ</div><div>Р§С‚</div><div>РџС‚</div><div>РЎР±</div><div>Р’СЃ</div>
      </div>
      ${html}
    </div>
  `;
}

function goToTodayMonth() {
  state.calendarDate = new Date();
  render();
}

function renderTrainingList(sorted) {
  const grouped = {};
  const monthNames = ['РЇРЅРІР°СЂСЊ', 'Р¤РµРІСЂР°Р»СЊ', 'РњР°СЂС‚', 'РђРїСЂРµР»СЊ', 'РњР°Р№', 'РСЋРЅСЊ', 'РСЋР»СЊ', 'РђРІРіСѓСЃС‚', 'РЎРµРЅС‚СЏР±СЂСЊ', 'РћРєС‚СЏР±СЂСЊ', 'РќРѕСЏР±СЂСЊ', 'Р”РµРєР°Р±СЂСЊ'];

  sorted.forEach(t => {
    const d = new Date(t.date + 'T12:00:00');
    const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(t);
  });

  let listHtml = '';
  for (const [month, trainings] of Object.entries(grouped)) {
    listHtml += `<div class="month-header">${month}</div>`;
    listHtml += trainings.map(t => {
      return `
        <div class="swipe-container">
          <button class="delete-action" onclick="event.stopPropagation(); deleteTraining('${t.id}', this.closest('.swipe-container'))">РЈРґР°Р»РёС‚СЊ</button>
          <div class="swipe-content list-item" onclick="handleListItemClick(event, 'openTraining', '${t.id}')">
            <div class="list-item-main">
              <div class="list-item-title">${escapeHtml(t.title)}</div>
              <div class="list-item-sub">${formatShortDate(t.date)}${t.bodyWeight ? ` В· ${t.bodyWeight} РєРі` : ''} В· ${t.exercises.length} СѓРїСЂ.</div>
            </div>
            <div class="chevron">вЂє</div>
          </div>
        </div>
      `;
    }).join('');
  }
  return listHtml;
}

// ============ RENDER ============
function viewAuth() {
  return `
    <style>
      #auth-email:focus, #auth-password:focus { border-color:#2f81f7 !important; background:#1e1e20 !important; }
      html, body { overscroll-behavior: none; }
    </style>
    <div style="position:fixed;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:24px">
      <div style="width:100%;max-width:340px">
        <h1 style="text-align:center;margin-bottom:6px">SKFit</h1>
        <p class="muted" style="text-align:center;margin-bottom:28px">Р’РѕР№РґРёС‚Рµ, С‡С‚РѕР±С‹ СЃРёРЅС…СЂРѕРЅРёР·РёСЂРѕРІР°С‚СЊ С‚СЂРµРЅРёСЂРѕРІРєРё РјРµР¶РґСѓ СѓСЃС‚СЂРѕР№СЃС‚РІР°РјРё</p>
        <label style="display:block;font-size:13px;color:#9a9a9a;margin:0 0 6px 2px">РџРѕС‡С‚Р°</label>
        <input id="auth-email" type="email" inputmode="email" autocapitalize="none" autocomplete="username" placeholder="name@yandex.ru" style="display:block;width:100%;box-sizing:border-box;padding:12px 14px;font-size:16px;color:#f5f5f5;background:#1c1c1e;border:1px solid #333;border-radius:10px;outline:none;margin-bottom:14px">
        <label style="display:block;font-size:13px;color:#9a9a9a;margin:0 0 6px 2px">РџР°СЂРѕР»СЊ</label>
        <input id="auth-password" type="password" autocomplete="current-password" placeholder="вЂўвЂўвЂўвЂўвЂўвЂўвЂўвЂў" style="display:block;width:100%;box-sizing:border-box;padding:12px 14px;font-size:16px;color:#f5f5f5;background:#1c1c1e;border:1px solid #333;border-radius:10px;outline:none">
        <button class="primary" style="width:100%;display:block;margin-top:20px;margin-bottom:0" onclick="signIn()">Р’РѕР№С‚Рё</button>
        <button class="secondary" style="width:100%;display:block;margin-top:6px;margin-bottom:0" onclick="signUp()">РЎРѕР·РґР°С‚СЊ Р°РєРєР°СѓРЅС‚</button>
      </div>
    </div>
  `;
}

function render() {
  const app = $('#app');
  if (!authReady) { app.innerHTML = '<p class="muted" style="padding:24px">Р—Р°РіСЂСѓР·РєР°вЂ¦</p>'; return; }
  if (!currentUser) { document.body.style.overflow = 'hidden'; app.innerHTML = viewAuth(); return; }
  document.body.style.overflow = '';
  if (state.view === 'home') app.innerHTML = viewHome();
  else if (state.view === 'all') app.innerHTML = viewAllTrainings();
  else if (state.view === 'training') app.innerHTML = viewTraining();
  else if (state.view === 'exercise') app.innerHTML = viewExercise();
  else if (state.view === 'progress') app.innerHTML = viewProgress();
  renderModal();
  renderTimer();
}

function viewHome() {
  const weightDyn = getWeightDynamics();
  const heatmap = getHeatmap();
  const pr = getLatestPR();

  const sorted = [...state.trainings].sort((a, b) => new Date(b.date) - new Date(a.date));
  const recentHtml = renderTrainingList(sorted.slice(0, 3));

  const prHtml = pr 
    ? `<div class="pr-name">${escapeHtml(pr.name)}</div>
       <div class="stat-value">${pr.weight} РєРі</div>
       <div class="pr-date">${formatShortDate(pr.date)}</div>`
    : `<div class="stat-value">вЂ”</div><div class="stat-label">РќРµС‚ РґР°РЅРЅС‹С…</div>`;

  return `
    <header class="header">
      <div style="width:40px"></div>
      <h1>SKFit</h1>
      <div class="header-actions">
        <button class="icon-btn" onclick="showProgress()" aria-label="РџСЂРѕРіСЂРµСЃСЃ">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V13M10 20V6M16 20V10M2 20h20"/></svg>
        </button>
        <button class="icon-btn" onclick="openSettings()" aria-label="РќР°СЃС‚СЂРѕР№РєРё">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7h5M14 7h7M3 17h9M18 17h3"/><circle cx="10" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>
        </button>
      </div>
    </header>
    <main class="content">
      
      <!-- Р”РђРЁР‘РћР Р” -->
      <div class="stats-grid">
        <div class="stat-card stat-card-count" onclick="openAllTrainings()">
          <div class="stat-value">${state.trainings.length}</div>
          <div class="stat-label">РўСЂРµРЅРёСЂРѕРІРѕРє</div>
        </div>
        <div class="stat-card">
          ${prHtml}
        </div>

        <!-- Р”РёРЅР°РјРёРєР° РІРµСЃР° -->
        <div class="stat-card stat-card-full weight-card">
          <div class="stat-label weight-label">Р”РёРЅР°РјРёРєР° РІРµСЃР°</div>
          <div class="weight-history">${weightDyn.historyHtml}</div>
          <div class="weight-diff">${weightDyn.diffHtml}</div>
        </div>
      </div>

      <!-- РљРђР›Р•РќР”РђР Р¬ -->
      ${heatmap}

      <!-- РџРћРЎР›Р•Р”РќРР• РўР Р•РќРР РћР’РљР -->
      <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:8px;">
         <h2 class="section-title" style="margin:0;">РџРѕСЃР»РµРґРЅРёРµ С‚СЂРµРЅРёСЂРѕРІРєРё</h2>
         <span style="color:var(--accent); font-size:14px; cursor:pointer;" onclick="openAllTrainings()">Р’СЃРµ ></span>
      </div>
      ${sorted.length === 0 ? '<p class="muted">РќРµС‚ С‚СЂРµРЅРёСЂРѕРІРѕРє</p>' : recentHtml}

    </main>
    <button class="fab" onclick="openAddTraining()">+</button>
  `;
}

function viewAllTrainings() {
  const sorted = [...state.trainings].sort((a, b) => new Date(b.date) - new Date(a.date));
  return `
    <header class="header">
      <button class="icon-btn" onclick="goHome()">вЂ№</button>
      <h1>Р’СЃРµ С‚СЂРµРЅРёСЂРѕРІРєРё</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      ${sorted.length === 0 ? '<p class="muted">РќРµС‚ С‚СЂРµРЅРёСЂРѕРІРѕРє</p>' : renderTrainingList(sorted)}
    </main>
  `;
}

function viewTraining() {
  const t = getCurrentTraining();
  if (!t) { state.view = 'home'; return viewHome(); }
  return `
    <header class="header">
      <button class="icon-btn" onclick="backToHomeOrAll()">вЂ№</button>
      <h1>${escapeHtml(t.title)}</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      <div class="info-card">
        <div class="info-row">
          <span>Р”Р°С‚Р°</span>
          <input type="date" value="${t.date}" onchange="updateTrainingDate('${t.id}', this.value)">
        </div>
        <div class="info-row">
          <span>Р’РµСЃ С‚РµР»Р°</span>
          <input type="number" step="0.1" inputmode="decimal" value="${t.bodyWeight || ''}" placeholder="РєРі" onchange="updateTrainingWeight('${t.id}', this.value)">
        </div>
        <div class="info-row">
          <span>РќР°Р·РІР°РЅРёРµ</span>
          <input type="text" value="${escapeHtml(t.title)}" onchange="updateTrainingTitle('${t.id}', this.value)">
        </div>
      </div>
      <h2 class="section-title">РЈРїСЂР°Р¶РЅРµРЅРёСЏ</h2>
      ${t.exercises.length === 0 ? '<p class="muted">РќРµС‚ СѓРїСЂР°Р¶РЅРµРЅРёР№. Р”РѕР±Р°РІСЊ РїРµСЂРІРѕРµ!</p>' : t.exercises.map(e => `
        <div class="swipe-container">
          <button class="delete-action" onclick="event.stopPropagation(); deleteExercise('${e.id}', this.closest('.swipe-container'))">РЈРґР°Р»РёС‚СЊ</button>
          <div class="swipe-content list-item" onclick="handleListItemClick(event, 'openExercise', '${e.id}')">
            <div class="list-item-main">
              <div class="list-item-title">${escapeHtml(e.name)}</div>
              <div class="list-item-sub">${e.sets.length ? summarySets(e.sets) : 'РЅРµС‚ РїРѕРґС…РѕРґРѕРІ'}</div>
            </div>
            <div class="chevron">вЂє</div>
          </div>
        </div>
      `).join('')}
      <button class="secondary" onclick="openAddExercise()">+ Р”РѕР±Р°РІРёС‚СЊ СѓРїСЂР°Р¶РЅРµРЅРёРµ</button>
    </main>
  `;
}

function viewExercise() {
  const t = getCurrentTraining();
  const e = getCurrentExercise();
  if (!t || !e) { state.view = 'home'; return viewHome(); }
  const prev = getPreviousSetsForExercise(e.name);
  return `
    <header class="header">
      <button class="icon-btn" onclick="backToTraining()">вЂ№</button>
      <h1>${escapeHtml(e.name)}</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      ${prev && prev.date !== t.date ? `
        <div class="info-card">
          <div class="info-row"><span>РџСЂРѕС€Р»С‹Р№ СЂР°Р· В· ${formatDate(prev.date)}</span></div>
          <div class="info-row" style="font-size:13px;color:var(--fg-2)">${prev.sets.map(setText).join(' В· ')}</div>
        </div>
      ` : ''}
      <h2 class="section-title">РџРѕРґС…РѕРґС‹</h2>
      ${e.sets.length === 0 ? '<p class="muted">РќРµС‚ РїРѕРґС…РѕРґРѕРІ</p>' : e.sets.map((s, i) => `
        <div class="swipe-container">
          <button class="delete-action" onclick="event.stopPropagation(); deleteSet('${s.id}', this.closest('.swipe-container'))">РЈРґР°Р»РёС‚СЊ</button>
          <div class="swipe-content list-item" onclick="handleListItemClick(event, 'editSet', '${s.id}')">
            <div class="set-index">${i + 1}</div>
            <div class="list-item-main">
              <div class="list-item-title">${setText(s)}</div>
              ${s.notes ? `<div class="list-item-sub">${escapeHtml(s.notes)}</div>` : ''}
            </div>
          </div>
        </div>
      `).join('')}
      <button class="secondary" onclick="openAddSet()">+ Р”РѕР±Р°РІРёС‚СЊ РїРѕРґС…РѕРґ</button>
    </main>
  `;
}

function viewProgress() {
  const names = allExerciseNames();
  if (names.length === 0) {
    return `
      <header class="header">
        <button class="icon-btn" onclick="goHome()">вЂ№</button>
        <h1>РџСЂРѕРіСЂРµСЃСЃ</h1>
        <div style="width:40px"></div>
      </header>
      <main class="content"><p class="muted">РќРµС‚ РґР°РЅРЅС‹С…</p></main>
    `;
  }
  const selected = state.progressExercise && names.includes(state.progressExercise)
    ? state.progressExercise : names[0];
  const points = progressPoints(selected);
  const sortedHistory = [...points].reverse();
  return `
    <header class="header">
      <button class="icon-btn" onclick="goHome()">вЂ№</button>
      <h1>РџСЂРѕРіСЂРµСЃСЃ</h1>
      <div style="width:40px"></div>
    </header>
    <main class="content">
      <select class="select" onchange="state.progressExercise = this.value; render();">
        ${names.map(n => `<option ${n === selected ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
      </select>
      ${points.length < 2 ? '<p class="muted">РќРµРґРѕСЃС‚Р°С‚РѕС‡РЅРѕ РґР°РЅРЅС‹С… РґР»СЏ РіСЂР°С„РёРєР°</p>' : renderChart(points)}
      <h2 class="section-title">РСЃС‚РѕСЂРёСЏ (РјР°РєСЃ. РІРµСЃ)</h2>
      ${sortedHistory.map(p => `
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title">${p.maxWeight} РєРі</div>
            <div class="list-item-sub">${formatDate(p.date)}</div>
          </div>
        </div>
      `).join('')}
    </main>
  `;
}

function progressPoints(name) {
  const pts = [];
  for (const t of state.trainings) {
    const ex = t.exercises.find(e => e.name === name);
    if (!ex) continue;
    const weights = ex.sets.map(s => s.weight || 0).filter(w => w > 0);
    if (!weights.length) continue;
    pts.push({ date: t.date, maxWeight: Math.max(...weights) });
  }
  return pts.sort((a, b) => new Date(a.date) - new Date(b.date));
}

function renderChart(points) {
  const W = 320, H = 180, pad = 34;
  const xs = points.map(p => new Date(p.date + 'T12:00:00').getTime());
  const ys = points.map(p => p.maxWeight);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const px = x => pad + ((x - minX) / rangeX) * (W - 2 * pad);
  const py = y => H - pad - ((y - minY) / rangeY) * (H - 2 * pad);
  const d = points.map((p, i) => {
    const x = px(new Date(p.date + 'T12:00:00').getTime());
    const y = py(p.maxWeight);
    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
  }).join(' ');
  const dots = points.map(p =>
    `<circle cx="${px(new Date(p.date + 'T12:00:00').getTime())}" cy="${py(p.maxWeight)}" r="3.5" fill="#0a84ff"/>`
  ).join('');
  return `
    <svg viewBox="0 0 ${W} ${H}" class="chart">
      <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="#444"/>
      <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${H - pad}" stroke="#444"/>
      <path d="${d}" stroke="#0a84ff" stroke-width="2" fill="none"/>
      ${dots}
      <text x="${pad}" y="${pad - 8}" fill="#aaa" font-size="10">${maxY} РєРі</text>
      <text x="${pad}" y="${H - pad + 14}" fill="#aaa" font-size="10">${minY} РєРі</text>
    </svg>
  `;
}

// ============ NAV ============
function goHome() {
  state.view = 'home'; state.currentTrainingId = null; state.currentExerciseId = null; render();
}
function openAllTrainings() {
  state.view = 'all'; render();
}
function openTraining(id) {
  state.currentTrainingId = id; state.view = 'training'; render();
}
function openExercise(id) {
  state.currentExerciseId = id; state.view = 'exercise'; render();
}
function backToTraining() {
  state.view = 'training'; state.currentExerciseId = null; render();
}
function backToHomeOrAll() {
  state.currentTrainingId = null; state.currentExerciseId = null;
  state.view = 'home';
  render();
}
function showProgress() {
  state.view = 'progress'; render();
}

// ============ GESTURES (РЎР’РђР™РџР«) ============
let touchStartX = 0;
let touchStartY = 0;
let activeSwipeElement = null;
let isEdgeSwipe = false;
let isCalendarSwipe = false;
let suppressClickUntil = 0;

function initGestures() {
  let dragStarted = false, dragBase = 0;
  document.addEventListener('touchstart', e => {
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    
    isCalendarSwipe = !!e.target.closest('#calendar-card');
    isEdgeSwipe = touch.clientX < 30;

    activeSwipeElement = e.target.closest('.swipe-content');
    if (activeSwipeElement) {
      document.querySelectorAll('.swipe-content.swiped').forEach(el => {
        if (el !== activeSwipeElement) el.classList.remove('swiped');
      });
      dragBase = activeSwipeElement.classList.contains('swiped') ? -80 : 0;
    }
  }, { passive: true });

  document.addEventListener('touchmove', e => {
    if (!activeSwipeElement) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    if (!dragStarted) {
      // Р±РµСЂС‘Рј СЃС‚СЂРѕРєСѓ РІ РїРµСЂРµС‚Р°СЃРєРёРІР°РЅРёРµ С‚РѕР»СЊРєРѕ РїСЂРё СЏРІРЅРѕРј РіРѕСЂРёР·РѕРЅС‚Р°Р»СЊРЅРѕРј Р¶РµСЃС‚Рµ
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        dragStarted = true;
        activeSwipeElement.classList.add('dragging');
      }
    }
    if (dragStarted) {
      e.preventDefault();
      let x = dragBase + dx;
      if (x > 0) x = x * 0.3;                      // СЃРѕРїСЂРѕС‚РёРІР»РµРЅРёРµ РїСЂРё РїРѕРїС‹С‚РєРµ СѓРІРµСЃС‚Рё РІРїСЂР°РІРѕ
      if (x < -80) x = -80 + (x + 80) * 0.3;       // СЃРѕРїСЂРѕС‚РёРІР»РµРЅРёРµ РґР°Р»СЊС€Рµ РїРѕР»РЅРѕРіРѕ РѕС‚РєСЂС‹С‚РёСЏ
      activeSwipeElement.style.transform = `translateX(${x}px)`;
    }
  }, { passive: false });

  document.addEventListener('touchend', e => {
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = Math.abs(touch.clientY - touchStartY);

    if (isCalendarSwipe && Math.abs(deltaX) > 40 && deltaY < 40) {
      const d = new Date(state.calendarDate);
      if (deltaX < -40) d.setMonth(d.getMonth() + 1);
      else if (deltaX > 40) d.setMonth(d.getMonth() - 1);
      state.calendarDate = d;
      render();
      isCalendarSwipe = false;
      return;
    }

    if (isEdgeSwipe && deltaX > 60 && deltaY < 60) {
      handleSwipeBack();
    }

    if (dragStarted && activeSwipeElement) {
      const el = activeSwipeElement;
      el.classList.remove('dragging');
      el.style.transform = '';
      const totalX = dragBase + deltaX;
      if (totalX < -40) el.classList.add('swiped');
      else el.classList.remove('swiped');
      suppressClickUntil = Date.now() + 400; // С‚Р°Рї РїРѕСЃР»Рµ РїРµСЂРµС‚Р°СЃРєРёРІР°РЅРёСЏ РЅРµ РѕС‚РєСЂС‹РІР°РµС‚ СЃС‚СЂРѕРєСѓ
    } else if (activeSwipeElement && deltaY < 60) {
      // Р±С‹СЃС‚СЂС‹Р№ С„Р»РёРє Р±РµР· РїРµСЂРµС‚Р°СЃРєРёРІР°РЅРёСЏ вЂ” РїСЂРµР¶РЅРµРµ РїРѕСЂРѕРіРѕРІРѕРµ РїРѕРІРµРґРµРЅРёРµ
      if (deltaX < -40) activeSwipeElement.classList.add('swiped');
      else if (deltaX > 40) activeSwipeElement.classList.remove('swiped');
    }

    isEdgeSwipe = false;
    activeSwipeElement = null;
    dragStarted = false;
  }, { passive: true });
}

function handleSwipeBack() {
  if (state.modal) {
    closeModal();
  } else if (state.view === 'exercise') {
    backToTraining();
  } else if (state.view === 'training') {
    backToHomeOrAll();
  } else if (state.view === 'progress' || state.view === 'all') {
    goHome();
  }
}

function handleListItemClick(ev, action, id) {
  if (Date.now() < suppressClickUntil) return;
  const content = ev.currentTarget;
  if (content.classList.contains('swiped')) {
    content.classList.remove('swiped');
    return;
  }
  if (action === 'openTraining') openTraining(id);
  else if (action === 'openExercise') openExercise(id);
  else if (action === 'editSet') editSet(id);
}

// ============ WORKOUT PREVIEW (РР— РљРђР›Р•РќР”РђР РЇ) ============
function openWorkoutPreview(id) {
  const t = state.trainings.find(x => x.id === id);
  if (!t) return;
  
  const exercisesList = t.exercises.map(e => `<li>${escapeHtml(e.name)} (${e.sets.length} РїРѕРґС….)</li>`).join('');

  const content = `
    <div onclick="closeModal(); openTraining('${t.id}');" style="cursor:pointer;">
      <h2>${escapeHtml(t.title)}</h2>
      <p class="muted">${formatDate(t.date)} ${t.bodyWeight ? `В· Р’РµСЃ: ${t.bodyWeight} РєРі` : ''}</p>
      <div class="info-card" style="margin-top:16px;">
        <div class="info-row" style="display:block;">
          <ul style="margin:0; padding-left:20px; color:var(--fg);">
            ${exercisesList || '<li>РќРµС‚ СѓРїСЂР°Р¶РЅРµРЅРёР№</li>'}
          </ul>
        </div>
      </div>
      <p style="text-align:center; color:var(--accent); margin-top:24px; font-weight:600;">РќР°Р¶РјРёС‚Рµ, С‡С‚РѕР±С‹ РѕС‚РєСЂС‹С‚СЊ РїРѕР»РЅРѕСЃС‚СЊСЋ вЂє</p>
    </div>
  `;
  openModal(content);
}

// ============ MODAL ============
function renderModal() {
  let el = $('#modal-root');
  if (!el) { el = document.createElement('div'); el.id = 'modal-root'; document.body.appendChild(el); }
  if (!state.modal) { el.innerHTML = ''; el.classList.remove('open'); return; }
  el.innerHTML = `<div class="modal-backdrop" onclick="closeModal()"></div><div class="modal-sheet">${state.modal}</div>`;
  el.classList.add('open');
}
function openModal(content) { state.modal = content; renderModal(); }
function closeModal() { state.modal = null; renderModal(); }

// Р“СЂСѓРїРїРёСЂРѕРІРєР° С‚РёРїРѕРІ С‚СЂРµРЅРёСЂРѕРІРѕРє РїРѕ РїРµСЂРІРѕР№ (РіР»Р°РІРЅРѕР№) РіСЂСѓРїРїРµ РјС‹С€С†
function groupTemplatesByMuscle() {
  const groups = {};
  const order = [];
  for (const title of Object.keys(TEMPLATES_BY_TITLE)) {
    const group = title.split(' - ')[0].trim();
    if (!groups[group]) { groups[group] = []; order.push(group); }
    groups[group].push(title);
  }
  let html = '';
  for (const g of order) {
    html += `<optgroup label="${escapeHtml(g)}">`;
    html += groups[g].map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
    html += `</optgroup>`;
  }
  return html;
}

function openAddTraining() {
  const today = new Date().toISOString().slice(0, 10);
  const templateOptions = groupTemplatesByMuscle();
  
  openModal(`
    <h2>РќРѕРІР°СЏ С‚СЂРµРЅРёСЂРѕРІРєР°</h2>
    <form onsubmit="handleAddTraining(event)">
      <label>Р’С‹Р±РµСЂРёС‚Рµ С€Р°Р±Р»РѕРЅ (РёР»Рё РІРІРµРґРёС‚Рµ СЃРІРѕР№)</label>
      <select name="title" id="training-template-select" class="select" required>
        <option value="" disabled selected>Р’С‹Р±РµСЂРёС‚Рµ С‚РёРї...</option>
        ${templateOptions}
        <option value="custom">Р”СЂСѓРіРѕРµ...</option>
      </select>
      <input name="customTitle" id="custom-title-input" type="text" placeholder="РЎРІРѕРµ РЅР°Р·РІР°РЅРёРµ" style="display:none; margin-bottom:16px;">
      <label>Р”Р°С‚Р°</label>
      <input name="date" type="date" value="${today}" required>
      <label>Р’РµСЃ С‚РµР»Р° (РєРі)</label>
      <input name="bodyWeight" type="number" step="0.1" inputmode="decimal" placeholder="РЅРµРѕР±СЏР·Р°С‚РµР»СЊРЅРѕ">
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">РћС‚РјРµРЅР°</button>
        <button type="submit" class="primary">РЎРѕР·РґР°С‚СЊ</button>
      </div>
    </form>
  `);
  setTimeout(() => {
    const sel = $('#training-template-select');
    sel.addEventListener('change', (e) => {
      const input = $('#custom-title-input');
      if (e.target.value === 'custom') {
        input.style.display = 'block'; input.value = ''; input.required = true; input.focus();
      } else {
        input.style.display = 'none'; input.value = ''; input.required = false;
      }
    });
  }, 100);
}

function handleAddTraining(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  let title = fd.get('title');
  if (title === 'custom') title = fd.get('customTitle').trim();
  title = formatTitle(title);
  if (!title) return;

  const newTraining = {
    id: uid(), title: title, date: fd.get('date'),
    bodyWeight: parseFloat(fd.get('bodyWeight')) || null, exercises: []
  };

  state.trainings.push(newTraining);
  persist(); closeModal();

  state.currentTrainingId = newTraining.id;
  state.view = 'training'; render();
  setTimeout(() => openAddExercise(), 300);
}

function deleteTraining(id, el) {
  if (!confirm('РЈРґР°Р»РёС‚СЊ С‚СЂРµРЅРёСЂРѕРІРєСѓ?')) return;
  animateRemove(el, () => {
    state.trainings = state.trainings.filter(t => t.id !== id);
    persist();
    if (state.trainings.length === 0 || state.currentTrainingId === id) goHome();
    else render();
  });
}
function updateTrainingDate(id, v) { const t = state.trainings.find(t => t.id === id); if (t) { t.date = v; persist(); render(); } }
function updateTrainingWeight(id, v) { const t = state.trainings.find(t => t.id === id); if (t) { t.bodyWeight = parseFloat(v) || null; persist(); render(); } }
function updateTrainingTitle(id, v) {
  const t = state.trainings.find(x => x.id === id);
  const formatted = formatTitle(v);
  if (t && formatted) { t.title = formatted; persist(); render(); }
}

// РЎРІРѕРё СѓРїСЂР°Р¶РЅРµРЅРёСЏ, РґРѕР±Р°РІР»РµРЅРЅС‹Рµ РІСЂСѓС‡РЅСѓСЋ РІ С‚СЂРµРЅРёСЂРѕРІРєР°С… СЌС‚РѕРіРѕ Р¶Рµ С‚РёРїР°.
// РР·РІРµСЃС‚РЅС‹РјРё СЃС‡РёС‚Р°СЋС‚СЃСЏ СѓРїСЂР°Р¶РЅРµРЅРёСЏ РёР· РіСЂСѓРїРї СЃР»РѕРІР°СЂСЏ РїР»СЋСЃ СѓРЅРёРІРµСЂСЃР°Р»СЊРЅС‹Рµ (РљР°СЂРґРёРѕ)
function getCustomExercisesForTitle(title) {
  const t = formatTitle(title);
  const known = new Set();
  for (const part of t.split(' - ')) {
    const list = exercisesByGroup[part.trim()];
    if (list) for (const n of list) known.add(n);
  }
  for (const list of Object.values(universalExercises)) {
    for (const n of list) known.add(n);
  }
  const current = new Set(getCurrentTraining().exercises.map(e => e.name));
  const custom = new Set();
  for (const tr of state.trainings) {
    if (formatTitle(tr.title) !== t) continue;
    for (const ex of tr.exercises) {
      if (!known.has(ex.name) && !current.has(ex.name)) custom.add(ex.name);
    }
  }
  return [...custom].sort();
}

// РЎРїРёСЃРѕРє РёРјС‘РЅ СѓРїСЂР°Р¶РЅРµРЅРёР№ С‚РµРєСѓС‰РµРіРѕ РѕРєРЅР° РґРѕР±Р°РІР»РµРЅРёСЏ вЂ”
// СЃС‚СЂРѕРєРё-РєРЅРѕРїРєРё РѕР±СЂР°С‰Р°СЋС‚СЃСЏ Рє РЅРµРјСѓ РїРѕ РёРЅРґРµРєСЃСѓ, С‡С‚РѕР±С‹ РЅРµ РїРѕРґСЃС‚Р°РІР»СЏС‚СЊ
// РЅР°Р·РІР°РЅРёСЏ РїСЂСЏРјРѕ РІ Р°С‚СЂРёР±СѓС‚С‹ onclick
let exPickerNames = [];

function buildExGroupRows(label, names, currentExNames) {
  const available = names.filter(n => !currentExNames.includes(n));
  if (!available.length) return '';
  let html = `<div class="ex-group-title">${escapeHtml(label)}</div>`;
  for (const n of available) {
    const idx = exPickerNames.push(n) - 1;
    const hint = exerciseMedia[n] ? '<span class="ex-option-hint">в“</span>' : '';
    html += `<div class="ex-option" oncontextmenu="return false"
      ontouchstart="startExPreview(event, this, ${idx})" ontouchend="endExPreview()" ontouchcancel="endExPreview()"
      onmousedown="startExPreview(event, this, ${idx})" onmouseup="endExPreview()" onmouseleave="endExPreview()"
      onclick="exOptionClick(${idx})"><span>${escapeHtml(n)}</span>${hint}</div>`;
  }
  return html;
}

function openAddExercise() {
  const t = getCurrentTraining();
  const currentExNames = t.exercises.map(e => e.name);
  exPickerNames = [];
  exPreviewOpen = false;
  let recommendedRowsHTML = '';

  const customExercises = getCustomExercisesForTitle(t.title);
  if (customExercises.length) recommendedRowsHTML += buildExGroupRows('РЎРІРѕРё', customExercises, currentExNames);

  for (const g of t.title.split(' - ')) {
    const exercises = exercisesByGroup[g.trim()];
    if (!exercises) continue;
    recommendedRowsHTML += buildExGroupRows(g.trim(), exercises, currentExNames);
  }

  for (const [g, exercises] of Object.entries(universalExercises)) {
    recommendedRowsHTML += buildExGroupRows(g, exercises, currentExNames);
  }

  const allNames = allExerciseNames().filter(n => !currentExNames.includes(n));
  openModal(`
    <h2>Р”РѕР±Р°РІРёС‚СЊ СѓРїСЂР°Р¶РЅРµРЅРёРµ</h2>
    ${recommendedRowsHTML ? `
      <div class="ex-group-title">Р РµРєРѕРјРµРЅРґРѕРІР°РЅРЅС‹Рµ РґР»СЏ В«${escapeHtml(t.title)}В»</div>
      <div class="ex-picker">${recommendedRowsHTML}</div>
      <p class="ex-picker-hint">РўР°Рї вЂ” РґРѕР±Р°РІРёС‚СЊ В· РґРѕР»РіРёР№ С‚Р°Рї вЂ” РєР°Рє РґРµР»Р°С‚СЊ</p>
    ` : ''}
    <form onsubmit="handleAddExercise(event)">
      <label>Р’РІРµРґРёС‚Рµ РІСЂСѓС‡РЅСѓСЋ:</label>
      <input name="name" required placeholder="РќР°Р·РІР°РЅРёРµ СѓРїСЂР°Р¶РЅРµРЅРёСЏ" list="ex-sugg">
      <datalist id="ex-sugg">${allNames.map(n => `<option>${escapeHtml(n)}</option>`).join('')}</datalist>
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">РћС‚РјРµРЅР°</button>
        <button type="submit" class="primary">Р”РѕР±Р°РІРёС‚СЊ РІСЂСѓС‡РЅСѓСЋ</button>
      </div>
    </form>
  `);
  // РђРІС‚РѕС„РѕРєСѓСЃ РЅР° РїРѕР»Рµ РІРІРѕРґР° С‚РѕР»СЊРєРѕ РµСЃР»Рё СЃРїРёСЃРѕРє СЂРµРєРѕРјРµРЅРґРѕРІР°РЅРЅС‹С… РїСѓСЃС‚,
  // РёРЅР°С‡Рµ РєР»Р°РІРёР°С‚СѓСЂР° Р·Р°РєСЂРѕРµС‚ СЃРѕР±РѕР№ СЃРїРёСЃРѕРє СѓРїСЂР°Р¶РЅРµРЅРёР№
  if (!recommendedRowsHTML) setTimeout(() => $('input[name=name]')?.focus(), 100);
}

// ============ РџР Р•Р’Р¬Р® РЈРџР РђР–РќР•РќРРЇ (РґРѕР»РіРёР№ С‚Р°Рї) ============
let exPressTimer = null;
let exPreviewOpen = false;

function cancelExPress() { if (exPressTimer) { clearTimeout(exPressTimer); exPressTimer = null; } }

function startExPreview(ev, row, idx) {
  cancelExPress();
  exPressTimer = setTimeout(() => {
    exPressTimer = null;
    showExPreview(row, exPickerNames[idx]);
  }, 500);
}
function endExPreview() { cancelExPress(); }

function exOptionClick(idx) {
  // РўР°Рї СЃСЂР°Р·Сѓ РїРѕСЃР»Рµ РґРѕР»РіРѕРіРѕ РЅР°Р¶Р°С‚РёСЏ РЅРµ РґРѕР»Р¶РµРЅ РґРѕР±Р°РІР»СЏС‚СЊ СѓРїСЂР°Р¶РЅРµРЅРёРµ
  if (exPreviewOpen) return;
  quickAddExercise(exPickerNames[idx]);
}

function closeExPreview() {
  const sheet = document.querySelector('.modal-sheet');
  if (!sheet) return;
  const p = sheet.querySelector('#ex-preview'); if (p) p.remove();
  const s = sheet.querySelector('.ex-preview-scrim'); if (s) s.remove();
  exPreviewOpen = false;
}

function showExPreview(row, name) {
  const sheet = document.querySelector('.modal-sheet');
  if (!sheet) return;
  closeExPreview();
  exPreviewOpen = true;

  const media = exerciseMedia[name];
  const imgUrl = media ? 'assets/exercises/' + media.img + '.gif' : null;

  const popup = document.createElement('div');
  popup.id = 'ex-preview';
  const nameIdx = exPickerNames.indexOf(name);
  popup.innerHTML = `
    <div class="ex-preview-head">
      <div class="ex-preview-title">${escapeHtml(name)}</div>
      <button class="ex-preview-close" onclick="closeExPreview()">вњ•</button>
    </div>
    ${imgUrl ? `<img class="ex-preview-img" src="${imgUrl}" alt="" onerror="this.style.display='none'">` : ''}
    <p class="ex-preview-desc">${escapeHtml(getExerciseDesc(name))}</p>
    <div class="ex-preview-actions">
      <button class="ex-preview-add" onclick="quickAddExercise(exPickerNames[${nameIdx}])">Р”РѕР±Р°РІРёС‚СЊ</button>
      <button class="ex-preview-cancel" onclick="closeExPreview()">Р—Р°РєСЂС‹С‚СЊ</button>
    </div>`;

  const scrim = document.createElement('div');
  scrim.className = 'ex-preview-scrim';
  scrim.onclick = closeExPreview;

  sheet.appendChild(scrim);
  sheet.appendChild(popup);
  scrim.style.height = sheet.scrollHeight + 'px';

  const sRect = sheet.getBoundingClientRect();
  const rRect = row.getBoundingClientRect();
  const rowTop = rRect.top - sRect.top + sheet.scrollTop;

  popup.style.width = (sRect.width - 32) + 'px';
  popup.style.left = '16px';
  let top = rowTop + rRect.height + 8;
  if (top + popup.offsetHeight > sheet.scrollHeight - 4) top = rowTop - popup.offsetHeight - 8;
  if (top < sheet.scrollTop + 8) top = sheet.scrollTop + 8;
  popup.style.top = top + 'px';
}
function quickAddExercise(name) {
  const newExercise = { id: uid(), name: name, sets: [] };
  getCurrentTraining().exercises.push(newExercise);
  persist(); exPreviewOpen = false; closeModal(); 
  state.currentExerciseId = newExercise.id; state.view = 'exercise'; render();
  setTimeout(() => openAddSet(), 300);
}
function handleAddExercise(ev) {
  ev.preventDefault(); const fd = new FormData(ev.target); const name = fd.get('name').trim(); if (!name) return;
  quickAddExercise(name);
}
function deleteExercise(id, el) {
  if (!confirm('РЈРґР°Р»РёС‚СЊ СѓРїСЂР°Р¶РЅРµРЅРёРµ?')) return;
  animateRemove(el, () => {
    const t = getCurrentTraining(); if (t) t.exercises = t.exercises.filter(e => e.id !== id);
    persist(); backToTraining();
  });
}

function getLastSetOfCurrentExercise() {
  const e = getCurrentExercise();
  return e && e.sets.length ? e.sets[e.sets.length - 1] : null;
}

function openAddSet(existing) {
  const e = getCurrentExercise();
  const t = getCurrentTraining();
  const prev = getPreviousSetsForExercise(e.name, t.id);
  const s = existing || {};
  const isRunning = e.name === 'Р‘РµРі';
  const firstPrev = prev && prev.sets.length ? prev.sets[0] : null;
  const lastSet = existing ? null : getLastSetOfCurrentExercise();
  const base = existing || lastSet || firstPrev || {};
  const weightVal = base.weight != null ? base.weight : '';
  const repsVal = base.reps != null ? base.reps : '';
  const distanceVal = base.distance != null ? base.distance : '';
  openModal(`
    <h2>${existing ? 'РР·РјРµРЅРёС‚СЊ РїРѕРґС…РѕРґ' : 'РќРѕРІС‹Р№ РїРѕРґС…РѕРґ'}</h2>
    ${prev ? `<p class="muted">РџСЂРѕС€Р»С‹Р№ СЂР°Р· (${formatShortDate(prev.date)}): ${prev.sets.map(setText).join(', ')}</p>` : ''}
    <form onsubmit="handleSet(event, '${existing ? existing.id : ''}')">
      ${isRunning ? `
        <label>Р”РёСЃС‚Р°РЅС†РёСЏ (Рј)</label>
        <input name="distance" type="number" step="50" inputmode="numeric" value="${distanceVal}">
      ` : `
        <label>Р’РµСЃ (РєРі)</label>
        <input name="weight" type="number" step="0.25" inputmode="decimal" value="${weightVal}">
        <div style="display:flex; gap:6px; margin:10px 0 14px;">
          <button type="button" onclick="bump(this,1.25)" style="flex:1; padding:8px 0; border:none; border-radius:8px; background:var(--bg-3); color:var(--fg); font-size:13px;">+1,25</button>
          <button type="button" onclick="bump(this,2.5)" style="flex:1; padding:8px 0; border:none; border-radius:8px; background:var(--bg-3); color:var(--fg); font-size:13px;">+2,5</button>
          <button type="button" onclick="bump(this,5)" style="flex:1; padding:8px 0; border:none; border-radius:8px; background:var(--bg-3); color:var(--fg); font-size:13px;">+5</button>
        </div>
        <label>РџРѕРІС‚РѕСЂРµРЅРёСЏ</label>
        <input name="reps" type="number" inputmode="numeric" value="${repsVal}">
      `}
      <label>Р—Р°РјРµС‚РєР°</label>
      <input name="notes" type="text" value="${escapeHtml(s.notes || '')}" placeholder="РЅРµРѕР±СЏР·Р°С‚РµР»СЊРЅРѕ">
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">РћС‚РјРµРЅР°</button>
        <button type="submit" class="primary">РЎРѕС…СЂР°РЅРёС‚СЊ</button>
      </div>
    </form>
  `);
  setTimeout(() => $(isRunning ? 'input[name=distance]' : 'input[name=weight]')?.focus(), 100);
}

function bump(btn, delta) {
  const input = btn.closest('form').querySelector('input[name=weight]');
  if (!input) return;
  const v = parseFloat(input.value) || 0;
  input.value = Math.round((v + delta) * 100) / 100;
}

function handleSet(ev, editId) {
  ev.preventDefault(); const fd = new FormData(ev.target); const e = getCurrentExercise();
  const data = { weight: parseFloat(fd.get('weight')) || null, reps: parseInt(fd.get('reps')) || null, distance: parseFloat(fd.get('distance')) || null, notes: fd.get('notes').trim() || null };
  if (editId) Object.assign(e.sets.find(s => s.id === editId), data);
  else { e.sets.push({ id: uid(), ...data }); startTimer(180); }
  persist(); closeModal(); render();
}
function editSet(id) { const e = getCurrentExercise(); const s = e.sets.find(x => x.id === id); if (s) openAddSet(s); }
function deleteSet(id, el) {
  animateRemove(el, () => {
    const e = getCurrentExercise();
    if (e) e.sets = e.sets.filter(s => s.id !== id);
    persist(); render();
  });
}

// ============ РўРђР™РњР•Р  (РѕС‚ РґРµРґР»Р°Р№РЅР°, РїРµСЂРµР¶РёРІР°РµС‚ Р±Р»РѕРєРёСЂРѕРІРєСѓ Рё РїРµСЂРµР·Р°РіСЂСѓР·РєСѓ) ============
const TIMER_KEY = 'skfit_timer_v1';

function saveTimerState() {
  try {
    if (state.timer.deadline) {
      localStorage.setItem(TIMER_KEY, JSON.stringify({ deadline: state.timer.deadline, total: state.timer.total }));
    } else {
      localStorage.removeItem(TIMER_KEY);
    }
  } catch (e) {}
}

function getTimerRemaining() {
  if (!state.timer.deadline) return 0;
  return Math.max(0, Math.ceil((state.timer.deadline - Date.now()) / 1000));
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(); osc.connect(ctx.destination); osc.frequency.value = 880; osc.start(); osc.stop(ctx.currentTime + 0.3);
  } catch (_) {}
}

function startTimer(seconds) {
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  state.timer = { deadline: Date.now() + seconds * 1000, total: seconds, intervalId: null };
  saveTimerState();
  startTimerTicker();
  renderTimer();
}

function startTimerTicker() {
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  state.timer.intervalId = setInterval(() => {
    if (getTimerRemaining() <= 0) {
      clearInterval(state.timer.intervalId);
      state.timer.intervalId = null;
      playBeep();
      renderTimer();
    } else {
      renderTimer();
    }
  }, 1000);
}

function stopTimer() {
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  state.timer = { deadline: null, total: 0, intervalId: null };
  saveTimerState();
  renderTimer();
}

function restoreTimer() {
  try {
    const raw = localStorage.getItem(TIMER_KEY);
    if (!raw) return;
    const t = JSON.parse(raw);
    if (t.deadline && t.deadline > Date.now()) {
      state.timer = { deadline: t.deadline, total: t.total, intervalId: null };
      startTimerTicker();
      renderTimer();
    } else {
      localStorage.removeItem(TIMER_KEY);
    }
  } catch (e) {}
}

function renderTimer() {
  let el = $('#timer-overlay'); if (!el) { el = document.createElement('div'); el.id = 'timer-overlay'; document.body.appendChild(el); }
  if (!state.timer.deadline) { el.innerHTML = ''; el.classList.remove('open'); return; }
  const remaining = getTimerRemaining();
  let displayText = ''; let ovalClass = 'timer-oval';
  if (remaining > 0) {
    const m = Math.floor(remaining / 60); const s = remaining % 60;
    displayText = `${m}:${String(s).padStart(2,'0')}`;
  } else { displayText = 'Р Р°Р±РѕС‚Р°РµРј'; ovalClass += ' done'; }
  el.innerHTML = `<div class="${ovalClass}">${displayText}</div><button class="timer-btn-main" onclick="nextSetFromTimer()">РЎР»РµРґСѓСЋС‰РёР№ РїРѕРґС…РѕРґ</button><button class="timer-btn-secondary" onclick="stopTimer()">РџСЂРѕРїСѓСЃС‚РёС‚СЊ РѕС‚РґС‹С…</button>`;
  el.classList.add('open');
}
function nextSetFromTimer() { stopTimer(); openAddSet(); }

// ============ SETTINGS, IMPORT/EXPORT ============
function openSettings() {
  openModal(`
    <h2>РќР°СЃС‚СЂРѕР№РєРё</h2>
    <button class="secondary" onclick="openImportFromText()">РРјРїРѕСЂС‚ РёР· С‚РµРєСЃС‚Р° (РґРЅРµРІРЅРёРє)</button>
    <button class="secondary" onclick="exportData()">Р­РєСЃРїРѕСЂС‚ РІ JSON</button>
    <button class="secondary" onclick="document.getElementById('imp-file').click()">РРјРїРѕСЂС‚ РёР· JSON</button>
    <input id="imp-file" type="file" accept=".json,application/json" style="display:none" onchange="importData(this)">
    <hr style="border:none;border-top:1px solid var(--border);margin:16px 0">
    <p class="muted">Р’СЃРµРіРѕ С‚СЂРµРЅРёСЂРѕРІРѕРє: ${state.trainings.length}</p>
    <p class="muted">РђРєРєР°СѓРЅС‚: ${escapeHtml(currentUser ? currentUser.email : 'вЂ”')}</p>
    <button class="secondary" onclick="signOut()">Р’С‹Р№С‚Рё РёР· Р°РєРєР°СѓРЅС‚Р°</button>
    <button class="secondary danger" onclick="clearAll()">РЈРґР°Р»РёС‚СЊ РІСЃРµ РґР°РЅРЅС‹Рµ</button>
    <div class="modal-actions"><button onclick="closeModal()">Р—Р°РєСЂС‹С‚СЊ</button></div>
  `);
}
function exportData() {
  const blob = new Blob([JSON.stringify({ trainings: state.trainings, version: 1 }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `skfit-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url);
}
function importData(input) {
  const f = input.files[0]; if (!f) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result); if (!data.trainings) throw new Error('РЅРµС‚ РїРѕР»СЏ trainings');
      if (!confirm('Р—Р°РјРµРЅРёС‚СЊ С‚РµРєСѓС‰РёРµ РґР°РЅРЅС‹Рµ?')) return;
      state.trainings = data.trainings; persist(); closeModal(); render();
      alert('РРјРїРѕСЂС‚РёСЂРѕРІР°РЅРѕ С‚СЂРµРЅРёСЂРѕРІРѕРє: ' + state.trainings.length);
    } catch (err) { alert('РћС€РёР±РєР°: ' + err.message); }
  };
  reader.readAsText(f);
}
function clearAll() { if (!confirm('РЈРґР°Р»РёС‚СЊ Р’РЎР• РґР°РЅРЅС‹Рµ? РќРµРѕР±СЂР°С‚РёРјРѕ.')) return; state.trainings = []; persist(); closeModal(); goHome(); }

function openImportFromText() {
  openModal(`
    <h2>РРјРїРѕСЂС‚ РёР· С‚РµРєСЃС‚Р°</h2>
    <p class="muted" style="font-size:13px">Р’СЃС‚Р°РІСЊ СЃРІРѕР№ РґРЅРµРІРЅРёРє РІ С„РѕСЂРјР°С‚Рµ:<br><code style="font-size:11px;color:#aaa">14.10 РІРµСЃ - 86,4<br><br>Р“СЂСѓРґСЊ-Р±РёС†РµРїСЃ<br>Р–РёРј Р»РµР¶Р° 40/60/60/60*8</code></p>
    <form onsubmit="event.preventDefault(); doImportFromText();">
      <textarea id="import-text" style="width:100%;height:200px;background:var(--bg-3);color:var(--fg);border:none;border-radius:10px;padding:12px;font-family:monospace;font-size:13px" placeholder="Р’СЃС‚Р°РІСЊ СЃСЋРґР°..."></textarea>
      <div class="modal-actions">
        <button type="button" onclick="closeModal()">РћС‚РјРµРЅР°</button>
        <button type="submit" class="primary">РРјРїРѕСЂС‚РёСЂРѕРІР°С‚СЊ</button>
      </div>
    </form>
  `);
}
function doImportFromText() {
  const text = $('#import-text').value; const parsed = parseTrainingText(text);
  if (!parsed.length) { alert('РќРµ СѓРґР°Р»РѕСЃСЊ СЂР°СЃРїРѕР·РЅР°С‚СЊ С‚СЂРµРЅРёСЂРѕРІРєРё'); return; }
  if (!confirm(`РќР°Р№РґРµРЅРѕ ${parsed.length} С‚СЂРµРЅРёСЂРѕРІРѕРє. Р”РѕР±Р°РІРёС‚СЊ РёС… Рє С‚РµРєСѓС‰РёРј?`)) return;
  state.trainings.push(...parsed); persist(); closeModal(); render(); alert(`Р”РѕР±Р°РІР»РµРЅРѕ С‚СЂРµРЅРёСЂРѕРІРѕРє: ${parsed.length}`);
}

function parseTrainingText(text) {
  const trainings = []; const lines = text.split('\n').map(l => l.trim()); let i = 0; const year = new Date().getFullYear();
  while (i < lines.length) {
    const line = lines[i]; const m = line.match(/^(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?\s+РІРµСЃ\s*[-вЂ“]\s*([\d,\.]+)/i);
    if (!m) { i++; continue; }
    const [, day, month, yr, wStr] = m;
    const y = yr ? (yr.length === 2 ? 2000 + +yr : +yr) : year;
    const date = `${y}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    const bodyWeight = parseFloat(wStr.replace(',', '.')); i++;
    while (i < lines.length && !lines[i]) i++;
    if (i >= lines.length) break;
    const title = lines[i]; i++;
    const exercises = [];
    while (i < lines.length) {
      const L = lines[i]; if (!L) { i++; continue; }
      if (/^\d{1,2}\.\d{1,2}.*РІРµСЃ\s*[-вЂ“]/i.test(L)) break;
      const ex = parseExerciseLine(L); if (ex) exercises.push(ex); i++;
    }
    trainings.push({ id: uid(), date, bodyWeight, title: formatTitle(title), exercises });
  }
  return trainings;
}

function parseExerciseLine(line) {
  let m = line.match(/^Р‘РµРі\s+([\d\/]+)/i);
  if (m) {
    const dists = m[1].split('/').map(d => parseInt(d)).filter(d => d);
    return { id: uid(), name: 'Р‘РµРі', sets: dists.map(d => ({ id: uid(), weight: null, reps: null, distance: d, notes: null })) };
  }
  m = line.match(/^(.+?)\s+([\d,\.\/]+)\*([\d\/]+)(?:\s+(.+))?$/);
  if (m) {
    const name = m[1].trim(); const weights = m[2].split('/').map(w => parseFloat(w.replace(',', '.'))).filter(w => !isNaN(w)); const reps = m[3].split('/').map(r => parseInt(r)).filter(r => !isNaN(r)); const sets = [];
    if (weights.length === reps.length) { for (let k = 0; k < weights.length; k++) sets.push({ id: uid(), weight: weights[k], reps: reps[k], distance: null, notes: null }); } 
    else if (reps.length === 1) { for (const w of weights) sets.push({ id: uid(), weight: w, reps: reps[0], distance: null, notes: null }); } 
    else { return null; }
    return { id: uid(), name, sets };
  }
  m = line.match(/^(.+?)\s+(\d+)\/(\d+)(?:\s+(.+))?$/);
  if (m) {
    return { id: uid(), name: m[1].trim(), sets: [ { id: uid(), weight: null, reps: parseInt(m[2]), distance: null, notes: null }, { id: uid(), weight: null, reps: parseInt(m[3]), distance: null, notes: null } ] };
  }
  m = line.match(/^(.+?)\s+\/\*\d*$/);
  if (m) return { id: uid(), name: m[1].trim(), sets: [] };
  if (/^[Рђ-РЇР°-СЏРЃС‘A-Za-z0-9\s\-]+$/.test(line) && line.length < 60) return { id: uid(), name: line.trim(), sets: [] };
  return null;
}

// ============ INIT ============
initGestures();
initAuth();
restoreTimer();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (state.timer.deadline) renderTimer();
    if (currentUser) syncFromCloud(); // РїРѕРґС‚СЏРіРёРІР°РµРј РѕР±Р»Р°РєРѕ РїСЂРё РІРѕР·РІСЂР°С‚Рµ РІ РїСЂРёР»РѕР¶РµРЅРёРµ
  }
});
render();
