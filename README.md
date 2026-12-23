<p align="center">
  <img src="docs/banner.png" alt="e-Broker, nový vzhled: neoficiální moderní rozhraní pro Fio e-Broker" width="100%">
</p>

<h1 align="center">e-Broker – nový vzhled</h1>

<p align="center">
  Neoficiální rozšíření pro Chrome, které dává <a href="https://ebroker.fio.cz">Fio e-Brokeru</a> moderní rozhraní.<br>
  Data i pokyny zůstávají u Fio. Rozšíření mění jen to, jak stránka vypadá.
</p>

<p align="center">
  <a href="https://github.com/moodixmarket/fio/releases/latest/download/fio-ebroker-novy-vzhled.zip"><b>⬇ Stáhnout rozšíření (zip)</b></a>
  &nbsp;·&nbsp;
  <a href="#instalace">Instalace</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/moodixmarket/fio/issues/new/choose">Nahlásit chybu</a>
</p>

<p align="center">
  <a href="https://github.com/moodixmarket/fio/releases/latest"><img alt="Poslední verze" src="https://img.shields.io/github/v/release/moodixmarket/fio?label=verze&color=9CC12B"></a>
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-00458A">
  <img alt="Žádná oprávnění" src="https://img.shields.io/badge/opr%C3%A1vn%C4%9Bn%C3%AD-%C5%BE%C3%A1dn%C3%A1-00458A">
  <a href="LICENSE"><img alt="Licence MIT" src="https://img.shields.io/badge/licence-MIT-00458A"></a>
</p>

