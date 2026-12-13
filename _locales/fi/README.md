# Automation-laajennus MakeCodelle

Erilaisia algoritmeja ohjausjärjestelmiin ja automaatioon Microsoft MakeCode -editoreille.

## Miten tätä kirjastoa käytetään?

Napsauta MakeCode-editorissa rataskuvaketta, valitse ”Laajennukset” (Extensions), hae `automation` ja valitse tämä projekti.

## PID-säädin (PID controller)

Suhteellis-integraali-derivaattasäätö (PID) on klassinen säätörakenne automaatiossa.
Käyttäjän tulee määrittää 3 vahvistusta (``Kp``, ``Ki``, ``Kd``) säätimen virittämiseksi.
Käytettävissä on neljä esivarattua ilmentymää: ``pid1``–``pid4``.

Lähde: [Feedback Systems, Karl Johan Åström & Richard M. Murray](https://fbsbook.org/)

* ``setGains(kp, ki, kd, b?)``: asettaa PID-vahvistukset (ja valinnaisen asetusarvon painon ``b``).
* ``setPoint(ysp)``: asettaa tavoiteasetusarvon.
* ``setControlSaturation(low, high)``: rajoittaa lähtöarvon välille ``[low, high]`` (poissa käytöstä kun ``low >= high``).
* ``setDerivativeFilter(N)``: asettaa derivaattasuodattimen vahvistuksen (rajattu välille ``2..20``).
* ``reset()``: nollaa sisäisen integraali- ja derivaattatilan (suositellaan vahvistusten tai rajojen muuttamisen jälkeen).
* ``compute(timestep, y)``: laskee ohjaussignaalin aika-askeleelle ``timestep`` (ms) ja nykyiselle tilalle ``y``.

```blocks
let v = 0;
automation.pid1.setGains(1, 0.01, 0.001);
automation.pid1.setPoint(10);
automation.pid1.setControlSaturation(-100, 100);
automation.pid1.reset();
for (let i = 0; i < 10; ++i) {
    v = automation.pid1.compute(20, 5);
}
```

## Käyttäytyminen (Behaviors)

Prioriteettipohjainen robottien käyttäytymisen ohjausjärjestelmä (inspiroitunut Brooksin subsumptioarkkitehtuurista).
Periytä luokka ``automation.Behavior``, korvaa metodit ``shouldRun()``, ``run()`` ja tarvittaessa ``update(elapsed)`` sekä rekisteröi ilmentymät tärkeysjärjestyksessä (korkein prioriteetti ensin) funktiolla ``automation.addBehavior(...)``.

```typescript
class ObstacleBehavior extends automation.Behavior {
    shouldRun(): boolean {
        return false; // palauta true, kun käyttäytymisen tulee ottaa ohjaus
    }

    run(): void {
        while (this.active) {
            // suorita käyttäytymisen toiminnot
            pause(20);
        }
    }
}

automation.addBehavior(new ObstacleBehavior());
```

## Liukuvan keskiarvon suodatin (Moving Average Filter)

Tasoittaa kohinaisia anturilukemia liukuvan näyteikkunan yli.
Käytettävissä on neljä esivarattua ilmentymää: ``movingAverageFilter1``–``movingAverageFilter4`` (ikkunan oletuspituus on ``5``).

* ``setLength(length)``: asettaa näytteiden määrän ikkunassa ja tyhjentää puskurin.
* ``filter(newValue)``: lisää näytteen ja palauttaa nykyisen keskiarvon.

```blocks
let r = 0;
automation.movingAverageFilter1.setLength(5);
for (let i = 0; i < 10; ++i) {
    r = automation.movingAverageFilter1.filter(Math.random());
}
```

## Tuetut alustat

* for PXT/maker
* for PXT/adafruit
* for PXT/codal
* for PXT/ev3

## Lisenssi

MIT

## Käyttäytymissäännöt

Tämä projekti noudattaa [Microsoft Open Source Code of Conduct](https://opensource.microsoft.com/codeofconduct/) -ohjeistusta. Lisätietoja on [Code of Conduct FAQ](https://opensource.microsoft.com/codeofconduct/faq/) -sivulla tai osoitteessa [opencode@microsoft.com](mailto:opencode@microsoft.com).
