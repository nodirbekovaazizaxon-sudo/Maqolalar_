# ILM VA OLAM — tayyor sayt

Ilmiy maqolalar portali: fan, texnologiya, tabiat va koinot haqidagi maqolalar.

## Ochish

`index.html` faylini brauzerda ochsangiz kifoya. Yoki lokal server orqali:

```bash
python -m http.server 8000
```

Keyin brauzerda `http://localhost:8000` ni oching.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `index.html` | Bosh sahifa: hero, kategoriyalar, maqolalar ro'yxati, obuna |
| `article.html` | Alohida maqola sahifasi (`article.html?id=1`) |
| `data.js` | Barcha maqolalar va tarjimalar (UZ / RU / EN) — yangi maqola shu yerga qo'shiladi |
| `script.js` | Bosh sahifadagi mantiq: qidiruv, filtr, saralash, sevimlilar, til, rejim |
| `article.js` | Maqola sahifasi mantiqi: mazmun, o'xshash maqolalar, ulashish |
| `style.css` | Sayt stillari (kunduzgi / tungi rejim) |
| `jquery.js` | jQuery 3.7.1 (lokal fayl) |
| `favicon.svg` | Sayt ikonkasi |

## Qo'shilgan imkoniyatlar

- 12 ta to'liq maqola (har kategoriyadan 3 tadan), hammasi 3 tilda (UZ / RU / EN)
- Qidiruv (barcha tillardagi sarlavha va tavsif bo'yicha), kategoriya filtri, saralash (yangi / tez o'qiladigan / A–Z)
- Sevimli maqolalar: yurak tugmasi bilan saqlanadi (`localStorage`), saralash tugmasi va hisoblagich bor
- Kategoriyalarda maqolalar soni, bosh sahifada haqiqiy statistika
- Maqola sahifasida: o'qish jarayoni chizig'i, sevimlilarga qo'shish, havola nusxalash, Telegram orqali ulashish, oldingi/keyingi maqola, o'xshash maqolalar
- Yangiliklarga obuna formasi (tekshiruv va xabarlar bilan)
- Kunduzgi/tungi rejim va tanlangan til brauzerda saqlanadi, sahifa rejim uyg'unligida ochiladi (miltilashsiz)
- Mobil menyu, responsive dizayn, yuqoriga qaytish tugmasi, bildirishnomalar (toast)

## Eslatma

- Papkadagi `KUAF_MiniApp.zip` bu saytga tegishli emas (alohida universitet loyihasi), shuning uchun tayyor paketga kiritilmadi. U `Desktop\maqolalar_backup_original` papkasida saqlangan.
- Rasmlar internetdagi Unsplash manbasidan yuklanadi; internet bo'lmasa muqobil rasm ko'rsatiladi.
- Saytning asl nusxasi `Desktop\maqolalar_backup_original` papkasida saqlangan.