> [!IMPORTANT]
> **Experimentální verze.** Projekt není spojený s Fio bankou a není jí schválený. Za správnost zobrazených údajů ani za škody vzniklé používáním neručíme; používáte ho na vlastní odpovědnost.
> Na zkoušení použijte [demo účet e-Brokeru](https://www.fio.cz/akcie-investice/e-broker/demo-e-broker). Tlačítko **Původní** vlevo dole kdykoli vrátí původní vzhled.

## Jak to vypadá

Snímky jsou ze zkušebních stránek se smyšlenými daty. Zobrazí se ve světlém nebo tmavém režimu podle toho, jaký máte nastavený na GitHubu.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/prehled-dark.png">
  <img src="docs/screenshots/prehled-light.png" alt="Přehled: hodnota účtu, změna za období, mapa rozložení a tabulka pozic">
</picture>

| Detail titulu | Výkonnost |
| :-: | :-: |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/detail-dark.png"><img src="docs/screenshots/detail-light.png" alt="Detail titulu s grafem kurzu a klíčovými údaji"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/vykonnost-dark.png"><img src="docs/screenshots/vykonnost-light.png" alt="Výkonnost: zisk, změna za období a graf vývoje portfolia"></picture> |
| **Pokyn v panelu** | **Peníze** |
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/pokyn-dark.png"><img src="docs/screenshots/pokyn-light.png" alt="Formulář pokynu Fio ve vysouvacím panelu"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/penize-dark.png"><img src="docs/screenshots/penize-light.png" alt="Peníze: zůstatky podle měn a kurzy"></picture> |

Při prvním spuštění rozšíření upozorní, že jde o experimentální verzi:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/upozorneni-dark.png">
  <img src="docs/screenshots/upozorneni-light.png" alt="Úvodní upozornění: experimentální verze, bez záruky, na zkoušení použijte demo účet">
</picture>

## Co umí

- **Přehled portfolia.** Hodnota účtu, změna za dnešek, 1, 3 a 6 měsíců, letos, rok a celkem. Mapa rozložení obarvená podle dnešní změny nebo celkového zisku. Tabulka pozic s řazením a sloupci Zisk a Výnos.
- **Vlastní grafy.** e-Broker posílá grafy jako obrázky. Rozšíření z nich přečte hodnoty a nakreslí interaktivní graf s křížem, maximem, minimem a objemy. Odkaz „Původní graf“ přepne zpět na obrázek od Fio.
- **Detail titulu.** Kurz, změna, klíčové údaje, hloubka trhu, tlačítka Koupit a Prodat.
- **Výkonnost.** Zisk, výnos, změny za období a graf vývoje portfolia.
- **Pokyny v panelu.** Nákup, prodej, vklad, výběr a převody se otevírají ve vysouvacím panelu místo vyskakovacího okna. Uvnitř je původní formulář Fio.
- **Peníze, Pokyny, Obchody** v novém vzhledu, s řazením a původními filtry.
- **Světlý a tmavý režim.**
- **Udržení přihlášení při práci.** Dokud s aplikací pracujete, stránka se v klidné chvíli sama obnoví, aby vás e-Broker neodhlásil. Když od počítače odejdete, odhlášení Fio proběhne jako dřív. Dá se vypnout.

Stránky, které nový vzhled zatím nemají (Úpisy, nastavení, výpisy, zprávy od Fio), se zobrazí v původní podobě.

## Instalace

Rozšíření není v Internetovém obchodě Chrome, instaluje se ručně. Potřebujete Chrome 111 nebo novější.

1. Stáhněte **[fio-ebroker-novy-vzhled.zip](https://github.com/moodixmarket/fio/releases/latest/download/fio-ebroker-novy-vzhled.zip)** a rozbalte ho. Vznikne složka `fio-ebroker-novy-vzhled`.
2. V Chromu otevřete `chrome://extensions` a vpravo nahoře zapněte **Režim pro vývojáře**.
3. Klikněte na **Načíst rozbalené** a vyberte rozbalenou složku.
4. Přihlaste se do e-Brokeru, nejlépe nejdřív do [demo účtu](https://www.fio.cz/akcie-investice/e-broker/demo-e-broker). Při prvním spuštění rozšíření ukáže upozornění, které je potřeba potvrdit.

Složku po instalaci nemažte ani nepřesouvejte, Chrome z ní rozšíření načítá.

**Aktualizace:** stáhněte nový zip, obsah složky nahraďte a v `chrome://extensions` klikněte u rozšíření na ikonu obnovení.

**Odinstalace:** v `chrome://extensions` klikněte u rozšíření na Odebrat.

V jiných prohlížečích postavených na Chromiu (Edge, Brave, Vivaldi) by postup měl být stejný, vyzkoušené to ale není.

## Bezpečnost a soukromí

Rozšíření běží na stránce, kde obchodujete, takže je fér říct přesně, co dělá.

- **Nežádá žádná oprávnění.** Běží jen na adrese `https://ebroker.fio.cz/*`, viz [manifest.json](extension/manifest.json).
- **Nic neposílá mimo Fio.** Žádná analytika, žádné vzdálené skripty ani písma, žádný vlastní server.
- **Čte jen stránku, kterou máte právě otevřenou.** Nestahuje na pozadí jiné stránky e-Brokeru.
- **Pokyny nevyplňuje ani neodesílá.** V panelu je původní formulář Fio; rozšíření mu mění jen vzhled a kontroly i odeslání zůstávají na Fio.
- **Přihlašovací stránky se nedotýká.**
- **Ukládá jen ve vašem prohlížeči:** zvolený režim a přepínače, a do zavření karty zisky ze stránky Vývoj, aby je mohl ukázat Přehled.
- **Kód je čitelný.** Žádné sestavování ani minifikace; co je ve složce [extension](extension/), to v prohlížeči běží.

## Na co si dát pozor

- **Grafy jsou odečtené z obrázku.** Hodnoty jsou přesné zhruba na jeden bod původního obrázku; graf pod sebou uvádí, kolik to dělá. Na přesná čísla se dívejte do tabulek.
- **Změny za období jsou přibližné** (znak ≈). Počítají se z grafu vývoje a procenta nezohledňují vklady a výběry během období. Přesná čísla za libovolné období dá Fio po zadání Od–Do na stránce Výkonnost.
- **Před odesláním pokynu si přečtěte potvrzení.** Kroky po tlačítku Odeslat mají jen obecný nový vzhled. Kliknutí se Shiftem, Ctrl nebo Cmd otevře formulář v původním okně Fio.
- **Když Fio změní stránky, něco se může rozbít.** Rozšíření vychází z HTML e-Brokeru. Při chybě ve vykreslení se zobrazí původní stránka.

## Hlášení chyb a nápady

Chyby a nápady pište do **[Issues](https://github.com/moodixmarket/fio/issues/new/choose)**. Pomůže:

- na které stránce to je a co jste dělali,
- verze rozšíření (je vidět v `chrome://extensions`),
- snímek obrazovky,
- řádky z konzole začínající `[e-Broker nový vzhled]` (klávesa F12 → Console).

Issues jsou veřejné. Ve snímcích začerněte číslo účtu, jméno a částky, které nechcete zveřejnit.

## Pro vývojáře

Rozšíření je čistý JavaScript bez závislostí a bez sestavování.

```
extension/        rozšíření (Manifest V3)
  src/early.js      skryje původní stránku hned při načítání
  src/parse.js      čte tabulky a odkazy z HTML e-Brokeru
  src/chart.js      čte hodnoty z obrázků grafů a kreslí vlastní grafy
  src/ui.js         nové rozhraní (shadow DOM)
  src/app.js        spuštění, režimy, udržování přihlášení
  src/frame*.js     vzhled formulářů Fio uvnitř panelu
  src/styles.js     styly
test/             zkušební stránky se stejnou stavbou HTML jako e-Broker a smyšlenými daty
tools/            zabalení do zipu a výroba snímků
design/           původní klikací návrh
```

Zkušební stránky načítají skripty přímo ze složky `extension`, takže se dá vyvíjet bez přihlášení do e-Brokeru:

```bash
python3 -m http.server 8765
```

a pak otevřít `http://localhost:8765/test/stav.html`.

| Příkaz | Co dělá |
| --- | --- |
| `node test/make.js` | znovu vygeneruje zkušební stránky a obrázky grafů |
| `node test/check-chart.js` | ověří čtení grafů z obrázku proti známým hodnotám |
| `node tools/screenshots.mjs` | vyrobí snímky do `docs/screenshots` (Node 22+, Google Chrome) |
| `sh tools/pack.sh` | zabalí rozšíření do `dist/fio-ebroker-novy-vzhled.zip` |

Nová verze: zvyšte `version` v [manifest.json](extension/manifest.json), doplňte [CHANGELOG.md](CHANGELOG.md) a odešlete značku `vX.Y.Z`. Zip k vydání přiloží GitHub Actions.

## Licence

[MIT](LICENSE). Fio a e-Broker jsou označení jejich vlastníka; projekt je používá jen k popisu toho, s čím rozšíření pracuje, a nepoužívá logo Fio.
