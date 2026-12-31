---
name: royaume-dev
description: Méthode de travail sur « Royaume », le city-builder médiéval en un seul index.html (Canvas 2D, isométrique pixel art). À utiliser pour toute modification du jeu : nouvelle fonctionnalité, correctif, équilibrage, performance, nouvelle version.
---

# Royaume — méthode de développement

## Le projet
- Tout le jeu tient dans `index.html` : CSS, polices en base64 (`<style id="fonts">`), un seul gros `<script>` final. Pas de build, pas de dépendance.
- À côté : `sw.js` (cache hors ligne, nom `royaume-vX.YY`), `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `README.md` (une section par version, la plus récente en haut).
- Le joueur est francophone : textes du jeu, chroniques, README et messages en français, avec apostrophes typographiques (’) dans les chaînes du jeu.
- Inspiration de genre (Foundation, Hallmoot pour les mécaniques) ; ne jamais recréer un jeu existant (nom, personnages, graphismes).

## Repères dans le code
- État : `G` (sauvegardé). `N=160` cases de côté, `DAY=150` secondes simulées par jour, `clock()=G.day+G.time`.
- Boucle : `frame()` → `simStep(dt)` (pas de 1/20 s, 1/10 s à partir de ×5, budget de temps par image) → `updateTex()` + `render()`.
- Minuteries de `simStep` : `slowTick` (1 s), `accH` (3 s), aube via `DAYQ`, `combatTick` (0,25 s), `nbTick` pour les villes voisines (échange `G` avec `nbSwap`).
- Chemins : `findPath(s,t)` (A*, 8 directions), précédé de `canReach` (composantes connexes `walkComps`, en cache). `walk(i)`, `dgOK`, `dgP` pour les diagonales.
- Recherches rapides : `vById`, `getB` (Map en cache). Ne pas faire `G.villagers.find` dans une boucle chaude.
- Réserves : `sourceFor` / `storeFor` → la plus proche atteignable à pied (`nearestR`).
- Bâtiments : `DEF` (nom, catégorie, coût, `kind` qui choisit le comportement dans `work(v,b)`), formes dans la table des modèles (`parts`, `ex`), noms de métier et couleurs dans les tables qui suivent `CATS`, enseignes dans `SIGN`.
- Monde : `G.world` (`cells`, `own` 'p'/'r'/'d', `c.city` = ville empaquetée, `rival`), `cityName`, `cityPop`, `rTake`/`rGive` pour prendre ou donner dans n’importe quelle ville du joueur.
- Dialogues : `askEvent(titre, html, [{l,d,ok,f}])`. Panneau latéral : `select({...})` + branche dans `renderInfo`, actions via `data-a`.
- Tout ce que les tests touchent doit être exporté dans `window.__R` (ligne `gamesSkip,moveWhy,houseWhy,...`).

## Boucle de travail
1. Lire le code concerné avec `grep -n -o "motif.\{0,300\}" index.html` (les lignes sont très longues ; ne jamais afficher une ligne entière).
2. Modifier par remplacements Python exacts avec vérification d’unicité (`assert s.count(a)==1`).
3. Vérifier la syntaxe : extraire le dernier `<script>` puis `node --check` :
   `python3 -c "s=open('index.html').read();i=s.rindex('<script>');j=s.index('</script>',i);open('chk.js','w').write(s[i+8:j])" && node --check chk.js`
4. Tester avec Playwright (préinstallé) : voir `scripts/smoke.js`. Lancer avec des chemins absolus : `node smoke.js "$PWD/index.html" "$SCRATCH"`. Désactiver les événements (`G.opt.events=0`) ou répondre avec `R.answerEv(0)` pour qu’une fenêtre ne mette pas le jeu en pause.
5. Regarder une capture d’écran pour tout ce qui est visuel.
6. Relancer les anciens tests en tâche de fond avant chaque version ; chaque test affiche `ERRS []` quand tout va bien.

## Performance
- Mesurer avant d’optimiser : grande ville de test (≈ 300 habitants, 200 bâtiments), puis `requestAnimationFrame` réel à ×10 pendant 8 s (images par seconde, pire image, vitesse de jeu réelle).
- Coupables habituels : boucles O(n²) sur les villageois, recalcul de toute la carte, `putImageData` plein écran, sérialisation de sauvegarde. Étaler sur plusieurs ticks, mettre en cache, limiter à la zone visible.

## Sortir une version
1. `VER`, `<title>Royaume — vX.YY</title>`, texte de l’écran titre, nom du cache dans `sw.js`, nom du fichier hors ligne dans le README.
2. Section README « Version X.YY — … » en haut.
3. Commit sur la branche de travail, push.
4. Mettre à jour l’artefact du jeu (fichiers `index.html`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png`) en repartant de sa version en ligne.
5. Message final en français : ce qui change, ce qui reste à vérifier, plusieurs propositions pour la suite.

## Repères ajoutés en 0.39

- **Commerce entre nos villes** : tout passe par `cvSend(a,b,ressource,n,source)` ; ne jamais déplacer un stock d'une ville à l'autre directement. `cvTick` fait avancer, `cvVis` remplit `CVV` (ce qui est dessiné en ville), `drawTrade` dessine la carte.
- **Écran Royaume** : `worldView(on,onglet)`, `renderWorld`, actions `data-kg` → `kgAct`. Plus de panneau `#realmV`.
- **Chantiers du royaume** : `kSiteOf(type,ville)` choisit la place, `kOrder` commande, `kbTick` avance ; `b.kd` = chantier royal, `b.kw` = attend ses matériaux.
- **Textes sur la carte** : les dessiner sur le contexte de `labCtx()` (pleine résolution), jamais sur `ctx`, sinon ils sont flous.
- **Architecture** : une partie de modèle peut porter `x:{corn,pil,arch,door,ban,clock,rose,cren,fin,pave…}` (voir `deco`), `base:1` (dessinée en premier), `top:1` (en dernier), `g:[x,y]` (ancre de profondeur) ; un décor `in:1` est caché par les murs.
- **Soldats** : `isSoldier` est faux pour un habitant sans caserne ; sur une carte d'assaut le drapeau `v.sg` le remplace.

## Repères ajoutés en 0.40

