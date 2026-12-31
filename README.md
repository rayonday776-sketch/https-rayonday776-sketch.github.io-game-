# Royaume

Jeu de gestion médiéval dans le navigateur, en 2D isométrique pixel art (inspiré de Foundation).
Ouvrir `index.html` dans Chrome, Edge ou Firefox. Aucune installation.

## Installer le jeu (téléphone, tablette, ordinateur)

Adresse du jeu : https://rayonday776-sketch.github.io/https-rayonday776-sketch.github.io-game-/

- **iPhone, iPad** : ouvrir l'adresse dans Safari, Partager, « Sur l'écran d'accueil », Ajouter. Lancer l'appli une première fois avec Internet, jusqu'à « Prêt hors ligne ».
- **Android, ordinateur (Chrome, Edge)** : bouton « Installer » à l'accueil du jeu.
- **Mac (Safari)** : Fichier, « Ajouter au Dock ».
- **Mises à jour** : téléchargées en arrière-plan. L'accueil propose « Nouvelle version prête : l'ouvrir ».
- **Emporter ses parties** : accueil, « Installer l'appli », « Emporter mes parties ». Dans l'appli : Sauvegardes, « Importer un fichier ».
- **Sans installation** : « Télécharger le jeu en un fichier » donne `royaume-v0.89.1.html`, qui s'ouvre dans un navigateur sans Internet. Chaque fichier a ses propres sauvegardes.

## Version 0.89.1 : un zoom continu

- **Plus de carte redécoupée** : la carte du pays n'est plus repeinte à chaque cran de zoom. Elle existe à quatre distances fixes, déjà dessinées, et l'une se fond dans l'autre pendant le geste. Les arbres, les villes et les noms ne sautent plus de place
- **La carte se pose toujours net** : à la fin du geste, elle glisse jusqu'à la distance la plus proche. Un effleurement du pavé tactile ne change plus de vue
- **Entrer dans une région** : la carte reste à l'écran et s'approche de la ville pendant que la région se prépare, puis fondu, avec tous les bâtiments déjà en place. Revenir dans la même région est presque immédiat
- **Ressortir d'une région** : le pavé tactile et le pincement le permettent enfin. Il suffit de continuer à reculer
- **Quand le pays change** (frontière, chantier, autre carte), l'image se refait en coulisse et change d'un seul fondu, jamais carré par carré
- Corrigé : des œuvres accrochées à l'étranger portaient le titre « undefined »

## Version 0.89 : un pays qui a déjà vécu

Le pays ne commence plus à zéro. Le monde a un passé, les villes dépendent les unes des autres, et l'on gouverne d'abord en nommant des gens.

### La carte en trois vues, en pixels
- **Monde** : les pays et les noms des villes, rien d'autre
- **Pays** : les villes, les routes, les convois, les bateaux et les corps d'armée
- **Région** : on descend au ras des toits, avec le même dessin que le jeu de base. Les villes de votre royaume y sont comme vous les avez bâties
- Molette, pincement, ou trois boutons à droite. Tout est redessiné en pixels, et rien ne clignote au repos
- Les villes industrielles et modernes ont été refaites : îlots, cheminées, tours, gares. De loin, les grandes villes prennent moins de place

### Un passé
- Des siècles sont joués avant votre arrivée : fondations, guerres, pactes, chantiers, malheurs, découvertes, lignées de souverains. Onglet « Mémoire », pour nous et pour chaque pays
- Des œuvres sont déjà accrochées, des monuments debout, des accords signés, des rancunes ouvertes
- Un pays né de votre royaume garde vos vraies chroniques, vos souverains et vos bâtiments nationaux

### L'économie, de ville en ville
- **Flux** : une ville grenier nourrit la capitale, une ville minière alimente les forges d'une autre. Chaque ligne a un départ, une arrivée et un volume, et on la voit rouler sur la carte
- Ce qui manque est écrit, avec le moyen d'y remédier : bâtir, ouvrir un comptoir, refaire une route, acheter au dehors
- **Des maîtres nommés** (grains, mines, chantiers, étoffes, commerce) achètent, vendent et bâtissent seuls, avec l'enveloppe et la consigne que vous leur donnez. Un poste vide se voit dans les greniers
- **Le budget change vraiment quelque chose** : chaque cran d'impôt ou de dépense montre ses effets avant d'être choisi

### Le pouvoir, personne par personne
- **Des fiches** : une vie, une ville, des origines, une qualité, un défaut, de la loyauté, de l'ambition. On peut recevoir quelqu'un, lui verser une pension, lui donner un titre, lui retirer sa charge
- **Le conseil** est une place avec ses maisons : on touche une porte pour entrer
- **La hiérarchie** revient : le souverain, le conseil, les régions, l'armée, les métiers, les envoyés
- **Les assemblées naissent avec le temps** : un conseil nommé, puis des ordres convoqués, une chambre élue, enfin deux chambres et tout le pays qui vote. Chaque peuple a ses mots et sa salle
- **Les lois suivent** : on signe un édit, on négocie avec les ordres, ou l'on dépose un texte qui passe en commission et en séance. Trois versions par texte (souple, tel quel, ferme), et des lois en plus

### La diplomatie à table
- On s'assoit en face du souverain voisin. On parle d'abord : le passé, sa ville, ce qui lui manque. Puis on pose des clauses des deux côtés
- **Des choses précises** : tant de charretées de grain par an contre tant de métal, une rente, une œuvre, un savoir, un droit de passage, une région, un mariage
- Un curseur dit s'ils signeraient. Ils répondent par leurs propres conditions. La bougie baisse, leur patience aussi
- Les accords ont une durée, se renouvellent, et leurs marchandises circulent pour de vrai

### Les arts et la foire
- Une grande foire se prépare un an à l'avance : lieu, taille, thème, pièce maîtresse, invités, commissaire
- Pendant qu'elle est ouverte, on la voit : des tentes sur la carte, et tout un champ de foire dans la région, avec ses pavillons et sa foule
- Ce qui arrive pendant la foire demande des choix. À la fin : recettes, visiteurs, commandes, amitiés

Les pays commencés en 0.88 s'ouvrent ici : leur passé, leurs maîtres et leurs gouverneurs sont complétés à l'ouverture.

## Version 0.88 : d'un coin de carte au monde entier

La carte où l'on a toujours joué n'est plus qu'un bout du monde. On façonne sa région, on affronte ses deux ou trois rivaux, puis on prend de la hauteur et l'on gouverne un pays, avec les mêmes villes et les mêmes ateliers.

### Quatre parties prêtes à jouer
À l'accueil, un appui suffit. Chacune a son propre emplacement : vos parties ne bougent pas.
- **À la veille** : un royaume juste avant la proclamation, pour voir le passage au pays
- **La frontière** (1250) : trois régions, un voisin qui s'arme, une ville perdue à reprendre
- **Vapeur et barricades** (1832) : les campagnes se vident, le charbon manque, la chambre gronde
- **Le grand bond** (1958) : des tours, un scrutin, un rival armé à la frontière

### Du royaume au pays
- **Deux ou trois royaumes rivaux** dès le départ, chacun avec trois ou quatre régions déjà bâties. Quand il n'y a plus de terre libre, ils regardent la vôtre
- **On devient un pays** avec 500 habitants, les neuf bâtiments nationaux, et tous ses rivaux vaincus, vassaux ou alliés
- **Aucune coupure** : la vue part de votre carte et monte. Mêmes côtes, mêmes fleuves, mêmes villes, mêmes armées, même trésor. On peut aussi regarder le monde sans rien proclamer, et redescendre dans son royaume

### L'économie vient de ce que vous avez bâti
- Vos champs, mines, scieries, forges et ateliers deviennent les **secteurs** de chaque région, vos quais et vos ports ses **routes de commerce**, vos neuf charges des **ministères**
- Chaque marchandise a son offre, sa demande et son prix. Il faut une route ou un port pour vendre à un voisin

### Le temps coule
- Plus de tours : une date, une pause et quatre vitesses. Le jeu s'arrête seul quand une décision vous attend
- Les chantiers, les marches et les sièges prennent des mois. Les autres pays vivent en même temps, se font la guerre et signent la paix
- **Guerre** : corps en marche sur la carte, sièges, score, motifs, régions à réclamer à la table de paix, trêve, vassaux. Une bataille se livre soi-même ou se délègue

### Une autre carte
- Un relief peint, avec de vraies côtes, des forêts, des neiges, des fleuves et des frontières qui suivent le terrain
- **Des villes vues d'en haut**, avec leurs rues, leur enceinte, leurs monuments, leurs champs et leurs hameaux, dans le style de chaque peuple et de chaque siècle
- Huit cartes au choix : pays, relations, production, peuple, richesse, colère, villes, richesses du sol
- Le monde non exploré reste blanc
- La carte se peint par carreaux : elle reste fluide quand on glisse, qu'on zoome ou que le temps file

Les pays commencés dans la première bêta (0.87) s'ouvrent dans le nouveau monde.

