export default {
  id: 'kartonozo',
  name: 'Kartonozó',
  topic: 'Fájlok, szerkesztő, böngésző',
  chapter: 2,
  intro: 'Itt derül ki, hol lakik egy program. Fájlokban, mappákban, és néha ott, ahol senki sem keresi.',
  job: {
    text: 'Rendben tartod egy projekt fájljait, jól nevezed el őket, mented és ellenőrzöd a munkádat. Minden fejlesztő és tesztelő ezzel kezdi a napját.',
    say: 'A kórlapoknál megtanultam: ami rossz helyre vagy rossz név alá kerül, az olyan, mintha nem is lenne.',
  },
  patients: [
    {
      id: 'ivan', name: 'Iván', what: 'iratszekrény', kind: 'cabinet',
      complaint: 'Tele vagyok papírral. Három „új dokumentum” és két „végleges” van bennem. Melyik az igazi?',
      cured: 'Egy projekt, egy mappa. Végre nem a zoknis fiókban keresem a weboldalt.',
      card: {
        term: 'fájl és mappa', en: 'file, folder', de: 'die Datei, der Ordner',
        text: 'A fájl egy elmentett dolog, saját névvel. A mappa fájlokat és más mappákat tart együtt. Egy projekt, egy mappa.',
      },
      steps: [
        { t: 'info', say: 'A **fájl** (angolul file, ejtsd: fájl) egy elmentett dolog: kép, szöveg vagy programkód. A **mappa** (folder) a fájlok fiókja. Mappába másik mappát is tehetsz.' },
        {
          t: 'pick', say: 'Egy weboldalt kezdesz, három fájllal. Hová tedd őket?',
          ok: 'Egy saját mappába, mindhármat együtt',
          bad: [
            ['Mind az asztalra, ott szem előtt vannak', 'Az első héten működik. Aztán jön a második projekt, és összekeverednek.'],
            ['Típus szerint: a képet a Képek mappába, a többit máshová', 'Otthon ez rendnek látszik. A program viszont a saját mappája körül keresi a fájljait.'],
          ],
          hint: 'Egy beteg leletei is egy dossziéban vannak, nem papírfajta szerint szétosztva.',
          why: 'Ami összetartozik, az egy mappában lakik. Így egyben másolhatod, küldheted és megtalálod.',
        },
        {
          t: 'order', say: 'Kívülről befelé: projektmappa, benne a képek mappája, abban egy fotó.', lang: 'plain',
          lines: ['mappa: receptoldal', 'mappa: images (képek)', 'fájl: leves.jpg'],
          extra: ['mappa: leves.jpg'],
          hint: 'A fotó nem mappa. Semmit sem lehet beletenni.',
          why: 'Ezt hívják útvonalnak: receptoldal, azon belül images, azon belül leves.jpg.',
        },
        {
          t: 'fill', say: 'Az útvonalat perjellel írjuk: `mappa/fájl`. Az oldal az `images` mappában keresi a `leves.jpg` képet. Egészítsd ki!', lang: 'plain',
          code: '[[images]]/[[leves.jpg]]', extra: ['receptek', 'leves'],
          hint: 'Elöl a mappa neve, a perjel után a fájl teljes neve, a végével együtt.',
          why: 'A perjel azt jelenti: „ezen belül”. Ezt az írásmódot minden weboldalon látni fogod.',
        },
        {
          t: 'tap', say: 'Ez a projektmappa tartalma. Egy sor nem ide való. Bökj rá!', lang: 'plain',
          code: 'index.html\nstyle.css\nadoBevallas2026.pdf\nscript.js',
          bug: [2], fix: 'index.html\nstyle.css\nscript.js',
          hint: 'Melyiknek nincs semmi köze egy weboldalhoz?',
          why: 'A rendes projektmappában csak a projekt van. Aki később megnyitja, hálás lesz. Akkor is, ha az te vagy.',
        },
      ],
    },
    {
      id: 'erika', name: 'Erika', what: 'írógép', kind: 'typewriter',
      complaint: 'Átírtam az egész mondatot, a böngésző mégis a régit mutatja. Megbolondultam?',
      cured: 'Ctrl+S, aztán F5. Nem bolondultam meg, csak nem mentettem.',
      card: {
        term: 'szerkesztő és böngésző', en: 'editor, browser', de: 'der Editor, der Browser',
        text: 'A szerkesztőben írod a kódot, a böngészőben látod az eredményt. Mentés: Ctrl+S. Frissítés: F5.',
        code: 'Ctrl+S\nF5',
      },
      steps: [
        { t: 'info', say: 'A **szerkesztőben** (editor) írod a kódot, ilyen a VS Code (ejtsd: ví-esz kód). A **böngésző** (browser, ejtsd: brauzer) megmutatja, mi lett belőle, ilyen a Chrome.' },
        {
          t: 'pick', say: 'Átírtad a szöveget a VS Code-ban, de nem mentettél. A böngészőben F5-öt nyomsz. Mit látsz?',
          ok: 'A régi szöveget',
          bad: [
            ['Az új szöveget, hiszen már begépeltem', 'Te látod a szerkesztőben. A böngésző viszont a lemezre mentett fájlt olvassa.'],
            ['Egy hibaüzenetet a mentetlen fájlról', 'A böngésző nem is tud róla, hogy gépeltél valamit. Szó nélkül a régit mutatja.'],
          ],
          hint: 'A böngésző nem a szerkesztő ablakát nézi, hanem a fájlt. Mi van most a fájlban?',
          why: 'Mentés nélkül a fájl a régi. A VS Code a fül melletti pöttyel jelzi, hogy még nem mentettél.',
        },
        {
          t: 'order', say: 'Rakd sorba a fejlesztő körforgását: `Ctrl+S` a mentés, `F5` a frissítés (refresh).', lang: 'plain',
          lines: ['Átírod a kódot a VS Code-ban.', 'Mentesz: Ctrl+S.', 'Átváltasz a böngészőre.', 'Frissítesz: F5.'],
          extra: ['Újraindítod a gépet.'],
          hint: 'A böngésző csak azt tudja újraolvasni, ami már el van mentve.',
          why: 'Írás, mentés, frissítés, ellenőrzés. Naponta százszor, és egy idő után a kezed magától csinálja.',
        },
        {
          t: 'tap', say: 'Valaki azt panaszolja, hogy nem változik az oldal. Melyik lépése rossz? Bökj rá!', lang: 'plain',
          code: 'Átírom a kódot.\nBezárom a fület mentés nélkül.\nÚjra megnyitom az oldalt.\nMegnézem.',
          bug: [1], fix: 'Átírom a kódot.\nMentek: Ctrl+S.\nFrissítek: F5.\nMegnézem.',
          hint: 'Keresd azt a sort, ahol a mentésnek kellene lennie.',
          why: 'A fül bezárása nem ment semmit. A változás a szerkesztőben ragadt.',
        },
        {
          t: 'type', say: 'Gépeld be, amit Erika új változata kiír: `Mentve!` Használd a `console.log`-ot.',
          start: 'console.log();', want: 'Mentve!', sample: 'console.log("Mentve!");',
          hint: 'A szöveg idézőjelben megy a zárójelek közé, a felkiáltójellel együtt.',
          why: 'Igazi gépen most jönne a Ctrl+S. Érdemes a reflexeid közé venni.',
        },
      ],
    },
    {
      id: 'pufi', name: 'Pufi', what: 'nyomtató', kind: 'printer',
      complaint: 'Azt mondták, ez egy weboldal. A vége .txt volt. Kinyomtattam nyolc oldal kacsacsőrt.',
      cured: '.html a váz, .css a ruha, .js a mozgás. A .pdf meg hozzám jön.',
      card: {
        term: 'kiterjesztés', en: 'extension', de: 'die Dateiendung',
        text: 'A fájlnév vége a pont után. Ebből tudja a gép, mivel nyissa meg: .html, .css, .js, .pdf.',
      },
      steps: [
        { t: 'info', say: 'A **kiterjesztés** (extension, ejtsd: iksztensön) a pont utáni rész. `.html`: a weboldal váza. `.css`: a külseje. `.js`: a működése. `.pdf`: kész, olvasható dokumentum.' },
        {
          t: 'fill', say: 'Nevezd el a három fájlt: az oldal váza, a külseje és a működése.', lang: 'plain',
          code: 'index.[[html]]\nstyle.[[css]]\nscript.[[js]]', extra: ['pdf', 'txt'],
          hint: 'Váz, ruha, mozgás. Ebben a sorrendben.',
          why: 'Ezzel a hármassal a legtöbb weboldalon találkozol. Az `index` a kezdőlap szokásos neve.',
        },
        { t: 'info', say: 'A Windows alapból **elrejti** a kiterjesztéseket. Kapcsold be: a Fájlkezelőben Nézet, Megjelenítés, Fájlnévkiterjesztések. Egyszer kell, és onnantól látod az igazi neveket.' },
        {
          t: 'pick', say: 'Rejtett kiterjesztésekkel ezt látod: `index.html`. Mi lehet a fájl igazi neve?',
          ok: 'index.html.txt, és valójában szövegfájl',
          bad: [
            ['Pontosan index.html, hiszen azt látom', 'Ha a végét elrejti a gép, a látható `.html` csak a név része. Az igazi vég mögötte van.'],
            ['index, kiterjesztés nélkül', 'Akkor nem látnál `.html`-t sem. Az a név része, és valami el van rejtve utána.'],
          ],
          hint: 'Ha a gép az utolsó végződést mindig elrejti, te mégis látsz egyet, akkor hány volt?',
          why: 'Klasszikus kezdő csapda: a fájl jónak látszik, a böngésző mégis sima szövegként mutatja.',
        },
        {
          t: 'tap', say: 'Az egyik fájlnak rossz a vége. Bökj rá!', lang: 'plain',
          code: 'váz:      index.html\nkülső:    style.html\nműködés:  script.js\nnyugta:   szamla.pdf',
          bug: [1], fix: 'váz:      index.html\nkülső:    style.css\nműködés:  script.js\nnyugta:   szamla.pdf',
          hint: 'Nézd meg soronként, illik-e a vég a szerephez.',
          why: 'A külsőt `.css` fájl adja. A kiterjesztés átírása nem alakítja át a tartalmat, csak a gépet vezeti félre.',
        },
      ],
    },
    {
      id: 'flora', name: 'Flóra', what: 'fényképezőgép', kind: 'camera',
      complaint: 'A képem neve „Nyári Fotó (2) végleges.JPG”. Az oldal azt állítja, ilyen nincs.',
      cured: 'nyari-foto.jpg. Rövid, beszédes, és azonnal megtalálták.',
      card: {
        term: 'fájlnév', en: 'filename', de: 'der Dateiname',
        text: 'Kisbetű, szóköz és ékezet nélkül, beszédes névvel. A kódban betűre pontosan egyeznie kell.',
        code: 'nyari-foto.jpg',
      },
      steps: [
        { t: 'info', say: 'Weboldalon a fájlnév szabálya: csupa **kisbetű**, **nincs szóköz** (helyette kötőjel), **nincs ékezet**, és a névből derüljön ki, mi van benne.' },
        {
          t: 'pick', say: 'Melyik a legjobb név a nagymama almás pitéjének fotójára?',
          ok: 'almas-pite.jpg',
          bad: [
            ['Almás Pite.jpg', 'Embernek szép. A szóköz, az ékezet és a nagybetű viszont a weben mind gondot okozhat.'],
            ['IMG_4821.jpg', 'A telefon adta. Egy hónap múlva te sem tudod, mi van rajta.'],
          ],
          hint: 'Négy szabály: kisbetű, szóköz nélkül, ékezet nélkül, beszédes.',
          why: 'Ránézésre tudod, mi ez, és a gép sem akad el rajta.',
        },
        {
          t: 'tap', say: 'Két név sérti a szabályt. Bökj rájuk!', lang: 'plain',
          code: 'rolunk.html\nKapcsolat.html\nstyle.css\nkutya foto.jpg',
          bug: [1, 3], fix: 'rolunk.html\nkapcsolat.html\nstyle.css\nkutya-foto.jpg',
          hint: 'Keress nagybetűt és szóközt.',
          why: 'A saját géped gyakran elnézi a nagybetűt, a webszerver sokszor nem. Ezért marad minden kicsi.',
        },
        {
          t: 'pick', say: 'A fájl neve `macska.jpg`, a kódban ez áll: `macska.png`. Mi történik?',
          ok: 'A kép nem jelenik meg: ilyen nevű fájl nincs',
          bad: [
            ['A gép rájön, hogy a macskás képre gondoltál', 'Te rájönnél. A gép betűre pontosan keres, és nem találgat.'],
            ['Megjelenik, mert a pont előtti rész egyezik', 'A kiterjesztés is a név része. Egy eltérő betű már másik fájl.'],
          ],
          hint: 'Olvasd össze a két nevet betűről betűre.',
          why: 'Angolul ez a „file not found”, vagyis nincs ilyen fájl. Először mindig a nevet ellenőrizd.',
        },
        {
          t: 'fill', say: 'A fájl neve `teli-kert.jpg`, a képek az `images` mappában vannak. Írd le pontosan az útvonalat!', lang: 'plain',
          code: '[[images]]/[[teli-kert.jpg]]', extra: ['Images', 'téli-kert.jpg', 'teli kert.jpg'],
          hint: 'Betűre pontosan: figyelj a nagybetűre, az ékezetre és a kötőjelre.',
          why: 'Egyetlen ékezet vagy nagybetű elég ahhoz, hogy a kép eltűnjön az oldalról.',
        },
      ],
    },
  ],
};
