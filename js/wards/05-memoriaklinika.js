export default {
  id: 'memoriaklinika',
  name: 'Memóriaklinika',
  topic: 'Változók: felcímkézett dobozok',
  chapter: 5,
  intro: 'Ezek a gépek mindent elfelejtenek. Adj nekik dobozokat, írj rájuk címkét, és emlékezni fognak.',
  job: {
    text: 'Adatokat nevezel el és tartasz számon: árat, darabszámot, nevet. Szinte minden program ezzel kezdődik.',
    say: 'Az osztályon egy rossz címke bajt okoz. A változóknak is olyan nevet adok, amiből látszik, mi van bennük.',
  },
  patients: [
    {
      id: 'margo', name: 'Margó', what: 'mérleg', kind: 'scale',
      complaint: 'Megmértem. Nagyon szépen megmértem. Aztán elfelejtettem, mert nem volt hova tennem.',
      cured: 'Van dobozom! Rá van írva, hogy weight. Azóta egy grammot sem felejtek el.',
      card: {
        term: 'változó', en: 'variable', de: 'die Variable',
        text: 'Felcímkézett doboz a gép memóriájában. A `let` létrehozza, az `=` beletesz valamit.',
        code: 'let weight = 7;\nlet name = "Margó";',
      },
      steps: [
        { t: 'info', say: 'A **változó** felcímkézett doboz. A `let` új dobozt készít, utána jön a címke, az `=` pedig annyit jelent: **tedd bele**. A `weight` súlyt jelent.', code: 'let weight = 7;\nlet name = "Margó";' },
        {
          t: 'pick', say: 'A szám idézőjel nélkül került a dobozba. Mit ír ki a gép?',
          code: 'let weight = 7;\nconsole.log(weight);', ok: '7', runs: true,
          bad: [
            ['weight', 'Az a doboz címkéje. Idézőjel nélkül a gép belenéz a dobozba, és a tartalmát mondja ki.'],
            ['weight = 7', 'Érthető tipp, de a `console.log` csak azt mondja ki, ami a dobozban van.'],
          ],
          hint: 'A gép kinyitja a dobozt, vagy a címkét olvassa fel?',
          why: 'A doboz neve a kódban marad, a tartalma jön ki.',
        },
        {
          t: 'fill', say: 'Készíts dobozt a névnek (`name` = név), és tedd bele Margót.',
          code: '[[let]] name = [["Margó"]];\nconsole.log(name);', extra: ['box', 'Margó'], out: 'Margó',
          hint: 'Melyik szó készít dobozt? És a szöveg kap idézőjelet.',
          why: 'Szöveg idézőjelben, szám idézőjel nélkül. Ez a szabály mindenhol elkísér.',
        },
        {
          t: 'tap', say: 'A gép azt mondja, nem ismeri a `Rozi` nevet. Melyik sor a hibás?',
          code: 'let weight = 7;\nlet name = Rozi;\nconsole.log(name);',
          bug: [1], fix: 'let weight = 7;\nlet name = "Rozi";\nconsole.log(name);', out: 'Rozi',
          hint: 'Melyik sorban áll egy szöveg úgy, mintha egy doboz neve lenne?',
          why: 'Idézőjel nélkül a gép `Rozi` nevű dobozt keres. Idézőjellel ez már egyszerűen szöveg.',
        },
        {
          t: 'type', say: 'Tedd a `food` (étel) dobozba azt, hogy `alma`. Csak az idézőjelek közé kell írnod.',
          start: 'let food = "";\nconsole.log(food);', want: 'alma', sample: 'let food = "alma";\nconsole.log(food);',
          must: [['let\\s+food\\s*=\\s*["\'`]alma', 'Az alma a `food` dobozba kerüljön, ne csak a `console.log` zárójelébe.']],
          hint: 'Az első sorban, a két idézőjel közé.',
          why: 'Megtöltötted a dobozt, és a gép a tartalmát mondta ki.',
        },
      ],
    },
    {
      id: 'szidi', name: 'Szidi', what: 'számológép', kind: 'calculator',
      complaint: 'Kérdezték, mennyi a milk. Azt feleltem: milk. Mindenki nagyon csalódott volt.',
      cured: 'Most már belenézek a dobozba, mielőtt számolok. Forradalmi módszer.',
      card: {
        term: 'műveleti jel', en: 'operator', de: 'der Operator',
        text: 'Számolni a `+ - * /` jelekkel lehet. A `*` a szorzás, a `/` az osztás. A dobozok helyén a tartalmukkal számol a gép.',
        code: 'let total = milk * feeds;',
      },
      steps: [
        { t: 'info', say: 'Dobozokkal számolni is lehet. A `*` a **szorzás** jele. A gép a címke helyére a doboz tartalmát képzeli. `milk` = tej, `feeds` = etetések száma.', code: 'let milk = 100;\nlet feeds = 5;\nconsole.log(milk * feeds);' },
        {
          t: 'pick', say: 'Figyeld az idézőjelet! Mit ír ki a gép?',
          code: 'let milk = 100;\nconsole.log("milk");', ok: 'milk', runs: true,
          bad: [
            ['100', 'Az idézőjel nélküli `milk` adna 100-at. Idézőjelben ez csak egy négybetűs szöveg.'],
            ['"milk"', 'Az idézőjel a kódnak szól: jelzi, hogy szöveg jön. A kiírásban már nem látszik.'],
          ],
          hint: 'Idézőjelben a gép nem keres dobozt.',
          why: 'Idézőjellel: maga a szó. Idézőjel nélkül: a doboz tartalma.',
        },
        {
          t: 'pick', say: 'Most számolj a gép helyett. Mi jelenik meg?',
          code: 'let milk = 90;\nlet feeds = 4;\nlet total = milk * feeds;\nconsole.log(total);', ok: '360', runs: true,
          bad: [
            ['milk * feeds', 'A gép nem a képletet tárolja: kiszámolja, és az eredményt teszi a `total` dobozba.'],
            ['94', 'Az az összeadás lenne. A `*` szoroz.'],
          ],
          hint: '`total` = összesen. Mi kerül bele a harmadik sorban?',
          why: 'Előbb számolt, aztán az eredményt tette el.',
        },
        {
          t: 'fill', say: 'Egy dobozban 20 gézlap van (`pads`), és 3 dobozod van (`boxes`). Írd ki, hány lap ez.',
          code: 'let pads = 20;\nlet boxes = 3;\nconsole.log([[pads]] [[*]] boxes);', extra: ['+', '"pads"'], out: '60',
          hint: 'Háromszor húsz. Melyik jel ez, és kell-e idézőjel?',
          why: 'Ha holnap 5 doboz lesz, csak egy számot írsz át. A számolás marad.',
        },
        {
          t: 'type', say: 'Napi 8 pelenka (`diapers`), 7 napra (`days`). Fejezd be az utolsó sort, hogy a heti mennyiséget írja ki.',
          start: 'let diapers = 8;\nlet days = 7;\nconsole.log();', want: '56', sample: 'let diapers = 8;\nlet days = 7;\nconsole.log(diapers * days);',
          must: [['diapers\\s*\\*\\s*days|days\\s*\\*\\s*diapers', 'Ne fejben számolj: a két dobozt szorozd össze a zárójelben.']],
          hint: 'A zárójelbe: egyik doboz, szorzásjel, másik doboz.',
          why: 'A fejszámolást átadtad a gépnek. Erre való.',
        },
      ],
    },
    {
      id: 'tivadar', name: 'Tivadar', what: 'telefon', kind: 'telephone',
      complaint: 'Öthöz hozzáadtam egyet. Ötvenegy lett. A számlámat azóta senki sem meri megnézni.',
      cured: 'A szám szám, a szöveg szöveg. Az ötöm plusz egy újra hat.',
      card: {
        term: 'szöveg, összefűzés', en: 'string', de: 'die Zeichenkette',
        text: 'Az idézőjeles szöveg angolul string (ejtsd: sztring). Szöveggel a `+` nem összead, hanem egymás mellé ragaszt.',
        code: '"Jó " + "reggelt"\n"5" + 1',
      },
      steps: [
        { t: 'info', say: 'Szövegek között a `+` **összeragaszt**. Szóközt magától nem tesz közéjük: azt neked kell az idézőjelen belülre írnod.', code: 'let name = "Vera";\nconsole.log("Szia, " + name);' },
        {
          t: 'fill', say: 'Tivadar köszönjön: `Halló, Anna!` A `name` jelentése név.',
          code: 'let name = "Anna";\nconsole.log("Halló, " [[+]] [[name]] + "!");', extra: ['*', '"name"'], out: 'Halló, Anna!',
          hint: 'Ragasztójel, majd a doboz. Idézőjel nélkül.',
          why: 'Három darabból egy mondat lett: szöveg, doboz tartalma, felkiáltójel.',
        },
        {
          t: 'pick', say: 'A híres csapda. Az `5` itt idézőjelben van. Mit ír ki a gép?',
          code: 'console.log("5" + 1);', ok: '51', runs: true,
          bad: [
            ['6', 'Fejben ez hat. De a `"5"` szöveg, ezért a gép mellé ragasztja az 1-et.'],
            ['Hibát jelez', 'Sokan ezt várnák. A gép viszont szó nélkül szöveget csinál az 1-ből is, és ragaszt.'],
          ],
          hint: 'Mit csinál a `+`, ha az egyik oldalán szöveg áll?',
          why: 'Nincs hibaüzenet, csak rossz eredmény. Ezért érdemes erre a csapdára emlékezni.',
        },
        {
          t: 'tap', say: 'A számlának 15-nek kellene lennie (`bill` = számla), de 105 lett. Melyik sor a hibás?',
          code: 'let bill = "10";\nlet fee = 5;\nconsole.log(bill + fee);',
          bug: [0], fix: 'let bill = 10;\nlet fee = 5;\nconsole.log(bill + fee);', out: '15',
          hint: '`fee` = díj. Melyik szám van szövegnek álcázva?',
          why: 'A hiba az első sorban volt, pedig a harmadiknál látszott. Ez gyakori.',
        },
        {
          t: 'type', say: 'Írja ki: `Hívás: Anna` (`caller` = a hívó). A kettőspont utáni szóköz már az idézőjelben van.',
          start: 'let caller = "Anna";\nconsole.log("Hívás: ");', want: 'Hívás: Anna', sample: 'let caller = "Anna";\nconsole.log("Hívás: " + caller);',
          must: [['\\+\\s*caller', 'A nevet a `caller` dobozból vedd ki: ragaszd a szöveg után.']],
          hint: 'A záró idézőjel után: ragasztójel, majd a doboz neve.',
          why: 'Ha más hív, csak a doboz tartalma változik. A mondat marad.',
        },
      ],
    },
    {
      id: 'viktor', name: 'Viktor', what: 'ébresztőóra', kind: 'alarm',
      complaint: 'Megnyomta a szundit. Én meg ugyanakkor szóltam megint. Meg megint. Meg megint.',
      cured: 'Szundi: az óra plusz egy. Végre haladunk az idővel.',
      card: {
        term: 'állandó', en: 'constant', de: 'die Konstante',
        text: 'A `const` doboz le van ragasztva: amit egyszer beletettél, nem cserélhető. A `let` doboz tartalma változhat.',
        code: 'const name = "Viktor";\nlet hour = 6;\nhour = hour + 1;',
      },
      steps: [
        { t: 'info', say: 'A `let` doboz tartalma cserélhető, ilyenkor már nem írsz elé `let`-et. Az `hour = hour + 1` jelentése: vedd ki az órát, adj hozzá egyet, és **tedd vissza**. `hour` = óra.', code: 'let hour = 6;\nhour = hour + 1;' },
        {
          t: 'trace', say: 'Kövesd a dobozt sorról sorra. Mi van az `hour` dobozban?',
          code: 'let hour = 6;\nhour = hour + 1;\nhour = hour + 2;', watch: 'hour', at: [0, 1, 2],
          hint: 'Először a jobb oldalt számold ki a régi tartalommal.',
          why: 'Az `=` nem egyenlet. Utasítás: számold ki jobb oldalt, és tedd a bal oldali dobozba.',
        },
        {
          t: 'trace', say: 'Most a szundik száma (`snooze` = szundi). Figyelj, az egyik sor nem adja hozzá, hanem felülírja.',
          code: 'let snooze = 1;\nsnooze = snooze + 1;\nsnooze = 5;\nsnooze = snooze - 1;', watch: 'snooze', at: [0, 1, 2, 3],
          hint: 'Ha jobb oldalt csak egy szám áll, a régi tartalom elvész.',
          why: 'A doboz mindig csak a legutolsó értéket őrzi. A régit elfelejti.',
        },
        {
          t: 'tap', say: 'A gép megáll: egy leragasztott dobozt próbál átírni. Bökj arra a sorra, ahol a ragasztás fölösleges!',
          code: 'const name = "Viktor";\nconst hour = 6;\nhour = hour + 1;\nconsole.log(hour);',
          bug: [1], fix: 'const name = "Viktor";\nlet hour = 6;\nhour = hour + 1;\nconsole.log(hour);', out: '7',
          hint: 'Melyik doboznak kell később változnia?',
          why: 'A hibaüzenet a 3. sornál jön, de a döntés a 2. sorban született. A `name` maradhat `const`.',
        },
        {
          t: 'type', say: 'Szundi! Az üres sorba írd be, hogy a `minute` (perc) legyen 5-tel több.',
          start: 'let minute = 30;\n\nconsole.log(minute);', want: '35', sample: 'let minute = 30;\nminute = minute + 5;\nconsole.log(minute);',
          must: [['minute\\s*=\\s*minute\\s*\\+\\s*5|minute\\s*\\+=\\s*5', 'A régi értékhez adj hozzá 5-öt, ne írd be kézzel az eredményt.']],
          hint: 'Ugyanaz a minta, mint az óránál: doboz = doboz + szám.',
          why: 'Ezzel a sorral számol a programok fele: pontot, darabot, percet.',
        },
      ],
    },
  ],
};
