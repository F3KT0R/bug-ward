export default {
  id: 'felvetel',
  name: 'Betegfelvétel',
  topic: 'Mi az a program?',
  chapter: 1,
  intro: 'Ide érkeznek a gépek. Egyik sem rossz: csak pontosan azt teszik, amit valaki leírt nekik.',
  job: {
    text: 'Pontos, sorba rakott utasításokat írsz, és megtalálod a lyukat bennük. A tesztelők ebből élnek.',
    say: 'Ápolónőként protokollok szerint dolgoztam. Egy programnál is azt nézem először: melyik lépés hiányzik?',
  },
  patients: [
    {
      id: 'vilma', name: 'Vilma', what: 'vízforraló', kind: 'kettle',
      complaint: 'Bekapcsoltak. Felforrtam. Víz nem volt bennem. Senki sem említette a vizet.',
      cured: 'Víz. Aztán gomb. Ebben a sorrendben. Zseniális.',
      card: {
        term: 'program', en: 'program', de: 'das Programm',
        text: 'Utasítások listája. A gép felülről lefelé halad, egyszerre egy lépést végez el, és nem találgat.',
      },
      steps: [
        { t: 'info', say: 'A **program** utasítások listája. A gép felülről lefelé olvassa, és szó szerint veszi. Ha te kihagysz egy lépést, ő is kihagyja.' },
        {
          t: 'pick', say: 'Vilma ezt a programot kapta. Mi fog történni?', lang: 'plain',
          code: '1. Kapcsold be.\n2. Várj 3 percet.\n3. Önts bele vizet.',
          ok: 'Üresen melegszik, utána kap vizet',
          bad: [
            ['Megvárja a vizet, és csak azután melegít', 'Te ezt tennéd. Vilma nem gondolkodik előre, csak a következő sort látja.'],
            ['Nem indul el, mert látja a hibát', 'A gép nem tudja, mi a jó tea. Neki ez három rendes utasítás.'],
          ],
          hint: 'Legyél te Vilma. Csak az első sort látod. Mit csinálsz?',
          why: 'Minden sor jó, csak a sorrend rossz. A gép a sorrendet is szó szerint veszi.',
        },
        {
          t: 'order', say: 'Írd meg Vilma új programját: egy csésze forró víz.', lang: 'plain',
          lines: ['Önts vizet a kannába.', 'Kapcsold be.', 'Várj, amíg felforr.', 'Töltsd a csészébe.'],
          extra: ['Csináld jól.'],
          hint: 'Egy sor nem mond semmi pontosat. Az kimarad.',
          why: 'A „csináld jól” embernek szól. Egy gép nem tudja, mit jelent.',
        },
        {
          t: 'tap', say: 'Vilma teát is főzne. Az egyik sor túl homályos egy gépnek. Bökj rá!', lang: 'plain',
          code: 'Tegyél 1 filtert a csészébe.\nÖntsd rá a vizet.\nVárj egy kicsit.\nVedd ki a filtert.',
          bug: [2], fix: 'Tegyél 1 filtert a csészébe.\nÖntsd rá a vizet.\nVárj 3 percet.\nVedd ki a filtert.',
          hint: 'Melyik sornál kérdezne vissza egy új kolléga: „az mennyi?”',
          why: 'Az „egy kicsit” mindenkinek mást jelent. A „3 perc” mindenkinek ugyanazt, mint egy jó kórlapon.',
        },
      ],
    },
    {
      id: 'gurul', name: 'Gurul', what: 'gyógyszeres kocsi', kind: 'trolley',
      complaint: 'Azt mondták, menjek előre. Mentem. Ott volt a fal. Azt nem mondták, hogy álljak meg.',
      cured: 'Jobbra, jobbra, beadás. Végre valaki, aki nem csak legyint.',
      card: {
        term: 'utasítás', en: 'statement', de: 'die Anweisung',
        text: 'A program egyetlen lépése. JavaScriptben általában egy sor, és pontosvessző zárja.',
        code: 'kocsi.jobbra();\nkocsi.beadas();',
      },
      steps: [
        { t: 'info', say: 'Gurul egyszerre **egy kockát** lép, és csak azt teszi, amit leírsz. A nyilakkal írod a programját, mellette látod, hogyan néz ki ez igazi kódként.' },
        {
          t: 'cart', say: 'Vidd el a gyógyszert az ágyhoz, és add be!',
          maps: [['#####', '#S.B#', '#####']], cmds: ['R', 'L', 'G'], max: 4, sol: ['R', 'R', 'G'],
          hint: 'Számold meg, hány kocka az ágyig. A végén kell a beadás is.',
          why: 'Megérkezni kevés: a beadást is le kellett írni.',
        },
        {
          t: 'cart', say: 'Most van egy sarok. Előbb tervezd meg az utat az ujjaddal!',
          maps: [['#####', '#S.##', '##.B#', '#####']], cmds: ['R', 'L', 'U', 'D', 'G'], max: 5, sol: ['R', 'D', 'R', 'G'],
          hint: 'Jobbra egyet, és onnan nézz körül újra.',
          why: 'Előbb terv, aztán kód. A programozók is így csinálják.',
        },
        {
          t: 'cart', say: 'Két beteg, egy program. Mindkettő kapjon gyógyszert!',
          maps: [['#####', '#SB.#', '###.#', '#.B.#', '#####']], cmds: ['R', 'L', 'U', 'D', 'G'], max: 8, sol: ['R', 'G', 'R', 'D', 'D', 'L', 'G'],
          hint: 'Az első ágynál add be, és csak utána menj tovább.',
          why: 'Hét sor, hét lépés. Ez már igazi program.',
        },
        {
          t: 'pick', say: 'Gurul a falnak ment. Ki hibázott?',
          ok: 'A program: egy lépéssel több volt benne',
          bad: [
            ['Gurul, mert nem figyelt', 'Gurul nem tud figyelni. Pontosan azt tette, ami le volt írva.'],
            ['A fal, rossz helyen van', 'Szép próbálkozás, de a falat nem te írtad. A programot igen.'],
          ],
          hint: 'Ki dönti el, hány lépés van a listában?',
          why: 'Ha furcsa dolog történik, a programot nézzük, nem a gépet szidjuk. És magunkat sem.',
        },
      ],
    },
    {
      id: 'manci', name: 'Manci', what: 'mosógép', kind: 'washer',
      complaint: 'Mosok, mosok, de mit? Üres vagyok. Három napja üresen centrifugázok.',
      cured: 'Szennyes be, mosás, tiszta ruha ki. Így van értelme forogni.',
      card: {
        term: 'bemenet, kimenet', en: 'input, output', de: 'die Eingabe, die Ausgabe',
        text: 'Minden program ugyanúgy épül fel: ami bemegy, ami közben történik, és ami kijön.',
      },
      steps: [
        { t: 'info', say: 'Minden program három részből áll. **Bemenet**: ami bemegy. **Feldolgozás**: ami közben történik. **Kimenet**: ami kijön.' },
        {
          t: 'order', say: 'Rakd sorba Manci napját: bemenet, feldolgozás, kimenet.', lang: 'plain',
          lines: ['szennyes, víz, mosószer', 'forgatás 40 fokon', 'tiszta ruha'],
          extra: ['a mosógép színe'],
          hint: 'Mi kell ahhoz, hogy elkezdje? Az a bemenet.',
          why: 'A gép színe se nem bemenet, se nem kimenet. A mosáshoz nem kell.',
        },
        {
          t: 'pick', say: 'A lázmérőnél mi a **kimenet**?',
          ok: 'A szám a kijelzőn',
          bad: [
            ['A test hője', 'Az a bemenet: ezt kapja meg a lázmérő.'],
            ['A mérés', 'Az a feldolgozás: ami közben történik.'],
          ],
          hint: 'Mit kapsz te a végén, amit beírhatsz a lázlapra?',
          why: 'Hő be, mérés, szám ki.',
        },
        {
          t: 'pick', say: 'És a bankautomatánál mi a **bemenet**?',
          ok: 'Kártya, PIN-kód, összeg',
          bad: [
            ['A pénz, ami kijön', 'Az a kimenet. A bemenet az, amit te adsz neki.'],
            ['Megnézi, van-e elég pénzed', 'Az a feldolgozás, a gép dolga.'],
          ],
          hint: 'Mit adsz te az automatának?',
          why: 'Több bemenet is lehet egyszerre. Egy programnál is.',
        },
        {
          t: 'fill', say: 'Az első igazi JavaScript sorod. A `console.log` a gép szája: kimondja, amit a zárójelbe teszel.',
          code: 'console.log([["Tiszta a ruha!"]]);', extra: ['szennyes', 'mosás'], out: 'Tiszta a ruha!',
          hint: 'A szöveg idézőjelben van. Az idézőjel nélküli szót a gép nem érti.',
          why: 'Ez egy kimenet. Most írtál először valamit, amit egy gép tényleg kimondott.',
        },
      ],
    },
    {
      id: 'pirit', name: 'Tóni', what: 'kenyérpirító', kind: 'toaster',
      complaint: 'A program szerint előbb kidobom a kenyeret, aztán pirítom a levegőt. Én csak végrehajtom.',
      cured: 'Egy bug volt! Végig egy bug volt! Nem is én vagyok béna!',
      card: {
        term: 'programhiba', en: 'bug', de: 'der Fehler',
        text: 'Hiba az utasításokban. Mindenki programjában van. A munka az, hogy nyugodtan megkeresd.',
      },
      steps: [
        { t: 'info', say: 'A programhiba neve **bug** (ejtsd: bag), vagyis bogár. Futtatni egy programot annyi, mint elindítani. Angolul: **run**.' },
        {
          t: 'tap', say: 'Melyik sor van rossz helyen? Bökj rá!', lang: 'plain',
          code: 'Dobd ki a kenyeret.\nEngedd le a kenyeret.\nFűts 2 percig.\nCsengess.',
          bug: [0], fix: 'Engedd le a kenyeret.\nFűts 2 percig.\nDobd ki a kenyeret.\nCsengess.',
          hint: 'Melyik sornál nincs még mit csinálni?',
          why: 'A lépés jó volt, csak túl korán jött. Ez a leggyakoribb bug.',
        },
        {
          t: 'order', say: 'Most igazi kódsorokból. Azt írja ki: Fűtés, Kész, Ding!',
          lines: ['console.log("Fűtés");', 'console.log("Kész");', 'console.log("Ding!");'],
          extra: ['console.log(Ding);'], out: 'Fűtés\nKész\nDing!',
          hint: 'Az egyik sorból hiányzik az idézőjel. Azt hagyd ki.',
          why: 'Fentről lefelé futott, pont mint a teafőzés.',
        },
        {
          t: 'pick', say: 'Mi a legjobb első lépés, ha egy program furcsán viselkedik?',
          ok: 'Megkérdezni: mit vártam, és mi történt helyette?',
          bad: [
            ['Gyorsan átírni öt sort', 'Ha öt dolgot változtatsz egyszerre, nem tudod meg, melyik segített.'],
            ['Törölni mindent, és újrakezdeni', 'A beteget sem cseréled le, ha lázas. Előbb megnézed, mi baja.'],
          ],
          hint: 'Ápolóként is először állapotot veszel fel.',
          why: 'Várt és tényleges eredmény. Ez a két szó a tesztelői szakma fele.',
        },
        {
          t: 'type', say: 'Írd meg te! Tóni köszönjön így: `Jó étvágyat!`',
          start: 'console.log();', want: 'Jó étvágyat!', sample: 'console.log("Jó étvágyat!");',
          hint: 'A zárójelek közé kell a szöveg, idézőjelben.',
          why: 'Ezt már te gépelted, elejétől a végéig.',
        },
      ],
    },
  ],
};