**0.88.1** : sur un grand écran, la carte ne clignote plus au repos (elle jetait des morceaux de terrain pour en repeindre d'autres, sans fin). De loin, les villes laissent la place aux noms.

## Version 0.87 : le pays (bêta), et la vie autour

### Gouverner un pays (bêta)
Troisième façon de jouer, après « Bâtir un royaume » et « Vivre en soldat ». Accueil, Nouvelle partie, « Gouverner un pays ». Ou bien depuis votre royaume : **500 habitants et tous les bâtiments nationaux**, puis « Proclamer le pays » dans le Conseil. La partie de royaume reste enregistrée telle quelle.

- **La carte** : des régions, une grande ville dans chacune, une capitale. Routes, rails, champs, ports et fumées changent avec le temps. Chaque ville a sa spécialité, ses grands bâtiments et son panorama
- **Quatre époques** : Moyen Âge, Renaissance, révolution industrielle, époque contemporaine. On passe à la suivante avec des découvertes et des « gloires », en choisissant une vocation
- **L’économie** : PIB, trois impôts réglables, dépenses, dette, production par secteur. Les gens quittent les champs quand la ville paie mieux, et passent les frontières quand on vit mieux ailleurs
- **La politique** : un hémicycle dessiné siège par siège, une ou deux chambres selon le régime, quatre ou cinq partis selon l’époque, avec leurs demandes, des coalitions, des lois votées en direct, des élections, des campagnes, des changements de régime
- **La société** : cinq groupes, ce que chacun pense de vous, et pourquoi
- **Le monde** : relations expliquées, accords, alliances, tributs, classement, guerres et traités
- **Le savoir et les arts** : sciences par époque, commandes d’œuvres peintes d’après leur sujet, expositions qui attirent les autres pays
- **L’armée** : des corps qui marchent sur la carte. Une bataille se livre soi-même sur le champ de bataille du jeu, avec les troupes de l’époque, ou se délègue
- C’est une bêta : l’équilibre bougera

### Les compagnons
- **Vingt-cinq quêtes personnelles**, une par compagnon et par histoire, à partir du moment où il vous fait assez confiance. Trois points au-dessus de sa tête, et une phrase de plus quand on lui parle
- Chacune a son lieu, sa scène et **son jeu** : retrouver un rythme à l’oreille, suivre quelqu’un sans être vu, traverser un bois piégé, plaider, trouver un remède, corriger une page à l’envers, trois problèmes de go, équilibrer une machine, dire qui ment
- **Deux fins au choix, et une troisième si l’on échoue.** On ne recommence pas. Le Carnet la garde, et l’épilogue en parle

### Défendre sa ville
- **La table de guerre sert aussi en défense.** Quand une armée campe devant chez vous : « Préparer la défense ». Votre vraie ville vue d’en haut, vos murs, vos rues, vos soldats
- Barricades, tas de pierres, poix, fossé, habitants armés, réserve sur la place. Les journées de travail sont comptées
- **Une sortie de nuit** dans leur camp, à plat ventre entre les sentinelles, pour brûler leurs échelles ou leurs vivres
- L’assaut se mène sur la table, en déplaçant ses groupes. À la fin, on compte les noms

### Les peuples en ville
- **L’atelier du pays** : un nouveau bâtiment qui fabrique ce que votre peuple sait faire. Plus l’acheteur vit loin, plus il paie, et il se lasse si on lui envoie toujours la même chose
- **S’asseoir à l’établi** : faire soi-même la pièce, avec le jeu de métier du pays
- **La foire des peuples** : cinq étals en ville, chacun avec ses usages, un concours de métiers, et parfois quelqu’un qui demande à rester

## Version 0.86 : vos ordres, vos choix, vos mains

### En bataille
- **Un ordre reste un ordre.** Un régiment envoyé sur une cible la garde : il contourne les autres, se dégage s’il est accroché, et reprend la poursuite si elle se rallie. Toucher un ennemi vise d’abord sa bannière
- **La table de guerre.** Avant chaque bataille et chaque siège, un plan dessiné à la main sur une table, à la bougie : la ville en petit, son enceinte, les points faibles, les hauteurs. On y pose ses régiments, on choisit par où attaquer, et l’on dépense ses préparatifs : bélier, catapulte, tour de siège, échelles, sape, fascines, mantelets ou feinte devant une ville ; pieux, fossé, embuscade ou catapulte en plaine
- **Des enceintes de toutes les formes** : rondes, coudées, à bastions, en tenaille, irrégulières, camps de pieux, selon le peuple. La même forme se retrouve sur la table et sur le terrain
- **Dix buts de bataille** au lieu de « tuer tout le monde » : tenir un gué, prendre un étendard, couvrir une fuite, escorter un chariot, brûler les chariots, forcer un passage, attendre les renforts, prendre la couronne, arrêter une colonne, tenir une hauteur. Jamais deux fois le même dans une histoire. Ils se choisissent aussi en bataille libre

### Sur les cartes de ralliement
- **« Avec nous »** : les visages de ceux qui ont suivi, en bas de la carte, avec leurs hommes, leur humeur et ce qu’ils savent faire. La colonne marche derrière vous, chaque régiment avec le fanion de son peuple, et les terres ralliées prennent vos couleurs
- **Les autres armées existent.** Croisées sur la route, elles s’arrêtent : on leur parle, on paie, on les rallie, on défie leur chef en duel, on les laisse passer, ou l’on se bat

### Les scènes
- **Chaque scène a son lieu.** L’église brûlée est une église sans toit, avec le ciel dans la nef. Tentes, cales, palais, caves, forêts, quais : les scènes du récit se jouent là où il dit qu’on est

### Votre équipement
- **La pirogue, refaite.** La vue suit la coque, l’eau et les obstacles viennent de face, les commandes sont sous les pouces et les indications au même endroit que les yeux. Un départ calme, puis les rapides
- **Le chantier** : bois, longueur, proue, pagaies, à assembler soi-même en quatre gestes. Vitesse, relance, maniement et solidité en dépendent
- **L’écurie** : acheter, dresser et nommer son cheval, avec vitesse, départ, souffle, agilité et saut
- **La forge** : six armes, des métaux, une longueur, à forger ou à acheter. Tranchant, dureté, fragilité, poids, et une **portée qui compte vraiment** : l’arc doré au sol montre jusqu’où l’arme touche. Elle s’use, elle casse, elle se répare. La même page sert en soldat, en duel et aux jeux

### Les histoires
- **Deux grandes décisions par histoire**, où deux compagnons ne sont pas d’accord. Celui qu’on n’écoute pas peut partir, revenir, ou passer en face
- **Cinq fins par histoire**, avec leur image. À la fin, on peut revenir devant une décision et choisir autrement. Les fins déjà vues sont marquées à l’écran de départ
- **Vos compagnons vous suivent** d’une ville à l’autre au lieu de disparaître

### La vie des peuples
- **Trente et un intérieurs** : murs, sols, étoffes, meubles et objets propres à chaque peuple. Une maison japonaise, une yourte, une case zouloue et une maison andalouse ne se ressemblent plus
- **Une fête par peuple.** En gouvernant, une fois par an : grande fête, fête entre voisins, ou pas cette année. Les décors se montent sur une place dégagée et les habitants viennent danser le soir. En soldat, la fête arrive aussi pendant la campagne : on s’y joint avec ses compagnons, on choisit quoi faire, et l’on peut tenter le jeu du pays
- **Un marché par peuple.** Quatre articles du pays, et un usage à deviner : ici l’on se tait, là on demande des nouvelles, ailleurs on part. Le bon geste fait tomber le prix, le mauvais le fait monter. Certaines marchandises se revendent plus cher loin de chez elles
- **Soixante-deux métiers à essayer**, avec cinq tours de main : tisser, frapper, tracer, tourner, chauffer. On vend son ouvrage, on l’offre, ou on le garde. Trois réussites font un compagnon, sept font un maître
- **Une vitrine de 186 pièces**, commune à toutes les parties. Accueil, « Peuples », puis « Son marché », « Ses métiers », « Sa fête »

## Version 0.85.1 : la carte de campagne tient sur tous les téléphones

- **Téléphone couché, la carte avait disparu.** Sous 760 pixels de large (tous les iPhone à encoche dans Safari), deux mises en page se mélangeaient et la carte tombait hors du cadre. La carte est de nouveau à gauche, le panneau à droite. Même correction pour le tournoi des villes.
- **Téléphone debout, la carte était coupée.** Le cadrage garde maintenant à l’écran l’armée et tous les lieux où elle peut aller. Les petites cartes s’affichent en entier. Cela vaut pour les onze campagnes, pas seulement l’Europe.
- **Se déplacer sur la carte** : un doigt fait glisser, deux doigts agrandissent, et trois boutons font pareil (+, −, Tout ou Armée). À la souris, la molette agrandit.
- **« Partir vers »** : les destinations possibles sont aussi des boutons, dans le panneau.
- **Le bas de la carte** n’est plus caché à l’ouverture : elle suit la taille de son cadre, y compris quand on tourne le téléphone.
- **Noms et icônes** : les noms de lieux cherchent une place libre au lieu de se recouvrir, et les icônes ne rapetissent plus de moitié sur les écrans très fins.

## Version 0.85 : cinq histoires, cinq déroulés

Les cinq histoires ne se racontent plus sur le même plan. Chacune a son nombre de chapitres, son découpage du temps, son ordre, ses missions et sa façon de donner une arme. L’ancien schéma (on vous interpelle, une ronde au marché, des mannequins, trois questions, l’attaque du lendemain) ne sert plus que dans l’histoire « Commune ».

| Histoire | Le fil | Comment on trouve son arme | Ce qu’on ne fait que là |
| --- | --- | --- | --- |
| **Afrique de l’Ouest**, « Le prix du sel » | Un voyage à pied, jour par jour, d’une porte à une estrade, puis le retour | Celle de son père, sauf si l’on en veut une autre : une femme qui suit la caravane la met à l’épreuve | La route et ses puits, le registre, la caravane de nuit, la vente aux enchères |
| **Asie**, « Les trois bannières » | Une guerre de douze ans, commencée au milieu d’une charge | Ramassée sur le champ, à quelqu’un que l’on connaissait | Les années qui passent, la partie de go, les quatre sceaux, la fête, les brûlots |
| **Bantous**, « Les gens de la mer » | Trois navires, l’un après l’autre | Forgée de sa main : souffler, frapper, tremper | Le commerce muet, le palabre, la chaloupe, les tambours |
| **Europe**, « Deux cierges » | Une seule ville et son calendrier : dimanche, lundi, sept jours, quarante jours, trois soirs, un matin | Prêtée par un voisin, qui la voudra | L’église à retourner en dix minutes, les croix à la craie, les livres, le siège jour par jour, les cloches |
| **Carthage**, « Le serment de la mer » | Une nuit, quatre veilles : tout est raconté à une petite Romaine, et ce que l’on raconte change ce qui arrive | Celle d’un feu parmi cinq, sur une plage, après avoir goûté les soupes | Les osselets, le traité à deux colonnes, la bataille navale, la solde des mercenaires, le radeau de l’éléphante, le traité à écrire |

- **Aucune question d’arme ou de carte avant de commencer** : l’histoire s’ouvre directement sur sa première scène
- **Perdre ne bloque pas** : la plupart des nouvelles épreuves continuent avec leurs conséquences (un allié en moins, un coffre plus léger, des vivres perdus)
- **Une partie déjà commencée garde son ancien déroulé** jusqu’au bout. Pour voir le nouveau, commencer une nouvelle histoire
- **Trois nouveaux lieux de duel** : le creux des dunes la nuit (le vent pousse et fatigue), la plage aux cinq feux (la mer remonte sous les pieds), et le cercle de cordes devant la porte du bourg. Les deux premiers se choisissent aussi dans le mode Duel
- **Le bouton « Commencer » d’un duel** reste toujours visible sur téléphone couché
- **Téléphone couché** : les scènes étaient poussées hors du haut de l’écran. Elles sont recadrées partout
- **Visages d’enfants** : la bouche tombait sur le menton. Redessinés
- **« Placer l’armée », la deuxième cause** : après un duel d’arène, la bataille suivante s’ouvrait sans aucun bouton. L’habillage du duel restait en place et cachait tout. Corrigé, et contrôlé au doigt
- **« Placer l’armée » répond tout de suite** : à l’ouverture d’une bataille, le terrain se dessinait d’un seul bloc et l’écran ne réagissait plus pendant ce temps (deux à trois secondes sur un ordinateur, plus de dix sur un téléphone modeste). Il se peint maintenant par petits morceaux, avec une ligne « Le terrain se dessine… », et l’on peut déjà placer ses régiments
- **Téléphone** : la fiche du héros tient sur une ligne, le bandeau d’objectif passe dessous au lieu de la couvrir, et les ordres de bataille ne passent plus sous les cartes des régiments quand l’écran est couché
- **Plus de panneau oublié** : « À qui parler ? » ou le bilan resté ouvert pendant un départ ne recouvre plus la bataille qui s’ouvre

## Version 0.84.2 : l’histoire d’Asie ne se bloque plus après le serment

- **Le serment des trois bols** effaçait le journal du héros : après cette scène, plus aucune mission ne se terminait. Corrigé, et les parties déjà touchées se réparent toutes seules au chargement
- Toutes les scènes des cinq histoires ont été rejouées avec tous leurs choix, à la recherche d’erreurs du même genre

## Version 0.84.1 : « Placer l’armée » et tour de tous les boutons

- **« Placer l’armée »** ne répondait plus dès qu’un duel ou un mini-jeu avait été joué avant la bataille : le panneau gardait un réglage qui laissait passer le doigt au travers. Vérifié dans les cinq histoires, sur les cinq grandes batailles, téléphone debout et couché
- **Ouvrir le menu ≡ pendant une carte de campagne**, puis charger une autre partie, laissait la carte tourner dans le vide et plantait. Tout se ferme maintenant quand on change de partie
- **Écrans tactiles** : les aides parlent des boutons et non plus des touches du clavier
- Les 22 étapes de la campagne ont été rejouées au doigt, dans les cinq histoires et dans les deux sens de l’écran, à la recherche de boutons morts

## Version 0.84 : le tournoi des villes

- **Six villes, cinq jours, un trophée** : une ville tient un trophée et invite cinq délégations. Chaque jour, on joue l'épreuve d'un des peuples présents (tir, lutte, course, joute, pirogues, voile, duel, plateau). Les deux premiers des visiteurs défient l'hôte à son propre jeu, le cinquième jour.
- **Une équipe de quatre** : chacun a ses forces (selle, œil, bras, lame, tête) et sa fatigue. On choisit qui y va, puis on joue l'épreuve soi-même, ou on reste à la corde et on crie trois conseils pendant que la scène se déroule.
- **Les paris** : une cote par délégation, une bourse de 30 pièces, et un homme aux ardoises qui paie (ou pas).
- **Les soirs du camp** : une vingtaine de rencontres autour du feu, entre deux épreuves. Un marchand trop aimable, un enfant perdu, une partie de graines, un voleur dans la tente. Ce qu'on y fait compte le lendemain.
- **Trente trophées**, un par peuple, dessinés un par un, avec leur légende et leur gardien. Ils s'alignent sur l'étagère du menu, et le camp montre derrière lui la vraie ville de l'hôte, le jour, au couchant et la nuit.
- **Trois façons d'y aller** : depuis le menu (« Tournoi des villes »), en soldat par le tableau de la caserne, ou en régnant, quand un héraut vient inviter la ville. Le souverain peut suivre sa délégation ou attendre les nouvelles. Un trophée gagné est posé sur un socle au milieu de la ville, et rangé dans l'onglet « Trophées » du registre.
- On peut quitter un tournoi à tout moment et le reprendre où on l'avait laissé. En régnant, la délégation n'attend que cinq jours, puis elle finit sans vous.
- Correction : l'icône de la corvée, cassée au tableau de la caserne.

## Version 0.83 : cinq villes, cinq façons de raconter

- **Une ville à l'image de chaque histoire** : trois lieux propres par histoire, à l'abord de la ville. Jardin de la porte ronde, pagode aux cinq toits et tour du tambour en Asie ; grand arbre à palabre, enclos royal et forge chez les Bantous ; église aux deux portes, maison aux presses et halle aux draps en Europe, et ainsi de suite en Afrique de l'Ouest et à Carthage. On s'approche, on appuie sur « Regarder », et le lieu raconte quelque chose.
- **Dix missions qui n'existent que dans leur histoire** : deux enquêtes où l'on interroge puis accuse, un duel sur la place, le passage d'un fleuve en pirogue, une course de méharis, une lutte autour d'un puits, une partie de kisolo contre un chef de poste, un abordage, une baliste à régler… Si on échoue, on recommence, ou on passe par la force.
- **Des chapitres mieux réglés** : 6, 4, 4, 4 et 4 missions. Le dernier chapitre s'ouvre après la trahison, et la veillée se joue juste avant la bataille finale.
- **Le combat en mer revu** : le vent compte (rose des vents à l'écran), les bordées partent des flancs, une enfilade fait très mal, et chaque pays a son navire et son ordre spécial : raser les rames, entrer en fureur, lancer des pots à feu, virer de bord, lâcher les pirogues légères. Les capitaines ennemis ont leur caractère, et leurs coups spéciaux se voient venir.
- **Des dialogues qui ne se ressemblent plus** : les grandes scènes (le chef vaincu, l'arrivée des compagnons, l'adieu à la porte, le doute, la vérité) étaient bâties de la même façon dans les cinq histoires. Elles sont réécrites une par une, avec leurs propres choix.
- **Chaque histoire a son lieu de culte** : jusqu'ici, les cinq villes avaient une église et un curé. Il y a maintenant une mosquée de banco en Afrique de l'Ouest, un grand temple en Asie, un sanctuaire des ancêtres chez les Bantous, un temple de Melqart à Carthage, et l'église reste en Europe. Dedans, tout change : tapis et mihrab, bouddha doré et gong, statues à clous et tambours, stèles et feu sacré. On y prie autrement, avec d'autres mots et d'autres gestes. La foi punique peut aussi être choisie quand on bâtit un royaume.
- Les anciennes parties s'ouvrent normalement : les nouveaux lieux s'ajoutent à la ville.

## Version 0.82 : les routes de l'or et du sel, et la marche vers le sultan

Deux campagnes nouvelles dans l'histoire d'Afrique de l'Ouest. La carte y vit en temps réel : tout ce qui marche se voit marcher, et le temps s'arrête dès qu'on touche quelque chose pour donner un ordre.

- **Les routes du sel et de l'or** : on voit passer les caravanes de sel, les porteurs d'or et les pirogues du fleuve. Quatre colonnes (la grande colonne, les éclaireurs, les méharistes, les lances du seigneur) à envoyer où l'on veut : garder une route, suivre une caravane, prendre un port, défendre un puits.
- **Tenir les ports** : chaque port se prend (par l'eau, par la porte, ou en discutant avec ceux qui y travaillent), se garde avec une garnison, et fixe son péage : juste, lourd ou nul. Un caravansérail attire les caravanes. L'Empire envoie ses armées les reprendre.
- **On ne gagne pas en tuant** : on gagne en vidant le trésor de l'Empire avant les pluies, ou en tenant trois ports. Le commerce muet, les poids à peser l'or, les mines de sel, les lettres du trésorier racontent le reste.
- **La marche vers le sultan** : deux armées traversent le même désert, chacune avec dix jours d'eau. On ne voit que ce que voient les éclaireurs. On marche de jour ou de nuit, on garde les puits ou on les comble, on choisit l'endroit de la rencontre : dunes, plaine de sel, défilé, palmeraie, puits. Le lieu, la soif et le courage des deux camps changent la bataille.
- Les deux campagnes pèsent sur la bataille finale et sur la fin de l'histoire.
- Paysages dessinés pour elles : villes et ports de terre crue, tentes noires, salines, puits d'or, baobabs, acacias, dunes, troupeaux.

## Version 0.81 : les bateaux

- Tous les bateaux sont redessinés, chacun à la mode de son pays : galères et caraques en Europe, navires à tête sculptée chez les Norrois, boutres à voile latine dans le monde arabe, jonques à voiles lattées en Asie, longues pirogues à voile de natte en Afrique de l'Ouest et chez les Bantous.
- Au port et en mer, les navires sont en volume : coque bordée de planches, châteaux, cargaison, équipage, rameurs, voiles gonflées, fanions, sillage.
- Navire que l'on commande, pirates, pont de l'abordage et pont du duel refaits (voile armoriée, haubans, boucliers, fanaux, sabords, cordages).
- Pirogues de course (tête de dragon, proue dorée, tête sculptée) et voiliers à balanciers refaits, avec reflets, éclaboussures et sillage.
- La mer vue d'en haut a de vraies crêtes et de grandes nappes de houle.

## Version 0.80 : la course en 3D, l'arc de près et les lieux qui se battent

- **La course à cheval en vraie perspective** : la caméra est derrière le cavalier et on fait le tour du terrain, avec virages, côtes, public et plan de la piste. **Quatre couloirs** : on change de ligne pour éviter troncs, murets, ravins, moutons et boue, on saute ce qu'on ne peut pas contourner, on garde du souffle pour la fin, et on peut serrer un rival d'un coup d'épaule. Au téléphone : toucher la moitié gauche ou droite de l'écran change de couloir. Six pistes : hippodrome, campagne, steppe, savane, place de ville et dunes (en dromadaire).
- **Le tir à l'arc de près** : écran partagé, votre archer d'un côté et la cible de l'autre, ou vue à la première personne (bouton « Vue de l'œil », touche V). Au téléphone, on pose le doigt pour bander, on glisse pour viser, on lâche pour tirer.
- **Le vent se voit** : manche à air, herbe et poussière. Il souffle par rafales et pousse la flèche. Il faut attendre l'accalmie ou viser de l'autre côté.
- **Des enchaînements au duel** : L'escalier (le sonne), La faux (le jette à terre), La croix (ouvre sa garde), et un quatrième propre à l'arme : Le moulinet, Les trois pointes, Le marteau ou Le crochet. On touche les zones dans l'ordre et on garde appuyé pour le dernier coup. Le jeu allume la zone suivante.
- **Dix styles d'adversaires** au lieu de quatre. Les nouveaux : le danseur, le colosse, le faucheur, le lanceur de couteaux, l'enragé et le miroir. Chacun a ses propres enchaînements, annoncés au-dessus de sa tête.
- **Chaque lieu a son danger** : la grosse vague du navire (en garde, on s'accroche), le cercle de soldats qui se resserre sur le champ de bataille et qui repousse vers le centre quand on approche du camp adverse, les trappes du Colisée et la foule qui jette des fruits, le cheval emballé des lices, les lanternes qui s'éteignent au palais, le bassin qui déborde au riad, les pierres du pont qui tombent, la glace qui fend sous celui qui ne bouge plus, le tambour de la cour de sable.
- **La fatigue** : l'énergie maximale baisse peu à peu, pour les deux combattants. Les duels durent une trentaine de secondes, rarement plus d'une minute.
- **La mer redessinée** : houle en rangs, crêtes d'écume, et une vague qui monte derrière le bastingage, passe par-dessus et court sur le pont. Même eau pour les pirogues et la course à la voile.
- **Un panneau avant chaque duel** : le danger du lieu, vos enchaînements, et un bouton « Commencer ».

## Version 0.79 : trente peuples

Chaque grande région se divise maintenant en six peuples précis, avec ses noms, ses villes, sa troupe d'élite, ses armes, ses maisons et son jeu.

- **Europe** : Francs, Anglais, Allemands, Castillans, Toscans, Norrois. **Orient et Maghreb** : Andalous, Égyptiens, Bédouins, Amazighs, Perses, Turcs. **Asie** : Han, Japonais, Coréens, Mongols, Viêts, Khmers. **Afrique centrale et australe** : Kongo, Téké, Luba, Zoulous, Shona, Swahilis. **Afrique de l'Ouest** : Mandingues, Wolofs, Yorubas, Akans, Haoussas, Touaregs.
- **Où on le choisit** : à la fondation d'une ville, dans « La guerre des deux royaumes », en bataille libre, au duel et aux jeux. Les histoires écrites gardent leur cadre : on y choisit seulement son arme.
- **Un onglet Les peuples** à l'accueil montre pour chacun sa figure, ses troupes, ses maisons et son jeu.
- **Les autres royaumes** ont aussi un peuple précis, donc d'autres noms, d'autres armures et d'autres régiments en face.
- **Trente jeux** : la joute, le concours d'archers, le palio, la course des bagues, le qabaq, la tbourida, la lutte à l'huile, le leitai (tomber de l'estrade suffit pour perdre), les pirogues du fleuve, la course de ngalawas à la voile, l'oware et le kisolo (jeux de graines), le dambe, le laamb, le ssireum, le grand naadam, les courses de dromadaires… Chacun a son décor, son public, ses règles et son record.
- **Un bouton Commencer** laisse lire les règles avant chaque première partie.
- Trois arènes de plus au duel : l'estrade, la cour de sable et le pré aux tentes.
- **Les grands jeux** de « La guerre des deux royaumes » ouvrent sur l'épreuve de votre peuple, contre des champions qui portent les noms et la tenue du leur.
- **v0.79.1** : les boutons « Commencer », « Au suivant » et « Retour » répondent de nouveau, au doigt comme à la souris.
- Les trente armées ont été réglées en se battant entre elles par simulation, à l'épée comme à la poudre.

## Version 0.78 : l'Europe, la foi, l'escorte et les États

L'histoire européenne se joue maintenant du point de vue d'un croyant convaincu, avec deux grandes étapes qu'aucun autre peuple ne joue.

- **Un vœu** : on choisit sa foi après la levée du siège, et on dit tout haut ce qu'on défend. Ce choix revient dans les sermons, dans les prières et dans la fin.
- **Sept clochers** : une vallée de sept villages à ramener à votre foi. On y va à pied, avec une relique, des sœurs, un prédicateur ou des familles à protéger. **L'escorte** se joue en marchant : placer les gardes à l'avant, au milieu ou à l'arrière, chanter, s'agenouiller, courir. **Le sermon** se compose phrase par phrase, selon ce que le village a vécu. On peut aussi convaincre par le pain, par la peur ou par la force.
- **Le carnet à deux encres** : ce que vous avez fait, et ce que vous avez écrit. Les deux ne disent pas toujours la même chose. Plus tard, vous relisez, et vous pouvez corriger… ou pas.
- **Les États** : trois votes à gagner entre nobles, bourgeois et gens d'Église, avec trois envoyés étrangers. On place les invités à table, on écoute aux portes, on rend visite, on promet. Qui s'assoit à côté de qui change les voix. Quais, Estrie, Cantons ou personne : l'alliance choisie a un prix.
- **Dix styles d'églises** : du pays, romane, gothique, en bois, fortifiée, à dôme, en brique, temple rond, temple-grange, à flèche blanche, rouge du Nord. En mode souverain, un bouton « Architecture » sur la chapelle, l'église et la cathédrale fait passer d'un style à l'autre.
- **Prier** en mode soldat : on choisit pour qui, on s'agenouille vraiment, et une vérité du carnet peut enfin être dite.
- Plusieurs dernières scènes, selon les clochers qui sonnent encore, les votes, l'alliance, et la phrase que vous avez écrite.

## Version 0.77 : les Bantous, le palabre, les ports et la table

L'histoire bantoue a maintenant son propre déroulé, en trois grandes étapes qu'aucun autre peuple ne joue.

- **Le grand palabre** : huit chefferies à rallier, chacune avec son chef, ses alliés, ses rancunes et ce qu'elle attend. On s'assoit sous l'arbre et on parle des anciens, du marché, du danger, de l'honneur ou de la justice, on se tait, on fait un cadeau, on donne sa parole. Une promesse faite à l'un se sait chez l'autre. On peut aussi se battre, et l'armée d'un allié rejoint la vôtre avec ses guerriers.
- **Fusils et canons pris à la bataille** : ils se ramassent sur le terrain, s'usent, et demandent de la poudre. On les place dans ses ports pour tenir la côte.
- **Les ports** : trois ports à équiper (quai, batterie, grue, entrepôt), des navires qui vont et viennent chaque lune, une île, et deux comptoirs à encercler, à convaincre ou à prendre d'assaut. Certains navires ont les volets fermés : à vous de décider si vous regardez ce qu'il y a dedans.
- **La table** : la guerre ne finit pas par une bataille mais par un traité de sept lignes, une par jour, avec un navire ennemi de plus chaque matin. Vos alliés, vos ports et vos prises deviennent des atouts à poser sur la table. Trop de tension, et les canons reprennent. Signer trop tard, et l'amiral fait rayer un mot.
- **Cinq fins** selon ce qui est vraiment écrit : une paix qui dure, une paix fragile, le commerce triangulaire, la soumission ou la résistance. Aucune n'est propre.

## Version 0.76 : des pays fixés, cinq qualités, des arènes et des jeux

- **Chaque histoire a son pays.** Plus de choix de carte ni de terrain. Carthage, la mer du milieu et les Alpes pour les Arabes, l'Empire et ses deux fleuves pour l'Asie, l'embouchure du grand fleuve pour les Bantous, les vallées des deux cierges pour l'Europe, la boucle du fleuve et le désert pour l'Afrique de l'Ouest. Les villes et les royaumes voisins sont à leur place et portent leur nom. Au départ, on choisit seulement son peuple, son histoire, son nom et son arme.
- **Cinq qualités, cinq niveaux** : garde, puissance, vitesse, santé, tactique. Un point par grade, par grande mission et par jeux gagnés, à placer dans le Carnet. L'arme de départ donne déjà le niveau 2 dans une qualité. Les effets comptent sur le terrain, en duel, à la lutte, à la course et dans les grandes batailles. Une partie ancienne reçoit ses points en retard.
- **Le duel entre dans l'arène** : les grands jeux de la campagne se jouent avec le mode de duel et les coups visés, en trois épreuves (un jeu du pays, une mêlée de trois adversaires, le champion). La foule prend parti : saluez-la, elle vous porte.
- **Neuf arènes au choix** dans le mode Duel : le colisée, les lices, la cour du palais, le cercle des tambours, la cour aux arcades, le vieux pont, le pont du navire, le lac gelé, le champ de bataille. La glace fait glisser, le pont du navire penche. On peut aussi enchaîner trois adversaires.
- **Trois jeux jouables** depuis l'accueil et dans la campagne : la lutte et le sumo (pousser, tirer, soulever, tenir bon), et la course à cheval (couloirs, obstacles, souffle du cheval, abri derrière un autre cavalier). Dans la guerre des chefs, la lutte contre Tong Ba et la course du Khan se jouent vraiment.
- **Des champs de bataille plus grands, avec du relief** : large, très large ou immense, avec crêtes, col, vallée, plateau, falaises, fleuve ou siège, et jusqu'à 1400 hommes par camp. La hauteur compte pour le tir, la charge et la fatigue. Une petite carte montre tout le terrain.
- Les batailles des cinq histoires ont été rééquilibrées pour ces nouveaux terrains.

## Version 0.75 : l'Asie, la guerre des chefs et la trêve des trois hivers

L'histoire d'Asie a maintenant son propre déroulé. Deux nouvelles étapes remplacent des missions communes aux autres peuples.

- **La guerre des chefs de guerre** : une carte de trois royaumes, jouée lune par lune. On lève des troupes, on envoie jusqu'à trois bannières, on rallie, on affaiblit ou on affronte des chefs qui gagnent de l'influence en même temps que nous. Les batailles réunissent souvent plus de mille hommes, avec stratagèmes et duels.
- **La trêve des trois hivers** : douze saisons au palais, trois audiences par saison, neuf pavillons à visiter.
- **Quatre grandes maisons** à contenter ou à froisser. Une maison dévouée envoie ses hommes à la guerre, une maison froide peut comploter.
- **Le mariage et les enfants** : six partis possibles, selon l'histoire, ou personne. Un enfant peut naître, ne pas venir, ou être adopté, et on choisit qui l'élève.
- **Trois sortes de complots** : le poison, le faux édit, la nuit des lanternes. Les indices désignent une maison, à nous de ne pas accuser la mauvaise.
- **La quête d'immortalité** : l'alchimiste et ses pilules, ou une expédition vers la source de jouvence. Ses recherches peuvent aussi donner la poudre.
- **L'éducation du petit empereur**, et à la fin la question de sa succession.
- **L'épilogue montre la dynastie** : le couple, les enfants, l'empereur adulte et la génération suivante, selon les choix faits.
- Si la légitimité ou la santé tombe à zéro, l'année est rejouée.

## Version 0.74 : la grande bataille libre et les coups visés

- **Grande bataille depuis l'accueil** : on choisit son peuple, celui d'en face, le lieu (rase campagne, fleuve, crêtes ou siège), le pays, le nombre d'hommes (de 260 à 900 par camp), la force et le plan de l'ennemi, les lames ou les fusils et canons. Aucune partie à commencer. À « même force », les cinq peuples ont à peu près autant de chances.
- **En duel, on vise** : haut gauche, haut droite, bas gauche, bas droite. Au clavier `U` `I` `J` `K`, à la souris un clic sur la partie du corps, au doigt sur la silhouette. Garder appuyé donne un coup fort.
- **Les blessures montent peu à peu** : le bras d'arme frappe moins fort et moins vite, le bras du bouclier fatigue puis le lâche, une jambe touchée ralentit et fait boiter. Un bras déjà hors d'usage peut être perdu sur un coup fort d'épée ou de hache.
- **La garde a une hauteur** : haute ou basse (`L`, puis `S` pour couvrir les jambes, ou le manche vers le bas). Une flèche montre où l'adversaire va frapper, et il apprend de vos habitudes.
- **Des gestes propres à chaque coup, des deux côtés** : huit attaques à la lame et huit à la lance, le membre touché qui part, le genou à terre, la garde qui encaisse, l'arme rejetée par une parade, la boiterie, deux façons de tomber.
- Ces coups visés ne servent qu'en duel, y compris dans les duels des batailles de l'histoire.

## Version 0.73 : la marche de Carthage

L'histoire arabe et carthaginoise a maintenant son propre déroulé. Après la trahison, deux étapes se jouent sur une grande carte, à la tête de l'armée.

- **La marche d'Ibérie** : treize lieux entre Nouvelle-Carthage et le pied des Alpes. Il faut tenir l'argent, les vivres, le moral et les couvertures, choisir son allure de marche et arriver avant la neige.
- **Rallier ou forcer** : Libyens, frondeurs des îles, Orisses, Celtibères, Volques, Allobroges, Insubres. On paie, on promet, on ruse ou on se bat, et les promesses reviennent à la fin.
- **Par-dessus la montagne** : route haute ou gorge, embuscade du défilé, corniche effondrée, puis l'Italie, le Ticin, les marais ou les crêtes, et le lac aux brumes.
- **L'armée qui passe est celle qui se bat ensuite** : ses pertes, son moral et ses éléphants comptent jusqu'à la dernière bataille.
- La carte se glisse au doigt, et une marche commencée est sauvegardée.

## Version 0.72 : le duel des chefs, et des dialogues plus nets

- **Le duel des chefs est un vrai combat.** Quand votre régiment touche celui du chef ennemi et que vous acceptez, les soldats s'écartent, forment un cercle, et vous vous battez en temps réel : se déplacer, frapper, garder appuyé pour un coup fort, lever la garde, esquiver. Une garde levée au dernier instant ouvre l'adversaire. À mi-combat, il change de rythme.
- **Quatre manières de se battre** en face : la percée, la muraille, la grêle de coups, la ruse. Votre arme, votre grade et votre équipement comptent.
- **On peut rompre** : le duel s'arrête, mais les hommes l'ont vu.
- Clavier et souris (J ou clic, K ou clic droit, Espace), ou manette tactile sur téléphone, en portrait et en paysage.
- **Duel libre depuis l'accueil** (« Duel des chefs ») : on choisit les deux peuples, son arme et la manière de l'adversaire, sans commencer de campagne. Chaque victoire amène un adversaire plus dur, et la meilleure série est gardée.
- **Dialogues** : sous le nom, seulement le titre (« Le sergent »). Qui fait quoi est expliqué dans le Carnet, sections « Vos chefs » et « Vos compagnons ».

## Version 0.71 : de vraies grandes batailles

En mode Soldat, les cinq batailles qui décident de la campagne se jouent maintenant sur un vrai champ de bataille, avec jusqu'à un millier d'hommes à l'écran.

- **Le terrain vient du monde du jeu.** Mêmes herbes, mêmes rivières, mêmes forêts, vrais champs en lanières, hameaux et villes tracées selon les plans du jeu. Colline d'automne, neige, désert, savane, jungle, rivage, brume : chaque bataille a son paysage.
- **Des régiments, pas une mêlée.** Lanciers, garde, archers, cavalerie, cavalerie cuirassée, chacun dessiné homme par homme. On choisit un régiment, on montre où aller ou qui attaquer, on tient, on recule, on change de formation.
- **Trente batailles**, cinq par histoire, chacune avec son lieu, ses troupes et une décision à prendre avant de se battre.
- **À chaque peuple son armée.** Éléphants, frondeurs et Numides pour Carthage ; piquiers et archers montés en Asie ; grands boucliers et arquebuses en face chez les Bantous ; méharistes en Afrique de l'Ouest ; chevaliers et compagnies à racheter en Europe.
- **Les sièges.** Bélier, catapultes, échelles, porte à enfoncer, archers sur le mur, et la ville ennemie derrière.
- **Des généraux.** Vos compagnons mènent leurs régiments, chacun avec sa manœuvre. L'ennemi a les siens, et ils peuvent se défier.
- **Le commandement se mérite.** Première bataille : votre seul régiment. Ensuite, toute l'armée. « Déléguer » laisse vos capitaines faire, « Retraite » sauve les hommes.
- **Sur téléphone** : un doigt pour déplacer la vue, deux pour zoomer, une touche pour choisir et ordonner.
- Recharger la page en pleine bataille la recommence au lieu de perdre la mission.

## Version 0.70 : des visages et de la lumière

- **De vrais portraits, pour ceux qui comptent.** Les personnages de l'histoire (vous, vos compagnons, votre famille, vos chefs, les rois, les meneurs) ont chacun leur visage : âge, peau, coiffure, barbe, rides, cicatrices, bijoux, casque ou couronne de son peuple. La bouche bouge quand elle parle, les yeux clignent, et l'expression suit ce qui se dit : joie, colère, peur, doute, larmes. Les autres habitants et les simples soldats se montrent en pied, avec leur tenue : on repère d'un coup d'œil qui a un rôle.
- **La lumière suit l'heure.** Aube rosée, plein jour, or du soir avec des rayons rasants, crépuscule violet, nuit bleue. La pluie et la neige éteignent les couleurs.
- **Des nuits habitées.** Les fenêtres s'allument au crépuscule, puis les maisons s'éteignent l'une après l'autre. La taverne et la caserne veillent. Lanternes, feux et brasiers éclairent vraiment les murs autour d'eux.

## Version 0.69 : parler, entrer, agir

En mode Soldat, la liste de choix qui bougeait sous le doigt est remplacée par trois boutons à place fixe, au clavier comme sur téléphone.

- **Parler (F).** Une seule personne à côté : la conversation s'ouvre. Plusieurs : le jeu s'arrête et une liste figée demande à qui parler, avec le visage, le nom et le métier de chacun.
- **Choisir de quoi on parle.** Sa vie, les nouvelles de la ville, la guerre, ce dont la personne a besoin, et plus tard « Viens avec nous ». Les réponses dépendent de ce qui se passe vraiment : récoltes, camps, malades, chantiers.
- **Entrer (G).** Le nom du bâtiment est écrit sur le bouton. La porte choisie ne change pas quand on bouge un peu. Dans une salle, le même bouton fait sortir.
- **Agir (B).** Marchander, porter un blessé, s'asseoir à table, prier, prendre la route.
- Toucher directement une personne ou une porte fonctionne toujours.

## Version 0.68 : une histoire par peuple

En mode Soldat, chaque peuple a maintenant sa propre histoire. L'histoire commune, « La guerre des deux royaumes », reste jouable avec tous. Le choix se fait à l'enrôlement, sous « Votre histoire ».

- **Afrique de l'Ouest : « Le prix du sel ».** Un jeune seigneur, vous, et des caravanes qui emportent des gens. Un empire voisin en vit, un autre plus loin les achète.
- **Bantous : « Les gens de la mer ».** Des voiles à l'horizon, des croix, des miroirs, et un comptoir qui grandit. L'ami d'enfance est apprenti forgeron.
- **Europe : « Deux cierges ».** Deux façons de prier dans la même église, deux princes qui se disputent un héritage. Vous choisissez votre foi, ou vous refusez de choisir.
- **Asie : « Les trois bannières ».** Trois royaumes pour un seul pays, un serment autour de trois bols, et une partie de go qui dure toute la guerre.
- **Arabe : « Le serment de la mer ».** Carthage, Syrakos et Rome. Un serment d'enfant, une éléphante qui grandit, et la montagne à passer dans la neige.

Chaque histoire a ses cinq chapitres, ses royaumes, ses noms, ses compagnons, ses dialogues, ses choix de guerre, ses fins, et ses propres scènes animées. De nouveaux décors apparaissent dans les scènes : navires, autels, cerisiers, lanternes sur l'eau, éléphants, radeau, bannières.

Une partie déjà commencée garde l'histoire commune.

## Version 0.67 : des cinématiques qui jouent ce qu'elles racontent

- **Les gestes suivent les mots.** Quand votre ami dit qu'il a couru avec un bébé dans les bras, on le voit courir avec le bébé dans les bras, s'arrêter, bercer, pleurer, puis le rendre à sa mère.
- **La chute de la ville** est refaite : la porte tenue par le sergent, la fuite sur la route, puis le bourg sous la pluie avec les blessés sur des brancards.
- **Nouvelles postures** : pleurer, sangloter, s'étreindre, prêter serment, veiller un mort, tendre la main, se faire enchaîner ou libérer, porter un enfant, un baluchon, une torche ou un luth.
- **De la vraie ambiance** : fumée, braises, cendres, pluie, éclairs, brume, neige, secousses, souvenirs en sépia.
- **Des sons accordés** : pleurs du bébé, sanglots, essoufflement, chaînes, battements de cœur, pas sur la terre ou dans l'eau.
- Un arbre qui cache un acteur s'efface le temps de la scène. Les scènes ne se jouent plus dans les champs de blé.

## Version 0.66 : le plan de bataille, et des combats qui se sentent

**Un vrai plan de bataille**, à la place de la liste de choix

- Devant l'ennemi, le plan se déplie : votre ville ou la leur, les bois, l'eau, les hauteurs, les remparts, et les forces d'en face, estimées à vue. Des éclaireurs donnent les chiffres exacts et découvrent les troupes cachées.
- **Vous placez chaque troupe** en la faisant glisser, puis vous choisissez la manœuvre : de front, tenaille, marteau et enclume, ou tenir la position. Pour un siège : bélier, échelles, machines, ou l'égout de nuit.
- Touchez une troupe puis un ennemi pour le lui désigner, et choisissez le côté de l'attaque. Une troupe posée dans un bois et qui tient sa place tend une embuscade.
- Le plan se rouvre en pleine bataille (bouton Plan, ou V) pour changer les ordres.
- Avant d'être chef, on voit le plan du capitaine et sa propre place.
- Avant de partir, on arme les hommes (piques, arcs, hauberts, chevaux, lames, chirurgien) et on tranche des choix durs.

**La guerre se comprend**

- La carte de guerre est dessinée comme un vieil atlas, d'après le vrai monde : côtes, fleuves, montagnes, forêts et petites villes fortifiées. Les frontières suivent les crêtes et les rivières.
- **Carte de guerre** (M) : terres perdues, à reprendre et à prendre, retraite, plan de la campagne et raison de chaque étape.
- **Des combats plus longs et plus grands** : 26 contre 28 dans la plaine, jusqu'à 40 contre 40 pour la dernière capitale. Une réserve ennemie arrive en cours de bataille.
- **La chute de la ville** se vit comme une défaite : les vagues grossissent, les vôtres tombent, on les nomme, la fumée monte.
- **Difficulté propre à chaque époque** de l'histoire.
- **Se soigner** : en marchant doucement, ou à la tente du chirurgien. Un bandage ne casse plus au moindre coup.

**Jouer plus simplement**

- **Équipement libre** à tout grade : arme en main, arme de rechange (X), monter à cheval ou aller à pied.
- **Choisir la personne** : chacune a son bouton avec son nom et son poste. On peut aussi la toucher, ou passer à la suivante avec T. Un bâtiment ne prend plus la place d'une personne.
- **Qui est qui** dans le carnet : qui commande, qui tient quel poste.
- Corrigé : ennemis invisibles ou coincés à la fin d'un combat, camp de siège placé derrière une rivière, message qui annonçait des morts à tort.

## Version 0.65 : musique et ambiance

- **Musique** : un thème pour l'accueil et treize climats (campagne, ville, nuit, hiver, tempête, alerte, guerre, fête, messe, deuil, mer, royaume, intérieur). Chaque culture a ses modes et ses instruments. Les morceaux sont composés par le jeu et varient à chaque fois.
- **Ambiance** : vent, feuillages, pluie, mer, ruisseau, foule, incendie, grillons et cigales, selon ce que montre la caméra.
- **Bruitages** : métiers au travail, animaux, cloches, tocsin, tonnerre, armes, pas du soldat selon le sol.
- **Réglages** : trois volumes et un bouton pour tout couper, aussi à l'accueil.
- Aucun fichier son : tout est calculé par le jeu, donc rien à télécharger et tout marche hors ligne.

## Version 0.64 : une vraie appli

- Installation guidée selon l'appareil, icône redessinée, ouverture en plein écran.
- Le jeu s'ouvre toujours depuis la copie de l'appareil : aucune attente, même avec un mauvais réseau.
- Toutes les parties tiennent dans un seul fichier pour passer d'un appareil à l'autre.

## Version 0.63 : capitaine de navire, et les ports ennemis

**Capitaine, en mode soldat** (à partir de sergent, dans une ville au bord de la mer)

- **Votre galère** : au poteau de la sortie de ville, « Le quai ». On l'achète 160 or, ou 60 si vous avez déjà pris un navire à l'abordage. On engage des marins, on répare, on améliore les voiles, l'éperon et la coque.
- **Vous tenez la barre** : clavier, manche tactile ou souris. Clic pour une volée de flèches, clic maintenu pour des flèches de feu, clic droit pour lever les boucliers, Espace pour ramer et éperonner, R pour colmater, F pour aborder. L'abordage se joue ensuite à l'épée, sur le pont.
- **Cinq sorties** : chasser les pirates, escorter deux cogues, prendre un transport ennemi en temps de guerre, explorer le large (six rencontres, dont une tempête), ou faire voile vers une ville voisine.
- **Un équipage qui parle** : la barreuse, le mousse et le coq. Au retour, vous partagez le butin, et leur humeur en dépend. Trop avare, ils s'en vont.

**Les ports ennemis, côté royaume**

- **Le port compte dans un siège** : port ouvert, la ville se ravitaille et la faim avance lentement ; une escadre en blocus l'affame deux fois et demie plus vite.
- **Assaut par le port** : avec une escadre devant la ville, ou une armée venue par la mer, un nouveau choix au camp. Les galères ouvrent le mur côté mer et l'armée débarque.
- **Coup de main** : l'escadre en blocus peut envoyer ses marins de nuit brûler les galères à quai, vider les entrepôts ou incendier les greniers. Une fois tous les cinq jours, avec le risque affiché.

## Version 0.62 : une campagne racontée, une vraie maison, des armes différentes

**Accueil et menu**

- **Un écran d'accueil** au lancement : continuer, reprendre sa carrière de soldat, nouvelle partie (bâtir un royaume ou vivre en soldat), sauvegardes, réglages, téléchargement.
- **Le menu ☰ en trois onglets** : Partie, Réglages, Commandes. On peut revenir à l'accueil ; la partie est sauvée au passage.
- **Se déplacer à la souris** : « Suivre la souris » (le soldat va vers le curseur) ou « Cliquer » (un clic sur le sol, une porte, quelqu'un ou un ennemi). Touche `C`, menu ou carnet. Le clavier reste toujours utilisable.

**Les armes**

- Chaque coup varie, avec parfois un coup net. L'épée est régulière, la hache très inégale, la lance frappe un quart plus fort en bout de pointe, la masse ignore presque les armures, l'arc tire de loin.
- Chaque arme a son propre coût en énergie. L'épreuve d'armes rend toutes ses forces au soldat avant chaque arme : avant, seule l'épée partait reposée, et elle gagnait toujours.
- La forge compare les cinq armes (dégâts, vitesse, énergie, armure) et permet de changer de spécialité.

**La campagne**

- **Cinq compagnons** entrent dans votre histoire : l'ami de la première nuit, la chasseuse, le frère, un ancien brigand, une transfuge. Chacun a son caractère, sa confiance envers vous et son aide au combat. On leur parle quand trois points flottent au-dessus d'eux.
- **Dix-sept scènes filmées**, et un échange avant et après chaque mission. Vos choix reviennent plus tard : la grâce du chef, le soupçon de trahison, la garde de la digue, la fin.

**La maison**

- **Un métier pour le conjoint** : couture, herbes, four à pain, table d'hôtes ou petite classe. Il rapporte de l'or, progresse, et rend un service propre. On peut donner un coup de main.
- **Des disputes** qui ont une cause (trop de nuits dehors, une blessure, le toit qui goutte, un anniversaire oublié, la belle-mère). Chaque caractère écoute mieux une réponse qu'une autre.
- **Les enfants apprennent** : armes, lettres, métier, bois ou soins, avec un goût pour l'un d'eux. L'héritier en garde l'avantage.
- **Des fêtes** : un repas à chaque saison, avec voisins et compagnons, et votre anniversaire de mariage.

## Version 0.61.1 : corrections

- **Marche** : les soldats marchent vraiment, au lieu de glisser sans bouger les jambes. Le héros, son escouade et la garnison sont concernés.
- **Arène** : pendant les jeux et les combats de pont ou de route, l'écran ne garde que le combat. L'objectif, l'escouade, la bourse et les messages se cachent, et une ligne fine en haut donne la vie et la faveur du public. Sur téléphone, la caméra montre tout le cercle.
- **Escouade** : le panneau se réduit d'un appui en une petite ligne, et le choix est retenu. Le panneau des escadres se réduit de la même façon.
- **Appel du matin** : votre place est marquée au sol par une dalle claire et une flèche « Votre place ». Le personnage s'aligne seul quand il en est tout près, et l'heure ralentit pour vous laisser arriver. En retard, vous touchez la moitié de la solde au lieu de tout perdre.

## Version 0.61 : la mer, la route et le foyer

**En soldat**

- **De vrais dialogues** : portrait, nom, texte qui s'écrit, réponses à choisir. Espace ou un toucher pour avancer, `1` à `9` pour répondre.
- **Des scènes filmées** : bandes noires, caméra qui se déplace, personnages qui marchent, sous-titres. « Passer » les saute.
- **Fonder un foyer** : on parle à quelqu'un, on se promène, on offre un cadeau, on rencontre sa famille, puis on demande sa main (l'anneau s'achète au marché). Noce filmée, maison à choisir et à meubler, souper, nuits chez soi, enfants à prénommer.
- **Passer le flambeau** : quand un enfant est assez grand, on peut devenir lui. Il hérite de l'arme, de l'or et d'une part du renom ; vous restez en ville et on peut vous parler.
- **Voyager à pied** : un poteau indicateur se dresse à la sortie de la ville. On marche jusqu'à une ville voisine, jour ou nuit, seul ou avec son escouade. En chemin : colporteur, embuscade, blessé, pont branlant, auberge, enfant perdu, vétéran, pèlerins, déserteur, feu de camp.
- **Escorter un convoi** jusqu'à la ville voisine, contre paiement. **Acheter ici, vendre là-bas** : jusqu'à trois ballots, au marché.
- **À l'abordage** : nouvelle mission volontaire à partir de Vétéran. On défend son pont, puis on prend celui des pirates.

**En régnant**

- **Escadres** : les galères de guerre prennent la mer. Panneau du port, ou onglet Armées du royaume : patrouiller, bloquer un port ennemi, rentrer.
- **Blocus** : un port bloqué n'envoie et ne reçoit plus rien par mer, et un royaume bloqué ne peut plus embarquer d'armée. Les royaumes côtiers ont leurs propres galères et font de même.
- **Batailles navales en direct** sur la carte. Quatre ordres, à changer à tout moment : tirer de loin, éperonner, aborder, rompre. Le tir arrête l'abordage, l'abordage arrête l'éperon, l'éperon coule les tireurs. Un navire abordé change de camp.
- **Armées en mer** : nos patrouilles interceptent celles qui traversent, et les galères ennemies surprennent les nôtres.
- **Routes du royaume** : entre deux de nos régions voisines, chemin de chars, route de pierre, puis voie royale avec son relais. Convois et armées y vont de plus en plus vite. Fiche de la région, ou onglet Commerce.

## Version 0.60 : jouable au téléphone, blessés portés

- **Téléphone, debout ou couché** : l'interface du soldat tient en quelques petites pièces. Une barre fine pour la vie, le souffle, l'or et les bandages ; l'objectif sur une ligne (toucher pour déplier) ; des boutons ronds rangés autour du pouce. Le manche vient sous le doigt, où qu'on touche de ce côté de l'écran. La carte montre davantage de terrain.
- **Commandes réglables** : menu ☰ → « Commandes tactiles ». On glisse chaque élément où l'on veut, on change la taille, le fond, la distance de vue, et l'on choisit droitier ou gaucher. Le portrait et le paysage gardent chacun leur disposition.
- **Rotation** : l'écran se recale tout seul quand on tourne le téléphone. « Plein écran » s'ajoute au menu, là où le navigateur le permet.
- **Village au téléphone** : barre des ressources qui défile, boutons plus petits, menus compacts, et zoom à deux doigts.
- **Plus de texte sélectionné** quand on appuie sur un bouton.
- **Porter un blessé** : près d'un soldat à terre, « Porter » (`F`, ou toucher l'invite) le met en travers de vos épaules. On marche moins vite. Devant la caserne, l'infirmerie, l'hospice ou chez le barbier, l'invite devient « Déposer ». Ailleurs, « Poser à terre ». Frapper, parer ou esquiver le pose aussitôt.
- **Les blessés** : à la caserne et à l'infirmerie, une liste montre qui est blessé et où. On y panse quelqu'un avec un de ses bandages, ou l'on envoie des brancardiers.
- **Corrigé** : le jeu pouvait prendre le héros comme brancardier, et le blessé le suivait alors partout.

## Version 0.59 : la campagne du soldat

Le mode Soldat raconte maintenant une histoire en cinq chapitres, de la première paillasse à la dernière plaine.

- **Chapitre I, La recrue** : l'entraînement, puis l'essai des armes. On frappe avec l'épée, la lance, la hache, la masse et l'arc, et l'on choisit sa spécialité. Ensuite les voleurs en ville, la grande louve grise, le camp de brigands et son chef, qu'on peut épargner.
- **Chapitre II, Le champion** : les grands jeux, une escarmouche, la bataille en plaine, puis le siège. La ville tombe : il faut tenir la porte pendant que les gens s'enfuient. Ceux que vous sauvez partent avec vous.
- **Chapitre III, L'exil** : un bourg, une poignée d'hommes. On lève son escouade porte à porte, on l'entraîne, on l'équipe, et l'on reprend les terres une à une jusqu'à sa ville. À la fin, l'armée est à vous.
- **Chapitre IV, Les deux guerres** : contre l'ennemi de toujours, dont vous choisissez les villes à prendre, puis contre l'allié qui trahit.
- **Chapitre V, Le dernier jour** : deux fins, selon que la dernière bataille est gagnée ou perdue. Après une victoire, on peut prendre la couronne et gouverner la ville, ou rester soldat. Après une défaite, on accepte la fin ou l'on reprend à la veille.
- **Spécialités** : chaque arme a sa technique (touche `E`, ou bouton « Technique » sur écran tactile). Tourbillon à l'épée, percée à la lance, coup de bûcheron à la hache, mur de fer à la masse, volée à l'arc.
- **Arènes refaites** : gradins pleins, foule, drapeaux, bâche, avec un style par culture (cirque de pierre, bois laqué, terre, brique). Les tournois ne sont plus une animation : les lutteurs, cavaliers et combattants se battent vraiment, avec coups, parades et esquives. En soldat, on y combat soi-même : duel, mêlée à trois contre trois, puis champion en titre. La faveur du public donne de l'élan, et saluer la foule (`F`) la fait monter, à vos risques.
- **Bêtes** : le gibier ne traverse plus les arènes ni aucun bâtiment, et s'écarte des chantiers.
- **Frontières** : vues de près, elles deviennent un pointillé discret avec des bornes de pierre et des fanions.
- **Carrières commencées avant** : elles reprennent dans la campagne au chapitre qui correspond.

## Version 0.58 : un monde vivant

Le sol, l'eau, les arbres et les bêtes sont redessinés. Les montagnes n'ont pas bougé.

- **Terrain** : de près, le sol est peint quatre fois plus finement. Les rives, les plages, les chemins et les bords de champs ont des contours naturels, plus d'escaliers. Pavés, terre battue, sillons, sous-bois, dunes, feuilles mortes et neige ont chacun leur matière.
- **Eau** : des hauts-fonds clairs au large sombre, une houle qui roule, des lames qui se brisent et mouillent le sable, le courant visible dans les rivières, la glace en hiver, le reflet des arbres.
- **Végétation** : chêne, hêtre, bouleau, saule au bord de l'eau, sapin, pin parasol, cyprès, olivier, pommier, cerisier, acacia, baobab, manguier, arbres de jungle à lianes, bananier, palmier, dattier, selon le climat. Ils changent avec les saisons et bougent au vent. Herbes, fleurs, fougères, champignons, roseaux, nénuphars, cactus, coquillages. Le blé ondule.
- **Animaux** : cerfs, biches, faons et sangliers en forêt tempérée, rennes dans le froid, gazelles et oryx au chaud et au sec. Dans les enclos, vaches, zébus, dromadaires, moutons, béliers, chèvres, porcs et poules. Ils marchent, galopent, broutent, se couchent, dorment la nuit.
- **Loups** : ils rôdent, courent, se tapissent, bondissent, mordent, s'assoient et hurlent à la nuit. Loups gris, noirs, grands loups blancs, chacals dans les terres sèches.
- **Petite faune** : lapins, renards, canards, hérons, mouettes, crabes, dauphins, grenouilles, singes, lézards, papillons, libellules et lucioles. Ils fuient quand on approche.
- **Gibier** : les cerfs ne se promènent plus entre les maisons, ils regagnent la forêt.
- **Réglage** : touche V → « Graphismes » → « Nature » pour revenir à l'ancien dessin sur un appareil lent.

## Version 0.57 : la vie de garnison

Le mode Soldat ne passe plus d'une mission à l'autre. Il y a une journée à vivre, des salles où entrer, et l'on revient à pied.

- **Une journée** : l'appel dans la cour à l'aube (avec la solde), le service, le repas à midi, le quartier libre, la soirée, la nuit. Le bandeau du haut donne l'heure et ce qui vous attend. Rien n'est obligatoire, mais manquer l'appel prive de solde, et rester sans dormir ni manger se paie. Une journée dure deux fois plus longtemps que chez le bâtisseur.
- **Entrer dans les bâtiments** (`F` devant la porte) : caserne, taverne, église, forge, grande salle, maisons, infirmerie, école, entrepôt, écurie, ateliers. Chaque culture a ses murs et ses sols, la lumière suit l'heure. Les habitants qu'on y croise sont ceux de la ville quand ils s'y trouvent ; quelques figurants complètent les salles.
- **Y faire quelque chose** : manger, dormir jusqu'à l'aube, prier ou suivre l'office, allumer un cierge, boire, jouer aux dés, faire un bras de fer, offrir une tournée, partager le repas d'une famille, se faire soigner, lire, travailler pour trois pièces, demander audience.
- **Des services** : la garde, la ronde, un pli à porter, la corvée, l'entraînement. Il s'y passe des choses, et vous choisissez.
- **Des amis** : parler à quelqu'un chaque jour finit par compter. Les amis soldats marchent avec vous en premier. S'ils tombent, vous l'apprenez.
- **Plus de téléportation** : on part à pied, la colonne se rassemble à la sortie de la ville, on rentre avec ses compagnons, la foule vient au retour d'un siège, et l'on fait son rapport au sergent pour toucher sa récompense et monter en grade. L'alerte sonne sans prévenir, où que vous soyez.
- **La garnison a la même vie** : les soldats dorment à la caserne, se mettent en rang, mangent ensemble, vont à la taverne le soir.

## Version 0.56 : des bâtiments peints et des métiers à l'œuvre

- **Bâtiments redessinés** : pierres, colombages, planches, torchis, tuiles, ardoises et chaume peints pixel par pixel, lucarnes, volets, bacs à fleurs, lierre, mousse, neige et ombres portées qui tournent avec le soleil. Valable pour les cinq cultures, les monuments, les maisons en chantier et les remparts.
- **Habitants redessinés** : même gabarit que les soldats, avec une tenue par métier et par culture (toque du boulanger, casque du mineur, turban, pagne, boubou, chapeau de paille), des enfants, des anciens avec leur canne, des nobles couronnés.
- **Charges visibles** : bûches et planches à l'épaule, sacs au dos, caisses et paniers dans les bras.
- **Métiers visibles** : l'artisan sort travailler devant son atelier. Forgeron à l'enclume, boulanger au pétrin, tisserande au métier, brasseur à la cuve, barbier et son client, maître et ses élèves, soignant et son malade, prêtre et ses fidèles, buveurs attablés à la taverne... plus de soixante scènes animées.
- **Réglage** : touche V → « Graphismes » : Détaillé ou Simplifié, ou séparément bâtiments, habitants et métiers, ombres.
- **Plus fluide** : le zoom et la rotation ne redessinent plus toute la ville d'un coup. Les panneaux d'alerte au-dessus des bâtiments sont deux fois plus petits.

## Version 0.55 : vivre en soldat

Un nouveau mode de jeu. On n'est plus le seigneur, on est une recrue dans un monde déjà formé.

- **Commencer** : bouton « Ou vivre en soldat » sur l'écran de départ, ou menu ≡ → « Vivre en soldat ». On choisit son peuple, son nom, son arme et son monde. Dans une partie existante, la fiche d'un soldat a un bouton « Incarner ».
- **Le monde** : une ville habitée et fortifiée, des royaumes étrangers qui ont déjà quarante jours d'histoire.
- **Combattre** : ZQSD ou flèches pour marcher, clic pour frapper (maintenir pour un coup lourd), clic droit pour parer, Espace pour esquiver, Maj pour courir, F pour parler, R pour un bandage. Sur téléphone, un manche et des boutons. Une parade au dernier instant étourdit l'adversaire.
- **La carrière** : entraînement, camp de brigands, défense de la ville, chef de bande, bataille rangée, sièges du village à la capitale. Huit grades, de Recrue à Connétable.
- **Commander** : à partir de Sergent, une escouade suit vos ordres (suivre, charger, tenir, repli).
- **Entre deux missions** : le tableau de la caserne, la forge, la taverne et les gens de la ville.
- **La fin** : au sommet, on peut prendre la couronne et gouverner la ville en mode bâtisseur, ou rester soldat.
- **Sauvegarde** : la carrière a la sienne, la partie de bâtisseur n'est pas touchée.

## Version 0.54

Les factions et les royaumes étrangers vivent leur propre vie.

- **Factions** : chaque faction a un conseil (chef, trésorier, porte-parole, doyen, meneur), une caisse, une cohésion et trois courants (loyaux, modérés, durs).
- **Causes** : une faction ne se fâche que pour une vraie raison (impôt, greniers vides, solde, outils, culte...). Elle murmure, dépose une pétition, fait grève avec des pancartes, puis éclate. Régler la cause suffit à l'apaiser.
- **Leviers** : audience, promesse à tenir, don, privilège, soutien à un rival, surveillance, arrestation. Les factions s'allient ou se détestent entre elles.
- **Complots** : quatre étapes, des preuves à réunir, puis enquête, fouille, procès, négociation ou piège. Un roi étranger peut payer les conjurés.
- **Royaumes étrangers** : leurs villes ont des habitants, des bâtiments et un chantier en cours, visibles sur place. Ils produisent, consomment, connaissent la famine et s'échangent des marchandises par des caravanes que l'on voit passer sur la carte.
- **La cour** : chancelier, général, trésorier, primat et héritier ont chacun leur but et décident au conseil du roi. Un ambassadeur permet de les gagner, de les corrompre ou de pousser un général au coup d'État.
- **Commerce** : les marchands venus d'un royaume vendent ses vrais surplus et cherchent ce qui lui manque.
- **Couleurs** : les teintes des royaumes sont moins vives sur la carte.

## Version 0.53.1

- La carte reste nette quand on zoome : la frontière devient un trait fin avec des bornes et des fanions, au lieu d'un halo flou.
- Les régions éloignées prennent leur vrai terrain (arbres, reliefs, rivières) quand on s'en approche.

## Version 0.53 — la guerre des autres sous vos yeux, la mer, et des villes qui suivent leur terrain

- **Tout le monde fait la guerre comme vous.** Une armée étrangère marche, plante son camp, assiège, puis donne l’assaut. Rien ne se prend plus en une seconde. « Envoyer une armée » fait partir vos hommes : trajet, camp, puis assaut quand vous le décidez.
- **Deux armées, un seul siège.** Si un royaume lié à vous assiège la même ville, les deux généraux se rencontrent : front commun, tenaille ou affamer la place, puis partage de la ville. Attaquer un ami rompt le pacte et déclare la guerre, avec une annonce visible.
- **La mer sépare vraiment.** Sans pont ni route, il faut un quai ou un port pour embarquer : armées, convois, colons, caravanes. On voit le chargement et le bateau. L’embarcadère est un nouveau petit bâtiment (14 bois).
- **Une armée reste dans la ville qu’elle vient de prendre.** Elle ne repart que sur votre ordre.
- **La caserne garde les places** des soldats partis en campagne. Vous décidez si des remplaçants sont levés. **Écurie de guerre** : une annexe de la caserne qui dresse les chevaux et forme les cavaliers.
- **Le maître marchand marchande lui-même** avec les caravanes, selon vos seuils. Vous pouvez reprendre la main.
- **Vos villes avancent sans vous** : chantiers, nouveaux ateliers, matériaux ramassés ou achetés, emplois pour les nouveaux venus. Leur garnison chasse les brigands et les loups, et demande de l’aide aux villes voisines.
- **Des frontières lisibles.** Une couleur franche par royaume, une double bordure pour le vôtre, et une légende en bas de la carte.
- **39 plans de ville en plus**, dont neuf plans organiques qui se dessinent sur le terrain réel : rues sinueuses, rives suivies, chemins existants gardés, et une barricade seulement là où l’on peut entrer. Chaque plan donne un atout (négoce, défense, métiers, champs, savoir, foi, bon air, accueil) qui grandit avec la ville.
- En vue royaume, le panneau Chantiers de la ville et l’annonce des jeux ne gênent plus.

## Version 0.52 — les blessés, les troupes au bivouac et de nouvelles formes de tracé

- **Un soldat blessé ou malade reste un soldat.** Il garde sa tenue, avec des bandages à l’endroit de la blessure. Il met un genou à terre, boite, s’appuie sur sa lance ou une béquille, tousse, grelotte ou s’allonge sous une couverture. À la guérison, il se relève.
- **Les brancardiers.** Deux camarades libres portent les blessés graves jusqu’à l’infirmerie de la caserne, ou chez eux s’il n’y en a pas. Chacun a sa place devant l’infirmerie le jour, et dort à l’intérieur la nuit.
- **Des soldats dans une ville sans caserne.** Une armée dissoute dans une autre de vos villes garde ses hommes, ses armes et son expérience. La troupe monte un bivouac (tentes et feu), s’entraîne, patrouille et défend la ville. Elle obéit au bandeau « Troupe », attaque les camps et les régions, et repart en campagne.
- **Dans une colonie que vous ne gouvernez pas encore**, la troupe attend aussi sur place : vous pouvez la relever depuis la fiche de la région.
- **Dès qu’une caserne a de la place, la troupe s’y installe.** Si la caserne brûle ou est démolie, les soldats retournent au bivouac au lieu de redevenir des civils. La fiche d’un soldat permet de le rendre à la vie civile.
- **Anciennes parties** : dans une ville sans caserne, les habitants qui portent encore leurs armes redeviennent soldats au chargement.
- **Sept formes pour les zones, les champs et la gomme** : rectangle, cercle, losange, polygone (coin par coin), lasso, bande et pinceau. Largeur réglable pour la bande et le pinceau.
- **Six formes pour les chemins et les murailles** : équerre, ligne droite, main levée, point par point, cadre et anneau. Un chemin peut faire une à trois cases de large.
- L’aperçu compte les cases, et les pierres pour une muraille. Touche **R** : forme suivante. Entrée termine un polygone, clic droit retire le dernier point, Échap annule. Le jeu retient votre dernière forme.

## Version 0.51 — l’armée, homme par homme

- **Les brigands se battent.** Frappés ou approchés, ils se retournent, choisissent l’adversaire le plus proche et ripostent en groupe. Ils ne continuent plus leur route sous les coups. Battus, ils prennent la fuite.
- **Chacun sa place.** Soldats, ennemis et habitants ne se superposent plus : ils s’écartent, et plusieurs combattants entourent leur cible.
- **Un pont ou une route sert tout de suite.** Dès que l’ouvrage existe, ceux qui sont déjà en chemin recalculent leur trajet et prennent le plus court.
- **L’équipement d’un soldat, pièce par pièce.** Sa fiche montre sa silhouette et six emplacements : tête, main droite, main gauche, torse, jambes, monture. Chaque pièce a une qualité (commune, bonne, fine, de maître) et un effet chiffré. Un clic propose ce que la réserve contient.
- **Une vraie réserve d’armes.** Épées, lances, masses, haches, hallebardes, arcs, arbalètes, casques, cottes et jambières sont accrochés un par un. Vous choisissez une pièce, puis le soldat qui la reçoit. Vous pouvez aussi commander un type d’arme aux armuriers.
- **Le bandeau de troupe** (bouton « Troupe » ou touche T) : les soldats défilent avec leur portrait, leur grade, leur arme et leur santé. Vous choisissez précisément ceux que vous voulez, par clic, par plage avec Maj, ou au rectangle sur la carte.
- **Déplacer un homme ou l’armée.** Clic droit sur la carte, ou bouton « Déplacer » : les choisis marchent en formation, tiennent la place et combattent ce qui approche. Un clic sur un ennemi ou un camp lance l’attaque.
- **Qui part en campagne ?** L’armée levée et l’assaut d’un camp n’emmènent que les soldats choisis. Une armée en marche montre ses hommes, et peut se séparer en deux.
- **Une hiérarchie dessinée** (touche H) en trois onglets. Royaume : seigneurie, conseil, villes, armée. Armée : maréchal, capitaines, sergents et leurs escouades, généraux en campagne, mercenaires. Factions : chefs et partisans. Vous pouvez nommer un capitaine ou un sergent depuis sa fiche.
- **Relever un bâtiment brûlé.** Un incendie laisse des ruines noircies sur la carte. Touchez-les, ou ouvrez « Chantiers » : reconstruire, reconstruire en urgence, tout reconstruire ou déblayer. Le bâtiment revient à la même place, avec son étage et ses réglages, pour un quart de matériaux en moins, et ses anciens occupants y retournent. Un réglage relève d’office les maisons, ou tout.
- **Fonder une ville sur un hameau** : les maisons, les champs, les rues et la palissade que la carte montrait restent en place quand vous gouvernez la région. Avant, tout disparaissait.
- **Routes faciles à annuler.** Une fiche « Routes et convois » s’ouvre depuis le centre du village, la place centrale ou en touchant une charrette. Chaque route a un bouton « Annuler », chaque convoi un bouton « Rappeler ». La fiche d’une région au Royaume (onglet « Échanges ») les montre aussi.
- **Une ville jeune garde ses matériaux.** Pendant ses douze premiers jours, ou tant qu’elle a moins de douze habitants, aucun convoi automatique n’emporte son bois, ses planches ou sa pierre. Ensuite, elle garde de quoi finir ses chantiers. Réglage par ville : selon ses besoins, tout garder, partager.
- **Moins de ralentissements** : un loup dont la proie est hors d’atteinte y renonce, au lieu de recalculer son chemin sans arrêt.

## Version 0.50 — un plan pour chacune de vos villes, et une vue du royaume qui respire

- **Vos villes grandissent selon un plan.** Douze dessins, du bourg à la capitale : bastide, cité ronde, ville haute et ville basse, capitale en étoile… Les rues, les maisons et les bâtiments s’ouvrent du centre vers l’extérieur, à mesure que les habitants arrivent.
- **Le plan s’adapte au terrain.** Le jeu essaie chaque dessin dans huit orientations, évite l’eau et les hauteurs, et reprend les rues que vous avez déjà tracées. Rien de ce qui est bâti n’est détruit.
- **Les colonies et les communes s’en chargent.** Une nouvelle colonie choisit son plan dès sa fondation, une ville que vous ne gouvernez pas l’adopte le lendemain matin. Une ville conquise et gardée continue le sien.
- **Vous décidez pour la vôtre.** Vue du royaume, fiche de la ville, « Plan de la ville » : proposer un plan, choisir parmi 12, tourner le dessin, l’adopter ou s’en passer. Le tracé s’affiche sur la carte avant toute décision, et le panneau Affichage permet de le garder à l’écran.
- **Une enceinte en un ordre.** Elle monte un peu chaque jour, 5 pierres par pan de mur, avec ses portes au passage des rues. Si la pierre manque, une ville mieux pourvue en envoie. Les communes de frontière ou de plus de 70 habitants la réclament dans leurs doléances.
- **Les rues suivent la population** : terre battue, puis pavés à 35 habitants, puis belles chaussées à 70.
- **La carte d’abord.** Dans la vue du royaume, un rail d’onglets remplace la grande colonne de gauche. Chaque panneau s’ouvre et se referme d’un clic, l’en-tête tient sur une ligne, et la fiche d’une région n’apparaît que si vous la choisissez.
- **Une fiche en cinq onglets** : Ville, Habitants, Plan, Demandes, Échanges, au lieu d’une longue page à faire défiler. La région choisie reste visible à côté.
- **Sur téléphone**, les onglets passent en bas de l’écran et la fiche des régions, absente jusqu’ici, s’ouvre au-dessus.
- **Emplacements** : les nouveaux bâtiments prennent la place prévue par le plan, les fermes et les bois restent hors du bourg. Les bâtiments du royaume cherchent plus loin quand la ville est close de murs.

## Version 0.49 — de vraies villes, et le choix à la conquête

- **21 plans de villes**, du hameau à la capitale : village-rue, village rond, bastide, bourg du château, cité en damier, capitale en étoile… Chacun a ses rues, sa place de marché, son église, ses ateliers, son enceinte et ses portes ; les maisons bordent les rues et se serrent vers le centre, les fermes et leurs champs en lanières entourent les murs, quelques toits suivent les routes au-dehors. Le plan est tourné ou retourné selon le lieu, et s’adapte au terrain.
- **Des villes habitées.** Les gens vont au travail, au marché et rentrent chez eux, enfants et gardes compris. Pendant un assaut, ils courent s’abriter.
- **La même ville partout.** Celle que vous voyez depuis la carte est celle que vous assiégez, puis celle que vous gardez, rue pour rue.
- **À la prise d’une ville, vous choisissez** : la garder avec ses murs (défendue, mais rancunière), la garder en abattant les murs (des pierres, moins de rancune, ville ouverte), ou la raser (butin, renom −8 ; quatre colons repartent de zéro au milieu des ruines).
- **Une ville gardée** devient une ville du royaume : ses bâtiments dans le style de son pays, environ les deux tiers de ses habitants, leurs métiers et des vivres. La rancune passe en 25 jours.
- **Garnisons à la mesure des places** : plus la ville est grande, plus elle a de défenseurs.

## Version 0.48 — les armées marchent sous vos yeux

- **Une vraie colonne en route.** Une armée suit la route entre deux villes, homme par homme : bannière en tête, fantassins, archers, cavaliers, chariots derrière. On la voit avancer à tous les niveaux de zoom, de la vue des îles jusqu’à la rue.
- **Suivre une armée.** Une ligne en haut de l’écran donne l’effectif, la destination et l’heure d’arrivée de chaque troupe en marche, la vôtre ou l’ennemie. « Suivre » y attache la caméra.
- **Cliquer sur la troupe** ouvre sa fiche : soldats, tireurs, cavaliers, vivres. Vos armées peuvent faire halte, repartir ou faire demi-tour depuis l’endroit où elles sont.
- **Le siège se voit de loin.** Le camp se dresse devant la ville assiégée, sur la carte aussi. L’armée ennemie entre chez vous là où sa colonne était, sans disparaître.
- **Les armées vont plus vite** : environ un jour et quart d’une ville à sa voisine, contre deux auparavant.
- **Un bilan à la fin de chaque combat** : victoire ou défaite, morts de chaque côté, et qui tient la place. Une garnison qui capitule le dit clairement.
- **Corrigé** : les convois de votre ville n’apparaissent plus au milieu de la ville que vous assiégez.

## Version 0.47 — des armées qui marchent et campent, des gouverneurs à qui l’on donne un ordre

- **L’armée ennemie se voit arriver.** Elle entre sur la carte de la ville en colonne, avec sa bannière et ses chariots, traverse le terrain et monte son camp : tentes à ses couleurs, pavillon, pieux, feu, puis échelles et engins.
- **Rien à décider sur-le-champ.** Une ligne en haut de l’écran donne le délai avant l’assaut. Pendant le siège, vous continuez à jouer. Cliquez sur le camp pour voir ses forces et choisir : livrer bataille, sortir de nuit, payer, appeler une armée en renfort, ou tenir vos murs.
- **Un siège qui vit.** Des fourrageurs sortent piller, la faim fait déserter, les caravanes ne passent plus. Une bataille perdue ou une retraite ne finit pas le siège. Un camp abandonné se pille.
- **Vos armées font pareil.** Elles plantent leurs tentes devant la place ennemie. Chaque jour de siège affaiblit la garnison, qui tente des sorties et peut se rendre. Allez au camp quand vous voulez et choisissez l’assaut : bélier et échelles, bombardement, tous les engins, ou surprise de nuit par l’arrière.
- **« Régler les doléances »** : un ordre à donner à un gouverneur, ou à tous d’un coup. Il commence par les demandes vitales, prend dans les réserves du royaume et achète ce qui manque, en laissant toujours 100 or au trésor. Il rend compte quand le cahier est vide, ou au bout de 20 jours.

## Version 0.46 — des villes qui vivent sans vous

- **Les communes.** Une ville que vous ne gouvernez pas tient un **cahier de doléances** : un habitant réclame ce qui manque (toits, eau, vivres, bois, puis marché, herboriste, école, travail) et la ville y répond avec ses propres réserves.
- **Des quartiers et des champs tracés.** Parcelles, rues qui relient chaque porte, labours d’un seul tenant autour des fermes, puits au cœur des maisons qui en sont loin, ateliers bruyants à l’écart. L’immigration remplit enfin des logements et des emplois.
- **À vous de régler** : la commune décide, elle ne traite que les urgences, ou rien ne se bâtit sans votre accord. Par ville ou pour tout le royaume. « Accorder » fait compléter par le royaume ce qui manque sur place ; un refus pèse sur l’attrait de la ville.
- **Un gouverneur** bâtit avec l’or du trésor ce que les habitants demandent. Une colonie de huit colons fonde sa ville d’elle-même quand vous ne dirigez que le royaume.
- **Fonder une colonie** : choisissez la ville qui fournit les colons, le bois, les planches et les vivres, d’un bloc ou ligne par ligne.
- **Chaque terre coûte plus cher que la précédente**, et plus encore loin de la capitale (20 or pour la première colonie, 140 à quatre régions, 500 à dix). Une région conquise se paie aussi, moitié moins : faute d’or, ses habitants grondent.
- **Routes et charrettes** : tracés fins et sinueux, marchandises qui coulent dans le bon sens, et de vrais attelages (cheval, roues, conducteur) bâchés ou chargés de troncs, de pierres ou de sacs.
- **Observer une ville éloignée** la montre maintenant en détail, où qu’elle soit.

## Version 0.45 — des royaumes voisins, et une vraie diplomatie

- **Quatre à sept royaumes** se partagent le monde, chacun avec sa culture, son roi, son caractère, ses rivaux et sa mémoire. Les rois vieillissent et meurent ; leur héritier peut tout changer. Les royaumes s’étendent, s’allient et se font la guerre sans vous.
- **Six façons de combattre** : cavalerie légère, mur de boucliers, maîtres archers, maîtres de siège, embuscade, gens de mer. Leurs troupes, leurs armes et leur tactique changent en bataille et en siège, et chaque fiche donne la parade.
- **Une guerre a un but et une fin.** L’ennemi veut une région, un tribut, vous soumettre ou laver un affront. Les batailles font bouger le score, le temps et le coût lassent les deux camps, et la guerre s’arrête toujours, au plus tard après 36 jours.
- **Table de paix** : choisissez ce que vous demandez et ce que vous offrez (rançon, tribut, région, vassalité). La jauge montre tout de suite si le roi accepterait, et pourquoi.
- **Payer sert enfin à quelque chose** : la paix achetée garantit 40 jours de trêve. Rompre sa parole coûte 28 points de renom et tous les royaumes s’en souviennent.
- **Accords** : traité de commerce, pacte de non-agression, alliance défensive ou offensive, mariage entre maisons, protection d’un petit royaume, vassaux. L’attitude de chaque roi est expliquée ligne par ligne.
- **Ambassadeurs** : un habitant en poste dans une cour adoucit le roi, facilite les accords et prévient avant une guerre.
- **Ligue contre le plus fort** : un royaume qui grossit trop, le vôtre compris, voit les autres s’unir contre lui.
- **Une carte plus vivante** : couleurs, frontières, blasons, noms et villes dessinées dans le style de chaque culture, armées avec leurs soldats et leur bannière, routes entre les villes d’un même royaume, fronts des guerres lointaines. De près, les villes voisines ont l’architecture de leur peuple.
- **0.45.1** : dessins des villes et blasons bien plus petits sur la carte, et un bouton pour les masquer (Affichage → Dessins des villes).
- **Commerce** : chaque royaume connu devient une destination de caravane, avec ses propres achats et ventes.
- **Anciennes parties** : votre rival garde ses terres et sa guerre en cours ; les autres royaumes apparaissent autour.

## Version 0.44 — des soldats qui se battent vraiment, et des sièges

- **Un vrai combat, homme contre homme.** Chaque soldat est articulé : il frappe, pare, contre, esquive, lève son bouclier, chancelle, tombe, se relève, recule ou s’enfuit. Neuf armes ont leur portée, leur vitesse et leurs points faibles : la lance arrête les chevaux, la masse enfonce les armures, la hache brise les boucliers. Le souffle, le moral et l’usure de l’armure comptent.
- **L’angle compte** : +28 % de dégâts de flanc, +60 % dans le dos, et le bouclier n’y sert plus.
- **Vous commandez la bataille.** Un panneau montre vos troupes et les leurs. Quatre plans tout prêts (de front, tenaille, marteau et enclume, défensif), ou troupe par troupe : qui attaquer, de quel côté, en quelle formation et à quelle allure. Clic sur une troupe pour la choisir, clic droit pour l’envoyer. « Au capitaine » laisse faire l’officier.
- **Engins de siège** : bélier couvert, échelles, tour roulante, catapulte et trébuchet. L’atelier de siège les construit pour tout le royaume. Avant l’assaut, un conseil de guerre propose quatre façons d’attaquer, dont la surprise par l’arrière.
- **Défense** : la baliste tire de gros traits, d’abord sur les engins. Les invasions peuvent venir avec bélier, échelles et catapulte. Cliquez un ennemi pour voir son arme et en faire la cible prioritaire.
- **Armement de la caserne** : épées, lances, masses, piques, haches ou panaché, et arcs ou arbalètes.
- **Champ de bataille choisi** : les armées se rencontrent dans un pré dégagé hors des maisons. Le récit d’une bataille montre les mêmes soldats.

## Version 0.43 — un seul monde : géographie, climat et météo

- **Six types de monde** au choix avant de fonder : continent, archipel, péninsule, désert, toundra, tropiques. La carte entière s’affiche ; un clic sur une région y installe votre capitale, avec son climat et ses ressources.
- **Une géographie d’un seul tenant.** Mers, chaînes de montagnes, lacs et fleuves sont calculés pour tout le monde, puis chaque carte de ville en est une fenêtre. Un fleuve qui sort d’une ville entre dans la suivante, une plage donne sur la même mer.
- **Un climat qui s’explique** : froid au nord, chaud au sud, plus froid en altitude, pluie du côté du vent et sécheresse derrière les montagnes. Deux nouveaux climats, désertique et toundra. Sols, arbres et neige changent case par case, sans ligne nette entre deux régions.
- **Frontières naturelles** : dans un nouveau monde, les régions s’arrêtent aux fleuves, aux crêtes et aux bras de mer.
- **Les terres voisines sont dessinées comme une ville** : relief, forêts, cerfs, colonies, villages des rebelles et du royaume rival.
- **Une météo qui voyage.** Les fronts naissent au large et suivent le vent d’une région à l’autre : pluie, orage, neige ou vent de sable selon l’endroit. On voit les nuages et leurs ombres. La température est affichée près de la date, et la fiche d’une région donne son climat et le temps qui arrive. Les pluies reçues changent un peu les récoltes de chaque ville.
- **Convois et armées** passent en bateau quand leur route traverse la mer.
- **Anciennes parties** : le monde se construit autour de vos villes, qui gardent leur carte. Le lendemain, on vous propose de raccorder le relief libre entre villes voisines, sans toucher aux bâtiments, champs, routes et murailles.

## Version 0.42 — des villes qui attirent, un royaume sans ville attitrée

- **Les villes non gouvernées attirent enfin des colons.** Chacune a une note d’attrait sur 100, détaillée dans sa fiche : moral, vivres, travail, chantiers en cours, bâtiments neufs, services, bâtiments nationaux, gouverneur, impôts, édits. Un chantier attire dès qu’il est ordonné. Les arrivées ralentissent quand trop d’habitants sont sans travail ou quand les vivres baissent, et la fiche dit toujours pourquoi.
- **On les voit venir** : les groupes de colons marchent sur la carte du royaume. La fiche montre la courbe des habitants sur 15 jours, et la liste des régions le gain de la semaine.
- **Accueil réglable par ville** : portes fermées, accueil naturel ou encouragé (le trésor aide). Un bouton finance des maisons. L’intendant ouvre aussi les postes que les ateliers peuvent encore tenir.
- **Les colonies grandissent sans gouverneur**, et une colonie de 4 colons peut devenir une ville sans que vous vous y rendiez.
- **Ne diriger que le royaume** (Royaume, onglet Régions). Vous ne gouvernez plus aucune ville : la vue du royaume devient votre écran, et chaque ville suit son gouverneur, son intendant et vos ordres. On peut descendre observer une ville, ou en reprendre une à tout moment. Les petites affaires locales sont réglées sur place ; guerre, sécession et révolte vous reviennent.
- **Gouverneurs pour toutes les villes**, capitale comprise, choisis parmi les habitants du lieu ou envoyés d’ailleurs. Un bouton en nomme partout. Chacun peut attendre vos ordres, bâtir prudemment ou bâtir beaucoup, avec un plafond de dépense, et note ses raisons. Le moral monte avec les services et un bon gouverneur. Sans gouverneur, l’intendant tient la ville.

## Version 0.41 — un gouvernement, des charges, des chantiers bien placés

- **Un gouvernement** (Royaume, onglet Conseil). Chacun des neuf bâtiments nationaux donne une charge à pourvoir. Vous nommez un habitant de sa ville ; ses étoiles viennent de son âge, de ses études, de son métier et de son caractère, et montent avec le temps passé en charge. Il touche des gages, a une loyauté, peut démissionner ou mourir. Sans titulaire, le bâtiment garde seulement son ancien effet.
  - **Hôtel des Monnaies** : le maître des monnaies envoie chaque matin des convois là où il manque quelque chose. On choisit la priorité et la réserve que chaque ville garde. Si personne n’a de surplus, il dit quoi bâtir et où.
  - **Arsenal royal** : 30 soldats en plus des casernes, solde réduite de moitié, forges qui arment les recrues, conscription possible dans les autres villes.
  - **Université royale** : une seconde recherche avance en même temps, et une cinquième époque de recherches s’ouvre.
  - **Palais du Conseil** : titulaires, gouverneurs et seigneurs votent tous les 5 jours sur trois édits, selon leur caractère. Vous suivez le vote ou vous imposez, au prix de leur loyauté. Onze édits de 12 jours : taille, franchise, corvée, foire, aumône, quarantaine, semailles, mécénat, terre d’accueil, ban, routes.
  - **Bibliothèque nationale** : un domaine de recherche favorisé et des manuscrits réguliers. **Hôtel-Dieu** : soins, prévention ou quarantaine. **Grande Halle** : un grenier royal qui secourt la ville affamée, et une foire du royaume. **Panthéon** : de grandes figures honorées, avec un avantage permanent chacune. **Grand Phare** : pêche, négoce ou escorte.
- **Vingt nouvelles recherches** (43 en tout), dont dix réservées à l’Université royale. Plusieurs anciennes sont renforcées, dont la charpente, l’assolement, l’outillage et le studium.
- **Emplacements proposés bien plus malins** : jamais sur une route, une zone, un champ ou contre un voisin, toujours une porte accessible à pied. Jusqu’à trois emplacements au choix, expliqués et visibles sur la carte avant de payer. Les demandes des habitants suivent les mêmes règles.
- **Chantiers royaux et chantiers de la ville reliés** : commander un bâtiment déjà en chantier reprend ce chantier au lieu d’en ouvrir un second, et on peut confier un chantier en attente au royaume. Ce qui s’achève en votre absence reçoit des ouvriers et compte enfin dans la production.

## Version 0.40 — des colons pour les emplois, des routes pour les convois, des régions pour les cartes

- **La carte d’une ville a la forme de sa région.** Le contour est exactement celui de la vue Royaume : une frontière irrégulière, bornée en ville, au lieu d’un carré. On bâtit à l’intérieur ; seules les routes peuvent dépasser de quelques cases. Dans une nouvelle partie, les cartes de deux villes voisines se touchent le long de cette frontière, et rivières et forêts passent de l’une à l’autre. Les anciennes parties gardent tout ce qui est déjà bâti, peint ou tracé ; leurs frontières restent un peu plus droites.
- **Les colons viennent pour travailler.** Les arrivées suivent les postes vides : fortes quand on cherche des bras, faibles quand tout est pourvu, nulles quand trop d’habitants sont sans emploi. Elles restent limitées chaque jour, par les logements et par les vivres. Le panneau Population montre emplois, sans-emploi, logements libres et la raison d’un arrêt ; la fiche d’un bâtiment dit pourquoi ses postes restent vides.
- **Le bourg s’étend tout seul** quand des emplois attendent et que la zone résidentielle est pleine : l’intendant ouvre des parcelles près des maisons et des ateliers (réglage « Logements »).
- **Vos autres villes grandissent aussi** en votre absence : elles emploient d’abord leurs sans-emploi, bâtissent des maisons avec leur bois, puis accueillent des colons. Personne ne les quitte.
- **Le commerce suit les routes.** Plus de chariot qui coupe en diagonale à travers champs. S’il n’y a pas de route, le premier convoi trace un chemin de terre jusqu’à la ville voisine, avec une passerelle si une rivière barre le passage, et tous les suivants l’empruntent. Marchands étrangers et colons arrivent par une piste. Sur la carte du royaume, le trajet dessiné est le vrai.

## Version 0.39 — le royaume en temps réel

- **Un seul écran Royaume** (bouton « Royaume », touche M ou K, ou en dézoomant). L’ancienne carte du monde et l’ancien panneau Royaume ne font plus qu’un, avec six onglets : Régions, Économie, Commerce, Chantiers, Armées, Voisins. Le temps continue de couler : convois, routes et armées avancent sous vos yeux, et la vitesse se règle en haut à droite.
- **Un seul commerce entre vos villes.** Envoi ponctuel, route régulière, entraide et matériaux de chantier passent tous par de vrais convois : chargement au dépôt par des porteurs, départ des chariots, trajet, déchargement, retour. On les suit en ville comme sur la carte. Rien n’apparaît plus d’un coup. Le même affichage sert au Royaume et au Bureau des expéditions (onglet « Entre nos villes »).
- **Spécialités des villes**, tirées de ce qu’elles produisent et de leurs bâtiments : ville de pêche, agricole, forestière, de garnison, administrative… Naissante, reconnue ou renommée, une spécialité donne un bonus aux métiers concernés.
- **Économie du royaume** : qui produit quoi, ce qui manque et où il y en a de trop, avec une route proposée en un clic, et ce qui se vend ou s’achète le mieux à l’étranger. Quatre politiques : aucune, entraide en vivres, développement intérieur, exportation.
- **Chantiers du royaume** (onglet Chantiers). Neuf bâtiments nationaux qu’une ville seule ne peut pas bâtir : Bibliothèque nationale, Palais du Conseil, Hôtel des Monnaies, Hôtel-Dieu, Université royale, Arsenal royal, Grande Halle, Panthéon des Bâtisseurs, Grand Phare. On paie l’or et les matériaux, les travaux prennent plusieurs jours, et le bâtiment apparaît dans la ville à une place logique (quartier aisé pour la bibliothèque, loin des porcheries).
- **Stimuler une filière** : pour le pain, la bière, le poisson, les armes… l’écran montre chaque étape, signale le maillon faible et permet d’ajouter une ferme, un moulin ou une boulangerie, qui se place toute seule, ou de verser une prime (+25 % pendant 8 jours).
- **Place centrale** : le premier marché devient le marché central, avec une vue sur tous les stocks, la production, l’usage et les jours de réserve. Les suivants sont des succursales ; le nouvel **étal** (1 case) suffit aux petits besoins d’un coin de ville.
- **Formation militaire** : cinq programmes (équilibré, mêlée, tir, endurance, discipline) avec des exercices visibles, des niveaux par soldat, et de grandes manœuvres.
- **Soldats plus malins** : ils se regroupent avant d’affronter les pillards, se répartissent les cibles, gardent leur rang en bataille ; les archers reculent, les blessés se replient puis reviennent, et la garnison fait des rondes. Cinq ordres au combat : au capitaine, tenir, harceler, charger, se replier.
- **Correctif important** : dans les assauts menés avec la garnison d’une ville, les soldats restaient figés sans combattre. Ils se battent de nouveau.
- **Lisibilité et architecture** : tous les textes posés sur la carte sont nets (calque en pleine résolution). Les bâtiments nationaux ont colonnades, frontons, coupoles, horloges, statues et parvis ; cathédrale, églises, mairie, château, manoir et autres grands bâtiments reçoivent vitraux, corniches et flèches.

## Version 0.38 — la base militaire, le royaume gouverné par région

- **La caserne devient une base militaire.** On pose d’abord la caserne, puis, dans l’ordre qu’on veut et à moins de 9 cases, les bâtiments de la base : armurerie, forge d’armures, cour d’exercice, champ de tir à l’arc, tours de guet (jusqu’à 4), marchand d’armes, réfectoire, infirmerie, donjon. Chacun a un vrai rôle et ses propres employés (l’armurerie et la forge d’armures travaillent 30 % plus vite dans la base). Le panneau de la caserne montre la base pièce par pièce, avec un bouton « Poser dans la base ». Les anciennes listes de dépendances qui affichaient « undefined » ont disparu, et l’ancienne « armurerie » décorative des parties en cours devient une vraie armurerie.
- **Tout le personnel de la base compte comme soldats.** Armuriers, forgerons, guetteurs, marchands d’armes… prennent les armes dès que l’alarme sonne (+20 points de vie pendant l’attaque), touchent une solde, et pèsent dans la force du royaume. Ils restent à leur poste pendant les campagnes. Niveau de la base = nombre de bâtiments différents (jusqu’à 3) : +10 points de vie par niveau pour les soldats, +15 avec un donjon.
- **Gouverner par région.** Chaque région reçoit une *vocation*, appliquée par son intendant ou son gouverneur quand vous êtes ailleurs : **Grenier** (vivres +30 %), **Ateliers** (bois, pierre, métaux, outils +30 %), **Garnison** (un sans-emploi s’engage à la caserne tous les 3 jours), **Comptoir** (0,3 or par habitant et par jour) ou **Équilibrée**. Le gouverneur se nomme et se règle directement depuis le Royaume.
- **Nouvel écran du Royaume** (touche K). Un grand écran avec blason, chiffres du royaume (régions, habitants, force, or, revenu des régions), une carte du pays où chaque région porte la couleur et l’emblème de sa vocation, les alertes (vivres, moral, maladie, frontière, gouverneur déloyal), une fiche détaillée de la région choisie (jauges, vocation, gouverneur, échanges, colons, armée) et, en bas, l’équilibrage des vivres et les routes commerciales. Le jeu se met en pause pendant qu’il est ouvert.

## Version 0.37 — le royaume, la fluidité, la guerre lisible

- **Panneau Royaume** (bouton « Royaume » ou touche K) : toutes vos villes et colonies d’un coup d’œil (habitants, moral, jours de vivres, sans-emploi, chantiers, soldats, malades) avec les alertes en tête (famine, moral, maladie, ville en première ligne). Depuis chaque ligne : gouverner la ville, envoyer ou faire venir une ressource (10 à 100), y envoyer deux colons sans emploi ou en faire venir deux, lever une armée.
- **Équilibrage des vivres** : une case à cocher dans le panneau Royaume. Chaque jour, les villes qui ont plus de 15 jours de vivres en envoient aux villes qui en ont moins de 5 (jusqu’à 30 par jour et par ville), avec convoi visible.
- **Fluidité en ×10** : la simulation se coupe en pas plus longs quand on accélère et s’arrête à temps pour ne jamais geler l’image ; si l’ordinateur ne suit pas, la vitesse réelle s’affiche en orange (« réel ×6 »). Le calcul des chemins sait d’avance quand une case est inatteignable, l’eau ne s’anime qu’à l’écran, la sauvegarde automatique attend un moment calme. Les trajets longs déjà calculés sont réutilisés quelques secondes. Sur une grande ville (288 habitants, 206 bâtiments) : 55 images par seconde en ×10 et pire image divisée par deux environ.
- **Maréchalerie** (onglet Élevage) : le maréchal-ferrant fait la tournée des enclos du rayon, soigne les bêtes malades en un jour, empêche la contagion d’un enclos à l’autre et repère souvent la maladie avant qu’elle ne se déclare.
- **Malades visibles dans la rue** : de jour, les malades prennent l’air devant leur porte, teint pâle et gouttes de sueur (les pestiférés restent cloîtrés).
- **Tous les métiers** : chaque travailleur va désormais à la réserve la plus proche **qu’il peut atteindre à pied** (un entrepôt isolé ne bloque plus personne) ; un entrepôt inatteignable ne fait plus marquer les chantiers « inaccessibles » ; les habitants se faufilent entre deux bâtiments qui se touchent par le coin.
- **Filons pour le long terme** : environ 15 fois plus de minerai par filon — maigre 1 500 à 2 500, moyen 3 000 à 5 000, riche 6 000 à 9 000 (l’or et l’argent restent plus rares). Une mine tient désormais des dizaines de jours, voire des saisons entières. Les parties en cours sont converties au chargement, en gardant la même part restante.
- **Statues variées** : chaque statue a son sujet (homme debout, femme drapée — pour une femme honorée —, cavalier pour un champion, lion couché, les deux fondateurs côte à côte, saint auréolé), sa matière (marbre, bronze vert-de-gris, pierre, bronze doré) et son socle (bas, haute colonne, gradins, bassin de fontaine qui coule). Les statues déjà dressées reçoivent les leurs.
- **Retour des convois : décider sur place** (choix par défaut pour les caravanes et les navires). Une fois le chargement vendu, le maître caravanier vous présente le marché : rapporter l’or, un assortiment des produits du pays, un lot d’un produit à prix réduit, engager jusqu’à 4 colons (20 or chacun), acheter des bêtes pour vos enclos, prendre une commande (le prochain voyage vers cette ville y vend 30 % plus cher pendant 20 jours) ou rapporter des nouvelles (régions voisines révélées). Colons et bêtes arrivent avec le convoi.
- **Vendre une statue** : bouton dans la fiche de la statue. Un amateur d’art la rachète selon sa matière, son socle et son sujet (bronze doré, cavalier et fondateurs valent plus) ; la personne honorée et le quartier le regrettent un peu.
- **Guerre lisible** : à la déclaration de guerre, à l’approche d’une armée et sur la fiche du rival, une barre « Vos forces · Leurs forces », le détail (soldats armés, en armure, vétérans, tours, muraille, armées en campagne, soldats dans vos autres villes), un verdict et des conseils concrets. À la déclaration de guerre, on peut acheter la paix sur-le-champ.

## Correctifs 0.36b — bâtisseurs, maladies visibles, rival à votre mesure

- **Bâtisseurs** : l’ordre de la liste des chantiers est respecté à la lettre, chaque bâtisseur prenant le premier chantier qui a encore de la place (2 par chantier, 3 pour les grands). Nouveau bouton **★ Urgent** : le chantier passe devant tout et reçoit jusqu’à 8 bâtisseurs, qui l’attendent sur place si ses matériaux sont en route. « Inaccessible » n’apparaît plus que si la cabane elle-même ne peut pas y aller : un bâtisseur coincé est dégagé au lieu de bloquer le chantier pour tous. Les messages disent la vraie raison (il manque tel matériau, matériaux en route, équipes complètes).
- **Autres métiers** : les cases réservées (arbre, rocher, buisson, poste de pêche) par un villageois mort, parti ou réaffecté sont libérées automatiquement.
- **Maladies visibles** : une marque flotte au-dessus des maisons touchées, à la couleur de la maladie (croix rouge pour la peste), avec des miasmes et le nombre de malades ; la fiche de la maison les nomme. Les malades dehors ont le teint verdâtre.
- **Maladie du bétail** : elle dure plusieurs jours. Les bêtes malades sont ternies, entourées de mouches et ralenties, l’enclos produit moitié moins, des bêtes meurent et la maladie peut gagner les enclos voisins. L’herboriste la soigne.
- **Rival** : sa force suit la taille de votre royaume (selon la difficulté) au lieu de grossir sans fin. Il s’étend moins vite, ménage vos frontières au début, et chaque paix ouvre une trêve de 30 jours.
- **Mariages entre vos villes** : la ville qui perd l’époux voit arriver un colon qui reprend son métier.

## Version 0.36 — terroirs, contrats et registre des victoires

- **Régions qui se fondent les unes dans les autres** : sur la carte, les climats voisins se mélangent au lieu de se couper net.
  - Couleurs, forêts, montagnes et neige passent en douceur d'une région à l'autre. En hiver, la neige s'amincit en plaques vers une région méditerranéenne au lieu de s'arrêter sur un trait.
  - En été, les terres sèches gagnent peu à peu les régions voisines.
  - Le bord de votre ville suit désormais la saison de la carte : fini l'anneau vert en plein hiver ou l'anneau de neige en été.
  - Dans un nouveau monde, un désert ne touche plus directement une région de montagne enneigée : un climat tempéré fait toujours la transition.
- **Terroirs** : chaque région façonne la ville qu'on y fonde.
  - Ses forêts rendent la carte boisée ou dégagée, ses terres changent le rendement des champs (de −22 % à +20 %) et son minerai la richesse des gisements (de −30 % à +40 %).
  - Les spécialités comptent : une région de vignobles permet de planter un **Vignoble** (du vin sans matière première, sauf en hiver sous la neige), une région d'épices un **Jardin d'épices**, et une région de filon d'or donne un riche gisement d'or.
  - La fiche de chaque région sur la carte du monde décrit son terroir et sa spécialité.
- **Contrats réguliers** dans le Bureau des expéditions : préparez un convoi ou une flotte, choisissez la fréquence (dès le retour, tous les 10, 20 ou 30 jours) et « Signer un contrat ».
  - Le convoi repart tout seul avec le même chargement, en gardant 20 % des réserves en ville.
  - À chaque voyage réussi, la clientèle devient fidèle : +3 % sur les prix, jusqu'à +15 %.
  - Chaque contrat affiche ses voyages, son bénéfice net et son prochain départ. On peut le mettre en pause, le lancer tout de suite ou le rompre (six contrats au plus par ville).
- **Paris aux jeux** : avant le premier combat ou le départ de la course, pariez 10, 25, 50 ou 100 or sur un concurrent. La cote dépend de sa force : le favori rapporte peu, l'outsider jusqu'à 9 fois la mise.
- **Champions** : chaque arène a son champion en titre, signalé par une couronne pendant les jeux.
  - Le détrôner est annoncé dans la chronique.
  - Après 3, 5 et 8 victoires, le champion gagne un surnom : « le Lion de… », « l'Invaincu de… », « la Légende de… ».
- **Réputation des arènes** : chaque jeu la fait monter, et elle retombe lentement sans spectacle.
  - Elle attire des visiteurs qui paient leur place à chaque jeu et rend la ville plus attirante.
  - La fiche de l'arène montre la réputation, le champion en titre et les derniers vainqueurs.
- **Registre des victoires**, ouvert depuis la chronique, la caserne ou une arène :
  - Guerre : batailles rangées, défenses, assauts et sièges, avec le bilan des victoires, des défaites, des ennemis tombés et de nos morts ;
  - Jeux : chaque jeu, son vainqueur, les paris et les recettes ;
  - Champions : le palmarès complet de toutes vos villes.
- **Correction (déplacer les extensions)** : les pièces de complexe (cour d'entraînement, cloître, jardins…) et les dépendances (enclos, maréchalerie…) se déplacent et se tournent avec R.
  - Elles n'ont plus besoin d'une porte précise : un côté libre suffit.
  - Au début du déplacement, l'aperçu garde l'orientation actuelle du bâtiment, si bien que sa propre place est toujours acceptée.
  - Pendant le déplacement, l'aperçu se cale tout seul sur la place libre la plus proche (jusqu'à 2 cases). Un clic refusé dit pourquoi : place prise par tel bâtiment, trop loin du bâtiment principal, eau, rochers…
  - Les pièces de complexe peuvent s'éloigner jusqu'à 7 cases de leur bâtiment (5 avant).
- **Jeux plus courts, au choix** :
  - pendant les jeux, « Accélérer ×4 » fait défiler combats et course quatre fois plus vite, et ce choix est retenu ;
  - « Passer » donne tout de suite le vainqueur, les paris et la réputation ;
  - dans le menu, « Jeux et tournois » se règle une fois pour toutes : spectacle complet, accélérés ×4 ou résultat direct.
- **Équipes de chantier** : les bâtisseurs ne se jettent plus tous sur le même chantier. Ils forment des équipes de 2 (3 pour les grands bâtiments, +1 pour le chantier prioritaire) sur les 5 premiers chantiers de la liste ; un chantier bloqué est sauté au profit du suivant, et les bras en trop renforcent ces mêmes chantiers puis empierrent les chemins. La liste des chantiers affiche « 2/2 au travail ».
- **Maisons prioritaires** : les maisons lancées dans la zone résidentielle passaient après tous les autres chantiers et pouvaient ne jamais être bâties. Elles passent désormais toujours en premier. Quand il n’y a plus de logement libre, l’attractivité dit pourquoi aucune maison ne se lance : pas de zone, zone pleine, moins de 12 bois, pas de bâtisseur.
- **Optimisation** : la simulation est environ 3 fois plus rapide (bâtiments et habitants retrouvés par index, animaux par grille, besoins des maisons calculés une fois). Les routines du jour ne tombent plus toutes à l’aube : elles sont étalées sur les instants suivants. La sauvegarde automatique a lieu au plus toutes les 45 secondes, et toujours quand on quitte ou cache la page. Les bâtiments terminés sont dessinés une fois dans une image en cache : rendu environ 2 fois plus rapide dans une grande ville.
- **Portes de muraille** : la muraille bloque désormais vraiment le passage ; habitants et ennemis ne la franchissent que par les portes. Les portes sont bien visibles : deux tours crénelées, un passage pavé, des battants ouverts (fermés pendant une alerte) et une bannière. Toute portion de muraille sans porte en reçoit une d’office, au plus près du centre, y compris dans les parties déjà commencées. Pour percer une porte de plus, tracez un chemin à travers la muraille (3 pierres).
- **Menu Aménagement compact** : les cartes n’affichent plus que la première phrase de leur description (le texte complet au survol). Dès qu’un outil ou un bâtiment est choisi, le menu se réduit à une simple barre de noms pour laisser voir le terrain.
- **Battue aux loups** : depuis la caserne, « Lancer la battue » envoie tous les soldats valides traquer les loups sur toute la carte ; ils rentrent d’eux-mêmes une fois la forêt sûre, ou sur « Rappeler les soldats ».
- **Tourner un bâtiment sur place** : bouton « ⟳ Tourner » dans la fiche de chaque bâtiment (ou touche R quand il est sélectionné), dépendances et pièces de complexe comprises ; si la place manque, il se cale à 1 ou 2 cases. Pendant la pose ou un déplacement, un bouton « ⟳ Tourner (R) » apparaît dans la barre d’aide. Correction : une pièce de complexe se comptait elle-même et refusait toute rotation.
- **Filons enfouis** : une mine adossée à un massif atteint par galerie (jusqu’à 20 cases) les filons découverts dans ce massif ou dans une cuvette inaccessible à pied. Quand plusieurs filons sont à portée, la fiche de la mine propose de choisir celui qu’on exploite (« (galerie) » pour ceux atteints sous la roche). L’outil Chemin peut aussi tailler un passage dans la montagne : 4 pierres par case de roche. Le prospecteur signale les filons inaccessibles et la marche à suivre.
- **Lever l’armée d’une autre ville** : sur la carte du monde, sélectionnez une autre de vos villes : « Lever une armée à … » (la moitié de sa garnison, les plus aguerris) ou « Toute sa garnison ». Les soldats quittent cette ville avec des vivres pris dans ses réserves (6 par homme) et peuvent marcher où vous voulez, y compris rejoindre votre ville actuelle.

## Version 0.35 — convois, flottes et assauts en terre ennemie

- **Bureau des expéditions** : une seule fenêtre pour préparer caravanes et navires, ouverte depuis l'écurie (« Organiser un convoi ») ou le port (« Organiser une flotte »).
  - Destinations à gauche, chargement en tuiles à droite, bilan en bas : vente estimée, frais, durée, risque et bénéfice.
  - « Remplir au mieux » charge d'abord ce qui se vend le mieux, en gardant 30 % des réserves en ville ; « Vider » remet tout à zéro ; « max » remplit une marchandise d'un coup.
- **Convois de plusieurs chariots** : chaque écurie avec un palefrenier attelle un chariot (deux avec un enclos des chevaux), et tous partent ensemble. La capacité s'additionne (40 ou 60 marchandises par chariot) et les acheteurs absorbent davantage.
- **Flottes** : on engage plusieurs navires marchands à la fois, et leurs cales s'additionnent. On y ajoute autant de galères d'escorte qu'on veut. Tous appareillent et rentrent ensemble.
- **Fiches de l'écurie et du port allégées** : un résumé, les voyages en cours en barres compactes et le bouton du bureau. Fini les longs défilements.
- **Assauts en terre ennemie** : attaquer une région ennemie ne se joue plus devant chez vous.
  - Le jeu dessine la ville attaquée sur le terrain de sa région, dans le style de sa culture : maisons, marché, sanctuaire, taverne, champs autour.
  - Une capitale a une haute muraille et un château, un bourg ennemi une enceinte et une tour, un bourg de dissidents rien du tout.
  - Nos béliers ont enfoncé la porte face à nos troupes : on entre par la brèche, sous les flèches des archers postés sur le chemin de ronde.
  - À la fin, on rentre chez soi avec les survivants. Les morts sont pleurés en ville, les blessés et l'expérience sont conservés. La bataille va dans l'historique et peut être revue.
- **Armée devant une place** : quand une armée de la carte arrive devant une ville ennemie, on choisit de mener l'assaut en personne, de laisser le général décider (résultat calculé) ou de camper devant.
- **Jeux plus vivants** (hippodrome, colisée, lutte…) :
  - les combats et la course gardent le même rythme quelle que soit la vitesse du jeu ;
  - les cavaliers et combattants sont de vrais habitants, et les spectateurs se pressent autour de l'arène et l'acclament ;
  - la caméra se place sur l'arène au début des jeux.
- **Villes laissées de côté figées** : quand vous gouvernez une autre ville, celle que vous quittez ne bouge plus.
  - Personne ne part et personne n'arrive (seuls les colons ou soldats que vous y envoyez arrivent), le moral reste le même et les vivres ne s'épuisent pas. Sa production continue de s'accumuler.
  - À votre retour, les postes vacants sont pourvus aussitôt, et personne ne quitte la ville pendant 5 jours, le temps de reprendre les choses en main.
- **Correction** : les pièces d'un complexe (cour d'entraînement, cloître, jardins…) peuvent de nouveau être déplacées, et tournées avec R.

## Version 0.34 — vie de garnison

- **Exercices visibles chaque matin**, dans la cour d'entraînement du quartier militaire (agrandie à 4×4) ou sur le terrain d'entraînement :
  - le capitaine, ou à défaut un sergent, se tient face aux rangs et donne les ordres, épée levée ;
  - les soldats s'alignent et portent des coups de lance en cadence ; toutes les heures et demie, ils passent aux duels deux à deux ;
  - les archers tirent sur des cibles de paille, et l'on voit partir les flèches ;
  - la cour d'entraînement donne plus d'expérience que le terrain d'entraînement. Sans l'un ni l'autre, les soldats s'exercent devant la caserne, comme avant.
- **Grades** : recrue, soldat, vétéran, sergent et capitaine.
  - Les meilleurs soldats sont promus sergents, environ un pour quatre ; le plus aguerri commande la caserne comme capitaine ;
  - le sergent porte un plumet et un galon, le capitaine sa bannière ;
  - au combat, un capitaine proche donne +20 % de dégâts, un sergent +10 % ;
  - un sergent a +15 points de vie, un capitaine +30 ;
  - la solde est de 1 or par soldat, 2 par sergent et 3 pour le capitaine ;
  - les promotions sont annoncées dans la chronique et inscrites dans la vie des soldats.
- **Revue des troupes** (fiche de la caserne, 10 or, une fois tous les 5 jours) : les soldats se rangent en carré sur la place, le capitaine en tête. À la fin, les habitants sont ravis, les soldats gagnent de l'expérience et le prestige monte.
- **Retraite** : à 52 ans, un soldat quitte l'armée. Un sergent, un vétéran ou un capitaine demande sa retraite, et l'on choisit :
  - une pension d'honneur ;
  - l'anoblissement, s'il y a un château ou un seigneur ;
  - le garder encore, ce qui lui pèse.

  Les anciens soldats ne sont plus enrôlés.
- **Généraux** : chaque victoire compte pour le général. S'il rentre en ville avec au moins deux victoires, c'est un **retour triomphal** : on peut organiser un triomphe avec revue des troupes, l'anoblir, ou lui serrer la main.

## Version 0.33 — murailles, armées en campagne et grands complexes

- **Murailles et sièges** :
  - l'outil « Muraille » (menu Aménagement) se trace comme une route : 5 pierres par case, et une route coupée devient une porte. Les bâtisseurs dressent le rempart le lendemain ;
  - la muraille a des créneaux et des portes à pilier, qui se ferment quand l'ennemi approche. On peut placer des tours le long du mur ;
  - l'ennemi doit percer le mur. Le bélier frappe la porte la plus proche, des soldats montent à l'échelle, les autres sapent le mur. Une case détruite devient une brèche ;
  - les archers postés près du mur tirent plus loin et frappent plus fort ;
  - chaque jour, les brèches sont réparées contre de la pierre et les murs abîmés reprennent des forces.
- **Armées sur la carte du monde** (panneau Monde, section « Armées en campagne ») :
  - on lève une armée avec la moitié ou la totalité des soldats de la ville, jusqu'à quatre armées. Les soldats quittent la ville avec des rations ;
  - chaque armée a un **général nommé**, le plus aguerri de ses hommes, avec un talent : stratège, intendant, rapide ou intrépide. Ses victoires renforcent l'armée ; s'il tombe, un autre prend le commandement ;
  - on choisit une région sur la carte, puis « Marcher vers » : l'armée avance d'une région tous les deux jours, et son trajet se voit sur la carte du monde ;
  - **ravitaillement** : l'armée mange chaque jour et touche sa solde. Elle se ravitaille dans nos villes et nos colonies, fourrage en terres libres, et l'on peut lui envoyer un convoi de vivres. Sans vivres ni solde, des hommes désertent ;
  - entrer sur une terre rivale ou dissidente déclenche une bataille. Si la région touche la ville où vous êtes, **la bataille se livre en direct sur la carte** ; plus loin, elle est résolue et inscrite dans l'historique des batailles ;
  - une armée rentrée dans sa ville reprend ses postes à la caserne ; dissoute ailleurs, ses hommes s'installent dans la ville ou la colonie ;
  - **le royaume rival lève aussi des armées**, menées par ses propres généraux. On les voit marcher sur la carte deux jours avant leur arrivée, et on peut les intercepter. Une ville voisine attaquée est défendue par son armée ou sa garnison ; sinon elle est mise à sac et une simple colonie tombe.
- **Grands complexes** (fiche du bâtiment, trois niveaux, comme les sanctuaires) :
  - **caserne → forteresse** : cour d'entraînement, armurerie, donjon. Les soldats gagnent de l'expérience chaque jour et des points de vie, et la force du royaume augmente ;
  - **marché → grand bazar** (grand souk en culture arabe) : rangée d'étals, halle couverte, caravansérail. +2 or par jour et par niveau, plus d'attractivité, et davantage de caravanes ;
  - **château → palais** : jardins, aile du palais, tour d'honneur. Prestige, attractivité, et une noblesse plus satisfaite ;
  - les matériaux suivent la culture de la ville.

## Version 0.32 — batailles en direct et complexes religieux

- **Les batailles se livrent sur la carte, en direct** (la fenêtre de bataille séparée disparaît) :
  - attaquer une région rivale fait marcher nos soldats vers la frontière de ce côté. L'armée ennemie y arrive en rangs, avec ses fantassins, ses archers et ses cavaliers, puis la mêlée se joue sous vos yeux ;
  - un bandeau indique les forces encore debout des deux camps, avec les boutons « Voir » et « Sonner la retraite » ;
  - une armée qui tombe à 30 % de ses effectifs rompt et s'enfuit ;
  - face à une invasion, « livrer bataille en rase campagne » fait sortir l'armée hors de la ville. Si nous perdons, les survivants ennemis marchent sur la ville.
- **Archers et cavaliers sur la carte** :
  - les soldats d'une caserne dotée d'une archerie tirent à distance ;
  - avec une écurie ou un maréchal-ferrant, les meilleurs soldats partent à cheval, et les cavaliers ennemis aussi sont montés ;
  - les arbalétriers et les cavaliers des grandes compagnies de mercenaires prennent leur place dans les rangs.
- **Revoir les batailles** : la fiche de la caserne liste les dernières batailles. Le bouton « Revoir » rejoue le combat vu de haut, depuis le contact entre les deux armées, avec pause, vitesse ×3 et retour au début.
- **Complexes religieux** : un sanctuaire (chapelle, église, cathédrale, monastère) peut s'agrandir en trois niveaux. Chaque niveau ajoute un vrai bâtiment autour de lui, pave la cour et trace une enceinte basse. Le style suit la foi :
  - chrétiens : parvis et calvaire, cloître, salle capitulaire (l'abbaye) ;
  - islam : fontaine aux ablutions, minaret, madrasa ;
  - judaïsme : jardin de la cour, maison d'étude, bain rituel ;
  - bouddhisme : grande porte laquée, pagode à étages, dortoir des moines ;
  - spiritualité bantoue : bois sacré, case du guérisseur, enclos des initiés ;
  - traditions d'Afrique de l'Ouest : bois sacré, autel des ancêtres, case des masques.
- **Effets de chaque niveau** : ferveur +0,15 par jour, rayon de foi +15 %, attractivité +2, un peu de prestige, et des pèlerins plus nombreux. Les habitants sont fiers du grand sanctuaire.

## Version 0.31 — arènes, batailles, mercenaires et climat

- **Arènes propres à chaque culture**, une par ville, visibles seulement dans le menu de leur culture :
  - Europe : le **Colisée**, où des gladiateurs s'affrontent, épée et bouclier contre trident ;
  - Afrique de l'Ouest : l'**arène de lutte**, au son des tambours, où le premier qui touche le sol perd ;
  - Afrique bantoue : la **cour du bâton et des tambours** ;
  - Asie : l'**arène de sumo**, où l'on gagne en poussant l'autre hors du cercle ;
  - monde arabe : l'**hippodrome de la fantasia**, avec des courses de chevaux.
- **De vrais combats** :
  - la lice et les arènes accueillent un tableau de 4 ou 8 combattants, avec premier tour, demi-finale et finale ;
  - chaque duel est animé : attaques, parades, coups encaissés, chutes, étincelles et poussière ;
  - un bandeau donne les noms, la phase du tournoi et un bouton pour aller voir le combat, et des barres de vie s'affichent au-dessus des combattants ;
  - au tournoi, les joutes se font en trois passes : les lances se brisent, et un cavalier désarçonné finit le combat à pied.
- **Jeux des villes voisines** : on peut inviter les champions des villes voisines. Leurs habitants viennent à pied payer leur place, et une ville dont le champion gagne en est fière.
- **Statues et bijoux visibles** : les statues produites par les ateliers sont dressées sur les places, en l'honneur du champion, du seigneur, d'un travailleur infatigable ou des fondateurs. Les notables, les champions et les mariées portent des bijoux (collier et boucle d'oreille).
- **L'acier sert aux soldats** : un soldat armé reçoit une lame d'acier, qui le rend plus fort et plus résistant.
- **Marchands d'art** :
  - un marchand itinérant achète les bijoux et les statues à bon prix ;
  - une nouvelle destination, la Cour de Sérénie, les réclame aussi ;
  - les Foires de Champrel achètent l'acier.
- **Compagnies de mercenaires** :
  - trois tailles : petite bande (3 hommes), compagnie franche (6) et grande compagnie (12, avec cavaliers et arbalétriers) ;
  - on les engage depuis la caserne ou le marchand d'armes ;
  - chacune reçoit une mission : garder la ville, escorter les caravanes (risque de brigands divisé par 3), prendre d'assaut un camp de brigands, ou former l'avant-garde des batailles.
- **Batailles rangées animées** : attaquer une région rivale ouvre un champ de bataille où fantassins, archers et cavaliers s'affrontent.
  - Une armée qui perd 70 % de ses hommes prend la fuite.
  - On peut accélérer la bataille, sauter au résultat ou sonner la retraite.
  - Les morts et les blessés sont nos vrais habitants.
  - Face à une invasion, trois choix : livrer bataille en rase campagne, défendre la ville, ou payer un tribut.
- **Climat** :
  - **pluie et orages** : la pluie fait pousser les champs et aide à éteindre les feux ; pendant un orage, la foudre peut frapper un clocher ou une maison ;
  - **marées** : sur les cartes de bord de mer, la mer monte et descend deux fois par jour. La grande marée basse permet de ramasser des coquillages ; la grande marée haute abîme les réserves du rivage ;
  - **séismes** : l'écran tremble, des murs se lézardent, des feux se déclarent, des habitants sont blessés ;
  - **volcan** : sur les cartes de montagne, le plus haut sommet fume. Quand il entre en éruption, il projette des braises, couvre la ville de cendres, abîme les récoltes, puis rend les champs plus fertiles.

## Version 0.30 — frontières raccordées et villes liées

- **Frontières raccordées** : une nouvelle ville bâtie à côté d'une ville existante prolonge son terrain. Rivières, forêts, montagnes et rochers continuent de l'autre côté de la frontière, puis rejoignent peu à peu le paysage propre à la région. Une rivière venue de la voisine rejoint nos eaux ou finit dans un étang ; une rivière coupée de notre côté est reliée à celle d'en face.
- **Visites** : chaque jour, un habitant peut partir voir ses cousins (même nom de famille) ou des amis dans la ville voisine. On le voit marcher jusqu'à la frontière et au-delà. Il revient un ou deux jours plus tard, heureux, et souvent avec un cadeau : fromage, vin, drap…
- **Clients voisins** : des habitants de la ville d'à côté viennent à pied à notre marché et y dépensent de l'or.
- **Mariages entre villes** : deux célibataires des deux villes veulent s'épouser. Au choix : le conjoint vient vivre chez nous, notre habitant part vivre là-bas, ou l'union est refusée.
- **Renforts** : quand notre ville est attaquée, la garnison d'une ville voisine (caserne ou tour) envoie 3 soldats, ou 5 s'il existe une route directe. Ils combattent deux jours puis rentrent chez eux.
- Ces échanges sont deux fois plus fréquents avec une route directe.

## Version 0.29 — les villes voisines sur une même terre

- **Villes voisines en détail** : une ville bâtie dans une région voisine (côte à côte ou en diagonale) s'affiche au même niveau de détail que la vôtre : terrain, forêts, montagnes, bâtiments, champs, réserves. La carte devient une seule terre continue.
- **Ses habitants vivent sous vos yeux** : ils partent au travail le matin, flânent, puis rentrent dormir le soir. Son économie continue de tourner avec l'intendant.
- **Cliquer sur un bâtiment voisin** affiche ses travailleurs, ses habitants, ses réserves, et le moral de la ville.
- **Gouverner sans changer de vue** : le bouton « Gouverner » fait passer d'une ville à l'autre sans déplacer la caméra.
- **Route directe** entre deux villes côte à côte :
  - elle se trace depuis la fiche d'un bâtiment voisin ou depuis la carte du monde, et coûte de la pierre et de l'or ;
  - elle est pavée de centre à centre en passant la frontière ;
  - les routes commerciales y portent 50 % de plus ;
  - les deux villes s'entraident en vivres : celle qui a faim reçoit de l'autre ;
  - elle rend la ville plus attirante (+3 par route).
- **Convois** : les échanges entre villes voisines circulent en charrettes visibles sur la route.
- **Option** « Villes voisines en détail » dans les réglages, pour les machines plus lentes.

## Version 0.28 — plus de plantage, des mines, des dépendances, des vies

- **Plantage corrigé** : le jeu se figeait quand le centre du village n'était pas joignable depuis les bords de la carte (village sur une île de lagune, entrée bouchée). À chaque départ d'habitant, de caravane ou de pèlerin, le jeu lançait alors une centaine de recherches de chemin sur toute la carte. La zone joignable est maintenant calculée une seule fois.
- **Autre bug corrigé** : un ouvrier déjà posté sur sa case de destination restait figé. Les ateliers qui livrent et se réapprovisionnent au même entrepôt pouvaient s'arrêter pour de bon.
- **Filet de sécurité** : si une erreur survient, la partie continue au lieu de se figer. Un petit message s'affiche, et le détail apparaît dans l'écran des sauvegardes.
- **Sauvegardes** : un nouvel écran avec une carte par emplacement. Chaque carte montre :
  - une miniature de la ville ;
  - le nom, le rang, la population, l'or et le nombre de villes ;
  - l'année, la saison et le jour ;
  - le climat, la carte, la culture et la religion ;
  - la date réelle, la taille et la version.

  On confirme avant d'écraser ou de supprimer, et on peut **exporter ou importer une partie en fichier**. Une jauge montre l'espace utilisé dans le navigateur.
- **Vue Production** (bouton ou touche P) : choisissez une filière (nourriture, élevage, bois, pierre et mines, artisanat) ou une chaîne complète (pain, bière, acier, bronze…).
  - **Dans le panneau** : les emplois pourvus et vacants, la production des 10 derniers jours, le bilan par type de bâtiment et les goulots, les **zones** où sont regroupés les bâtiments (avec un bouton « Voir »), et la production d'hier de chaque bâtiment.
  - **Sur la carte** : les zones encadrées, les bâtiments colorés avec leurs ouvriers et leur production, et des **flux animés** d'un maillon de la chaîne au suivant.
- **Dépendances** : des annexes bâties à côté du bâtiment principal, visibles sur la carte, chacune avec son rôle et son personnage.
  - **Port** :
    - **Quai** : un ponton posé sur l'eau. Chaque quai ajoute deux places d'amarrage, et les navires s'y rangent. La flotte compte deux navires de plus par quai, et les navires marchands apportent davantage.
    - **Grue de port** (grutier) : des cales plus grandes.
    - **Phare** (gardien du phare) : moitié moins de tempêtes et de pirates, et moins de pirates débarquent.
  - **Caserne** :
    - **Archerie** : le maître archer tire sur l'ennemi et entraîne les soldats.
    - **Réfectoire** : le cuisinier rend les soldats plus heureux et plus loyaux.
    - **Infirmerie militaire** : le chirurgien soigne les soldats.
  - **Écurie** :
    - **Enclos des chevaux** : expéditions plus rapides, et deux caravanes à la fois.
    - **Maréchalerie** (maréchal-ferrant) : moins de roues cassées.
    - **Remise à chariots** : 60 marchandises par caravane.
  - **Lieux de culte** :
    - **Aumônerie** : l'aumônier nourrit les pauvres.
    - **Jardin du cloître** : le frère jardinier produit des remèdes.
    - **Campanile** : plus de ferveur, et l'alarme sonne plus tôt.
- **Personnages plus vivants** :
  - **12 nouveaux traits** : curieux, bavard, généreux, avare, colérique, patient, superstitieux, artiste, conteur, ami des bêtes, nostalgique, jaloux.
  - **8 nouvelles habitudes** : potager, pêche à la ligne, champignons, contes aux enfants, veillées, cierge, lecture, dés.
  - **De petits drames** : querelles et rixes (avec votre jugement), dons aux pauvres, rumeurs, présages, œuvres d'art, lettres du pays, coups de foudre, rivalités, mentors et apprentis, animaux de compagnie, anniversaires, jalons de carrière.
  - Chaque habitant a un **plat préféré**, une **pensée du jour** et l'**histoire de sa vie** dans sa fiche.
- **Mines et prospection** : le sous-sol cache des gisements (fer, houille, cuivre, étain, argent, or, sel gemme, marbre).
  - La **cabane du prospecteur** les découvre et les montre sur la carte.
  - Les mines exploitent le filon de leur choix jusqu'à épuisement.
  - Le **puits de mine** se pose sur un gisement, même en plaine.
  - Nouveaux ateliers :
    - **haut fourneau** : fer + houille = acier ;
    - **fonderie de bronze** : cuivre + étain = bronze, qui sert à couler les cloches (+ferveur) ;
    - **orfèvre** : argent = bijoux (prestige des nobles) ;
    - **saloir** : viande + sel = salaisons, un nouveau plat ;
    - **marbrier** : marbre = statues, qui rendent la place plus belle.

## Version 0.27 — une flotte à nous

- **Chantier naval** : dans la fiche du port, on construit ses propres navires. Une coque est sur cale à la fois, et on peut avoir jusqu'à 8 navires.
  - **Cogue marchande** : 60 en cale.
  - **Caravelle** : 100 en cale, plus rapide.
  - **Caraque** : 160 en cale, un peu armée ; il faut un bourg.
  - **Galère de guerre** : il faut la recherche Art de la guerre.
- **Navires visibles** : les navires au port sont amarrés près du quai, avec un pavillon bleu pour les navires marchands et rouge pour les navires de guerre. Une coque en construction apparaît en transparence.
- **Expéditions maritimes** vers 4 destinations d'outre-mer, chacune avec ses demandes et ses produits :
  - le Port franc de Mirabel (3 jours) ;
  - la République de Corail (5 jours) ;
  - les Comptoirs du Nord (6 jours) ;
  - les Îles aux Épices (9 jours, très lucratives).

  On choisit le navire, la cargaison, l'escorte de galères et ce qu'on rapporte. Le navire appareille sous vos yeux, disparaît au large et revient au quai ; sur la carte du monde, il suit sa route en pointillés.
- **Dangers de la mer** :
  - pirates à l'abordage : payer, fuir en jetant la cargaison ou combattre. Un navire peut être pris, et une galère coulée ;
  - tempêtes, calme plat ;
  - affaires en chemin.

  Avec deux galères d'escorte, les pirates n'ont presque aucune chance.
- **Défense de la côte** : des pirates viennent régulièrement menacer le port. Les galères amarrées les prennent en chasse et rapportent du butin. Sans galère, il faut payer, ou les pirates débarquent.

## Version 0.26 — administrer, instruire, aménager

- **Des bâtiments administratifs avec un vrai rôle** :
  - **Greffe et archives** : le greffier copie des livres sur parchemin (2 peaux par livre, un livre en 3 jours, en 2 si le scriptorium travaille). Chaque livre accélère la recherche de 2,5 % (jusqu'à 30 %). Avec les livres, on peut :
    - les vendre à un monastère lointain ;
    - en offrir un au royaume rival ;
    - **dresser le cadastre** (impôts +10 %) ;
    - **rédiger le coutumier** (assises plus fréquentes, amendes +50 %).
    Événements : manuscrit rare, faussaire, registres gâtés par l'humidité.
  - **Tribunal — les assises** : vous jugez vous-même les affaires de vos habitants : vol, borne déplacée, dette, vieille rancune, accusation de sorcellerie. Amende, clémence ou bannissement : chaque sentence fâche les uns et plaît aux autres. La réputation de votre justice (sévère, clémente, équitable) se construit au fil des jugements.
  - **Trésorerie** : un atelier monétaire **frappe monnaie** avec du fer. On peut aussi **rogner la monnaie** : elle rapporte plus, mais les prix montent et les marchands grognent. Les **placements chez les Lombards** rapportent 15 à 25 % en dix jours, avec un risque de faillite.
  - **Maison des guildes** : une **charte** donne un privilège à une guilde (bâtisseurs, artisans, vivres ou marchands). La guilde peut aussi **financer l'apprentissage** : on progresse 50 % plus vite. Les meilleurs ouvriers présentent un **chef-d'œuvre** pour devenir maîtres.
- **L'école des enfants, propre à chaque civilisation** :
  - De 6 à 13 ans, les enfants vont en classe chaque matin. Les noms suivent la religion et la culture : école paroissiale, kuttab, heder, école de la pagode, case des enfants, école de brousse…
  - Le **collège** (nouvelle recherche « Enseignement ») prend les plus avancés. Selon la culture et la religion, il s'appelle collège du couvent, académie, medersa, yeshiva, monastère-école, case ou bois sacré des initiés.
  - À l'âge adulte, un enfant passé par l'école est **instruit**, et un ancien du collège **lettré** : ils travaillent plus vite, apprennent et étudient mieux, et font de meilleurs gouverneurs. Les parents sont contents.
- **Ponts en diagonale** : glissez en diagonale au-dessus de l'eau ; le tablier est continu et le chemin plus court.
- **Ordre des chantiers** : la liste numérote les chantiers (1er, 2e, 3e…). On les monte, on les descend ou on en passe un en premier. Les bâtisseurs suivent cet ordre, mais un chantier qui attend ses matériaux ne bloque pas les suivants.
- **Cartes plus vivantes** :
  - la lagune est plus large et compte de vraies îles, avec plages et bois, où s'établir et que l'on relie par des ponts ;
  - les rivières ont des affluents et des bras qui contournent des îlots, et un delta à l'embouchure sur les cartes côtières.
- Menu de construction : l'onglet **Élevage** est maintenant à côté de **Nourriture**.

## Version 0.25 — nos propres caravanes

- **Expéditions depuis l'écurie** : dans la fiche de l'écurie (avec son palefrenier), vous affrétez votre propre caravane.
  - **Destination** au choix :
    - trois marchés lointains : la Hanse des Rivières (3 jours), la Ligue des Ports du Ponant (4 jours), les Foires de Champrel (5 jours) ;
    - la capitale du royaume rival : fermée en guerre ; sans traité de commerce, la douane prend 10 % ;
    - les villages dissidents : ils paient cher les vivres, et leur en vendre adoucit leur rancœur ;
    - nos autres villes : la caravane y livre son chargement et peut en rapporter des marchandises.
  - **Chargement** : jusqu'à 40 marchandises. Chaque marché recherche certains produits et les paie bien au-dessus du cours. Plus le marché est loin, mieux il paie.
  - **Escorte** : sans escorte, gardes engagés (12 or) ou escorte armée (28 or). Le risque de brigands s'affiche avant le départ.
  - **Retour** : rapporter l'or seulement, ou en dépenser une partie en produits du lieu (épices et vin au Ponant, fer et outils de la Hanse…).
- **Un voyage visible** : le chariot, à la bannière bleue, quitte l'écurie puis disparaît au bord de la carte. Sur la carte du monde, il avance le long de son itinéraire en pointillés. Au retour, on le voit rentrer jusqu'à l'écurie.
- **Incidents de route**, avec un choix à faire :
  - brigands : payer la rançon, abandonner un tiers du chargement ou résister ;
  - péage seigneurial : payer, ou faire un détour par les bois ;
  - affaire en chemin : un marchand brade un lot ;
  - essieu brisé, neige en hiver.
- **Bilan** : la fiche de l'écurie garde les 6 dernières expéditions, avec leur gain net. Les recettes et frais apparaissent dans le livre de comptes (« Expéditions »).
- Une écurie envoie une caravane à la fois : bâtissez-en d'autres pour en faire partir plusieurs. Les expéditions continuent quand vous gouvernez une autre ville ; leurs marchandises rentrent dans la ville de départ.

## Version 0.24 — des bâtiments qui ne se ressemblent plus

- **Une vingtaine de bâtiments redessinés** avec leur propre silhouette :
  - boulangerie avec four à pain en coupole ;
  - forge et forge d'armures avec leur foyer sous un auvent ouvert ;
  - brasserie avec tour de séchage, taverne à étage en encorbellement ;
  - scierie avec son hangar, tisserand avec ses étoffes colorées qui sèchent ;
  - fromagerie avec sa resserre ronde, herboriste avec son jardin, apothicaire avec sa tourelle ;
  - armurerie crénelée, bureau du percepteur à étage, tribunal à colonnade ;
  - trésorerie flanquée de tourelles, archives avec leur tour ;
  - barbier avec son poteau rayé ;
  - caserne avec tour de guet et râtelier, hôtellerie avec son aile.
- **Enseignes de métier** : au-dessus de la porte de chaque atelier et service, une enseigne montre son produit (pain, bière, outils, poisson, livre…). On peut les masquer dans Affichage.
- **Apparence au choix** : dans la fiche d'un bâtiment, vous choisissez le toit (chaume, tuiles, ardoise, bardeaux…) et les murs (colombages, pierre, planches, rondins). Un bouton applique ce choix à tous les bâtiments du même type.
- **Édifices religieux propres à chaque religion**, plus grands et plus détaillés :
  - catholicisme : église à clocher et abside, cathédrale à deux tours et transept ;
  - protestantisme : temples blancs et sobres à flèche fine ;
  - islam : mosquées à coupole verte, cour et minarets ;
  - judaïsme : synagogues à coupoles et tours de façade ;
  - bouddhisme : pagodes à étages et stupas ;
  - spiritualité bantoue : grandes cases des ancêtres entourées de cases et de palissades ;
  - traditions d'Afrique de l'Ouest : sanctuaires en banco à pinacles et poutres saillantes.
- **Noms de quartiers selon la civilisation et le quartier** :
  - Selon la civilisation : Hay al-Andalous, Djoliba-So, Vallée des Bambous, Quartier du Baobab…
  - Selon la religion : Quartier de la Mosquée, Quartier de la Pagode…
  - Selon les bâtiments : Quartier du Port, Quartier administratif, Quartier du Palais de justice, Quartier des Lettrés, Quartier marchand, Quartier de la Garnison, Quartier des Artisans, Quartier des Fontaines.
  - Les anciens noms qui ne collent pas sont renommés, sauf ceux que vous avez choisis vous-même.

## Version 0.23 — seuils simples, pompiers, aqueduc et armées

- **Seuils de commerce plus simples** : chaque ressource a un **minimum** et un **maximum**.
  - Sous le minimum, l'intendant achète aux marchands. Au-dessus du maximum, il vend. « — » veut dire rien.
  - Par exemple « planches : minimum 50 » : la ville n'en manque jamais.
  - Les anciens réglages sont convertis.
- **Seuils dans le pilote automatique** : une ville que vous avez quittée, si elle a un comptoir ou un port, achète et vend chaque jour selon ses propres seuils. Le plafond d'achat et la réserve d'or sont respectés.
- **Caserne de pompiers** (Services, sans technologie) :
  - Deux fois moins d'incendies dans son rayon.
  - Ses pompiers accourent au premier cri, même loin d'un puits, et éteignent le feu deux fois et demie plus vite.
  - Le feu se propage désormais aux bâtiments voisins quand aucune caserne ne veille.
- **Aqueduc, premier grand chantier**, débloqué par la nouvelle technologie *Hydraulique* (après Architecture) :
  - Il se bâtit en trois phases : fondations et piles, arches, canal et château d'eau. Chaque phase demande ses propres matériaux.
  - Il se bâtit près d'une rivière ou d'un lac.
  - Achevé, l'eau coule dans le canal et il apporte l'eau à un grand rayon.
  - Il alimente les **fontaines publiques** de toute la ville : eau et +3 bonheur, avec des jets animés.
- **Armées distinctes** :
  - **Nos soldats** portent la livrée rouge et or, un bouclier et un casque. Le plus aguerri de chaque caserne porte l'étendard du royaume.
  - **L'armée ennemie** est en bleu à croix blanche. Elle marche en colonne derrière son porte-bannière et elle est plus robuste.
  - **Les brigands** portent capuches et haches, et des torches la nuit.
  - Les alertes, la chronique et les causes de mort distinguent l'armée ennemie des brigands.
- **Bâtiments déjà possédés** : dans le menu de construction, une pastille sur chaque carte montre combien vous en avez déjà.
  - « ✓ 2 » pour ceux en service, « ⚒ 1 » pour ceux en chantier.
  - En choisissant un bâtiment que vous avez déjà (sauf les maisons), un message vous le rappelle avant de poser le nouveau.

## Version 0.22.1 — seuils de commerce et habitants retenus

- **Seuils de commerce** (fiche du comptoir ou du port) : pour chaque ressource, vous fixez un seuil et un mode.
  - **Vendre** : l'excédent au-dessus du seuil est vendu.
  - **Acheter** : de quoi atteindre le seuil est acheté.
  - **Les deux**.
  - À l'arrivée de chaque caravane ou navire, l'intendant fait les échanges tout seul.
  - Les marchands sont prévenus : ils viennent avec vos commandes et rachètent vos surplus, deux de chaque au plus par passage.
  - Vous réglez les achats maximum par passage (25 à 500 or) et l'or toujours gardé au trésor (0 à 200).
  - Les opérations apparaissent dans la chronique et dans le livre de comptes (« Seuils de commerce »).
  - Chaque ville a ses propres seuils.
- **Retenir les habitants mécontents** : une option du menu (Options de jeu), aussi réglable dans la fiche de chaque ville. Activée, personne ne quitte la ville par misère ou par faim : les gens restent, avec leur moral bas.
- La file de recherche est commune à tout le royaume, comme la recherche en cours.

## Version 0.22 — recherche à l'établi et densité des maisons

- **La recherche prend du temps** : plus de points accumulés qui débloquent une technologie d'un coup.
  - Un érudit doit étudier à un établi pour qu'elle avance.
  - Le **Cabinet d'étude** est disponible dès le départ, sans technologie (Services, 18 bois et 6 pierre, 1 érudit). Il lance la première recherche, l'Écriture (3 à 4 jours avec un seul érudit).
  - Le **Scriptorium** (après l'Écriture) fait étudier ses scribes 50 % plus vite.
  - Ce qui accélère l'étude : l'expérience de l'érudit, les traits habile et sage, le Studium (+40 %), le greffe et les archives, la charte royale. Un érudit malheureux étudie moins bien.
  - Une barre de progression avec le nom de la recherche s'affiche au-dessus de l'établi pendant l'étude.
  - **File d'attente** : pendant une recherche, les autres boutons deviennent « Ensuite » ; elles s'enchaînent toutes seules et chacune garde ses progrès.
  - Les moines et les sages apportent encore un petit appoint chaque jour. L'ancien savoir en réserve des vieilles parties est versé à la recherche en cours, 5 points par jour.
- **Trois niveaux de maisons, dont deux à débloquer** :
  - **Chaumière** (4 habitants) : de plain-pied, plus basse qu'avant.
  - **Maison à étage** (6 habitants) : nouvelle technologie *Maisons à étage* (Essor, après la Charpenterie). Elle demande 70 % de bonheur, 8 planches et 8 pierre.
  - **Maison de ville** (8 habitants) : nouvelle technologie *Urbanisme* (Grandeur, après Maisons à étage et Architecture). Elle demande 75 % de bonheur, de l'eau et un marché proches, 14 planches et 20 pierre. Elle a trois nouveaux modèles : rez-de-chaussée en pierre et étages à colombage.
  - Plus la maison est haute, plus ses habitants sont heureux et plus elle paie d'impôts.
  - La fiche de la maison indique la prochaine étape et la recherche qu'il faut.
  - Dans les anciennes sauvegardes, les maisons à étage gardent leur niveau et la technologie leur est accordée.

## Version 0.21.1 — pilote automatique des villes

- Quand vous partez gouverner une autre ville, celle que vous quittez n'est plus livrée à elle-même : **l'intendant prend les commandes**.
  - Il termine les chantiers dont les matériaux sont livrés.
  - Quand les greniers baissent, il pourvoit les ateliers de vivres en ouvriers.
  - Si les vivres ou le bois de chauffage manquent malgré tout, il en achète aux marchands sur le trésor, dans la limite que vous fixez : aucun, 10, 25 ou 50 or par jour. Ces achats apparaissent dans le livre de comptes.
  - Il retient les habitants : on ne part qu'après 4 jours de famine, ou si le moral tombe très bas (et non plus au bout de 2 jours de faim).
- Chaque ville absente a un **moral** : il dépend des vivres, du chauffage, des services (puits, marché, culte, taverne), du logement et de l'impôt. Il s'affiche dans la carte du monde et se retrouve dans le bonheur des habitants à votre retour.
- Le panneau de la ville dans la carte du monde montre ce que l'intendant a fait les derniers jours. On peut l'y congédier ou régler ses achats.

## Version 0.21 — le monde d'un seul tenant, la ville qui demande

- **Carte du monde continue**. On dézoome à la molette de la rue jusqu'aux 36 régions, sans écran de chargement.
  - Autour de la ville s'étend le vrai terrain des régions voisines : mer, côtes, fleuves, forêts, montagnes enneigées. Il suit les saisons.
  - En dézoomant apparaissent les frontières, la couleur de chaque royaume, le brouillard des terres inconnues, les noms des régions et les villes en miniature. Des pointillés relient la capitale aux colonies.
  - De loin, la ville se résume à ses toits colorés par catégorie.
  - Cliquer une région à grande distance ouvre sa fiche dans un panneau latéral.
  - **M** (ou le bouton Monde) fait un dézoom animé sur tout le monde ; appuyer à nouveau ramène la caméra où elle était.
- **Requêtes des habitants** (il faut un hôtel de ville).
  - Tous les 2 à 4 jours, un habitant vient demander de quoi ouvrir un atelier : celui qui manque à une chaîne (scierie quand le bois s'entasse, moulin quand le blé attend…) ou une source de vivres quand les greniers sont maigres.
  - La caméra montre l'emplacement qu'il a choisi, avec le bâtiment en transparence.
  - Le requérant explique son projet et la suite de la chaîne. Le bailli, le chef de sa faction et parfois le clergé donnent leur avis.
  - Trois choix, avec leurs effets affichés : **financer entièrement** (il apporte tous les matériaux), **payer la moitié** (il en apporte la moitié), **refuser**.
  - Le bâtiment porte son nom (« Scierie de Margot ») et il en devient le premier ouvrier.
- **Marché et flux de marchandises visibles**.
  - Les marchands vont chercher vivres, bière et vin dans les entrepôts et les portent sur leurs étals.
  - En fin d'après-midi, un habitant de chaque maison fait les courses, au marché ou à défaut à l'entrepôt, et rentre avec son panier. Chaque maison a un garde-manger, où l'on mange en premier.
  - La fiche du marché montre les étals, les rations vendues et ce que contiennent les garde-manger du quartier.
  - Dans le panneau Affichage, **Flux de marchandises** dessine tous les trajets du dernier jour : flèches animées de la couleur de chaque ressource, épaisseur selon les quantités, et le palmarès des trajets.
- **Religion**.
  - **Processions** : lors des grandes fêtes, le clergé mène jusqu'à 30 fidèles à travers les rues, bannière en tête.
  - **Pèlerins** : ils arrivent chaque jour quand la ferveur est assez haute, prient et laissent des aumônes. Il en vient davantage avec une église, une relique ou une cathédrale.
  - **Reliques** : un colporteur en propose. On peut acheter (au risque d'un faux), faire examiner par les scribes ou refuser.
  - **Hérésie** : un prêcheur conteste le clergé. On peut tolérer, organiser une dispute publique ou bannir.
  - Nouveaux bâtiments : **cathédrale** (nom selon la religion, 150 fidèles, +1 ferveur par jour) et **hôtellerie des pèlerins**.
- **Commerce**.
  - **Cours du marché** : chaque ressource a un prix qui bouge avec les ventes, les achats, les saisons, les guerres, les disettes et les afflux soudains. Les cours s'affichent au comptoir, au port et à la maison de négoce.
  - **Maison de négoce** : contrats avec le royaume voisin et des ligues marchandes. On livre une commande avant l'échéance pour une belle somme ; un contrat rompu coûte un dédit et fâche le partenaire.
  - **Foire annuelle** en été, autour du marché : grande foire (des caravanes, un droit de place par étal, la ville en fête) ou petite foire.
  - **Péage** : chaque caravane et chaque pèlerin paie. En contrepartie, les marchands viennent un jour plus tard.

## Version 0.20.2 — panneau Affichage

- Nouveau panneau **Affichage** (bouton à droite ou touche V). Les réglages sont gardés d'une partie à l'autre.
- **Noms des habitants** :
  - **Tous** : comme avant.
  - **Aucun** : seul l'habitant sélectionné garde son nom.
  - Ou seulement une catégorie : **notables**, **soldats**, **malades**, **sans emploi**, **enfants**, ou la **famille** de l'habitant sélectionné.
  - Les habitants choisis sont entourés d'un anneau de couleur. Leur nom se lit même à zoom moyen.
- **Étiquettes de la carte** : afficher ou masquer les noms des lieux, des quartiers et de la ville, les camps de brigands, les bulles des habitants et les panneaux d'alerte.
- **Surligner des bâtiments** :
  - par catégorie : nourriture, production, stockage, services, religion, militaire, élevage, noblesse, commerce, administration ;
  - ou par état : ceux **en difficulté** ou **sans ouvrier**.
  - Les bâtiments choisis sont encadrés au sol et leur nom s'affiche.

## Version 0.20.1 — routes pavées peu à peu

- Un chemin tracé n'est plus pavé d'un coup. Il passe par trois stades :
  - **terre battue** : vitesse ×1,25 ;
  - **empierré** : 1 pierre, vitesse ×1,4 ;
  - **pavé** : 2 pierres, dès le stade de village, vitesse ×1,6.
- Les bâtisseurs font ce travail case par case quand ils n'ont pas de chantier.
  - Ils commencent par les tronçons les plus fréquentés.
  - La moitié d'entre eux au plus s'y consacre.
  - Ils gardent toujours 10 pierres en réserve pour les chantiers.
- Le panneau Chantiers indique combien de cases restent à empierrer et à paver.
- Les routes des anciennes sauvegardes restent pavées.

## Version 0.20 — trésor, administration et graphismes

- **Économie de l'or revue** : on ne devient plus riche dès les premiers jours.
  - L'impôt doit être **collecté**. Le centre ne perçoit que les maisons proches (12 cases), et seulement 60 % de ce qui est dû. Les maisons éloignées ne paient rien sans percepteur.
  - Chaque jour, les bâtiments coûtent un **entretien** : caserne, tour, château, église, hospice, port, marché, bâtiments administratifs… Si le trésor est vide, les gages ne sont plus payés : la loyauté baisse et les factions grondent.
  - Les caravanes et les navires ont une bourse plus maigre. Les primes des mandats du roi sont divisées par deux.
  - Les grands bâtiments coûtent aussi de l'**or** à la pose : château, manoir, église, port, marché, lice, hospice et bâtiments administratifs.
  - Le budget d'hier détaille toutes les lignes : impôts, amendes, cotisations, commerce, entretien, solde, mandats, emprunt.
- **Nouvel onglet Administration** :
  - **Hôtel de ville** : le centre perçoit jusqu'à 20 cases, à 85 %. Il permet une taxe extraordinaire (2 or par adulte, une fois tous les 10 jours, le peuple gronde). Attractivité +4.
  - **Bureau du percepteur** : ses percepteurs passent de maison en maison avec leur bourse et rapportent l'impôt des maisons éloignées.
  - **Tribunal** : amendes quotidiennes, complots découverts plus tôt, querelles plus rares, loyauté +3.
  - **Trésorerie** : les brigands ne volent plus l'or, la collecte gagne 10 %, et l'on peut emprunter aux banquiers lombards (150 or, 185 à rendre en 20 jours, sinon saisie des marchandises).
  - **Greffe et archives** : +2 savoir par jour, et les gouverneurs détournent deux fois moins.
  - **Maison des guildes** : artisans et marchands plus satisfaits, et ils acceptent les **cotisations** (1 or tous les 2 jours par artisan ou marchand, à lever dans le panneau Administration).
  - Nouvelle faction : les **Officiers du roi** (bailli, officiers, clercs).
- **Vitesses ×5 et ×10** (touches 3 et 4).
- **Liste des chantiers** (bouton Chantiers ou touche C) : avancement, matériaux livrés et manquants, bâtisseurs au travail, priorité, et un bouton pour aller voir le chantier.
- **Terrain retravaillé** :
  - Écume animée sur les rivages, hauts-fonds turquoise, vagues au large.
  - Sable mouillé au bord de l'eau, rides et coquillages sur les plages.
  - Roseaux le long des rivières, nénuphars sur les lacs.
  - Falaises avec fissures, neige qui déborde des sommets, herbe au bord des plateaux bas, éboulis au pied des montagnes.
  - Lagune : les îlots sont plus gros, avec un cœur d'herbe et des arbres.
- **Quartiers vivants** :
  - **Ruelles pavées** entre les maisons serrées (en terre battue pour les cultures bantoue et ouest-africaine), avec du linge tendu entre les façades, des tonneaux et des caisses.
  - **Cinq nouveaux modèles de maisons** : chaumière en pierre, longère, maison en L, maison de ville haute et maison à tourelle. Un quartier garde souvent le même style. Toutes les cultures ont leurs variantes.
- **Navires** :
  - Trois tailles : cogue, caravelle et caraque à trois mâts, avec voiles à croix, château arrière et sillage.
  - Ils arrivent du large en naviguant jusqu'au port, puis repartent. Une caraque apporte plus de marchandises et une plus grosse bourse.
  - Des barques de pêche apparaissent devant les cabanes de pêcheur.
- **Schéma des chaînes de production** en grand : bâtiments illustrés, ressources avec stock et bilan, traits épais selon la production d'hier, flux animés, goulots en orange.
- **Hiérarchie en organigramme** : médaillons reliés (couronne, capitale, gouverneurs, chefs de faction avec leur satisfaction en anneau), jauges circulaires et pyramides des rangs pour chaque faction.

## Version 0.19 — gouverneurs, factions et intendant

- **Gouverneurs** : dans le panneau Monde, chaque colonie peut recevoir un gouverneur choisi parmi vos habitants (compétence de 1 à 5 étoiles).
  - Il quitte la capitale pour s'y installer.
  - Il fixe quatre politiques : impôts, réceptions, divertissements et santé. Il décide selon son caractère (un cupide taxe lourdement, un jovial multiplie les fêtes, un sage soigne), ou c'est vous qui décidez.
  - La colonie a son bonheur et ses maladies. Heureuse, elle grandit et produit plus ; malade, elle perd des habitants.
  - Le gouverneur a sa loyauté. Un cupide détourne l'impôt, et un ambitieux déloyal peut tenter la sécession : vous envoyez la troupe, vous achetez sa fidélité, ou vous le laissez faire.
- **Factions et hiérarchie** : six factions se forment selon les métiers (Paysannerie, Guildes d'artisans, Marchands, Armée, Clergé, Noblesse).
  - Chacune a un chef, ses lieutenants et ses membres, avec des rangs propres : syndic, maître des guildes, prévôt, capitaine, évêque ou imam selon la foi.
  - Chacune a aussi sa satisfaction et son influence. La satisfaction pèse sur la loyauté des membres ; mécontente, la faction envoie son chef présenter une requête.
  - Le panneau **Hiérarchie du royaume** (touche H) montre la pyramide : vous, le seigneur, les gouverneurs et les chefs de faction.
- **Arbre généalogique dessiné** : boîtes et traits sur cinq générations, couples reliés, défunts en pointillés, nobles en doré. Un clic recentre l'arbre sur une personne.
- **Suivre une unité** comme dans WorldBox : le bouton « Suivre » de la fiche d'un villageois verrouille la caméra sur lui, avec un bandeau qui montre ce qu'il fait. Glisser ou Échap arrête le suivi.
- **Intendant** (touche I), réglable domaine par domaine : désactivé, conseils ou automatique.
  - Vivres : il envoie des colons aux champs sous le seuil de jours de réserves, puis les rend à leur métier.
  - Défense : il remplit la caserne et les tours face aux brigands, aux loups ou à la guerre.
  - Nouveaux bâtiments : il les pourvoit en travailleurs.
  - Bois d'hiver : il renforce les bûcherons.
  - Il prend d'abord aux métiers les moins utiles (scribes, taverniers…) et tient un journal de ses décisions.
- **Militaire** :
  - Forge d'armures (fer → armures : 40 % de dégâts en moins), terrain d'entraînement (les soldats y gagnent de l'expérience).
  - Améliorations : caserne fortifiée (10 soldats, +20 PV), tour de pierre (portée 16, deux archers), grande armurerie.
  - **Commerce militaire** : le marchand d'armes vend armes et armures aux caravanes 60 % plus cher, et engage des compagnies de 3 mercenaires pour 12 jours (45 or).
- **Santé** :
  - Maladies nommées : rhume, fièvre, dysenterie (eau manquante), grippe (hiver) et peste (rare, apportée par les marchands, très contagieuse).
  - Nouveaux bâtiments : apothicaire (baies → remèdes), barbier-chirurgien (blessures), bains publics (deux fois moins de maladies, +4 bonheur), hospice (8 malades isolés, trois fois moins de morts).

## Version 0.18.2 — on habite près de son travail

- **Les maisons poussent là où l'on travaille** : les bâtisseurs ne remplissent plus d'abord la zone résidentielle la plus proche du centre.
  - Ils choisissent l'emplacement le plus proche des travailleurs qui habitent loin (plus de 16 cases) ou qui dorment dehors.
  - Une zone peinte près de la plage, d'une ferme ou d'une scierie se remplit donc dès que des pêcheurs, fermiers ou scieurs y travaillent.
  - Une maison peut être lancée exprès pour eux même s'il reste un peu de place au centre.
- **Hameaux spontanés** : si au moins 3 travailleurs d'un même coin marchent loin et qu'aucune zone résidentielle n'existe à moins de 12 cases, ils y tracent eux-mêmes une petite zone le lendemain.
  - La chronique l'annonce, et le conseiller vous prévient la veille pour que vous puissiez la peindre vous-même.
- Les foyers déménagent ensuite vers ces nouvelles maisons, et un nouveau quartier se forme.

## Version 0.18.1 — quartiers organiques

- **Un quartier n'avale plus toute la ville** : un quartier compte désormais une dizaine de maisons au plus.
  - Une ville continue est découpée en quartiers voisins de taille comparable (La Butte, Le Faubourg, Bourg-Neuf…).
  - Les découpages restent stables d'un jour à l'autre : un quartier garde son nom et sa réputation.
- **Les nouveaux hameaux naissent d'eux-mêmes** : un groupe de maisons construit un peu à l'écart forme son propre quartier au lieu d'être rattaché au centre.
  - Avant, les maisons s'enchaînaient de proche en proche (7 cases) et tout petit groupe à moins de 16 cases était absorbé.
- Les parties en cours sont redécoupées automatiquement au prochain recalcul quotidien.

## Version 0.18 — villes vivantes

- **Les villes vivent sans vous** : une ville que vous quittez (la capitale, ou une colonie bâtie) continue chaque jour au rythme de ses derniers jours avec vous.
  - Elle produit ce que produisaient ses ateliers, mange sa nourriture et brûle son bois en hiver.
  - Les chantiers attendent votre retour.
  - S'il y a assez de nourriture et de logements, des colons s'y installent. Si la nourriture manque deux jours de suite, des habitants partent.
  - Le panneau Monde affiche sa population, ses réserves et ce qu'elle a gagné ou perdu la veille.
- **Routes commerciales** : depuis le panneau Monde, choisissez une ressource et une quantité (5, 10 ou 20 par jour), puis « Envoyer d'ici vers… » ou « Faire venir de… ».
  - Chaque matin, les charrettes déplacent ce qui est disponible.
  - Les routes marchent aussi entre deux villes où vous n'êtes pas (8 routes au plus). On les supprime avec ✕.
- Une colonie devenue vraie ville n'envoie plus de convoi automatique : ses ressources restent chez elle, et ce sont les routes qui les font circuler.
- **Correctif** : le panneau Monde plantait quand on sélectionnait la capitale depuis une colonie.

## Version 0.17 — religions du monde et villes multiples

- **Sept religions jouables** : Catholicisme, Protestantisme, Islam, Judaïsme, Bouddhisme, Spiritualité bantoue et Traditions d'Afrique de l'Ouest. Celle de votre culture est marquée d'une étoile.
  - **Symbole** sur les lieux de culte, les croix de chemin et les tombes : croix, croissant, étoile, roue du dharma, statuette d'ancêtre ou masque.
  - **Lieux de culte renommés** : chapelle / mosquée de quartier / oratoire / pagode / case des ancêtres / autel du village ; église / grande mosquée / synagogue / grand temple / grand sanctuaire ; monastère / zaouïa / yeshiva / bois sacré.
  - **Clergé** : curé, pasteur, imam, rabbin, bonze, nganga ou prêtre.
  - **Jour de culte** : dimanche pour la messe, vendredi pour la grande prière, samedi pour le shabbat, jour de marché pour la cérémonie des masques…
  - **Fêtes** : Pâques et Noël, Aïd el-Fitr et Aïd el-Kébir, Pessah et Hanoukka, Vesak et fête des lanternes, fêtes des semailles et des récoltes, sortie des masques.
  - **Prélèvement religieux** : dîme, zakat, tsedaka, aumônes ou offrandes.
- **Jouer une colonie** : sur la carte du monde, « Bâtir cette ville » transforme une colonie en vraie ville, avec sa propre carte générée selon le climat et le relief de la région. Ses colons deviennent ses habitants.
  - On passe d'une ville à l'autre avec « Gouverner cette ville » et « Retourner à la capitale ».
  - Le trésor, la recherche, la foi, la chronique et la carte du monde sont communs au royaume. Chaque ville garde sa carte, ses bâtiments, ses habitants et ses réserves.
  - La ville que vous quittez est figée dans le temps. Les autres colonies continuent d'envoyer leurs convois à la ville où vous êtes.
  - L'étoile ★ marque la ville où vous vous trouvez sur la carte du monde.

## Version 0.16.1 — correctif construction

- **Bâtisseurs bloqués** : un chantier inaccessible (de l'autre côté d'une rivière sans pont, ou encerclé de bâtiments) arrêtait **tous** les chantiers, parce que les bâtisseurs le réessayaient sans fin. Ils passent maintenant au chantier suivant. Le conseiller signale le chantier inaccessible, et l'atelier affiche « Chantier inaccessible ».
- Quand on fonde une colonie, les colons qui partent ne sont plus pris parmi les bâtisseurs, sauf s'il n'y a personne d'autre.

## Version 0.16 — cultures du monde

- **Cinq cultures** au choix à la fondation (écran de départ, ligne « Culture ») :
  - **Européenne** : colombages, chaume et tuiles, clochers d'ardoise.
  - **Bantoue** : cases rondes en terre coiffées de chaume conique, enclos familiaux, murs de pierre sèche pour les puissants.
  - **Ouest-africaine** : architecture soudano-sahélienne en banco, toits plats crénelés, torons de bois, tours de terre et greniers ronds.
  - **Asiatique** : charpentes laquées, toits de tuiles aux bords relevés, pagodes à étages.
  - **Arabe** : murs blanchis à la chaux, toits-terrasses, coupoles vertes ou blanches, minarets.
- Chaque culture a ses **prénoms, noms de famille et noms de villes**, ses **teintes de peau**, ses **coiffures** et ses **vêtements** (pagnes colorés, boubous et foulards, turbans et voiles, robes croisées).
- Le **royaume rival** est d'une autre culture que la vôtre (par exemple le Royaume de Loango, l'Empire du Wagadou ou le Sultanat d'Al-Andar), avec un souverain qui porte un nom de sa culture.
- Les anciennes sauvegardes restent en culture européenne.

## Version 0.15 — l'échiquier du monde

- **Carte du monde** (bouton « Monde » ou touche M) : une grande carte continue de 6 × 6 régions aux frontières irrégulières, avec la mer à l'ouest, les plages et les lagunes, les rivières, les montagnes, les forêts et les climats (montagnes au nord, terres arides et tropicales au sud). Les régions inconnues restent dans le brouillard.
- **Régions** : chacune a ses ressources (terres, forêts, minerai, gibier, pêche) et parfois une richesse (vignobles, épices, filon d'or).
- **Colonies** : envoyez des éclaireurs, puis fondez une colonie à côté de vos terres (6 colons et des matériaux). Chaque jour, elle envoie un convoi avec ce que produit sa région. Vous pouvez la renforcer, la fortifier ou rappeler les colons.
- **Royaume rival** : un voisin qui s'étend, avec son souverain et son attitude envers vous. Il envoie des ambassades (tribut, mariage, traité de commerce, présents), peut déclarer la guerre et attaquer vos colonies ou votre village. Vous pouvez faire des présents, signer un traité, proposer la paix ou conquérir ses régions.
- **Dissidents** : les révoltés qui partent fondent un village sur une région voisine. On peut se réconcilier avec eux ou les annexer.
- **Options** (menu) : désactiver les révoltes, les querelles de clans, les guerres du rival ou les événements au hasard.
- **Logement près du travail** : les nouveaux venus sont logés au plus près de leur lieu de travail. Chaque jour, quelques foyers trop éloignés déménagent pour se rapprocher. Un trajet court rend plus heureux, un long trajet pèse sur le moral. La fiche du villageois indique son trajet.

## Version 0.14 — cerveau à la WorldBox, graphiques et saisons

- **Ambitions** : chaque adulte poursuit un but (chef de clan, maison à étage, maître de métier, trois enfants, gloire, savoir ou Église). L'atteindre le rend heureux ; ne pas y arriver le rend amer.
- **Nouveaux traits** : ambitieux, loyal, rancunier, cupide, sage.
- **Loyauté** envers vous (ou le seigneur). Elle suit le bonheur, les impôts, le prestige, la solde, la richesse du quartier et l'avis du chef de clan.
- **Clans** : 3 membres d'une même famille forment un clan, avec un chef et un renom. Les rancunes (bagarres) déclenchent des querelles de clans, que vous pouvez arbitrer, trancher ou laisser dégénérer.
- **Complots et révoltes** : quand les mécontents sont nombreux, un meneur complote. Les tours de guet aident à l'apprendre. Face à la révolte, vous pouvez céder, réprimer avec les soldats (sinon c'est l'émeute), ou laisser partir les dissidents fonder leur propre village, en vue de la ville rivale.
- **Économie** :
  - onglet **Graphiques** : stocks sur 30 jours par famille de ressources, population et trésor, avec les valeurs au survol ;
  - onglet **Chaînes** : schéma de chaque chaîne de production (ferme → blé → moulin → farine → boulangerie → pain…), avec l'état de chaque maillon et les goulots d'étranglement.
- **Saisons progressives** : le dernier jour et demi de chaque saison, la neige, les feuilles d'automne et le dégel gagnent la carte tuile par tuile. Les chutes de neige s'intensifient peu à peu.

## Version 0.13 — la recherche

- **Arbre des savoirs** (le livre en haut de l'écran) : 18 découvertes réparties en 4 âges (Fondations, Essor, Maîtrise, Grandeur), avec des prérequis.
  - Elles débloquent des bâtiments : moulin, taverne, élevage, mine, caserne, commerce, port, église, manoir, château…
  - Ou elles donnent des bonus : charpenterie (+20 % de vitesse de construction), assolement (+20 % de blé), irrigation (+30 % près de l'eau), médecine (moitié moins de morts), droit (+25 % d'impôts), outillage, studium.
- **Savoir** :
  - les anciens du village en produisent un peu chaque jour ;
  - les scribes du **scriptorium** en produisent davantage, surtout s'ils sont expérimentés ;
  - moines et curés y contribuent aussi, ainsi que la charte royale ;
  - parfois, un villageois habile a une idée lumineuse.

  Sans recherche choisie, le savoir s'accumule.
- Les bâtiments de base restent libres pour survivre. Les anciennes parties gardent les découvertes correspondant aux bâtiments déjà construits.

## Version 0.12 — types de carte et quartiers

- **6 types de carte**, choisis dans le panneau de fondation en plus du climat :
  - Rivière : la carte classique ;
  - Côte : mer, longues plages, port ;
  - Vallée : une rivière fertile entre deux chaînes ;
  - Source : un ruisseau, des abords fertiles, et la source donne l'eau aux maisons à moins de 12 cases ;
  - Chaînes de montagnes : longues crêtes, beaucoup de roche ;
  - Lagune : cordon de sable, îlots, poissons en abondance.

  Mer, lagune, plages et source sont nommées par les villageois.
- **Quartiers** : 3 maisons proches forment un quartier, nommé par ses habitants (Quartier Saint-Martin, du Marché, Rue des Pêcheurs, Bourg-Neuf…). On peut le renommer.
  - Le panneau du quartier donne la population, le bonheur, les services (eau, marché, foi, taverne) et la richesse (pauvre, modeste, aisé).
  - Vie de quartier : avec 4 maisons et un lieu de rencontre proche, les maisons gagnent +3 bonheur.
  - Les voisins se lient d'amitié et le quartier fête son champion de tournoi.
  - Un quartier pauvre pèse sur le moral de ses habitants ; un beau quartier les rend fiers.
  - Les noms s'affichent sur la carte.

## Version 0.11 — noblesse, marchands et administration

- **Plusieurs sauvegardes** : 5 emplacements nommés (Sauver / Charger / effacer) plus la sauvegarde automatique ; les cartes sont compressées pour tenir dans le navigateur.
- **Immigration corrigée** : les enfants comptent pour une demi-place et le panneau Population dit pourquoi personne n'arrive (logement, nourriture, portes fermées…).
- **Administration** (clic sur l'or) : impôt aucun / léger / normal / lourd (recettes, bonheur, attractivité), prime d'installation, budget de la veille, solde des soldats.
- **Arbre généalogique** : grands-parents, parents, frères et sœurs, enfants, petits-enfants, défunts compris.
- **Habitudes** : se recueillir au cimetière, prier au calvaire, bavarder au puits, taverne, marché… Les endeuillés vont se recueillir sur la tombe.
- **Blessures par partie du corps** : tête, torse, bras, jambes ; légères à graves, alitement, séquelles permanentes (boiteux, borgne…), cicatrices. Les jambes ralentissent, les bras affaiblissent.
- **Noblesse** (onglet Noblesse) : le manoir accueille un couple noble qui consomme des produits de luxe. Le prestige donne de l'attractivité et le cens remplit le trésor. On peut donner des banquets, et à 60 de prestige le roi peut venir en visite et accorder une charte royale. La lignée a des héritiers et des successions. Aussi : château (gardes archers, prestige) et jardin d'agrément (+5 bonheur).
- **Marchands** (onglet Commerce) : le comptoir reçoit des caravanes par la route, le port des navires (vin, épices). On achète et on vend par lots de 10, les prix varient, et les marchands repartent quand leur bourse est vide. L'écurie rend les caravanes plus fréquentes. Nouvelles ressources : vin et épices.

## Version 0.10 — relief et climats
- **Montagnes en gradins** (jusqu'à 4 niveaux), falaises, sommets enneigés et quelques pins sur les pentes ; infranchissables et non constructibles
- **4 climats** à choisir avant de fonder :
  - Tempéré : quatre saisons, l'équilibre
  - Montagnard : beaucoup de montagnes, hivers rudes (deux fois plus de bois de chauffage), mines riches
  - Méditerranéen : peu de forêts, étés secs (baies et champs souffrent), hiver doux sans neige où l'on cultive un peu
  - Tropical : forêts denses, jamais de froid, saison sèche à la place de l'hiver, maladies plus fréquentes
- **Mine** au pied des montagnes : fer et pierre, parfois un filon d'or
- **Forge** : le fer devient des outils ; avec des outils en réserve, tous les ouvriers travaillent 15 % plus vite
- Les villageois baptisent aussi les montagnes ; l'aperçu de fondation indique les montagnes proches et le climat
- Départs pendant une famine plus progressifs ; comètes plus rares

## Version 0.9 — élevage, taverne et tournois
- Nouvel onglet **Élevage** : bergerie (laine), étable (lait), porcherie (viande), poulailler (œufs), fromagerie (lait → fromage)
- Troupeaux visibles dans leurs enclos ; ils grandissent seuls, mangent du blé en hiver (sauf porcs et poules) et sont la cible des loups la nuit
- Œufs, lait et fromage nourrissent le village même en hiver ; le tisserand fait des draps qui protègent du froid comme les fourrures
- **Taverne** et **brasserie** : soirées entre amis, rumeurs, parfois des bagarres
- **Lice de tournoi** : tous les 6 jours, joutes à cheval, le village applaudit et le vainqueur devient champion
- **Événements au hasard** : saltimbanques, marchand de bétail, récolte exceptionnelle, grêle, pèlerin, trésor, réfugiés, querelle de voisins, loup blanc, comète, maître artisan, maladie du bétail
- Villageois plus profonds : expérience et rang dans leur métier (apprenti → maître, recrue → capitaine), souhaits personnels, nouveaux traits (brave, peureux, bon vivant, habile), traits hérités des parents
- Naissances corrigées : les couples se regroupent sous le même toit et les bébés ne comptent plus dans la place des maisons
- Immigration plus prudente : il faut des réserves (plus en automne et en hiver) et une production qui nourrit tout le monde
- Panneau des commandes repliable (clic), réduit automatiquement après quelques secondes

## Version 0.8 — militaire et loups
- Nouvel onglet **Militaire** : caserne (jusqu'à 6 soldats), armurerie (planches → armes), tour de guet (un guetteur tire des flèches)
- Soldats armés plus forts et plus résistants, entraînement près de la caserne, barres de vie
- **Loups** dès le jour 10, surtout en automne et en hiver : ils chassent les cerfs et rôdent la nuit près du village. Les villageois se défendent entre eux, chasseurs et soldats les abattent (peaux en butin)
- **Camps de brigands** avec un chef nommé : raids réguliers qui pillent les réserves et l'or, alarme qui renvoie les villageois chez eux
- **Assaut** : cliquer sur un camp puis « Lancer l'assaut ». Détruire le camp rapporte de l'or et des armes
- Difficulté (paisible à rude) et fréquence des menaces réglables dans le menu
- Mandats « La garde » et « Sus aux brigands », conseils du conseiller, événements dans la chronique

## Version 0.7 — la vie des villageois
- Chaque villageois a un « cerveau » : 1 ou 2 traits (travailleur, paresseux, jovial, grincheux, pieux, sociable, romantique, gourmand, robuste, fragile)
- Souvenirs qui changent l'humeur (messe, faim, froid, noces, naissance, deuil, incendie…), visibles dans sa fiche
- Amitiés, mariages, naissances, enfants qui jouent puis travaillent à 14 ans, vieillesse et décès (1 an par saison)
- Maladies et épidémies, herboriste pour soigner, cimetière pour adoucir le deuil
- Incendies : les villageois forment une chaîne de seaux, un puits ou un point d'eau proche aide à sauver le bâtiment
- Colporteur de passage (achat et vente), chronique du village (clic sur le blason)
- Lieux baptisés par les habitants (lacs, rivières, forêts, rochers) et affichés sur la carte
- Vue carte lisible au dézoom, noms au-dessus des villageois de près, bulles de pensée
- Équilibrage : pas d'immigration sans 3 jours de nourriture, départs pour famine plus lents
- Panneau des mandats réductible et déplaçable (position mémorisée)

## Version 0.6
- Religion : choix de la foi du royaume (catholicisme d'abord, les autres confessions viendront)
- Ferveur (0–100) : agit sur le bonheur et l'attractivité
- Messe du dimanche : les fidèles se rendent à l'église au son des cloches
- Fêtes de Pâques et de Noël (grande fête ou simple messe), dîme optionnelle
- Croix de chemin, chapelle, église à clocher, monastère (les moines brassent la bière)
- Chasse : cerfs et biches en liberté, qui fuient les villageois et se reproduisent au printemps
- Pavillon de chasse (viande + peaux) et pelletier (fourrures qui protègent du froid en hiver)
- Oiseaux dans le ciel, jours de la semaine, dézoom jusqu'à voir toute la carte

## Version 0.5
- Carte doublée (160 × 160, plusieurs lacs), seule la partie visible est dessinée
- Emplois corrigés : + sur un bâtiment y envoie un colon libre, sinon le prochain colon libéré (−) y va
- Panneau Population : réglage des postes par métier, immigration ouverte ou fermée
- Attractivité (0–100) : bonheur, logements libres, réserves, services, hiver, famine
- Panneau Économie (clic sur une ressource) : production et consommation de la veille, régime alimentaire, prévision d'hiver
- Chantiers prioritaires, déplacement des bâtiments, bulles d'alerte au-dessus des bâtiments

## Version 0.4
- Choix de l'emplacement du village, carte plus grande
- Métiers : atelier du bâtisseur, chaque métier a sa tenue, panneau Population
- Stockage physique : réserves visibles en tas, matériaux portés jusqu'aux chantiers
- Chaînes : bois → planches (scierie), blé → farine → pain (ferme, moulin, boulangerie)
- Saisons : automne, hiver enneigé, cultures gelées, bois de chauffage
- Pêche et ponts

## Version 0.3
- Caméra libre : glisser, molette, rotation fluide (A/E ou clic droit glissé)
- Zones résidentielles : les colons bâtissent leurs maisons eux-mêmes
- Sentiers qui apparaissent là où les villageois marchent
- Bûcheron, carrière, cueilleur, ferme et champs, entrepôt, puits, marché, chapelle
- Besoins, bonheur, immigration, famine, évolution des maisons, cycle jour/nuit
- Mandats (objectifs), sauvegarde locale

## Feuille de route : factions
- **Militaire (suite)** : murailles et palissades, archers, armées d'invasion, équipement
- **Clergé** : choix de la religion ; on commence par le catholicisme (église, monastère, prêtres). Plus tard : protestantisme, islam, judaïsme, spiritualité bantoue
- **Noblesse** : château, banquets, visite du roi, princes
- **Technologie** : institut, académie, recherche, sciences, déblocage de nouveaux bâtiments
- **Marchands** : port, caravanes, écuries, transporteurs, produits finis
- **Vie et monde (suite)** : ambitions et rivalités, héritage des traits, récoltes exceptionnelles, villages voisins qui vivent sans le joueur
- **Monde en échiquier** : la carte devient une région parmi d'autres (par exemple 6 × 6), chacune avec ses atouts (plage, minerais, relief, climat, faune, flore, terres arables, rivières, montagnes) ; une ville rivale cherche aussi à s'étendre
- **Cultures et architectures** : bantoue, Afrique de l'Ouest, asiatique, européenne, arabe, avec leurs propres cartes
- Plus tard : plusieurs villes reliées entre elles, modernisation
