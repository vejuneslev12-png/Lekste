# Lėkštė 8 – įdiegiama lietuviška maisto planavimo PWA

**Šiame ZIP yra tikra programėlė, jos receptų katalogo atnaujintuvas ir oficialių IKI/Lidl akcijų rinkiklio kodas.** APK čia nėra. Be paskelbimo serveryje nuolat veikiantis savaitinis nuskaitymas negalimas.

## Įdiegimas vieną kartą

1. GitHub paskyroje sukurk PUBLIC repozitoriją, pvz. `lekste`. Jos pagrindinė šaka turi būti `main`.
2. Išskleisk ZIP ir į repozitorijos **šaknį** įkelk failus `index.html`, `app.js`, `style.css`, `catalog_sync.py`, `scraper.py` ir likusius projekto failus. Svarbu išsaugoti paslėpto katalogo `.github/workflows/lekste.yml` vietą. Neįkelk papildomo išorinio aplanko – `index.html` turi gulėti šaknyje.
3. GitHub: **Settings → Pages → Build and deployment → Source = GitHub Actions** (ne `Deploy from a branch`).
4. **Actions → Lėkštė · paskelbti ir atnaujinti → Run workflow → Run workflow** (jeigu dar neįvyko `push` paleidimas). Actions gali reikėti įjungti, jei GitHub apie tai praneša.
5. Atverk **Actions** ir įsitikink, kad darbo `build` visi žingsniai žali. Jei raudona, atverk tą žingsnį ir perskaityk klaidą. Vien žalias paleidimas neįrodo, kad parduotuvės suteikė duomenis.
6. GitHub **Settings → Pages** rasi nuorodą `https://TAVO-PASKYRA.github.io/lekste/`. Android „Chrome“ atidaryk nuorodą, pasirink ⋮ → **Add to Home screen / Install app**.

## Ką veikia

- 7 dienų meniu, virtuvės įrankiai, turimi ingredientai, nuotaika, gaminimo energija, pirkinių sąrašas ir 15 EUR orientacinis biudžetas. Maisto kiekis neribojamas; jokio kalorijų skaitiklio.
- 18 įrašytų receptų veikia ir atsarginės kopijos režimu.
- `catalog_sync.py` per pirmąjį GitHub Actions paleidimą parengia `catalog.json` iš TheMealDB. Jei gaunama ne mažiau 300 patikrintų **skirtingų** receptų, programa paskirsto 100 pusryčių + 100 pietų + 100 vakarienių. Receptai turi originalias nuotraukas, ingredientus ir instrukcijas; dauguma internetinio katalogo instrukcijų yra anglų kalba. Jei šaltinis neprieinamas, nerodomas išgalvotas skaičius.
- `sync_once.py` paleidžia `scraper.py`, kuris ieško oficialių IKI akcijų puslapių/PDF ir Lidl viešų katalogų kortelių, tikrina datas ir kainas. Pirmadieniais GitHub Actions bando atnaujinti `offers.json`, taip pat po kiekvieno `push` ir rankinio `Run workflow`.
- Akcijų ir receptų **duomenys į programėlę patenka per tą patį GitHub Pages puslapį**; nereikia atskiro mokamo API serverio.

## Ribojimai, kuriuos būtina žinoti

- **Gyvas parduotuvių nuskaitymas iš šios kūrimo aplinkos nebuvo patvirtintas.** Parduotuvės gali keisti HTML, skelbti kainą skenuotoje PDF nuotraukoje arba riboti automatinį priėjimą. Tokiais atvejais kainos nėra išgalvojamos, rodoma nuskaitymo būsena. Rinkiklio logika ir sąsaja ištestuotos su modeliavimo duomenimis.
- 15 EUR gali neužtekti visiems 7 dienų mitybos poreikiams; programa rodo faktinę viršytą sumą ir neįkainotus ingredientus.
- Kai kurie vietiniai produktai turi orientacines kainas, bet **nepatvirtintos** kainos aiškiai pažymėtos. Pasibaigusios akcijos automatiškai netaikomos.
- Nėra parduotuvių privačios API integracijos ar Lidl Plus paskyros; skaitomi tik vieši leidiniai. Kortelės sąlygos pateikiamos, jei jas pavyksta nustatyti.
- Atvirojo API raktas `1` skirtas TheMealDB testavimui/asmeniniam naudojimui. Viešam komerciniam produkto platinimui būtina patikrinti TheMealDB licenciją ir teisę naudoti nuotraukas.
- Be GitHub paskelbimo gali atidaryti atskirą `Lekste_8_Telefonui.html`, bet **jis negali pats paleisti savaitinio parserio**.

## Testai

`pip install -r requirements.txt pytest`

`python -m pytest -q tests`

`python test_mobile_e2e.py` (kūrimo aplinkoje reikia Playwright Chromium; sintetiniai API duomenys naudojami tik testui).

Visi vartotojo pasirinkimai saugomi tik tame pačiame naršyklės įrenginyje (`localStorage`).