- **Territoire** : `G.tm[case]` vaut 1 (à la ville), 0 (lisière, routes seulement), 2 (à une autre de nos villes, dessinée par elle), 3 (hors carte). Calculé par `terrFor`, tenu à jour par `terrSync`, jamais sauvegardé ; nul pendant un assaut. Le découpage unique est `regRas` (`curRas()`), partagé par la ville et la vue Royaume.
- **Pas entre villes** : `ST()` (128 pour les nouveaux mondes, 160 pour ceux d'avant) et `MG()` (marge). Ne jamais écrire `N` pour un décalage entre villes. `W.pr` protège les terres bâties des anciennes parties.
- **Chemins des chariots** : `rdField` (préfère les routes, pas de diagonale hors route), `nbPath(i)` (à sec) ou `nbPath(i,1)` (avec passerelles), `cvTrace` pose le chemin, `rdGate`/`rdGo` pour marchands et colons, `trPoly`/`trAt`/`trLine` pour la carte. Incrémenter `RDV` dès qu'une route change.
- **Croissance** : `labor()` compte postes et sans-emploi, `laborPull` règle les arrivées, `growZone` ouvre des parcelles, `cityGrow` s'occupe des villes non gouvernées (`b.xw` = employés arrivés en notre absence).

## Repères ajoutés en 0.41

- **Emplacements** : tout placement automatique passe par `siteCtx()` + `siteOK(X,type,x,y,rot,lv)` (jamais route, zone, champ ; porte accessible). `kSiteOf` met en cache et donne `.alts` ; `drawPrev` dessine l'aperçu dans `render`.
- **Chantiers reliés** : `kOrder` reprend un chantier local du même type ; `kAdopt(i,id)` confie un chantier au royaume. Les bâtiments finis hors de notre présence portent `b.kn=1` et leur production passe par `kProd` (`o.kp`).
- **Gouvernement** : `OFF[k]` décrit les neuf charges, `G.world.min[k]` leur titulaire, `mL(k)` ses étoiles (0 = vacant ou pas de bâtiment). Chaque matin `govDayAll` (dans `rbDay`) et `mintDay` (dans `realmBalance`). Actions `gv:` traitées par `govAct`, dans le Royaume comme dans la fiche du bâtiment.
- **Effets** : passer par `govMul(type)` (métiers), `saleMul`, `sickMul`, `bldMul`, `armyMul`, `cvSlow`, `colMul`, `govTax` ; ne pas ajouter de `rbHas` épars.
- **Recherches** : `m:['types',x]` = bonus de production, `r:1` = demande l'Université royale.
- **Soldats** : `isBk(type)` = caserne ou arsenal royal ; ne plus tester `type==='barracks'` pour un garnisaire.
- **Édits** : `EDIT[k]`, `edOn(k)`, `G.world.ed[k]` = jour de fin.

## Repères ajoutés en 0.42

- **Attrait et arrivées** : `cityAttr(i)` (note et détail), `cityFlow(i)` (colons par jour, frein en clair), `cityGrow(c)` chaque matin, `migGo`/`migTick` pour les groupes en route (`W.mig`), `colGrow` pour les colonies. `HWANT` force `spawnHouse` à bâtir. Historique des habitants : `c.ph`.
- **Régner sans ville** : `isOut()` (`G.world.out`). Une ville reste toujours chargée dans `G` ; elle suit alors les mêmes règles que les autres (`outDay`, `stew()` tout automatique, `outEvent` règle les événements locaux sauf ceux de `EVK`). Dans la fiche de région, distinguer `here` (gouvernée) et `host` (chargée).
- **Gouverneurs** : `gvPool`/`gvName`/`gvAll`, projets dans `gvPlan`/`gvBuild` avec budget `GBUD[g.bud]`. Le moral des villes non gouvernées (`o.hapBG`) ne fait que monter, vers `cityMor`.
- Tests : t170 (blocage d'origine), t171 (règne sans ville), t172 (`etablie`, `long`, `sans`).

## Repères ajoutés en 0.43

- **Monde** : `geoMake({t,s,st,fx})` (mis en cache) calcule mers, relief, climat, lacs et fleuves. `geoPar()` donne ses paramètres (`G.geo` avant la fondation, `G.world.geo` après), `geoOf()` le monde, `G.geoI` la région affichée. Rien d'autre n'est sauvegardé.
- **Une règle par case** : `geoTile(g,x,y,rv,full)` en coordonnées du monde ; `geoFill` remplit une carte de ville, `worldStat`/`buildWorldTex` la carte de loin. Tout hasard passe par `hash2` sur ces coordonnées, sinon deux villes ne se raccordent plus.
- **Climat par case** : `cliA()` (T, H en 0-255), `bLut()` couleurs du sol, `seaOf(s,T)` saison visible, `mtnCap`, `mtnHue`. `CL()` ne sert plus qu'aux règles de jeu de la ville.
- **Côtes** : `seaT(mapT)`, jamais de test sur 'plage' ou 'lagune' seuls.
- **Voisines** : `wildEnt(c)` pour une région sans ville (e.wild), textures faites en tranches par `nbJob`.
- **Météo** : `W.wx.F` = fronts, `wxAt(x,y,T,H)`, `wxNext(i)`, `degNow()`, `c.pl` = pluies reçues, `wxMul` sur les récoltes.
- **Anciennes parties** : `geoMig` ancre le monde sur les villes (`geo.fx`), `geoSeam` raccorde les lisières.
- L'ancien `newGame(seed,clim,mapT,cult)` à quatre arguments reste pour les tests ; le jeu passe par `geoStart`.
- Tests : t180 (type, graine), t181 (ancienne page en 4e argument).

## Repères ajoutés en 0.44

- **Soldat articulé** : `rigPose(p,q,w)` donne la pose, `rigImg(S,p,q,bk)` l'image (cache `RGC`), `warSpec(u)` la tenue, `warPose(u)` la pose du moment, `drawWar` le dessin.
- **Combat** : `cbOf(u)` crée `u.cb` (arme, armure, souffle, moral, bouclier). `duel` choisit, `strike` règle parade, contre et angle, `hurt` applique. Armes dans `WPN`, dégâts dans `baseD` (facteurs différents en bataille rangée et en raid). `u.k` = ennemi, sinon habitant.
- **Troupes** : `G.fb.gr` (groupes), ordres `g.ord`, `g.auto` = capitaine. `btInit`, `btTick`, `btAI`, `btUnit`. Temps des combats : `BTM` (secondes), jamais `clock()`.
- **Sièges** : `ENG`, `engInit`, `engStep`, `siegePrep` (conseil) puis `siegeGo`. `BDK` = cases de rempart franchissables ; tout changement de `BDK` ou de `wallT` pendant un siège demande `WREV++`, sinon les composantes de `walkComps` sont périmées. En ville assiégée ces composantes sont à 4 voisins, comme A*.
- **Pièges** : un défenseur dans une cour fermée est inatteignable (`engInit` le replace) ; une porte doit donner sur la place (`siegeMap`). Un nouveau `data-a` du panneau d'un bâtiment doit être ajouté à l'expression du clic de `$('info')`.
- Tests : t190 (graine, effectif), t191 (engins, effectif, images, arrière, capitale), t192 (inv, brig, wolf), t193 (panneaux, sauvegarde ; ancienne page en 4e argument).

## Repères ajoutés en 0.45

- **Royaumes** : `G.world.ks`, créés ou migrés par `ksFix(W)`. `kOf(case)` donne le propriétaire (`c.k`), `kById`, `kLive`, `kSel` (celui du panneau). `W.rival` est un accès de compatibilité vers le royaume le plus urgent : dans du nouveau code, utiliser un royaume explicite.
- **Attitude** : `kWhy(k)` liste les raisons, `kAim` en fait la somme, `k.att` y tend. Tout acte passe par `kMem(k,texte,valeur,durée)` ; un refus passe par `kNo`.
- **Guerre contre nous** : `kDeclares` (eux), `kDeclare` (nous), `kWarDay`, `kScore`, fin par `kPeace(k,termes,raison)`. Termes dans `PT`, calcul `kTermV` contre `kLim`. Prise d'une région : toujours `kTake`.
- **Entre eux** : `kP(a,b)` (relation), `kWorldWars`, `kMarchAA`, `kClashAA` ; une armée `side:'r'` avec `tk` vise un autre royaume, pas nous. `leagueDay` gère la ligue.
- **Doctrines** : `DOC`, `docMix` (composition), `docArm` (armes, couleurs), `kAmbush` (troupe `emb`, soldats `hid`).
- **Couleurs** : `kCol(case)` sur la carte, `kBc(k)` au combat, car nos soldats sont en rouge.
- **Dessin** : `kBan` (blason), `kTownImg` (petite ville par culture), `drawKings`, `drawTroop`.
- Tests : t195 (graine, jours, culture, non), t196 (doctrine, field ou siege, nombre), t197 (graine, oui/non/paie, soldats : fréquence des guerres sur 320 jours), t198 (partie 0.44), t199 (mariage, trahison, invasion).

## Repères ajoutés en 0.46

- **Communes** : `comNeeds(c)` (besoins triés, urgence 3 à 0), `comDay(c)` chaque matin, `comDo(c,g,aide)` exécute, `comEnd` archive. Cahier `c.dol`, réponses `c.dolH`, interdits temporaires `c.ns`, réglage `c.cm` ou `W.cm` (0 vous, 1 urgences, 2 commune). Ne tourne que si `comOn(c)`.
- Les chantiers de commune sont dans `kL()` avec `com:1` et ne comptent pas dans `kLn()`. Le gouverneur lit la même liste par `gvPlan`.
- `kSite(type,F)` : `F={x,y,r}` cherche autour d'un point (puits, marché). `kFields` étend les labours de proche en proche. `comStreet(b)` relie une porte au réseau sans couper parcelle ni champ ; `zoneFree` ignore une parcelle traversée par une rue.
- **Terres** : `terrCost(i)`, `terrJoin(i)`, `terrPay(c)` ; colonies par `srcPlan`, `colFound`, choix dans `KG.src` ; `folkSend(a,b)` entre deux villes quelconques. `W.mig` avec `vu:1` est décoratif, avec `pp` transporte des personnes.
- **Observation** : `obsSet(i)` et `nbClose` décident quelles villes se dessinent en détail.
- **Routes** : `trSmooth` adoucit `trPoly` ; attelages `cartImg(genre,image)` / `drawCart`, navire `shipImg`.
- Tests : t200 (jours, or, étiquette, mode ; or 1234 = royaume avancé), t201 (panneaux), t202 (colonie qui devient ville), t203 (durée, conquête), t204 (partie 0.45.1), t205 (charrettes en ville), map46 (carte des routes).

## Repères ajoutés en 0.47

- **Camp ennemi** : `G.host` (par ville) et ses soldats `foes` avec `st:'host', ho:1`. États march → camp → assault | battle | leave | ruin, menés par `hostTick`. L'armée du monde garde `A.sg={d0,t1}` ; `t1` = jour de l'assaut. `rivalArmyArrive` pose le siège, `rivalResolve` est l'ancien règlement immédiat (armée déjà sur place, guerre entre royaumes), `invasionAsk` sert de secours.
- **Panneau** : `sel={host:1}`, `hostHTML`, `hostAct('sort'|'nuit'|'pay'|'see'|'aid:id')`. Bandeau `#hoB` par `hostHUD`.
- **Nos sièges** : `siegeCamp(A,c)` pose `A.sg={c,d0,w,d}` (`w` = usure de la garnison, 0,4 au plus), `sgArmyDay` chaque jour, `armySee(A)` ouvre la carte de siège avec `SIEGE.prep`, `siegeOn('ram'|'bomb'|'tout'|'nuit')` lance l'assaut, `armyAuto(A)` le règle sans le montrer. Une armée qui assiège ne rentre jamais d'elle-même (`P.sg`).
- **Dessin** : `campEls`, `campPush(O,C,K,vis)` (`vis` est locale à `sceneDraw`), `drawCampEl` type 18.
- **Doléances sur ordre** : `c.gov.ord={d,ok,or,u,mis}`, `gdOrder(i)`, `gdAll()`, `gdRun(c)` chaque matin après `comDay`, `gdHTML`, `gdRealm`. Achats au prix `pxOf` +15 %, plancher `GDK`.
- Tests : t210 (camp ennemi : attend, sort, nuit, paie, retraite, secours, ville, sauve), t211 (ordre aux gouverneurs), t212 (nos sièges : ram, nuit, bomb, attendre, auto, ville).

## Repères ajoutés en 0.48

- **Colonnes** : `avFrame()` (à chaque image, avant le décor) remplit `AVO` (éléments à dessiner), `AVC` (hommes par armée, faux `foes` lissés par `avTo`) et `AVP` (tête de colonne). Position = `avG(A)` sur `trPoly` ; `A.mt` = heure du dernier `armyMove`.
- **Arrêts** : `avStop(A)` = part de l'étape où la troupe s'arrête ; `avEnt(a,b)` = entrée dans la carte gouvernée. `A.halt` = halte. `avRoute(A,to)` calcule un nouveau chemin depuis l'endroit où l'armée se trouve (route ou siège).
- **Dessin** : sous `LOWZ`, `drawArmies` sur le calque des repères ; au-dessus, `avPush` (type 19 de `sceneDraw`) et `avOut` hors de la carte. `miniMan`, `miniBan`, `miniCamp` sous le zoom 12 ; `drawFoe` ensuite.
- **Suivi** : `avFollow(id)`, `fA`, `avCam`. Fiche `sel={mar:id}`, `avHTML`, `avAct('av:f|h|r|c:id')`.
- **Bilan** : `warCard(win,titre,texte,{us,dead,them,killed},choix)`.
- Pendant un assaut, `G` est la carte de siège mais `G.world` reste le vrai monde : tout calque lié au monde doit tester `G.siegeMap`.
- Tests : t220 (armées à tous les zooms), t221 (suivi, fiche, demi-tour, siège vu de loin).

## Repères ajoutés en 0.49

- **Plans** : `TPL` (s taille 0 à 4, n nom, st rues, sq place, w enceinte, k bâtiments repères, h maisons, f fermes). `townSpec(c)` choisit le plan, l'orientation et le lieu une seule fois et les garde dans `c.tw={p,o,x,y,s}`. `townLay(tw,{no})` pose tout sur la carte courante `G`, de façon déterministe : même résultat en vue voisine (`wildTown`), en siège (`siegeMap`) et après conquête (`townFound`).
- `townSpec` a besoin de `G.world` et d'un `G.tm` ; dans `siegeMap` on les pose le temps de l'appel.
- **Habitants** : `townFolk(n,_,gardes)` ; en siège, `SIEGE.civ` animés par `sgFolk` avec `nbLife`, jamais dans `G.villagers`.
- **Conquête** : `cqMark` (dans `kTake` et `attackOutcome`) remplit `W.cq` ; `cqCh(c)` donne les choix, `cqDo(c,'keep'|'open'|'raze')` applique ; `cqTick` pose la question si aucun bilan ne l'a fait. `c.keep={cu,no,d}` jusqu'à la fondation, `c.ruin` = culture de la ville rasée. `G.occ` = rancune.
- **Culture d'un bâtiment** : `b.cu`, et `G.wcu` pour les murs. `cultModel` garde un cache par culture (`CMU`).
- **Ruines** : `wallT` 6, franchissable et constructible, `drawRuin`.
- Tests : t230 (planche des plans : de, à, zoom), t231 (assaut puis choix 0, 1, 2 et numéro du plan), t232 (capitulation : r ou d, choix).
- Ville prise mais choix en attente : `cqOn(c)` garde son plan, sa culture et ses habitants. Appeler `attackOutcome` avant `warCard`, car la carte s’affiche tout de suite avec les choix de `cqCh`.

## Repères ajoutés en 0.50

- **Plan d'une ville du joueur** : `c.pdv={p,o,x,y,c:[x,y,rot du centre],r rayon ouvert,w enceinte ordonnée,wn,wt,wd,d}` sur la région ; `0` = sans plan choisi, `undefined` = jamais décidé. `c.pl` est la pluie de la région : ne pas s'en servir.
- `twStr` trace les rues (partagé avec `townLay`) ; `plMk(pl,flat)` donne rues `M`, maisons `H`, bâtiments repères `K`, lots `C`, `ht`, `RS`, `ring`, `gates`. `plCur(c)` = version en cache pour la ville du contexte, `plIn(i,f)` pour lire une ville sans la modifier, `inCity` pour la modifier.
- **Croissance** : `plGrow` (depuis `zoneGrow`), `plOff`/`plRot` (parcelles et orientation), `plSite` (depuis `kSite`), `plLink` (depuis `comStreet`), `plDay` chaque matin (adoption automatique des communes, rues, pavés, `plWallDay`), `plHaul` (convoi de pierre).
- **Choix** : `plFit(plans,orientations)` note le terrain, `plAuto`, `plAdopt`. Écran : `plHTML`, `plAct`, `plRealm`, `drawPlan`, `KG.pv`, `VIEW.pl`.
- Les variables lues par `wallGates` ou le chargement au démarrage doivent être déclarées tôt (près de `VER`), sinon l'ouverture d'une partie existante échoue.
- Tests : t240 (croissance : jours, nom, plan, avancé), t241 (panneaux, enceinte, sauvegarde), t241b (emplacements avec et sans murs), t242 (sauvegarde 0.49).
- **Vue du royaume** : `#world` = rail `.kgtabs` + panneau `.kgpan` ; `#kgR` = fiche. État `KG.op` (panneau ouvert), `KG.sh` (fiche ouverte), `KG.sp` (onglet de la fiche : ville, croi, plan, bes, ech). Toutes les sections de la fiche sont dans la page, `.kgp.on` seule est visible : un test au clic réel doit d'abord ouvrir le bon onglet. `kgPad()` mesure la place prise par les panneaux, `kgAim(x,y,Z)` centre la carte dans le reste. Écran de 900 points ou moins : un seul panneau à la fois. Tests : t243 (clics réels, 3 écrans), rv.js (captures).

## Repères ajoutés en 0.53

- **Sièges des autres** : `rivalArmyArrive` → `A.sg` (camp, durée, assaut `kEndAA`). `aaMen` / `drawArmies` les dessinent. Déclarations et ruptures passent par `kDeclare`, qui affiche `#warB` (`warBan`).
- **Attaquer** : `atkGo(c)` envoie une armée. `attackCell` (assaut immédiat) ne sert plus qu’aux tests. Siège à deux : `jtMeet`, `jtCamp`, `jtOn`, champ `v.al` (général allié) sur les soldats alliés.
- **Mer** : `seaMap()` (0 terre, 1 étang, 2 mer ; `SEQ` cases par région), `seaNeed(c)`, `seaWhy`, `seaStep`, tracés dans `cvTrace`/`trPoly`. Un quai ou un port est exigé aux deux bouts, sauf débarquement militaire.
- **Caserne** : places gardées `b.bk` (`bkKeep`, `bkHTML`), annexe `ax_warstable` (`wsDay`, `wsHTML`), monture `v.mnt`.
- **Négoce** : `mchMd()` (0 automatique, 1 seuils, 2 manuel), `mchTick`, `mchHTML`.
- **Villes sans le joueur** : `siteDay(c,o,notes)`, `siteFind` (ramasser puis acheter), `capDay`, `capHelp`, `brAway`, `brHere`.
- **Carte** : `buildWorldOv` calcule la distance à la frontière (`WOV` bordures, `WFL` aplats), couleurs `KCOL`, reprise des anciennes par `kRecol`, légende `kLeg`.
- **Plans** : `TPL` ne s’allonge que par la fin (les index sont enregistrés). Atout `T.a` (`PLA`), force `plBon(k,i)` tirée de `c.pdv.f` (`plShare`, chaque matin). Plans organiques `T.org` : `orgMk(pl)` rend rues, bâtiments et barrière à partir du terrain ; `orgCut` trouve la plus courte ligne qui ferme la ville (l’eau et la montagne sont gratuites). `pdv.rd` garde les chemins déjà présents au moment du choix, pour que le tracé reste le même. `orgDij` doit garder ses distances en Float64 : en Float32, des cases sont perdues.

## Repères ajoutés en 0.52

- **Blessés et malades** : `wdPose(u)` choisit la pose dans `WDP`, `wdSpec` adapte l'équipement (`dos`, `hip`, `baton`, `cov`, `car`), `wdThink(v,home)` conduit le soldat (genou `v.kn`, arrière `v.wb`, place `v.ws` donnée par `wdSlot`). `wdHealed` puis `wdUp` jouent la guérison (`v.upT`).
- **Brancard** : `brCall` / `brTick` / `brEnd`. État sur le patient `v.br={a,b,s,to,u}`, sur les porteurs `o.brd`. Une seule civière par maladie (`v.brN`).
- **Soldat sans caserne** : `v.gar=1`, et `isSoldier` l'accepte. Ne jamais tester `v.job` seul pour trouver un civil libre : écrire `!v.job&&!v.gar`. `garSet`, `garJoin` (entre dans une caserne qui a de la place), `garFix` (réparation d'une ancienne partie, une fois par ville, `G.garF`), `garSpot` (`G.biv`), `garLeave` / `garRaise` (armée dissoute ou levée ailleurs, `pp.sol` dans `c.col`).
- **Formes de tracé** : `SHZ` (formes par outil), `SHD` (choix gardé dans localStorage `royaume_trace`), `shTiles(z)` rend les cases du geste en cours (résultat gardé dans `drag.L`), `shDown/shMove/shUp/shDone`. `dragTiles()` y renvoie pour res, field, erase, road et wall ; seul le pont garde l'ancien tracé. Un tracé par points a `drag.q`, un geste a `drag.p`. `shLn` produit une ligne sans trou par les côtés, ce qu'exige une muraille.

## Repères ajoutés en 0.51

- **Riposte** : `foeMind(f,dt)` (dans `banditAI`, avant siège et pillage), `foeStruck` (depuis `hitFoe`), `foePick`, `foeRing` (place autour de la cible). Dégâts des brigands ×.76 dans `baseD`.
- **Places** : `sepTick(dt)` après la boucle des villageois dans `simStep`. La tolérance d'arrivée des chemins (.26 à .32) évite les blocages : ne pas la remettre à zéro.
- **Chemins** : `pathsNew(1)` après un pont, `pathWatch` (dans `slowTick`) pour les routes, `rerouteTick(n)` étale les recalculs.
- **Réserve** : `G.rk={w:{type:[4 qualités]},a:{casque,haubert,greves}}`. Toujours passer par `rkG()`, qui l'accorde aux totaux `weapons` et `armor` des entrepôts (une armure = trois pièces). Soldat : `wp,wq` (arme, qualité), `wpl` (choix du joueur), `nb` (n'est plus archer), `aq`, `hd/hq`, `lg/lq` ; `eqPk` les copie dans les hommes d'armée. `eqArm`, `eqArmor`, `eqPut`, `eqOff`, `eqDay`.
- **Fiches** : `eqHTML(v)`, `rackHTML()` (`sel={rack:1}`), `mil51HTML(b)` ; boutons `data-a="q:…"` traités par `act51`. Icônes `itPic`, portraits `porIm`, silhouette `dollIm`.
- **Troupe** : `SQ` (déclaré près de `VER`), `#trB`, `sqHUD`, `sqAct`, `sqCmd` (ordre à l'écran), `sqMove`, `sqPick(L)` (filtre par le choix du joueur, sinon tous). Ordre d'un soldat : `v.ml={x,y,a,go,t,u}` (`mlThink`, `mlTick`), cible imposée `v.lk`.
- **Armées** : `armMen`, `armSplit`, état `AS`.
- **Hiérarchie** : `renderHier` et onglet `HIT` (roy, arm, fac) ; cartes `hCard`, branches `hBranch`. `b.cpl` = capitaine choisi, `v.serL` = 1 nommé, -1 cassé.
- **Ruines** : `G.ash` (rempli par `burnDown` via `ashAdd`), `ashes()` retire celles qui ont été rebâties, `ashBuild` réutilise l'ancien `id` du bâtiment, `b.rb` garde les anciens occupants jusqu'à `ashDone` (dans `complete`), `ashDay` applique `G.rbA` (0 demande, 1 maisons, 2 tout). `sel={ash:a}`, boutons `data-a="b:…"`, dessin `drawAsh` (code 21).
- **Hameau d'une colonie** : tant qu'une région n'est pas gouvernée, `wildTown` dessine un hameau qui n'existe qu'à l'image. `goCity` appelle `wildEnt` puis `newCityFrom` pose le même hameau avec `hamFound` (`tc.hm`, plan `tc.tw`). Toute nouvelle vue fictive doit suivre la même règle. Test t258 (html, dossier, nombre de colons, go|out).
- `sepTick` traite les combattants à chaque pas et les passants trois fois par seconde (vitesse mesurée par spd51).
- **Envois automatiques** : tout nouvel envoi passe par `cvSend` avec un motif (`mint`, `dev`, `equil`, `grenier` respectent `cvKeep(ville, denrée)` ; `route`, `envoi`, `chantier` non). `c.hold` : 0 selon l'âge, 1 tout garder, 2 partager ; `c.fd` = jour de fondation. `cvBack` rappelle un convoi. Fiche `sel={trd:1}`, boutons `data-cv="…"`. Test t259.
- **Piège** : les noms courts entrent vite en collision (`cvAt`, `capOf`, `SPN` existaient déjà) ; vérifier avec grep avant d'ajouter une fonction.
- **Piège** : dans `sepTick`, un passant (`m===1`) ne doit jamais être repoussé plus vite qu'il ne marche, et `sepSlip` libère ceux qui se bloquent. Sans cela, plus de la moitié des habitants restent coincés. Lancer t257 après toute retouche.
- **Piège** : `foeGo` qui échoue doit poser un délai (`f.nog`), sinon la recherche de chemin repart à chaque pas.
- Tests : t256 (ruines et reconstruction), t257 (part des marcheurs bloqués, doit rester sous 1 %), t250 (raid : brigands, soldats, graine), t251 (pont), t252 (fiche, réserve, bandeau, hiérarchie ; largeur hauteur), t253 (poste, rectangle, armée, scission, sauvegarde). Dans un test, `__hire` au-delà de `b.want` fait renvoyer des soldats.
- Ordre de chargement : la page charge une sauvegarde avant les modules ajoutés en fin de script. Un `const` ou `let` de premier niveau y provoque un plantage dès qu'une sauvegarde existe : utiliser `var` et des `function`.

## Mode Soldat (v0.55)
- `G.hr` est l'état de la carrière (dans `GLOB`), `sdOn()` dit si le mode est actif, le héros est le villageois `v.hero`, les compagnons ont `v.hs`.
- Entrées : `sdUnit` en tête de `updateVillager`, `heroTake` dans `strike`, `sdFrame` dans `frame`, `sdTick` toutes les 0,25 s, missions dans `SDM` et `SDCH`.
- Toute nouvelle fenêtre ou alerte de gestion doit rester muette dans ce mode : passer par `toast` et `askEvent`, et cacher le panneau sous `body.sold`.

## Graphismes détaillés (v0.56)
- Réglage dans `VIEW` : `gb` bâtiments, `gv` habitants et métiers, `go` ombres (0 = simplifié). Lire par `gB()` et `gV()`. L'ancien dessin doit continuer à marcher.
- Murs et toits : `drawBoxH`, `drawRoundH`, `drawDomeH`, `slopeH` peignent par `texPoly` (coûteux : jamais à chaque image). `bcDraw` garde l'image de chaque bâtiment, 8 ms de redessin par image au plus (`BCT`). Pendant un zoom, `bcOld` étire l'image gardée ; sans image, `GBF=1` force le dessin simple. Remparts : `drawWall` garde chaque forme de tronçon (`WLC`), `drawWall0` est le dessin réel.
- Habitants : `hbSpec(v)` (tenue, table `TENUE`), poses `HBP`, choix du geste `hbAct`, image gardée `hbImg(F,pose,image 0-7,outil,charge)`. Charge : lettre de prise (`D` dos ou épaule, `F` devant), lettre de forme, couleur.
- Métiers : un travailleur `inside` est dessiné à un poste près du bâtiment (`wkSlots`, `wkScene`, `wkDraw`), selon la table `MET` et le décor `prImg`. Purement visuel. Tout nouveau métier doit avoir une ligne dans `TENUE` et dans `MET`.
- Tests : t311 (grande ville, toutes cultures), t312 et t313 (vitesse, zoom, rotation), t314 (réglage, chantiers, sélection), g1, g2, g3 (planches de bâtiments, personnages, scènes).

## Vie de garnison et intérieurs (v0.57)
- `INN` = salle courante (null dehors). `rmKind(b)` dit quel genre de salle (table `RMK`, exclusions `RMO`, sinon `atelier` si `MET[type]`), `rmMake(b)` la construit : meubles `fu`, obstacles `sol`, places `st` (classe `c`), postes `wk`, points d’action `hs` [libellé, texte, fonction], décors muraux `dec`, lumières `lit`.
- Pendant une salle, `render()` appelle `rmRender` et s’arrête là ; la simulation de la ville continue. `rmRender` change `cam` puis le remet dans un `finally`. Fond mis en cache par salle et par lumière (`rmBg`), meubles par forme (`rmFurn`). Dans ces dessins, une couleur passée à `rmBx`/`q4` doit rester en hexadécimal : utiliser `rmS`, jamais `sh` imbriqué (devient noir).
- `rmWant` = qui devrait être là (vrais habitants `inside` près du bâtiment, puis figurants `wkFig`) ; `rmSync` les fait entrer, s’asseoir, sortir. `rmDo(pose, outil, durée, suite)` = action qui dure. `rmStep` remplace `heroStep` à l’intérieur.
- Journée : `vjD()` → `h.vj` (remis à zéro à minuit), `sdAim()` = objectif courant (bâtiment + point d’action), `sdObj()` = bandeau, `sdClk()` = vitesse de l’horloge (0,5 ; 3 en dormant). `sdRout(v)` = routine des soldats, appelée dans `think`.
- Missions : `sdWin` ne montre plus de carte ; il pose `h.rap` (rapport), `h.rt` (retour avec les siens), payé par `sdRapH` dans `sdOrders`. Sièges et batailles passent par `st:'depart'` puis `sdDep`. `sdArrive` ramène au bord de la ville, `sdWake` au lit après une chute.
- Services : `SDM[k].sv`, `svGo/svTick/svDone`, incidents `SDEV`. `defense` et `assaut` (`SDAL`) arrivent par l’alerte dans `sdLife`.
- Tests : harnais `sdw.js` (`__walk`, `__ent`, `__hot`, `__ppl`, `__card`, `__st`).

## Nature : sol fin, eau, végétation, bêtes (v0.58)
- Réglage `VIEW.gw` (0 = ancien dessin), lu par `hdOK()`. L'ancien dessin (`drawTile`, `SPR.*`) sert toujours de loin et en vue simplifiée.
- Sol : `hdOn()` au-delà de `hdZ0()` ; carreaux de 8×8 cases à 16 points par case (`HDS` : WeakMap par texture, donc aussi pour les régions voisines), peints par `hdTile` avec un budget par image. `hdMark(i)` invalide une case (déjà appelé par `updateTex` et `redrawAll`). Contours : champs lissés entre cases (`HM`) plus bruit périodique de 256 points (`hdNz`).
- Eau : masque `C.w` et 8 images d'écume `C.f` par carreau ; `hdWater` compose houle et reflets 7 fois par seconde et garde l'image (`HDK`). Courant : `rivF/rivD`.
- Sprites peints à la main : tampon `Pbf(l,h)` puis `.cv(contour)`. Arbres `treeImg(essence,variante,saison,vent)`, essence choisie par `treeSp(i)`. Plantes `DCK`, posées par `dcAt`, listées par carreau (`C.dc`).
- Bêtes : gabarits `BQ`, squelette `bqMk(espèce,robe,pose,image)`, image gardée `bqImg`. L'allure suit la distance parcourue (`bqSt`). Espèce selon le climat : `deerSp`, `herdSp`, `wolfSp`. Dépouilles `bqDie/CARC`. Petite faune décorative `FAU/fauTick/fauDraw` (jamais sauvegardée).
- `wildOut` chasse le gibier qui se trouve à moins de 3 cases d'un bâtiment, hors de l'écran de préférence.

## Campagne du soldat, arènes (v0.59)
- `G.hr.cp=1` = campagne. Ordre des missions `CPL`, bornes de chapitres `CPB`, `sdL()` rend `CPL` ou l'ancien `SDCH` (chez soi, `h.own`). Ne jamais lire `SDCH[h.ch]` directement ; un index s'écrit `cpI('levee')`.
- Une mission (`SDM[k]`) : `kd` = mission de base réutilisée (bataille, defense, loups...), ou ses propres crochets `go/tk/td/gl/ta`. `nb/nf/fm` = effectifs, `tg` = cible, `pk` = choix de cible, `kg` = exige un royaume ennemi, `fin` = une défaite ouvre la fin perdue.
- Scènes : file `h.q` de `{s:'...'}`, jouée par `cpScene()` ; après le rapport, `cpAfter`. Royaumes : `h.k1` ennemi de toujours, `h.k2` allié qui trahit, `cpKg()` = celui du moment. `kOf(c)` d'une case non ennemie rend le rival par défaut : tester `c.own==='r'` d'abord.
- Chute et exil : `cpFall`, `cpExile`, `cpDest`, `cpMove` (déplace le héros et des gens d'une ville à l'autre), `cpHome` (retour). Veille de la dernière bataille gardée sous `sdKey()+'_veille'`.
- Un siège ne part pas si `G.alarm` : `sdDep` efface d'abord les fuyards.
- Arènes : `ARS2` (mesures), `arImg` (relief peint, en cache), `arDraw`. Combattants hors villageois : `gaMk`, `cbOf(u)` les accepte, `u.ga` détourne dégâts, déplacements et mort vers `gaHurt/gaMv/gaDown`. Tournoi du héros : `G.tourney.hr`, `jxIn/jxRd/gaHero/jxOut`.
- Bêtes : `anOk` (libre et à une case de tout mur) remplace `walk` ; `anOut` sort celles qu'un chantier enferme.

## Téléphone et blessés (v0.60)
- `body.ph` = petit écran tactile (`phl` en paysage), `body.sdph` = idem en mode soldat (`sdls` paysage, `gau` gaucher), `body.nofd` = village pas encore fondé. Tout est posé par `tcAp()`. Les règles CSS du téléphone vont dans ce bloc, pas dans les anciennes `@media`.
- `PX` n'est plus une constante : `tcPX()` le choisit au redimensionnement (2 sur ordinateur, 1,5 à 1,67 au téléphone). Ne jamais le mettre en cache.
- Réglages gardés dans l'appareil sous `royaume_tact` (`tcG()`), pas dans la sauvegarde. Un nouvel élément déplaçable s'ajoute à la liste de `tcAp` et au sélecteur de `tcEd`.
- Porter : `h.pt` = la personne portée, `p.wr` = bâtiment où elle est soignée. `bkNear/bkUse/bkPrm` passent avant les autres invites (`SDH.near.c`). Le héros n'est jamais brancardier (`brFree`).
- Tester au téléphone : contexte Playwright `isMobile, hasTouch`, en 844×350, 667×300 et 390×700 (la barre du navigateur mange de la hauteur).

## Dialogues, foyer, route, mer (v0.61)
- Dialogue : `dlg(lignes, fin)` avec `[qui, texte]` (villageois, `'me'`, `''` = récit, `{n,im}`), `{ch:[[libellé, fn → lignes, petit]]}` ou une fonction. Ce qui doit suivre un dialogue passe par `dlAft(f)`, jamais par `setTimeout`. Touches : `dlKey`, appelé en tête de `sdKeyD`.
- Scène filmée : `cnPlay(étapes, fin)` (`cam/cut/w/mv/pose/say/ti/fd/fx/dl/pl`). `cnClear` cherche un endroit dégagé, `v.cn=[pose,outil,t]` force une pose.
- Foyer : `h.fy`. Maison `fyB()`, conjoint `fyO()`, enfants `fyKids()`, un jour `fyDay()`, succession `fyPass`. Les meubles s'ajoutent à `RMFU`.
- Combat hors ville : `vbGo({type:'pont'|'route',waves,mates,end})` pose un faux terrain `G.tourney.vb` d'identifiant -77 que `getB` rend. Tout ce qui lit `G.tourney` en ville doit ignorer `.vb`. `render` s'arrête à `vbRender` quand `vbOn()`.
- Route : `RTE` (jamais sauvegardé), pas à pas `rtFrame` (vitesse du jeu à 0), rencontres `RTV`, poteau `vyPost`, arrivée `rtArr` → `cpMove`. `h.vo` = ville où attend la compagnie : `sdMain()` rend alors `null`.
- Mer : `W.nav` (escadres, positions en cases du monde, `nvPos` calculée d'après l'horloge), `W.nvb` (batailles, `nvStep(dt)` à chaque pas), `k.nv` = galères au port d'un royaume. `s.st==='nav'` = galère sortie. `nvBlk(i)` = escadre qui bloque ; `cvWay` lit `nvOpen`, pas `dockAt`.
- Routes : `W.rds['a-b']={l,to,a,b,ly}`, niveau `rdL(a,b)`, durée des convois `rdLeg`, des armées `legT`. Pavés posés en ville par `rdsLay`.

## Corrections v0.61.1
- `arFgt()` : le héros se bat dans une arène, sur un pont ou sur la route. `body.sdar` cache alors tout ce qui n'est pas le combat ; un nouvel élément d'écran du mode soldat doit y être ajouté.
- Appel : `apOn/apNear/apTick/apSnap/apDraw`. Panneau d'escouade réductible : `eqTog`, retenu dans `tcG().sq` (escadres : `tcG().nv`).
- Noms déjà pris, y compris au milieu d'une ligne `const a=…,b=…` : `arIn`, `rtGo`, `rdCost`, `sqTog`, `h0`. Une fonction ajoutée en fin de fichier remplace en silence celle du socle : comparer tous les noms de premier niveau avant d'insérer.

## Campagne racontée, foyer et accueil (v0.62)
- Compagnons : `h.kp`, rôles `KPR` (ami, chasse, moine, chef, trans), `kpNew/kpR/kpV/kpUp`. Un texte qui dépend du genre s'écrit `{masc|fem}` (celui qui parle) ou `[masc|fem]` (le héros) et passe par `kpG`.
- Scènes : `KPS[nom](fin, q)` avec `kpSc({p,t,r,cast,st,end})` ; mises en file dans `h.q`. Échanges de mission : `KPM[k] = {b, r}` ; les services de garnison passent par `kpSv` (appelé par `svDone`).
- Foyer : `FYJ` métiers, `FYQ` disputes (quatre réponses, une par caractère `fyK`), `FYE` apprentissages (`c.et`), `FYV` petites histoires, `fyFest` fêtes. Tout avance dans `fyDay2`, et se raconte par `fyNews2`.
- Armes du héros : `HWP` (énergie, force, écart, coup net) et `hwR` ; `WPN` reste la table de tout le monde.
- Accueil : `hmOpen/hmOff/hmGo`, état `HOM`. **Les tests ouvrent `index.html#jeu`**, qui saute l'accueil. Menu en onglets : `hmSort` range les boutons ; un nouveau réglage s'ajoute à `HMW` ou dans la section `[data-ht="reg"]`.
- Déplacement : `tcG().ms` (0 clavier, 1 suivre, 2 cliquer), état `MSI`.
- Noms déjà pris : `HM`, `h0`.

## Capitaine et ports ennemis (v0.63)

- `h.nv` : le navire du soldat (nom, coque, équipage, moral, degrés `sa/ra/co`, planches). `SEA` : la sortie en cours, jamais sauvegardée ; recharger ramène au quai. `capFrame` remplace `sdFrame`, `capRender` remplace `render`, sauf pendant l'abordage (`vbB()`), qui réutilise `vbGo`.
- Dans `SEA`, `pz=1` met la mer en pause (dialogue, pont, prise). Toujours le remettre à 0 dans le rappel de `dlg`.
- Un navire se dessine à tout cap avec `capDraw` (profil `cpWf`, hauteur `cpGz`). Pas d'image fixe.
- `ptSq(i)` : notre escadre en blocus devant la région `i`. `ptDw(c)` règle la faim du siège, `ptGo()` l'assaut par le port (brèche `wallT=4` côté mer, `M.gate=null`), `ptRaid(id)` le coup de main.
- Tests qui lisent le fichier du jeu sur le disque : ne pas leur passer `#jeu` ; ce suffixe ne sert qu'à sauter l'accueil dans l'URL.

## Appli installable (v0.64)

- **À chaque version, changer `C` dans `sw.js`** (`royaume-v` + `VER`). Sans cela, les appareils installés ne reçoivent rien. La page compare ce nom à `VER` pour annoncer la nouvelle version.
- `sw.js` sert toujours la copie locale ; il ne va sur le réseau que pour s'installer. Il n'efface que les caches `royaume-` (l'origine github.io est partagée).
- `a_inst` : `insApp()` (lancé comme appli), `insSite()` (page installable), `insOpen()` (carte d'installation), `insOut/insIn` (toutes les parties dans un fichier `{royaume:1,k}`).
- Sur iPhone, l'appli a sa propre mémoire, séparée de Safari : prévoir l'import des parties.
- Le site GitHub Pages est servi depuis `main`. Une version n'arrive chez les joueurs qu'une fois sur `main`.

## Son (v0.65)

- `a_son1` : orchestre `auMake(cx)` (bus musique, ambiance, bruitages), bruitages `AUG`, boucles `AUB`, nappes `AUL` réglées par `auSet`. `a_son2` : compositeur `mzMake(climat, culture, graine)`, table `MZK`, cultures `MZC`, thème écrit `MZTH`. `a_son3` : `auScan` (ce que la caméra voit), `auMood`, `auMix`, `auOne`, `auAct` (coups, appelé par `act`).
- Le hasard du son utilise `AUR` ou `Math.random`, **jamais `rnd()`** : sinon la simulation change.
- Le contexte audio ne naît qu'au premier geste (`auGo`). Les gros sons sont calculés dans un Worker, avec repli sur place.
- Contrôle sans oreille : rendre dans un `OfflineAudioContext`, mesurer crête, volume moyen et justesse (retard de la corde pincée = N0+1+u−fr).

## Soldat : plan de bataille, difficulté, personnes (v0.66)
- `gp*` / `GPL` = plan de bataille. `gpStart()` l'ouvre quand l'armée est rangée ; `gpOpen(k,ed,live)` : `ed` = on commande, `live` = réouverture en plein combat. Repère : `r` vers la droite, `f` vers l'ennemi, autour de `cx,cy`. `gpGo()` pose les troupes et donne les ordres (`btPlan`, puis ordres propres à chaque bloc).
- Dessin dans `gpBg` (terrain, une seule fois), `gpUn` (figurines par `warSpec`/`rigImg`), `gpArr`, `gpDraw`. `GPM` = données du siège en cours, `gpCamp` choisit le camp devant la porte par parcours en largeur.
- `PDT` = réglages par mission : `us` coups reçus par les nôtres, `th` coups reçus par l'ennemi de la part des nôtres, `fh` vie ennemie, `hd` coups du héros, `hr` coups reçus par le héros, `rg` récupération, `bd` bandages. Mesurer avec un joueur automatique avant de changer.
- Carte de guerre : `gmBase()` peint le fond depuis `geoMake` (en cache), `gmReg()` étend chaque région depuis sa ville avec un coût fort sur fleuves et crêtes, `gmMap(S)` ajoute teintes, front, villes, noms et flèches. Ces frontières sont décoratives : le jeu garde `geoRas()`.
- `gm*` = carte de guerre, armes, sièges, dilemmes, ordres ; `eqv*` = équipement ; `nr*` = choix de la personne.
- `SDH.lk` appartient à la caméra : ne pas réutiliser. Une position non numérique (NaN) envoie la caméra hors du monde sans erreur visible.

## Cinématiques (v0.67)
- `kq*` = moteur : `KQP` (postures communes soldats et habitants), `v.cq` (ce que l'acteur porte et ressent), `kqStep` (étapes `pr`, `at`, `tint`, `sou`, `snd`, `sh`, `ecl`, `mus`, `bg`, `br`). La liste des clés est en commentaire en tête du module.
- `kpSc({p,t,r,cast,st,end})` place les acteurs autour d'un point dégagé (`kpClr`) ; `at(x,y,zoom)` donne une position de caméra, `kpO(A,x,y)` une position d'acteur.
- `kpAc` crée un acteur de passage (`tmp`), effacé à la fin. `kqRoad()` donne la vraie route qui sort de la ville.
- Vérifier une scène par planche d'images (une capture toutes les 1,5 s), sur ordinateur et en 390x844, jamais seulement par test sans image.
- Les tests qui copient le fichier du jeu doivent recevoir un chemin sans `#jeu`, sinon ils échouent sans rien vérifier.

## Une histoire par peuple (v0.68)
- `STY[culture]` = tout ce qui remplace l'histoire commune : `CH` chapitres, `R` rôles, `M` missions, `G` buts, `P` répliques avant et après, `T` conversations, `O` textes des scènes communes, `S` scènes propres, `A` scènes ajoutées après une mission, `D` choix de guerre, `ep`/`fin`/`co` fins. `G.hr.st` garde l'histoire choisie, vide pour l'histoire commune.
- `stSync()` réécrit les tables communes (`SDM`, `KPR`, `KPT`, `KPM`, `KPS`, `CHA`...) à partir de la copie `ST0`. Ajouter une clé dans une table commune oblige à vérifier qu'elle est bien remise en place.
- Les conséquences des choix communs sont dans `STE`, pour que chaque peuple change les mots sans changer l'effet.
- Genre : `{masc|fém}` selon qui parle, `[masc|fém]` selon le héros. Pas dans les descriptions de `D`.
- Décors de scène : `{k,x,y,s}` dans `pp` ; `v` et `dx`/`dy` pour suivre un acteur. `mer:1` dans `kpSc` cherche un rivage. `stNeige(1)` met tout le sol en hiver, à remettre à 0 dans `end`.
- Dans un dialogue de scène, 'x', 'y', 'z' désignent les acteurs de passage dans l'ordre de `cast`, pas dans l'ordre de création.
- Vérifier chaque histoire en homme et en femme, à la recherche de `undefined`, `{..|..}` ou `[..|..]` restés dans le texte.

## Parler, entrer, agir (v0.69)
- `itScan()` range à part les gens (`IT.p`), la porte (`IT.d`) et le geste possible (`IT.a`), avec une marge pour que la cible ne saute pas. `itGo('talk'|'door'|'act')` exécute. Ne jamais remélanger les trois dans une seule liste triée.
- `itPick` met le jeu en pause : la liste ne bouge plus tant qu'elle est ouverte. `itConv`/`itTop` ouvrent les sujets ; `STY[peuple].tp=[{t,if,r}]` ajoute des sujets propres à un peuple.

## Portraits et lumière (v0.70)
- `ptURL(u,{e,m,b})` dessine un visage de 64 points (`ptSp` déduit les traits de l'identité, toujours les mêmes). `porIm(u,w)` passe par là, mais seulement si `ptRl(u)` dit que la personne a un rôle dans l'histoire ; sinon elle montre sa silhouette en pied (`.ptn`) ; `ptDl` empile bouche fermée, yeux clos et bouche ouverte dans la boîte de dialogue ; `ptEx(texte,qui)` choisit l'expression.
- `lqDraw(c)` pose la lumière à la fin de `render()` : une nappe basse définition (couleur du ciel `lqSky`, plus un halo par entrée de `LIGHTS`) multipliée sur l'image. Pour éclairer quelque chose de nuit : `LIGHTS.push({glow:[x,y],r})` pendant le dessin.
- `lqLit(b)` dit quels bâtiments veillent. `LUX` est déjà pris dans le jeu : préfixe `lq`/`LQ`.

## Grandes batailles (v0.71)
- `gbOpen(o)` ouvre le champ de bataille (`GB`), `gbSim` le joue sans image (`o.auto`). Règles et IA : `gbTick`, `gbAi` ; dessin : `gbRender` ; commandes : `gbTap`, `gbCmd`, `gbUi`.
- Le décor est un vrai morceau de monde : `glWith` fabrique une partie provisoire, `glMake` y pose terrain, champs, hameau, ville selon un plan et rempart, `gbLand` en tire une image (environ 2 s, faites pendant l'écran d'annonce). `glWith` doit toujours remettre la partie du joueur en place.
- Options de paysage : `bio` (terrain), `cl` (climat forcé), `pays` (culture des maisons), `ville` (0 à 4), `sd` (graine).
- Batailles de campagne : `KBB[histoire][mission]` (`f` = taille de l'ennemi, `na` = taille de notre armée, `q`/`c` = la question et les choix). Les missions passent par `SDM[k].go/tk` ; `ms.st==='gb'` survit au rechargement, et `kbTk` rouvre la bataille.
- Équilibrer par simulation, jamais à l'oeil : au moins 10 parties par choix, en délégant. Le choix le plus faible doit garder environ une victoire sur trois.
- Dans un siège, vérifier que l'assaut continue quand le bélier est détruit (échelles, piquiers), sinon la bataille se fige.

## Duel des chefs et titres (v0.72)
- `gbDuT` propose le duel au contact, `dzGo` l'ouvre ; état dans `GB.dz`, un pas de jeu dans `dzStep`, l'adversaire dans `dzAi`, le dessin dans `dzDraw`, la fin dans `dzEnd('gagne'|'perdu'|'fuit')`. Styles d'adversaire : `DZL`. `dzLieu` cherche un cercle au sec.
- Tester avec de vraies touches et de vrais doigts (événements tactiles), pas seulement en écrivant dans l'état.
- Dans un dialogue, toujours passer le titre par `nrTit` : il coupe la description du rôle. Le rôle complet n'apparaît que dans le Carnet (`kpChf`, `kpKit`).
- Duel libre : `duPage` (accueil), `duOpen`, `duFin`, `duCmd` ; `g.o.libre` coupe tout lien avec le soldat de la partie, `g.o.dz` règle l'adversaire. Doit marcher sans aucune partie commencée.

## Campagnes sur la carte (v0.73)

- `CPX[histoire]={mission commune:mission propre}` remplace une étape par une autre, une pour une (`cpFlow`, appelé par `stSync`). Le nombre d'étapes de `CPL` ne change jamais : les anciennes parties restent valides.
- `CQD[k]` décrit une carte : `nodes`, `ed` (chemins), `res`, `init`, `open`, `goal`, `arr`, `acts`, `ev`, `chk`, `way`, et le décor (`land riv mt fo des nei nom pal`). `suite:'k2'` enchaîne sans retour à la caserne.
- Mission : `Object.assign(SDM,{k:{...,...cqMi(k)}})`, textes dans `STY[x].M/P/G/A`. Batailles par `cqFight(o,ok,ko)`, armée adverse par `cqFoe(L,force,camp)`.
- `h.cqo[k]` garde le résultat (armée, ressources, drapeaux) ; `cqF1` le fait peser sur `dernier` et `cap2`.
- Le dossier de test hors ligne (t127) doit contenir les icônes et le manifeste, sinon le service worker n'est jamais prêt et le test se bloque.

## Coups visés et bataille libre (v0.74)
- Endroits : 0 bras d'arme, 1 bras du bouclier, 2 jambe droite, 3 jambe gauche (vus de face). `u.w[z]` 0..100, ajouté par `dzWd` ; effets lus par `dzLg` (jambes) et `dzAr` (bras d'arme). `u.gz` = garde haute 0 ou basse 1, `I.z` = endroit visé par le joueur, `dzZone` celui de l'adversaire, `f.hz` = habitudes du joueur.
- Un changement d'aspect (bandage, bouclier lâché, bras perdu) exige une nouvelle clé `S.k`, sinon l'image en mémoire ressort.
- Gestes : attaques `c0..c3`, `d0..d3` (lames), `l0..l3`, `m0..m3` (lance) dans `ATK` ; réactions `h*`, `s*`, gardes `bh bb ph pb`, parades `xh xb yh yb`, blessés `zi*`, `zw*` dans `WDP`. `dzPo` choisit. Garder la pointe de l'arme au-dessus du sol : hauteur de main > longueur × sin(angle).
- Bataille libre : `BAL` (choix), `blPage`, `blMk` (fabrique les options, utilisable avec `gbSim`), `blOpen` ; `g.o.lb`. `BLF` = poids mesuré de chaque peuple : le remesurer en faisant jouer l'ordinateur des deux côtés si `KBA` ou `GBT` change.

## Campagne d'Asie (v0.75)

- `CPX.asie={sieg1:'trois',bourg2:'dynas'}` : deux cartes du moteur `cq` (`CQD.trois`, `CQD.dynas`). `vengee` n'est jamais remplacée.
- Crochets de `CQD[k]` : `tour` (jeu par tours, pas de marche), `solo`, `noed` (ni routes ni noms dessinés par le moteur), `bg()` (fond peint), `under`, `over(x,S,sc,r)`, `ui(S,C,bt,n)` (panneau), `men(S)`.
- `trois` : préfixes `tr*`/`TR*` (`TRX` chefs, `TQH`/`TQC`/`TQW`, `TRZ`). `TRK TRW TRC TRH` sont déjà des variables du jeu.
- `dynas` : préfixes `dy*`/`DY*`. `DYM` maisons (chacune a un `hab` qui sert d'indice), `DYN` pavillons, `DYP` partis, `DYA` actions, `DYT.an[saison]` puis `DYT.ev[clé].f(S,q,suite)` : renvoie des répliques, `null` pour passer, `undefined` si l'événement appelle `suite` lui-même. `dyX({san,leg,or,co,af,…})` applique les effets, `dyTomb` rejoue l'année.
- Le résultat reste dans `G.hr.dynas` et `G.hr.trois` : force des dernières batailles, épilogue (`dyEpi`).
- Scénographie : `vsGen` (entrée d'un général), `vsCite` (vue de cité).
- Portraits de cour sans casque : `cqW(n,role,'asie',{m,age,k:0,tn:couleur,ar:0,noble:1})`. `k` met une armure à la couleur du camp.
- Avant d'ajouter un module, vérifier que ses noms globaux n'existent pas déjà dans la page.
- Un test qui marche dans la ville au premier matin doit répondre aux dialogues : la scène du chapitre 1 peut s'ouvrir et fige le personnage, c'est voulu.

## Pays, qualités, arènes, jeux (v0.76)
- **Pays des histoires** : entrées `pays:1` de `WTY` (`medit`, `trois`, `kongo`, `cierges`, `sahel`). `mer(u,v)` = terre ou eau, `mt` = chaînes, `lit` = fleuves, `p`/`roy`/`aut` = cases du joueur et des royaumes, `nom` = noms des cases, `home`, `s` (graine). `PAYC[cult]` donne le pays, `payKings` pose les royaumes, `payTerr` rétablit les frontières après l'histoire simulée, `payCard` dessine l'aperçu. `sdForm0` ignore le choix de carte.
- **Qualités** : `G.hr.pr` (1 à 5) et `G.hr.pp`. `prL(k)` = niveaux au-dessus de 1, hissée car la sauvegarde se lit avant les modules. En duel les valeurs sont copiées dans `f.A.q` (`prQ()`). `prPt(n)` donne des points.
- **Arènes** : `ARNE[k]` (décor peint une fois dans `ARLG`), `arOuvre({arn,foes,…})`, `duOpen` pour l'accueil. `rx/ry` = piste, `gl` = glisse, `ho` = roulis, `jeu:1` = réservée aux jeux.
- **Jeux** : `jeOuvre({k:'lutte'|'sumo'|'course',cu,ad,lv,foe,fin,cmd})`. `f.jeu.tick` remplace la boucle du duel. `jeDefi(q,gagné,perdu)` ouvre un jeu au milieu d'un dialogue de carte et reprend avec les répliques rendues.
- **Grands jeux** : `jxDeb`, `jxTour`, `jxFin`, `jxCmd` ; `jxOut` reste la sortie commune.
- **Terrain de bataille** : `gbHt(x,y)` hauteur, `gbHill` avantage, `BLI` lieux, `BLS` tailles, `KBZ[peuple][mission]` = effectif ennemi, réglé avec le robot. Un écart de 0,1 suffit à renverser une bataille : bouger par petits pas.
- **Piège** : avant de livrer, comparer les noms globaux des modules à la version précédente. `PRC` et `ARW` étaient déjà pris : l'un cassait les objets portés, l'autre le choix des armes, sans erreur au chargement.

## Bantous : palabre, ports, table (v0.77)

Trois campagnes de carte (`CQD`) propres aux Bantous, dans l'ordre : `chefs` (remplace `sieg1`), `compt` (remplace `bourg2`), `traite` (remplace `cap2` et termine l'histoire : `SDM.traite.fin=1`, accepté par `sdWin` et `cpSkip`).

- **Palabre** (`pb*`, `PBD[clé]`) : moteur de discussion à jauges, scène dessinée (`pbBg`, `pbScn`). `D.eu=1` passe à la table européenne (`pbBgT`, `pbScnT`), `D.N` remplace les libellés des gestes.
- **Chefferies** (`nz*`, `NZC`, `NZCI`) : l'état est dans `S.f.C`. Le résultat est `G.hr.chf={L,pro,rp,par}`, L = alliées.
- **Ports** (`cz*`, `CZP`, `S.f.T` ports, `S.f.N` navires, `S.f.D` débarquement, `S.f.Q` file d'événements). Résultat `G.hr.cmt`. Scène du port dessinée à partir de l'état (`czBg`, `czScn`, `czNef`).
- **Table** (`tz*`) : `TZC` sept clauses à quatre rédactions, `TZA` atouts tirés de `chf`, `cmt` et des compagnons, `TZS` séances, `TZNU` nuits, `tzOu(e)` choisit la fin (`paix frag tria soum`, plus `resi` si on quitte la table). Résultat `G.hr.trt`. Les textes de fin et la dernière scène dépendent de `trt.o` ; sans `trt` (vieille partie), l'ancien texte reste.
- `D.scn=1` : un appui sur le dessin ferme la scène et revient à la carte. `D.noed` et un nœud factice suffisent quand il n'y a pas de carte : la scène est peinte par `D.over`.
- Ne jamais utiliser une clé de `S.f` déjà prise par le palabre (`P`). Les objets évalués au chargement ne doivent pas appeler `pbW`, `czVi()` ou `kpV` : passer par des fonctions.

## Europe : foi, escorte, États (v0.78)

Deux campagnes de carte (`CQD`) propres à l'Europe : `conv` (remplace `sieg1`) et `etats` (remplace `bourg2`). La scène du vœu (`STY.europe.S.voeu`) suit la levée et pose `h.vf` (1 vieille foi, 2 réforme) et `h.voe`.

- **Églises** (`eg*`, `EGS` styles, `EGP` styles permis par religion, `EGD` tailles) : `egOf(b)` donne le style (choisi dans `b.es`, sinon tiré de l'id). `G.relig` peut être `null` : passer par `egRe()`.
- **Escorte** (`es*`, `ESC[clé]`, état `S.f.E`) : trois gardes `g`, trois files `b`, allure `m`, embûches `pl` placées au départ, donc rejouables après une sauvegarde.
- **Conversion** (`clo*`, `CL*`) : villages `S.f.V`, carnet `S.f.H` (`eu` = version écrite, `vt` = version vraie, `c` = corrigée), sermon `S.f.P`. Résultat `G.hr.cnv`.
- **États** (`et*`) : sièges `S.f.st`, motions `ETO`, votes `S.f.vt`, promesses `S.f.D`. Résultat `G.hr.eta`. `eta.py` et `pre.py` (bloc-notes) ont servi à régler la difficulté.
- `CQD.x.scnOn(S)` : quand une scène recouvre la carte, le pion de la troupe n'est pas dessiné.
- `cloP(nom,rôle,options)` : portrait civil. Sans `ar:0`, un personnage de campagne sort en armure.
- Les poses ajoutées dans `WDP` doivent l'être aussi dans `HBP` pour servir dans les intérieurs (`rmDo`).
- Fins : les textes lisent `h.cnv` et `h.eta`, chacun peut manquer (vieille partie). Les tester séparément.

## Peuples précis et jeux (v0.79)

- **Données** (`PEU[clé]`, 30 peuples ; `PRG` les régions) : `c` région (clé de `CULTS`), `n d nm nf sur towns rival ti col`, `wx` armes propres, `u` unités propres, `ar` armure, `j:{k,v,ti,d,arn,w,wx,pi,out,nu}` le jeu. Helpers : `ppR(k)` région d'un peuple (ou d'une région), `ppN(k)` nom, `ppL(region)` liste, `ppAd` adjectif, `ppPk` valide un choix.
- **Champ `.pe`** partout (`G.pe`, `G.hr.pe`, royaumes). Surtout pas `.pp` : c'est déjà la population des royaumes.
- Une fonction qui reçoit une « culture » peut recevoir un peuple : passer par `ppR()` avant de lire une table par région. `gbSpec`, `kbCol`, `KBA`, `BLF` acceptent les deux.
- **Le choix du peuple n'existe pas dans les histoires écrites** (demande de l'utilisateur) : seulement ville, `commune`, bataille libre, duel et jeux.
- **Jeux** : registre `ppJo` (clé `k` ou `k:v`), ouverts par `jeOuvre`. Un jeu dessiné pose `J.tick` et `J.draw`, finit par `joFin(f,gagné,[titre,texte,conseil])`. Aides de dessin `jo*`, décors `ppDec`, public `joPub`. Lutte : variantes dans `LTV`. Duels : `PPDT`, sortie d'estrade `ppOut`. L'écran de fin d'un duel lit `f.jtx` et jamais `f.jeu` (sinon le dessin croit être dans un jeu et plante).
- **Arènes** : une entrée de `ARNE` (sol, gradins `gr()`, `deco`), puis son nom dans `ARO` pour la page du duel. On peut partir d'une autre avec `{...ARNE.lices, …}`.
- **Équilibre** : `BLF.lames` et `BLF.poudre` ont un facteur par peuple (plus grand = plus fort à nombre égal, donc moins d'hommes). À refaire avec `gbSim(blMk())` si on touche aux unités. La difficulté des jeux se règle avec un robot qui appelle `dzTick(1/60)` en boucle, dessin coupé.
- **Vérifier les noms globaux** : `ppLs` était déclaré dans deux modules, le second écrasait le premier sans erreur.
- **Tester les boutons avec de vrais appuis** (`touchscreen.tap`, `mouse.click`), pas en appelant la fonction : la couche `.dzu` couvrait le panneau `.gbm`, et les tests par appel direct ne voyaient rien.

## Cadrage des cartes de campagne et tailles d'écran (v0.85.1)

- **Tailles à tester** : 390×664 et 750×342 (iPhone à encoche dans Safari), 667×331 et 375×548 (iPhone SE), en plus de 390×844. **Ne jamais se contenter de 844×390** : sans `viewport-fit=cover`, Safari retire l'encoche et un téléphone couché fait moins de 760 px. Toujours en `deviceScaleFactor: 2`, sinon la taille des icônes sur toile est fausse.
- **Règles CSS** : pour une mise en page qui change de structure, `(max-width:760px) and (orientation:portrait)` d'un côté, `(max-height:520px) and (orientation:landscape)` de l'autre. Deux règles qui peuvent s'appliquer ensemble se mélangent (la carte avait disparu ainsi).
- **Caméra** : `cqView` cadre les points de `cqFoc()` (armée et destinations, ou tout si `cqLoin()`), avec des marges en pixels. `C.zm` zoom du joueur, `C.tv` carte entière, `C.ox/oy` décalage **en unités de carte**, `C.cx/cy/k` ce qu'on voit. `cqPlan()` est faux pour les salles et les scènes. Nouvelle carte qui déborde vers le haut (bannières) ou le bas (effectifs) : ajuster `mg`.
- **Noms** : passer par `cqLab(x,liste,r,k)`, qui évite les recouvrements. **Destinations en boutons** : `cqDe`.
- **La toile suit `.cqm`** par `ResizeObserver` : ne pas supposer que le bandeau a sa hauteur finale à l'ouverture.
- **Contrôle** : `lieux.js` vérifie sur onze tailles que chaque lieu est à l'écran, sous aucun bouton, et répond au doigt ; `trajet.js` joue un vrai déplacement, un glissement et un pincement.

## Déroulés d'histoire (v0.85)

- **`FLW[histoire]`** décrit un déroulé : `C` (chapitres `{l,n,d,a,S:[étapes]}`), `j` (anciens repères vers les nouvelles étapes), `rg` (une phrase par grade), `Y` (ce qui remplace `STY[histoire]`). **`flDef(histoire,{étape:{…}})`** décrit une étape : `au` (`suite`, `lieu`, `nuit`, `aube`), `at`, `ob`, `ti`, `t`, `sc`, `intro()`, `play(gagné,perdu,ms)`, `ok(r)`, `ko(r)`, `perdu()`, `une` (ne se rejoue pas), `saut()` (étapes à sauter ensuite).
- `h.fl` marque une partie au nouveau déroulé. Sans lui, la partie garde `CPL` classique : toute condition d'enchaînement ancienne doit tester `!h.fl` (le bilan de `cqEnd` se disait deux fois).
- **Panneaux de jeu** : `flPanel(html,classe)`, boutons `data-fl`, objet `FLJ={tap,auto,get oc}`. Chaque jeu fournit `auto()` (bien jouer) : c'est ce qui permet au robot `fil.js` de finir une histoire en une minute. Bouton de validation en `position:sticky;bottom:0` si la liste dépasse.
- **Équilibrer hors du jeu** : sortir la logique en fonctions pures (`solIni`, `solAct`, `solNuit`) et comparer dans Node un joueur attentif, un joueur au hasard, un partage égal et « ne rien faire ». Un jeu où le partage égal gagne toujours n'est pas un jeu.
- **Bataille navale d'histoire** : `SEA.hist={w,l,nv}` ; ne pas utiliser `SEA.fl` (c'est l'éclair des orages). `capAI` vise `SEA.me` : pour des alliés, échanger `SEA.me` le temps de l'appel.
- **Scènes** : `at()` recadre seul quand l'écran fait moins de 480 px de haut. Personne à `(0, 1.3)` quand `fire:1` : on croit que la personne brûle.
- **Duels** : le style d'un adversaire (`st`) doit exister dans `DZL` et l'arène (`arn`) dans `ARNE`, sinon le duel plante ou s'affiche faux. Un robot qui termine le duel par `o.fin(...)` ne le voit pas : lancer aussi chaque duel avec le vrai moteur (`dzGo`) pendant quelques secondes.
- **Arène sans gradins** : `sol:null, libre:1, gr:()=>({n:…,H:0,dh:0})` et `peint(px)` pour toute l'image. Son danger se met dans `KDD[k]` et `kdLieu`, son dessin au sol dans `kdSol`.
- **Jamais plus de 100 ms d'un seul bloc quand un bouton est à l'écran.** `gbLand` figeait 2 à 3 s (×4 sur téléphone) : le bouton semblait mort. Mesurer avec `PerformanceObserver({entryTypes:['longtask']})` et `Emulation.setCPUThrottlingRate` 4. Le remède : `glPart(climat,jour,culture,graine,function*(){… yield …})` entre dans la région du terrain, peint 16 à 26 ms, puis ressort (`glEtat`/`glPose` gardent et rendent tous les globaux). Une valeur `yield .4` donne l'avancement.
- **`#gb` sert aux duels et aux batailles** : la classe `dz` cache `.gbt`, `.gbs`, `.gbb`, `.gbk`. Elle restait après un duel d'arène et la bataille suivante n'avait plus de boutons. `gbOpen` et `gbClose` remettent `className` à vide. Tester les écrans **à la suite** (duel puis bataille), pas seulement chacun depuis une page neuve.
- **Robot tactile** : un arrêt « pas fini » est souvent un écran que le robot ne connaît pas (mise en scène `#vs` et son « Continuer », partie de go, carte de campagne longue). Regarder l'image avant de conclure à un blocage.
- Une nouvelle histoire ne reprend aucun de ces temps déjà usés : être interpellé au début, la ronde au marché, les cinq mannequins, l'interrogatoire en trois questions, « le lendemain ils attaquent ».

## Champs du héros déjà pris (v0.84.2)

- `h.jr` est le journal (liste), `h.pt` le blessé porté, `h.pp` les points de qualité, `h.fb`, `h.foi`, `h.stb`, `h.or`, `h.lord` servent au moteur. **Avant de poser un drapeau d'histoire `h.xx`, chercher `h.xx` partout.** Le serment d'Asie écrivait `h.jr=1` et plus rien ne se terminait ensuite.
- Essai à garder : jouer chaque scène (`{s:'…'}`) avec chaque choix, et comparer la nature (liste, nombre, texte) de tous les champs de `G.hr` avant et après.

## Boutons touchables et changement de partie (v0.84.1)

- Le panneau `#gb .gbm` change de classe selon l'écran (`bas` = `pointer-events:none` pour laisser voir le jeu). **Toujours remettre `className='gbm'`** en ouvrant un nouvel écran (`gbOpen`, `gbIntro`, `gbDuelAsk`).
- `scFerme()` ferme tous les plein écrans ; `capReset` l'appelle au chargement d'une partie. Tout nouvel écran avec sa propre boucle doit y être ajouté, et sa boucle s'arrêter seule si `G.hr` a disparu.
- **Robot tactile** : pour chaque bouton visible, `scrollIntoView` puis `document.elementFromPoint` au centre ; si l'élément trouvé n'est pas le bouton, le bouton est mort. À passer en 390×844 et 844×390, après un duel et après un mini-jeu.

## Tournoi des villes (v0.84)

Préfixes `tr*` (fonctions, minuscule) et `TR*` (tables). **Le module des chefs de guerre d'Asie possède déjà `TRT`, `TRH`, `trLv`, `trNm`, `trSw`, `trP` et les classes `.trb .trh .trt .trf .trd .tral`** : vérifier avec une recherche avant d'ajouter un nom. Deux `var` du même nom dans deux modules ne provoquent aucune erreur, le second écrase le premier au chargement.

- **État** `T` (JSON pur, sauvegardable tel quel) : `m` mode (`libre`, `soldat`, `regne`), `p` peuple du joueur, `h` hôte, `d` jour 0 à 4, `s` écran (`arr mat vu mi res soir soirR fin0 fin`), `D[0]` nous, `D[1]` l'hôte, `eq` l'équipe, `ev` les peuples dont on joue l'épreuve, `or` la bourse. Rangement : `localStorage.royaume_tournoi`, `G.hr.trn`, `G.trn`.
- **Déroulé** : `trOuvre(T)` → `trCmd('go'|'j'|'v'|'m:i'|'x'…)`. `trJeu` lance l'épreuve dans `GB` et récupère le résultat ; `trVuGo/trVuDit/trVuFin` font l'épreuve depuis la corde ; `trJour` donne les points ; `trSoir` tire une soirée ; `trFin0` puis `trDefi` règlent la finale ; `trRentre` rend la bourse et pose le trophée.
- **Textes** : `TRCO` (7 familles d'épreuves, 6 situations, trois cris bon/neutre/mauvais), `TRSO` (soirées `{k,h,n,x(V),c(V)}`, chaque choix rend un texte ou `{jeu}`), `TRTO` (trophées et gardiens). Le nom court d'un gardien passe par `trCh`.
- **Dessin** : `trCamp` (ville de l'hôte derrière, tentes, foule, feu), `trVue` (épreuve animée vue de la corde), `trIm(p,taille)` (trophée), `trGloire`.
- **En ville** : bâtiment `tr_soc` (haut lieu `hl`), ses trophées lus dans `G.trp`.
- **Essais** : jouer un tournoi entier en mode corde et en mode jeu sur ordinateur, téléphone debout et couché ; toutes les soirées et tous leurs choix ; les six fins ; reprise d'une sauvegarde dans chacun des trois modes.

## Hauts lieux, missions propres, chapitres, vent (v0.83)

- **Hauts lieux** `HL` : trois bâtiments `hl_*` par histoire (type dans `DEF`/`MODELS`, `HLD(type)` pour les reconnaître). `hlOld()` les ajoute aux anciennes parties et fait une seule fois la migration des chapitres (`h.v83`). « Regarder » passe par `hlSee` ; textes dans `a_2dits`.
- **Missions propres** `JMD[st][k]` : elles prennent la place de `voleurs` et `repr2` sans changer la campagne (`jmSync` remplace l'entrée de `SDM`, `JMO` garde l'original). Sur échec : recommencer ou `h.jmf=k` (mission d'origine). Enquêtes : `ENC` (affaires), `ENQ` (en cours), `enqGo/enqUi/enqTap`, panneau `#eqP`. Ne pas déclarer `EQ`, déjà pris.
- **Chapitres** `CPB=[0,6,10,14,18,22]` ; `cpI(k)` retombe sur `CPL0` quand une histoire a retiré la mission `k`.
- **Mer** : `MEK` (types de navire), `S.wi` (vent), `mePol` (allure), `meFl` (flanc ou étrave), `meEn` (enfilade), `METP` (caractères des capitaines), `meHud`. Avant la v0.83 le vent n'existait pas en mer.
- **Scènes communes** : elles sont dans `STY[st].O.<scène>` (pas dans `P`, réservé aux missions). Les suites passent par `STE.*` : `grace(1|0)`, `adi(1|2|3)` (3 = bandage), `doute(1|0)`, `ban()`. Attention, `STE.doute(0)` met la personne en geôle : la faire parler **avant**, avec `kpV('trans')` capturé, sinon `kpD` retire sa réplique.
- **Ne pas répéter la charpente** : quand une scène existe dans les cinq histoires, changer qui parle en premier, le nombre et la nature des choix (geste, parole, silence), et les indices sous les boutons. Un audit des phrases communes aux cinq histoires repère les reprises.
- **Lieux de culte** (`fo*`) : `foK()` rend la foi du joueur, sinon celle de l'histoire (arabe→`punique`, asie→`bouddhisme`, bantou→`bantou`, ouest→`islam`, europe→`null`). `foB(b)` choisit le modèle (`RELM`, avec `sahel` pour l'islam d'Afrique de l'Ouest), `foRoom` meuble l'intérieur, `foL('a'|'l'|'d')` écrit « à la mosquée », `FOG[foi]` porte les phrases et les gestes. Ne plus écrire « église », « messe » ou « curé » dans un texte commun aux cinq histoires. Les noms de bâtiments viennent d'`applyRelig()`, appelé par `stSync`.
- `SEA`, `GB`, `ENQ` sont des écrans pleins : au téléphone, vérifier que le bouton « Carte » et la barre du haut ne passent pas dessous.

## Carte vivante des campagnes (v0.82)

- Une campagne `CQD[k]` peut être en temps réel : `live(S,dt)` est appelé par `cqLoop`, `tap(x,y)` remplace le clic sur un lieu, `rt` = jours par seconde (défaut `RZT`).
- Moteur `rz…` : marcheurs `S.f.C` = `{id,k,s:0 nous|1 eux|2 marchands,n,at,p,to,d,pv,fo,es,pa,wt,ml}` ; `rzGo` (chemin), `rzStep` (un pas), `rzChase`, `rzTurn`, `rzDs` (distance), `rzPos`, `rzEta`. `rzRun(S,dt,f)` arrête le temps pendant un choix, un dialogue ou une bataille. Les évènements passent par la file `S.f.Q` et une table (`RZEV`, `MREV`) dont chaque entrée rend une liste de dialogue ou `null`.
- `rzLose(n)` répartit les pertes en gardant huit hommes à chaque chef (`cqLose` avec `!u.g` ne trouve plus personne quand toutes les troupes ont un chef).
- La carte de décor : `nar` (nombre d'arbres semés au hasard), `deco(R,rn,x,q,at,D)` pour dessiner le sol. Noms des lieux : `rzNoms`. Articles : `rzDe/rzAu/rzMi` (« Le », « Les », « La », « L’ »).
- `routes` (préfixe `rz`) remplace `sieg1`, `marche` (préfixe `mr`) remplace `vengee`, par `CPX.ouest`. Résultats : `G.hr.rts`, `G.hr.mrc`, lus par `cqF1` et par `STY.ouest.fin`.
- Équilibrage vérifié par un joueur automatique : ne rien faire perd (ou une fois sur deux au bac), foncer perd, tenir les puits gagne.

## Bateaux (v0.81)

Préfixe `bx`. Profils au demi-pixel : `bxPeint(type,couleur,image,'nu'?)` → `bxImg` (cache `BXI`), posés par `bxPose(ctx,img,X,Y,s,sens)` ; types dans `BXG` par pays (`bxPays(peuple)`). Volume : `drawShip(c,x,y,a,taille,mv,id,{cu,own,war,kd,e,col,nh,...})`, gabarits `BXK`, choix par pays `BXV`. Le navire commandé passe par `bxCapN`. Pont du duel : `bxNavire` (aucun pixel où bleu > 2 × rouge : `vgNav` le rend transparent). Mer vue d'en haut : `bxMer`.

## Course 3D, arc, enchaînements, dangers, mer (v0.80)

- **Course** (`c3*`, `C3PL`) : pistes fermées par terrain (`c3Piste`), quatre couloirs, `crTick` pour les règles, `c3Scene` pour la vue (petite image `C3B` agrandie), `c3Cav` pour les cavaliers vus de dos. Le doigt passe par `J.ptr=c3Ptr` (moitié gauche ou droite de l'écran).
- **Arc** (`vz*`) : `J.Z` décrit le cadre de visée, `vzPtr` gère le doigt et la souris, `VZV` choisit entre les deux vues (retenu dans `localStorage`).
- **Combat** (`kd*`) : `KDC` enchaînements du joueur, `KDE`/`KDX` ceux des adversaires par style, `kdSt(n)` tire un style selon le niveau, `kdTic` gère la fatigue (`f.fg`, `u.smx`), `kdLieu` les dangers (état dans `f.kl`), `kdPeur` la peur de l'adversaire devant eux, `kdSol/kdObj/kdDev` le dessin dessous, au milieu et devant. Un nouveau lieu se déclare dans `KDD` (textes) et dans ces quatre fonctions.
- **Le duel attend « Commencer »** : `f.wt` reste à 1e6 tant que `ppGoj()` n'a pas été appelé (bouton, Espace ou Entrée). Un test automatique doit l'appeler.
- **Mer** (`vg*`) : `vgMer` (houle autour du navire et grosse vague), `vgPont` (la lame sur le pont), `vgDev` (écume et embruns), `vgEau` (pirogues et voile). Tout est calculé dans une petite image `Uint32Array` à la taille des pixels du jeu. Le bateau peint devient transparent là où il est bleu (`vgNav`).
- `gbSpec` renvoie un objet en cache : toujours le copier et lui donner une clé `k` propre avant de changer une option.

## Ordres, table de guerre, lieux, ateliers, choix, vie des peuples (v0.86)

- **Atelier en modules** : le jeu se construit hors du dépôt à partir de la version en ligne + modules `a_*.js` (insérés), `b_*.css` (ajoutés), `p_*.py` (remplacements exacts). Une erreur dans un `p_` arrête la suite sans bruit : lire la fin de la sortie. Vérifier les noms globaux à chaque nouveau module.
- **Ordres** (`kv*`) : `u.o={k:'att',t,me:1}` = ordre donné à la main. Rien d’automatique ne doit le remplacer tant que la cible tient debout.
- **Buts de bataille** (`mj*`, `MJB` noms, `MJM` par mission, `MJZ` effectif ennemi) : passer par `mjHud()` pour l’état. Équilibrer en déléguant tout, 6 à 8 parties : viser 60 à 80 % de victoires. Un écart de 0,1 fait passer de 8/8 à 0/3.
- **Enceintes** (`wq*`) : `wqIn(g,x,y)` dit si l’on est dedans. Ne plus supposer un mur droit (`mur.f`).
- **Lieux de scène** (`lz*`, `LZS[clé]`) : `kpSc({lieu:'clé'})` peint un décor derrière les acteurs au lieu de la ville. Tout récit qui nomme un endroit doit avoir son lieu.
- **Rencontres et compagnie** (`rl*`) : colonne, page « Avec nous », rencontres par histoire.
- **Ateliers** (`atl*`) : `atlOuvre('pir'|'che'|'arm',{hj})`. `hj` = partie de soldat (or du héros), sinon bourse libre dans `localStorage`. `atlHw(k)` donne l’arme en main (`m` dégâts, `rn` portée, `i.us` solidité) ; `atlHW(k)` remplace `WPN[k]` partout où la portée compte.
- **Choix** (`sx*`, `SXD`) : `h.sx={d1,d2}`, fins `localStorage royaume_fins`. `SDH.scq` empêche une scène d’en interrompre une autre.
- **Peuples** (`vq*`) : `vqK(b)` donne le peuple d’un bâtiment ou de la ville. Données `VQI` (intérieurs), `VQT` (étoffes), `VQP[peuple]` (`f` fête, `m` marché, `t` métiers). `vqOuvre(peuple,'mar'|'met'|'fet'|'vit',hj)`. Fête en cours : `G.vqf={k,d,x,y,S}` ; `vqLieu()` cherche une place sans mur, arbre ni maison. Un métier est une famille (`tis trac frap cuve tour`), un dessin (`vqJd`), une règle (`vqPas`), et `vqRobot` sait y jouer.
- **Pages plein écran** : les ajouter à la liste `body.home>*:not(…)` sinon elles restent invisibles à l’accueil sans aucune erreur.
- **Téléphone couché de 750 px** : il tombe à la fois sous `max-width:760px` et sous `orientation:landscape`. Les onglets y sont vite écrasés : `flex:none` dans la règle paysage.

## Le pays, les quêtes, la défense, les peuples en ville (v0.87)

- **Pays** (`py*`/`PY*`, écran `#py`) : mode à part, état `PY` (`C` pays, `R` régions, `ar` corps, `wr` guerres), enregistré seul par `pySave` sous `PYKEY`, jamais dans `G`. `pyTer(g)` est un générateur qui peint la terre par tranches ; `pyMk` crée ; `pyEc(id)` calcule l’économie ; `pyTurn` joue un tour. Données dans `a_1py` : époques `PYE`, sciences `PYT`, bâtiments `PYB`, partis `PYP`, lois `PYL`, événements `PYX`.
- Une guerre s’écrit toujours avec ses pertes `l:[0,0]` : `pyBtX` les lit. Un test qui pousse une guerre à la main doit le faire aussi.
- **Batailles du pays** : `gbOpen({py:1,pyc:{couleur:époque}})`. `pyTbW(e)` remplace les noms et les poids des troupes le temps de la bataille et doit être remis à 0 dans `end`.
- **Équilibrer le pays** : `pysim.js culture époque tours` joue seul et imprime une ligne tous les quatre tours. Regarder la part des villes, la stabilité et la dette, pas seulement le PIB.
- **Proclamation** : `pyCd()` (500 habitants, tous les bâtiments nationaux), bloc `pyKgH` dans le Conseil.
- **Quêtes** (`kz*`/`KZ*`) : `KZQ[histoire][rôle]` porte le texte, le lieu, le jeu `j` et les fins `f` ; `KZJ[nom](réglage, fin(1|0), quête, compagnon)` est le mini-jeu ; chacun fournit `auto()`. Résultat dans `kpR(rôle).qe` : 'a', 'b' ou 'x'. **Ne jamais mettre dans `j` une clé déjà lue par le moteur** (`k` est le nom du jeu : une couleur `k` faisait sauter la filature sans erreur visible).
- Un prénom écrit en dur dans une quête doit être absent des listes de prénoms du peuple, sinon il se confond avec un compagnon.
- **Panneau en paysage** : `.kzr4` met le plateau à gauche et les commandes à droite sous 520 px de haut ; en portrait tout s’empile.
- **Défense** (`df*`) : tout dans `G.host.df` (donc enregistré), secteurs `s`, groupes `q`. Règles sans image dans `dfPas(L,dt)`, joueur attentif `dfBot`. La sortie de nuit est dans `a_df3`.
- **Peuples en ville** (`np*`) : ressource `ouvr`, bâtiment `natel`, état `G.np` (`l` lassitude des acheteurs, `f` foire en cours). La ressource et le bâtiment sont posés tôt par `p_2.py`, car une partie se charge avant les modules.
- **Tester un jeu lancé depuis un autre écran** : un robot qui appuie au hasard ouvre l’écurie ou l’équipement et ne joue rien. Lister les écrans traversés et vérifier qu’on arrive bien à la fin.

## Le monde entier et le pays en temps réel (v0.88)

- **Temps** : plus de tours. `PY.m` = mois écoulés, `pyClk(dt)` fait avancer selon `PYZ.sp` (`PYVT=[0,1,2,5,10]`), `pyMonth()` joue un mois, `pyMvT(dt)` fait marcher les corps. Une décision passe par `pyQ` (file) : l'horloge attend tant que `PYZ.md` ou `PYZ.q` n'est pas vide. Les montants affichés sont annuels, les coûts passent par `pyK()`.
- **Monde** : `PYT1` (relief, régions, routes, traversées), fait par `a_4py` à partir de la graine ; `PYT1.kx,ky,ks` = place de la carte du royaume dedans. Tout se recalcule depuis la graine, rien du relief n'est enregistré.
- **Peinture du sol** : `PWB` = ouvrier de fond et ses carreaux `l:x:y` (`PWTS` tailles, `PWLOD` finesses), `pwLay` les pose, `pwGot` reçoit.
- **Carreaux de l'écran** (`a_5py`) : `PYW.L` = couche en cours (`pyLyN`, carreaux de `PYTS` points), `PYW.P` = couche précédente étirée dessous pendant un zoom. `pyScn(x,l,h)` choisit deux ou trois carreaux à peindre par image. **Ne jamais repeindre tout le fond d'un bloc** (75 à 255 ms). Après un changement, `PYW.dirty=1` suffit : `pyLyG(r,fl)` donne la signature d'une région, et seuls ses carreaux sont repeints. Toute nouvelle chose dessinée par `pyStat` doit entrer dans cette signature, sinon elle n'apparaît qu'au zoom suivant.
- **Contrôle des carreaux** : `n21.js` laisse passer des années, puis compare l'image tenue à jour à une image neuve : zéro point différent. `n19.js` mesure les images par seconde avec de vrais gestes.
- **Villes** : `pwPlO(r)` plan d'une ville (graine, taille, siècle), `pyTown(r,l)` image en cache à trois finesses.
- **Guerre** : `pyOrd` (ordre de marche), `pyWarS` (déclaration), `pyBtAsk` → `pyBtGo` → `gbOpen` (bataille). `PYBQ` règle la force par époque (attaque, défense, siège) : viser une victoire sur deux à forces égales, mesurée sur 10 parties déléguées (`n13.js`).
- **Rivaux** : `ksFix` crée deux ou trois royaumes, `ksLand` leur donne trois ou quatre régions quand la partie commence. Vérifier avec `n16.js` après toute retouche : un oubli de condition avait laissé un seul rival d'une région sans aucune erreur.
- **Parties prêtes** : `PYKT` (textes, départ, objectifs), emplacement à part `royaume_pays_pret` ; royaume d'essai `royaume_essai`.
- **Passage** : `pyCd()` (conditions), `pyProc` (proclamer), regard sans engagement avec `peek`. Le royaume est enregistré avant.
- **Passer un chemin complet** (`$PWD/...`) aux tests qui ouvrent une page : un chemin relatif donne une adresse invalide. Bloquer les tests si la construction n'affiche pas « R true ».

## Le pays a un passé (v0.89)

- **Carte en pixels** (`px*`/`PX*`) : trois vues par `PYW.z`. `pxTile(o,L)` peint un carreau de 128 points dans des tableaux, `pxTw(L,r,s)` les villes, `pyDraw` tout ce qui bouge. Les îlots industriels et modernes sont dans `yl*`/`YLK`. Une couleur se nuance avec `ylH(hex,f)`, qui accepte d'être imbriquée ; `sh` ne l'accepte pas (noir).
- **Clignotement** : la mémoire des carreaux doit dépasser largement ce qu'un grand écran affiche, sinon elle jette et repeint sans fin. Toujours mesurer en 1728×1000 avec `n22.js` (carreaux repeints au repos : zéro) et `n23.js` (carte des points qui bougent : seulement convois et bateaux).
- **Région vue de près** (`pv*`, état `PYV9`) : `pvIn(i)` construit une vraie partie de ville et la met à la place de `G` le temps du dessin, `pvOff` rend le monde. `r.vi` garde la photo des villes du joueur. Toute sortie anticipée doit passer par `pvOff`.
- **Personnes** (`zk*`) : `{n,m,a,cu,q,tr:[qualité,travers],or,lo,am}`. `zkFix` complète une personne incomplète, `zkUi` la fiche, `zkPick` une nomination. Après 1840, `zkMo` remplace les mots d'une autre époque.
- **Passé** (`jd*`, `PY.hi`) : `jdMk` écrit les siècles d'avant, `jdKg` relit les chroniques du royaume, `jdOld` complète une ancienne partie. `pyOld()` est appelé à l'ouverture : tout nouveau champ de `PY` doit y être complété.
- **Flux** (`zf*`) : `PY._E.fl` = lignes `{a,b,g,q}` (`a<0` : pays `-1-a`), `PY.ma` = maîtres nommés. `zfPm`/`zfPal`/`ZFP` = effets concrets des budgets.
- **Pouvoir** (`qp*`, `hg*`) : `qpAsm()` = 0 conseil, 1 ordres, 2 chambre, 3 suffrage. `qpUp(n)` fait passer. Un texte vit dans `PY.bil`. Dessins vivants : `<canvas data-cv="clé" data-lv>` et une entrée dans `HGV`.
- **Table** (`ng*`, `PYZ.ng`) : `ngVal(pays,clause)` positif quand ils y gagnent, `ngCan` ce qu'on peut poser, `ngCtr` leur réponse, `ngDo` applique et écrit dans `PY.tt`. Équilibrer avec `g1.js` : une demande modeste doit coûter un geste, pas une région.
- **Foire** (`gf*`, `PY.xpo`) : préparation `t`, ouverture `op`, fin `gfFin`. Se voit sur la carte (`gfMap`) et dans la région (`pvFair`).
- **Noms déjà pris** : `pvTick` est la course de voile du jeu de base ; `flRoute` et `PYLV` existaient aussi. `dup.py` écrit « existe déjà » : c'est toujours un vrai défaut, à corriger avant de tester.
- **Contrôles** : `mk.js` (un joueur au hasard clique partout pendant que le temps passe, et signale tout `undefined` à l'écran), `b1.js` (vrais appuis sur chaque bouton), `st.js` (les quatre âges du pouvoir), `f1.js` (une foire entière), `migp.js` (partie de la version précédente), `s1.js` (années simulées). Une fenêtre qui défile cache le bouton du bas : `scrollIntoView({block:'center'})`.
- **Textes** : « de » + pays passe par `pyDe(pays)`, jamais « de ${pyA(pays)} ». Les espaces insécables des guillemets sont posées par `pyNb2` pour les panneaux et les fenêtres.

## Le zoom de la carte du pays (v0.89.1)
- **Pyramide de paliers fixes** (`pm*`, `PYW.Y`) : `pmLv()` donne les distances, chaque palier a ses carreaux de 128 points (`T`, clé `j*1000+i`). Ne jamais créer une couche pour une valeur de zoom : c'est ce qui donnait la carte « redécoupée » en 0.89. Entre deux paliers, on étire celui du dessous et on fond celui du dessus (`pyScn`). Un palier incomplet ne se montre pas.
- **Gestes** : tout passe par `pmWh` (molette, pavé), `pmPi` (deux doigts), `pyZm` (boutons, tests), puis `pmZf` pose la carte sur un palier. `W.wm` ignore l'élan du pavé après un changement de vue.
- **Peindre** (`pmWk`) : d'abord ce que le geste va montrer, puis ce qui a vieilli (`o.st`), puis de l'avance au repos. Ce qui a vieilli à l'écran se peint dans `o.n` et bascule d'un coup (`pmNv`). Après un carreau lent, on laisse passer trois fois sa durée.
- **Fondu entre deux vues** : `pmGh(durée, options)` garde une image de l'écran qui s'efface par-dessus la suite.
- **Région** : `pvIn` vole vers la ville, `pvMake` fabrique la région par tranches (`PVNT` évite de peindre le sol deux fois), et rien ne se montre avant que `BCB===0`. `V.kp` garde la dernière région visitée.
- **Contrôles** : `zz.js` (bande d'images d'un zoom : la regarder, un test sans image ne voit pas un saut), `ges.js` et `sor.js` (vrais gestes et où la carte se pose), `ouv.js` (images par seconde, comparées à la version livrée), `n22.js` (rien ne change au repos), `n21.js` (la carte tenue à jour égale une carte neuve), `ent.js` (temps d'entrée dans une région).
