# Polku

Suomenkielinen reittipeli 1–4 pelaajalle. Jokainen pelaa omalla laitteellaan. Yksi tietokone toimii pelipalvelimena, ja muut liittyvät selaimella samasta kotiverkosta.

## Käynnistä peli Windowsissa

1. [Lataa Polku ZIP-tiedostona](https://github.com/ymouse91/polku/archive/refs/heads/main.zip) ja valitse Resurssienhallinnassa **Pura kaikki**.
2. Asenna palvelinkoneelle [Node.js LTS](https://nodejs.org/) (versio 22 tai uudempi). Jos Node.js on jo asennettu, voit ohittaa tämän vaiheen.
3. Avaa puretusta kansiosta **Moninpeli.cmd**. Jos Windowsin palomuuri pyytää lupaa, salli yhteys vain luotetussa yksityisessä verkossa.
4. Avaa selaimessa käynnistysikkunan näyttämä **kotiverkon osoite** portteineen myös pelinjohtajan PC:llä. Jos osoitteita on useita, valitse oman Wi-Fi- tai Ethernet-yhteytesi IPv4-osoite. Sen näet Windowsissa komennolla `ipconfig`.

Pidä palvelinikkuna auki ja PC hereillä pelin ajan. Palvelin toimii Node.js:n omilla kirjastoilla. Erillistä npm-asennusta, GitHub-tiliä, NAS-laitetta tai VPN-yhteyttä ei tarvita.

## Pelaa yhdessä

1. Pelinjohtaja valitsee **Moninpeli**, kirjoittaa nimensä ja valitsee **Luo huone**.
2. Muut pelaajat skannaavat QR-koodin puhelimen tai tabletin kameralla, kirjoittavat nimensä ja valitsevat **Liity huoneeseen**. Vaihtoehtoisesti avaa sama kotiverkon osoite ja kirjoita kuusinumeroinen huonekoodi Moninpeli-valikossa.
3. Kun kaikki 2–4 pelaajaa näkyvät huoneessa, pelinjohtaja valitsee **Aloita peli**. Tuloksista voi aloittaa uuden pelin samalla porukalla.

Kaikilla on sama arvottu lauta ja sama kortti, mutta eri aloitusruudut. Jatka polkua yhdestä päästä kortin väreillä. **Valmis** lukitsee siirrot. Peli ohittaa kierroksen automaattisesti, jos et voi edetä. Täydet säännöt löytyvät pelin **Ohjeet**-painikkeesta.

## Yksinpeli ja palvelimen pysäyttäminen

Yksinpeli avautuu suoraan aloitussivulle ja tallentuu samaan selaimeen osoitekohtaisesti. Pelkkää paikallista käyttöä varten voit suorittaa pelikansiossa `node serve.cjs` ja avata [paikallisen pelin](http://127.0.0.1:8174/).

Lähiverkkopalvelimen voi käynnistää myös komennolla `node serve.cjs --lan`. Sulje palvelin painamalla **Ctrl+C**. Palvelimen pysäyttäminen poistaa sen muistissa olevat moninpelihuoneet.

## Jos liittyminen ei onnistu

- Käytä kaikilla laitteilla samaa palvelinta. Osoite `127.0.0.1` viittaa aina laitteen omaan koneeseen. Siinä QR-koodia ei näytetä.
- Tarkista, että puhelin on kotiverkon Wi-Fi-yhteydessä. Vierasverkko voi estää laitteiden väliset yhteydet.
- Varmista, että palomuuri sallii palvelimen TCP-portin 48951 yksityisessä verkossa. Älä avaa porttia reitittimestä internetiin. Peli on tarkoitettu luotettuun kotiverkkoon.
- Jos yhteys katkeaa, avaa sama osoite samassa selaimessa. Vahvistamattomat askeleet voivat kadota sivun päivityksessä.

GitHub jakaa pelitiedostot. Huoneet toimivat omalla PC:lläsi. QR-koodit luodaan selaimessa [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator)-kirjastolla (MIT). Lisenssiteksti on mukana tiedostossa `online.js`.
