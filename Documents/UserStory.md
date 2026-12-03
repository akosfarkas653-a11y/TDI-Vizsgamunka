# Diák jogosultságú belépési profil
<ol>
<li>Belép. [Teszt: BackEnd/test.http #L135-L143]</li>
<li>A főoldalon látja a még szabad órákat. [Teszt: BackEnd/test.http #L397-L400]</li>
<li>Külön keres tanárra és tantárgyra. [Teszt: BackEnd/test.http #L402-L416]</li>
<li>Lefoglal egy órát, ekkor az állapota függőben lesz. [Teszt: BackEnd/test.http #L418-L446]</li>
<li>A dashboardján megtekinti az óráit, és hogy a tanár jóváhagyta-e. [Teszt: BackEnd/test.http #L448-L451, #L463-L472]</li>
<li>Lemondja a foglalását, a tanár értesítést kap (dátum, időpont, tantárgy, diák neve). [Teszt: BackEnd/test.http #L453-L461]</li>
<li>Értesítést kap, amikor a tanár lemondta az óráját (dátum, időpont, tantárgy, tanár neve). [Teszt: BackEnd/test.http #L477-L480, #L487-L501]</li>
<li>Törli a saját profilját megerősítés után (soft delete). [Teszt: BackEnd/test.http #L623-L641]</li>
<li>Üzenetet vált a tanárral a lefoglalt vagy jóváhagyott órához kapcsolódóan. [Teszt: BackEnd/test.http #L506-L515, #L528-L570, #L583-L597, #L604-L613]</li>
</ol>

# Tanar jogosultságú belépési profil
<ol>
<li>Belép (az admin által létrehozott fiókkal). [Teszt: BackEnd/test.http #L146-L154, #L387-L391]</li>
<li>Szabad órákat/időpontokat hirdet meg (tantárggyal, dátummal, idővel). [Teszt: BackEnd/test.http #L318-L359]</li>
<li>A dashboardján megnézi a foglalásokat: a foglaló diák nevét és e-mail címét. [Teszt: BackEnd/test.http #L361-L364]</li>
<li>Jóváhagyja a diák foglalását. [Teszt: BackEnd/test.http #L372-L380]</li>
<li>Töröl/lemond egy órát, a foglaló diák értesítést kap, és az óra „lemondva” állapotot kap. [Teszt: BackEnd/test.http #L382-L385]</li>
<li>Értesítést kap, amikor a diák lemondta a foglalást. [Teszt: BackEnd/test.http #L482-L485, #L487-L501]</li>
<li>Kimutatást néz meg a saját profiljáról: meghirdetett, szabad, függő, jóváhagyott és lemondott órák száma. [Teszt: BackEnd/test.http #L366-L370]</li>
<li>Üzenetet vált a diákkal a lefoglalt vagy jóváhagyott órához kapcsolódóan. [Teszt: BackEnd/test.http #L517-L526, #L572-L581, #L599-L613]</li>
</ol>

# Admin jogosultságú belépési profil
<ol>
<li>Belép (külön admin belépés). [Teszt: BackEnd/test.http #L124-L132, #L290-L297, #L304-L313]</li>
<li>Tanár fiókot hoz létre. [Teszt: BackEnd/test.http #L226-L248]</li>
<li>Listázza a tanárokat, a diákokat és a foglalt órákat. [Teszt: BackEnd/test.http #L250-L273, #L663-L671]</li>
<li>Töröl egy tanárt megerősítés után (soft delete). Az óráit is érinti: a szabad órák eltűnnek a diákok elől, a foglaltaknál a diák értesítést kap. [Teszt: BackEnd/test.http #L643-L656]</li>
<li>Töröl egy diákot megerősítés után (soft delete). A foglalásai felszabadulnak vagy lemondott állapotot kapnak, a tanár értesítést kap. [Teszt: BackEnd/test.http #L658-L661]</li>
<li>Egy kiválasztott tanárnál vagy diáknál listázza az óraszámokat és a foglalt órák listáját. [Teszt: BackEnd/test.http #L275-L289]</li>
<li>Rendszerszintű statisztikát tekint meg (tanárok, diákok száma, órák státuszai). [Teszt: BackEnd/test.http #L299-L313]</li>
</ol>

# Látogatói / Publikus funkciók
<ol>
<li>Regisztrál diákként a felületre. [Teszt: BackEnd/test.http #L57-L122]</li>
<li>Lekéri a publikus szűrőket (tantárgyak és tanárok combobox listája). [Teszt: BackEnd/test.http #L44-L46]</li>
</ol>
