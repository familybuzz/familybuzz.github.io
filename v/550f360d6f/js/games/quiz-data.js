/* Questions du Quiz. Une ligne : question | bonne réponse | 3 fausses | explication | saisie.
   Saisie (facultatif) : autres réponses écrites admises, séparées par « / », ou « non » si la question ne se joue qu'en QCM.
   Trois niveaux par thème : e = Enfant (6 à 9 ans), j = Junior (10 à 14 ans), g = Grand (15 ans et plus). */
const T={
nature:{nom:'Nature et animaux',
e:`Quel animal fabrique le miel ?|L'abeille|La mouche|Le papillon|La fourmi|Elle le fabrique avec le nectar des fleurs.
Combien de pattes a une araignée ?|8|6|4|10|Les insectes en ont 6 : l'araignée n'est pas un insecte.
Comment s'appelle le petit de la vache ?|Le veau|Le poulain|L'agneau|Le chevreau|Le poulain est le petit de la jument.|velin
Quel animal a un très long cou ?|La girafe|L'hippopotame|Le lion|Le zèbre|Elle attrape les feuilles en haut des arbres.
Que mange surtout le panda géant ?|Du bambou|Du poisson|Des carottes|Du miel|Il en mange une grande partie de la journée.
Que devient la chenille ?|Un papillon|Une abeille|Une araignée|Un ver de terre|Elle se transforme dans une chrysalide.
Quel fruit pousse sur un pommier ?|La pomme|La poire|La cerise|La prune|La poire pousse sur un poirier.
Quel animal porte sa maison sur son dos ?|L'escargot|Le lapin|Le hérisson|L'écureuil|Sa coquille grandit avec lui.|tortue
Où vit le poisson rouge ?|Dans l'eau|Dans un nid|Sous la terre|Dans un arbre|Il respire dans l'eau grâce à ses branchies.|eau/aquarium/bocal/rivière
Que fait le cochon quand il parle ?|Il grogne|Il aboie|Il miaule|Il hennit|Le chien aboie et le cheval hennit.|grogner/grognement/groin groin
En quelle saison beaucoup d'arbres perdent-ils leurs feuilles ?|L'automne|Le printemps|L'été|Aucune|Elles deviennent jaunes, rouges ou brunes avant de tomber.
Quel est le plus grand animal du monde ?|La baleine bleue|L'éléphant|Le requin blanc|La girafe|Elle peut mesurer près de 30 mètres.|baleine
De quelle couleur est une carotte, le plus souvent ?|Orange|Bleue|Noire|Rose|Il existe aussi des carottes jaunes et violettes.
Que boit un chaton qui vient de naître ?|Le lait de sa mère|Du jus de fruit|De la soupe|De l'eau salée|Tous les mammifères allaitent leurs petits.|lait/lait maternel
Quel oiseau ne vole pas mais nage très bien ?|Le manchot|L'hirondelle|Le pigeon|L'aigle|Ses ailes lui servent de nageoires.|pingouin
Quel animal dort tout l'hiver, roulé en boule ?|Le hérisson|Le cheval|La poule|Le mouton|On dit qu'il hiberne.|marmotte/loir
Combien de pattes a un chien ?|4|2|6|8|C'est un quadrupède.
Qui tisse une toile pour attraper des mouches ?|L'araignée|La coccinelle|La fourmi|Le grillon|Le fil est fait de soie.
De quoi une plante a-t-elle besoin pour pousser ?|D'eau et de lumière|De sucre et de sel|De musique|De peinture|La lumière l'aide à fabriquer sa nourriture.|non
Quel animal a une trompe ?|L'éléphant|Le rhinocéros|Le chameau|L'ours|Il s'en sert pour boire, sentir et attraper.`,
j:`Comment appelle-t-on un animal qui ne mange que des plantes ?|Un herbivore|Un carnivore|Un omnivore|Un insectivore|Un omnivore mange de tout, comme nous.
Quel est l'animal terrestre le plus rapide ?|Le guépard|Le lion|La gazelle|Le cheval|Il approche 100 km/h, mais sur une courte distance.
Combien de cœurs a une pieuvre ?|3|1|2|5|Deux pour les branchies, un pour le reste du corps.
De quel arbre vient le gland ?|Le chêne|Le hêtre|Le pin|L'érable|Le hêtre, lui, donne des faînes.
Quel gaz les plantes absorbent-elles pour fabriquer leur nourriture ?|Le dioxyde de carbone|L'azote|L'hélium|Le méthane|C'est la photosynthèse.|co2/gaz carbonique
Quel mammifère sait vraiment voler ?|La chauve-souris|L'écureuil volant|Le lémurien|Le koala|L'écureuil volant ne fait que planer.
Comment s'appelle la femelle du sanglier ?|La laie|La biche|La hase|La louve|La hase est la femelle du lièvre.
À quelle famille appartient le dauphin ?|Les mammifères|Les poissons|Les reptiles|Les amphibiens|Il respire de l'air et allaite ses petits.|mammifère/delphinidés/cétacés
Quel animal est célèbre pour changer de couleur ?|Le caméléon|Le koala|Le castor|La marmotte|Il le fait surtout pour communiquer.
De quoi se nourrit le ver à soie ?|De feuilles de mûrier|De bambou|De champignons|De laine|C'est la chenille d'un papillon, le bombyx.|non
Combien de temps peut vivre un chêne ?|Plusieurs siècles|10 ans|30 ans|50 ans|Certains dépassent même 500 ans.|non
Quel oiseau pond ses œufs dans le nid des autres ?|Le coucou|La pie|Le merle|Le hibou|D'autres oiseaux élèvent son petit à sa place.
Quelle partie de la plante absorbe l'eau du sol ?|Les racines|Les fleurs|Les feuilles|Les fruits|L'eau monte ensuite par la tige.
Comment respire une grenouille adulte ?|Par les poumons et la peau|Par des branchies|Par les pattes|Par les oreilles|Le têtard, lui, a des branchies.|non
Quel est le plus grand félin ?|Le tigre|Le lion|La panthère|Le puma|Un grand mâle peut dépasser 250 kg.
Où vivent les kangourous à l'état sauvage ?|En Océanie|En Afrique|En Amérique du Sud|En Europe|Surtout en Australie.|australie/oceanie
Comment s'appelle le petit de la grenouille ?|Le têtard|L'alevin|Le lapereau|Le caneton|Il perd sa queue en grandissant.
De quoi est faite la corne du rhinocéros ?|De kératine|D'os|D'ivoire|De pierre|C'est la matière de nos ongles et de nos cheveux.
Lequel de ces arbres garde ses aiguilles en hiver ?|Le sapin|Le mélèze|Le bouleau|Le peuplier|Le mélèze a des aiguilles, mais il les perd.|non
Combien de pattes a un homard, pinces comprises ?|10|6|8|12|C'est un décapode : « dix pattes » en grec.`,
g:`Quel est le plus petit oiseau du monde ?|Le colibri-abeille|Le roitelet|Le moineau|La mésange bleue|Il mesure environ 5 cm et vit à Cuba.|colibri/oiseau-mouche/colibri d’elena
Quel pigment donne leur couleur verte aux feuilles ?|La chlorophylle|La mélanine|Le carotène|L'hémoglobine|Il capte la lumière du soleil.
Quel mammifère pond des œufs ?|L'ornithorynque|Le koala|Le tatou|Le wombat|Les échidnés en pondent aussi.|échidné
Comment appelle-t-on l'étude des oiseaux ?|L'ornithologie|L'entomologie|L'ichtyologie|L'herpétologie|L'entomologie étudie les insectes.
Combien de temps dure environ la gestation d'une éléphante ?|22 mois|9 mois|12 mois|36 mois|C'est la plus longue des mammifères terrestres.|22
À quel ordre d'insectes appartient le papillon ?|Les lépidoptères|Les coléoptères|Les diptères|Les hyménoptères|Les coléoptères regroupent scarabées et coccinelles.|lépidoptère
Quel arbre produit des samares, des fruits ailés ?|L'érable|Le chêne|Le noyer|Le châtaignier|Elles tournent comme une hélice en tombant.|frêne/orme
Quel est le plus grand primate vivant ?|Le gorille|L'orang-outan|Le chimpanzé|Le mandrill|Un mâle dépasse souvent 150 kg.
Comment appelle-t-on une association profitable aux deux espèces ?|Le mutualisme|Le parasitisme|La prédation|Le commensalisme|Exemple : le poisson-clown et l'anémone.|symbiose/mutualiste
De quelle plante vient la vanille ?|D'une orchidée|D'un palmier|D'une fougère|D'un cactus|La gousse est le fruit d'une liane.|orchidée/vanillier
Quel animal produit l'ambre gris ?|Le cachalot|Le phoque|Le castor|La loutre|Il a longtemps servi en parfumerie.
Que signifie « hématophage » ?|Qui se nourrit de sang|Qui vit la nuit|Qui mange du bois|Qui change de peau|C'est le cas des moustiques femelles.|non
Quel gaz les plantes rejettent-elles lors de la photosynthèse ?|Le dioxygène|Le diazote|Le méthane|L'argon|Il vient des molécules d'eau.|oxygène/o2
Quelle plante porte la plus grande fleur simple du monde ?|La rafflésie|Le lotus|Le tournesol|Le magnolia|Elle atteint près d'un mètre et sent la viande avariée.|rafflesia/rafflesia arnoldii
Combien de cavités compte le cœur d'un mammifère ?|4|2|3|5|Deux oreillettes et deux ventricules.
Quel animal est l'emblème du WWF ?|Le panda géant|Le tigre|L'ours polaire|L'éléphant|Il figure sur le logo depuis 1961.|panda
Quel est le plus grand poisson du monde ?|Le requin-baleine|Le requin blanc|Le requin-pèlerin|Le requin-marteau|Il se nourrit surtout de plancton.|requin baleine
Quel moustique transmet le paludisme ?|L'anophèle|Le moustique tigre|La tipule|Le chironome|Seule la femelle pique.
Comment appelle-t-on la forêt de conifères du Grand Nord ?|La taïga|La toundra|La steppe|La savane|La toundra, plus au nord, n'a presque pas d'arbres.
Sur quel continent ne trouve-t-on pas de fourmis à l'état naturel ?|L'Antarctique|L'Océanie|L'Europe|L'Asie|Il y fait bien trop froid.`},
histoire:{nom:'Histoire',
e:`Qui vivait dans un château fort ?|Un seigneur|Un pharaon|Un astronaute|Un cow-boy|Il y vivait avec sa famille et ses soldats.|chevalier/roi/châtelain/seigneurs
Comment s'appelaient les rois de l'Égypte ancienne ?|Les pharaons|Les chevaliers|Les présidents|Les druides|Toutankhamon était un pharaon.
Que portait un chevalier pour se protéger ?|Une armure|Un pyjama|Un imperméable|Un gilet jaune|Elle pouvait peser plus de 20 kg.|cotte de mailles/bouclier/heaume/casque
Quels animaux géants ont disparu bien avant les humains ?|Les dinosaures|Les éléphants|Les baleines|Les girafes|Ils ont disparu il y a 66 millions d'années.
Où les hommes préhistoriques peignaient-ils des animaux ?|Dans des grottes|Sur du papier|Sur des affiches|Dans des cahiers|La grotte de Lascaux est très célèbre.|grottes/grotte/cavernes/caverne/sur les murs des grottes
Avec quoi s'éclairait-on avant l'électricité ?|Des bougies|Des néons|Des lampes de poche|Des écrans|On utilisait aussi des lampes à huile.|bougie/chandelle/chandelles/lampe à huile/torche/feu
Dans quoi voyageait-on avant les voitures ?|Une calèche|Un avion|Un métro|Un hélicoptère|Elle était tirée par des chevaux.|cheval/chevaux/carrosse/charrette/diligence/voiture à cheval
Que fête-t-on en France le 14 juillet ?|La fête nationale|Noël|Pâques|La fête des mères|Il y a un défilé et des feux d'artifice.|prise de la bastille/révolution/révolution française
Comment s'appelle le petit Gaulois ami d'Obélix ?|Astérix|Tintin|Lucky Luke|Spirou|Sa potion magique le rend très fort.
Que construisaient les Égyptiens pour leurs rois ?|Des pyramides|Des gratte-ciel|Des igloos|Des moulins|C'étaient des tombeaux.|pyramide/tombeaux
Avec quoi écrivait-on autrefois à l'école ?|Une plume et de l'encre|Un clavier|Un feutre|Une tablette|Il fallait faire attention aux taches !|plume/encre
Quelle reine vivait à Versailles avec le roi Louis XVI ?|Marie-Antoinette|Cléopâtre|Jeanne d'Arc|Blanche-Neige|Elle était née en Autriche.|marie antoinette
Sur quoi naviguaient les pirates ?|Un bateau à voiles|Un sous-marin|Un pédalo|Un paquebot|Leur drapeau noir faisait peur.|bateau/voilier/bateaux/navire/galion
Quels guerriers du Nord voyageaient en drakkar ?|Les Vikings|Les Romains|Les cow-boys|Les samouraïs|Ils venaient de Scandinavie.|viking
Quel roi était surnommé le Roi-Soleil ?|Louis XIV|Charlemagne|Henri IV|Clovis|Il a habité le château de Versailles.
Quelle jeune fille a combattu en armure pour la France ?|Jeanne d'Arc|Marie Curie|Cendrillon|Cléopâtre|Elle a délivré la ville d'Orléans.
Où combattaient les gladiateurs ?|Dans une arène|Dans une piscine|Sur une patinoire|Dans un cinéma|Le Colisée de Rome en est une.|arène/arènes/colisée/amphithéâtre
En quoi étaient les premiers outils des humains ?|En pierre|En plastique|En verre|En aluminium|Ils taillaient des silex.|pierre/silex/pierres
Dans quel pays vivait Toutankhamon ?|En Égypte|En Chine|En France|Au Mexique|Il est devenu roi vers 9 ans.|égypte
Combien d'années y a-t-il dans un siècle ?|100|10|50|1 000|1 000 ans, c'est un millénaire.`,
j:`En quelle année commence la Révolution française ?|1789|1515|1815|1914|La Bastille est prise le 14 juillet.
Qui a été couronné empereur en l'an 800 ?|Charlemagne|Clovis|Napoléon|Jules César|La cérémonie a eu lieu à Rome.
Quelle bataille François Ier gagne-t-il en 1515 ?|Marignan|Waterloo|Austerlitz|Verdun|Elle a eu lieu près de Milan.
Quelle prison est prise le 14 juillet 1789 ?|La Bastille|La Conciergerie|Alcatraz|Le château d'If|Elle ne gardait plus que sept prisonniers.|bastille
Quel navigateur atteint l'Amérique en 1492 ?|Christophe Colomb|Magellan|Vasco de Gama|Jacques Cartier|Il pensait être arrivé en Asie.|colomb
Comment s'appelle l'écriture sacrée des anciens Égyptiens ?|Les hiéroglyphes|Le braille|Le morse|Les runes|Champollion les a déchiffrés en 1822.|hiéroglyphe
En quelle année se termine la Première Guerre mondiale ?|1918|1914|1945|1871|L'armistice est signé le 11 novembre.
Quel ministre a rendu l'école gratuite et obligatoire ?|Jules Ferry|Victor Hugo|Jean Moulin|Georges Clemenceau|Ses lois datent de 1881 et 1882.|ferry
Quel chef gaulois a affronté César à Alésia ?|Vercingétorix|Astérix|Clovis|Attila|Il s'est rendu en 52 avant J.-C.
Qui a développé l'imprimerie en Europe vers 1450 ?|Gutenberg|Léonard de Vinci|Galilée|Newton|Son premier grand livre était une Bible.|johannes gutenberg
Quel mur s'est ouvert en novembre 1989 ?|Le mur de Berlin|La Grande Muraille|Le mur d'Hadrien|Le mur de l'Atlantique|Il coupait la ville en deux depuis 1961.|berlin/mur de berlin
Quel roi a fait de Versailles un immense palais ?|Louis XIV|François Ier|Henri IV|Louis XI|C'était un pavillon de chasse de son père.
Quelle reine d'Égypte a aimé Jules César puis Marc Antoine ?|Cléopâtre|Néfertiti|Hatchepsout|Isis|Elle est la dernière reine de l'Égypte antique.
Comment surnommait-on les soldats français de 14-18 ?|Les poilus|Les grognards|Les mousquetaires|Les hussards|Les grognards étaient ceux de Napoléon.|poilu
Qui lance l'appel du 18 juin 1940 ?|Charles de Gaulle|Philippe Pétain|Ferdinand Foch|Jean Moulin|Il parle à la radio depuis Londres.|de gaulle/gaulle/général de gaulle
En quelle année les Françaises obtiennent-elles le droit de vote ?|1944|1789|1881|1968|Elles votent pour la première fois en 1945.
Quelle ville a été ensevelie par le Vésuve en l'an 79 ?|Pompéi|Athènes|Carthage|Troie|On y visite encore des rues entières.
Quel président américain a combattu pour abolir l'esclavage ?|Abraham Lincoln|George Washington|John Kennedy|Barack Obama|L'abolition est votée en 1865.|lincoln
Qui a marché le premier sur la Lune ?|Neil Armstrong|Buzz Aldrin|Youri Gagarine|Thomas Pesquet|C'était en juillet 1969.|armstrong
Quel roi est associé à la « poule au pot » ?|Henri IV|Louis XVI|Saint Louis|Charles VII|Il voulait que chaque famille en mange le dimanche.`,
g:`Quel traité est signé avec l'Allemagne en juin 1919 ?|Le traité de Versailles|Le traité de Westphalie|Le traité de Rome|Le traité de Vienne|Il est signé dans la galerie des Glaces.|versailles
Qui a signé l'édit de Nantes en 1598 ?|Henri IV|Louis XIII|François Ier|Charles IX|Il accorde des droits aux protestants.
Quelle dynastie règne juste avant les Capétiens ?|Les Carolingiens|Les Bourbons|Les Valois|Les Mérovingiens|Hugues Capet devient roi en 987.|carolingien
En quelle année les Ottomans prennent-ils Constantinople ?|1453|1204|1492|1571|C'est la fin de l'Empire byzantin.
Qui fut le premier empereur romain ?|Auguste|Jules César|Néron|Trajan|César, lui, était dictateur.|octave/octave auguste/octavien
Quel pays a donné le premier le droit de vote national aux femmes ?|La Nouvelle-Zélande|La France|La Suisse|Les États-Unis|C'était en 1893.
Quelle est la dernière bataille perdue par Napoléon ?|Waterloo|Leipzig|Trafalgar|Iéna|Elle a lieu le 18 juin 1815.
Qui dirigeait le gouvernement britannique pendant le Blitz ?|Winston Churchill|Neville Chamberlain|Clement Attlee|Anthony Eden|Il est devenu Premier ministre en mai 1940.|churchill
Quel régime succède au Second Empire en France ?|La IIIe République|La IVe République|La Restauration|Le Consulat|Elle est proclamée le 4 septembre 1870.|troisième république/3e république/3ème république/iii république
En quelle année l'URSS cesse-t-elle d'exister ?|1991|1989|1985|1995|Gorbatchev démissionne le 25 décembre.
Quel ministre a porté l'abolition de la peine de mort en France ?|Robert Badinter|Simone Veil|Jules Ferry|Jean Jaurès|La loi date d'octobre 1981.|badinter
Qu'autorise la loi Veil de 1975 ?|L'interruption volontaire de grossesse|Les congés payés|Le divorce|Le vote à 18 ans|Simone Veil était ministre de la Santé.|ivg/avortement/interruption de grossesse
Quel navigateur est mort pendant le premier tour du monde ?|Magellan|Christophe Colomb|James Cook|Francis Drake|Elcano a terminé le voyage en 1522.|fernand de magellan
Quelle cité grecque était réputée pour son éducation militaire ?|Sparte|Athènes|Corinthe|Olympie|L'entraînement commençait dès 7 ans.
Quel événement déclenche la Première Guerre mondiale ?|L'attentat de Sarajevo|Le naufrage du Lusitania|L'affaire Dreyfus|La révolution russe|L'archiduc François-Ferdinand est tué le 28 juin 1914.|attentat sarajevo/assassinat de françois-ferdinand/assassinat de l’archiduc/assassinat archiduc françois-ferdinand/sarajevo
Quelle figure est associée à la Terreur de 1793-1794 ?|Robespierre|Talleyrand|Mirabeau|La Fayette|Il est guillotiné en juillet 1794.|maximilien de robespierre
À quelle époque vivait Aliénor d'Aquitaine ?|Au XIIe siècle|Au Xe siècle|Au XVe siècle|Au XVIIe siècle|Elle fut reine de France, puis d'Angleterre.|12e siècle/12ème siècle/12/moyen âge
Quelle civilisation a bâti le Machu Picchu ?|Les Incas|Les Mayas|Les Aztèques|Les Olmèques|Le site date du XVe siècle.|inca
Quelle invention Graham Bell fait-il breveter en 1876 ?|Le téléphone|Le phonographe|La radio|L'ampoule|Edison invente le phonographe l'année suivante.
Qui est le premier président de la Ve République ?|Charles de Gaulle|Vincent Auriol|René Coty|Georges Pompidou|Il prend ses fonctions en janvier 1959.|de gaulle/gaulle/général de gaulle`},
geo:{nom:'Géographie',
e:`Quelle est la capitale de la France ?|Paris|Lyon|Marseille|Lille|La tour Eiffel s'y trouve.
Quelles sont les couleurs du drapeau français ?|Bleu, blanc, rouge|Vert, blanc, rouge|Noir, jaune, rouge|Bleu et jaune|Vert, blanc, rouge, c'est l'Italie.|bleu blanc rouge
Sur quelle planète vivons-nous ?|La Terre|Mars|Jupiter|Saturne|On l'appelle aussi la planète bleue.
Où y a-t-il beaucoup de sable et très peu de pluie ?|Dans le désert|Dans la forêt|Au pôle Nord|En Bretagne|Le Sahara est un désert.|désert/sahara
Quel pays a la forme d'une botte ?|L'Italie|L'Espagne|La Suisse|La Belgique|Regarde bien une carte de l'Europe !
Où se trouve la tour Eiffel ?|À Paris|À Londres|À Rome|À Nice|Elle a été construite pour l'Exposition universelle de 1889.|paris
Comment s'appelle une terre entourée d'eau ?|Une île|Une colline|Un lac|Un désert|La Corse est une île.
De quel pays viennent les sushis ?|Du Japon|Du Mexique|Du Maroc|D'Allemagne|On les fait avec du riz.|japon
Quelle langue parle-t-on surtout en Espagne ?|L'espagnol|Le chinois|L'anglais|L'allemand|« Bonjour » se dit « hola ».
Comment s'appelle une montagne qui crache de la lave ?|Un volcan|Un glacier|Une dune|Une cascade|Il y en a un très actif à La Réunion.
Où fait-il très froid ?|Au pôle Nord|Au Sahara|À la plage de Nice|En Corse|L'ours polaire y vit.|pôle nord/pôle sud/antarctique/arctique/pôles
Où finit l'eau d'un fleuve ?|Dans la mer|Dans le ciel|Au sommet d'une montagne|Dans un puits|Une rivière se jette dans un autre cours d'eau.|mer/océan
Quelle mer borde Marseille ?|La Méditerranée|La Manche|La mer du Nord|La mer Noire|On s'y baigne tout l'été.
Dans quel pays se trouvent les grandes pyramides de Gizeh ?|En Égypte|En Italie|Au Canada|En Chine|Le Sphinx est juste à côté.|égypte
Quel grand pays est voisin de la France au sud ?|L'Espagne|L'Allemagne|La Belgique|Le Luxembourg|Les Pyrénées les séparent.
Que montre l'aiguille d'une boussole ?|Le nord|L'heure|La température|La pluie|La Terre se comporte comme un aimant géant et l'attire.
Comment s'appelle le dessin d'un pays vu d'en haut ?|Une carte|Un puzzle|Un portrait|Une bande dessinée|Un livre de cartes est un atlas.|plan/carte
Dans quel pays vivent les kangourous ?|En Australie|En France|Au Canada|En Égypte|Les koalas y vivent aussi.|australie
Comment s'appelle une habitante de Paris ?|Une Parisienne|Une Marseillaise|Une Bretonne|Une Lilloise|Un habitant est un Parisien.|parisienne
Dans quelle ville se trouve Big Ben ?|À Londres|À Madrid|À Berlin|À Bruxelles|C'est le surnom de la grosse cloche de l'horloge.|londres`,
j:`Quelle est la capitale de l'Espagne ?|Madrid|Barcelone|Séville|Lisbonne|Lisbonne est la capitale du Portugal.
Quel est le plus haut sommet du monde ?|L'Everest|Le mont Blanc|Le K2|Le Kilimandjaro|Il culmine à près de 8 849 mètres.|mont everest
Quel est le plus long fleuve de France ?|La Loire|La Seine|Le Rhône|La Garonne|Elle mesure un peu plus de 1 000 km.
Quel est le plus grand océan ?|Le Pacifique|L'Atlantique|L'océan Indien|L'Arctique|Il couvre environ un tiers de la planète.|océan pacifique
Quelle est la capitale du Canada ?|Ottawa|Toronto|Montréal|Vancouver|Elle se trouve dans la province de l'Ontario.
Quelles montagnes séparent la France et l'Espagne ?|Les Pyrénées|Les Alpes|Le Jura|Les Vosges|Andorre se trouve au milieu.
Dans quel pays se trouve le Machu Picchu ?|Au Pérou|Au Mexique|Au Brésil|Au Chili|Il est perché à plus de 2 400 mètres.|pérou
Quel pays a une feuille d'érable sur son drapeau ?|Le Canada|La Suède|Le Japon|L'Irlande|On y fait du sirop d'érable.
Quelle est la capitale de l'Australie ?|Canberra|Sydney|Melbourne|Perth|Elle a été bâtie exprès, entre Sydney et Melbourne.
Quel est le plus grand désert chaud du monde ?|Le Sahara|Le Gobi|L'Atacama|Le Kalahari|Il est presque aussi vaste que l'Europe.
Quelle île est surnommée l'île de Beauté ?|La Corse|La Réunion|Oléron|La Martinique|Napoléon y est né.
Quel fleuve traverse Paris ?|La Seine|La Loire|Le Rhin|La Garonne|Elle se jette dans la Manche.
Quelle est la capitale du Portugal ?|Lisbonne|Porto|Madrid|Faro|Elle est célèbre pour ses tramways jaunes.
Quel est le pays le plus vaste du monde ?|La Russie|Le Canada|La Chine|Les États-Unis|Elle s'étend sur onze fuseaux horaires.
Dans quel océan se trouve l'île de La Réunion ?|L'océan Indien|L'Atlantique|Le Pacifique|L'Arctique|Elle est à l'est de Madagascar.|indien
Quelle ligne imaginaire sépare la Terre en nord et sud ?|L'équateur|Le méridien de Greenwich|Le tropique du Cancer|Le cercle polaire|Elle mesure environ 40 000 km.
Quelle ville est surnommée la Ville rose ?|Toulouse|Bordeaux|Nantes|Strasbourg|C'est la couleur de ses briques.
Quel pays a pour capitale Athènes ?|La Grèce|La Turquie|Chypre|L'Albanie|L'Acropole domine la ville.
Quelle monnaie utilise-t-on au Japon ?|Le yen|Le yuan|Le won|Le dollar|Le yuan est la monnaie de la Chine.
Quel ouvrage relie la France à l'Angleterre ?|Le tunnel sous la Manche|Le tunnel du Mont-Blanc|Le pont de Normandie|Le viaduc de Millau|Il a ouvert en 1994.|tunnel/eurotunnel/tunnel de la manche/tunnel manche`,
g:`Quelle est la capitale du Kazakhstan ?|Astana|Almaty|Tachkent|Bichkek|Almaty en est la plus grande ville.|nour-soultan
Quel est le plus petit État du monde ?|Le Vatican|Monaco|Saint-Marin|Nauru|Il couvre moins d'un demi-kilomètre carré.|cité du vatican
Quel détroit sépare l'Espagne du Maroc ?|Gibraltar|Le Bosphore|Ormuz|Messine|Il mesure environ 14 km au plus étroit.|détroit de gibraltar
Quelle est la capitale de la Nouvelle-Zélande ?|Wellington|Auckland|Christchurch|Hamilton|Auckland est plus peuplée.
Quel est le lac le plus profond du monde ?|Le lac Baïkal|Le lac Tanganyika|Le lac Supérieur|Le Léman|Il dépasse 1 600 mètres de profondeur.|baïkal
Dans quel pays se trouve Tombouctou ?|Au Mali|Au Niger|Au Tchad|Au Sénégal|La ville est proche du fleuve Niger.|mali
Quel fleuve traverse Vienne, Budapest et Belgrade ?|Le Danube|Le Rhin|L'Elbe|La Vistule|Il se jette dans la mer Noire.
Quel est le chef-lieu de la Creuse ?|Guéret|Tulle|Aurillac|Moulins|Tulle est celui de la Corrèze.
Quelle est la capitale de la Turquie ?|Ankara|Istanbul|Izmir|Antalya|Elle l'est depuis 1923.
Lequel de ces pays est traversé par l'équateur ?|Le Kenya|Le Maroc|L'Argentine|L'Inde|L'équateur passe au nord de Nairobi.|non
Au bord de quelle mer se trouve Odessa ?|La mer Noire|La mer Caspienne|La mer Baltique|La mer Égée|C'est un grand port ukrainien.|noire
Quel est le point culminant de l'Afrique ?|Le Kilimandjaro|Le mont Kenya|Le Toubkal|Le mont Cameroun|Il atteint 5 895 mètres, en Tanzanie.|mont kilimandjaro/kibo
Quelle est la capitale du Brésil ?|Brasilia|Rio de Janeiro|São Paulo|Salvador|Elle a été inaugurée en 1960.
Dans quelle région se trouve le puy de Dôme ?|Auvergne-Rhône-Alpes|Occitanie|Nouvelle-Aquitaine|Centre-Val de Loire|Ce volcan domine Clermont-Ferrand.|auvergne
Quel pays a pour monnaie le zloty ?|La Pologne|La Hongrie|La Tchéquie|La Roumanie|La Hongrie utilise le forint.
Quelle île partagent Haïti et la République dominicaine ?|Hispaniola|Cuba|La Jamaïque|Porto Rico|Colomb y a accosté en 1492.
Comment s'appellent les habitants de Saint-Étienne ?|Les Stéphanois|Les Stéphaniens|Les Étiennois|Les Ligériens|Le mot vient de Stephanus, Étienne en latin.|stéphanois/stéphanoise
Quel pays est entièrement entouré par l'Afrique du Sud ?|Le Lesotho|Le Botswana|Le Rwanda|La Zambie|Tout son territoire est à plus de 1 000 m d'altitude.
Quel est le deuxième plus grand pays d'Amérique du Sud ?|L'Argentine|Le Pérou|La Colombie|Le Chili|Le Brésil est le premier.
Quel département français porte le numéro 29 ?|Le Finistère|Le Gard|Les Landes|Le Morbihan|Sa préfecture est Quimper.`},
sciences:{nom:'Sciences',
e:`Combien de jours y a-t-il dans une semaine ?|7|5|10|12|Lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche.
Quelle étoile nous éclaire le jour ?|Le Soleil|La Lune|L'étoile polaire|Mars|C'est l'étoile la plus proche de nous.
Que devient l'eau quand elle gèle ?|De la glace|De la vapeur|Du sable|Du sel|Elle gèle à 0 degré.|glace/glaçon/glaçons
Avec quoi sent-on les odeurs ?|Le nez|Les oreilles|Les yeux|Les mains|L'odorat est l'un de nos cinq sens.
Combien font 5 + 3 ?|8|7|9|6|Et 3 + 5, c'est pareil !
Combien de doigts as-tu sur tes deux mains ?|10|8|5|20|Cinq sur chaque main.
Que donne du bleu mélangé à du jaune ?|Du vert|De l'orange|Du violet|Du rose|Rouge et jaune donnent de l'orange.|vert
Avec quoi observe-t-on les étoiles de plus près ?|Un télescope|Un microscope|Un thermomètre|Un miroir|Le microscope montre les choses minuscules.|téléscope/lunette/lunette astronomique/longue-vue/jumelles
Combien de côtés a un triangle ?|3|4|5|6|Le carré en a 4.
Que mesure un thermomètre ?|La température|Le poids|La taille|Le bruit|Le corps est à environ 37 degrés.
Qui soigne les dents ?|Le dentiste|Le vétérinaire|Le coiffeur|Le boulanger|Le vétérinaire soigne les animaux.
Quel organe bat dans la poitrine ?|Le cœur|L'estomac|Le cerveau|Le foie|Il fait circuler le sang.
Combien de minutes dure une heure ?|60|100|30|24|Une journée dure 24 heures.
Qu'est-ce qu'un aimant attire ?|Le fer|Le bois|Le papier|Le verre|Essaie avec un trombone !|métal/fer/métaux
Comment appelle-t-on une personne qui voyage dans l'espace ?|Un astronaute|Un plongeur|Un alpiniste|Un capitaine|On dit aussi spationaute.|cosmonaute/spationaute/taïkonaute
Combien de roues a un tricycle ?|3|2|4|1|« Tri » veut dire trois.
Avec quoi réfléchit-on ?|Le cerveau|Le genou|Le ventre|Le coude|Il commande tout le corps.
D'où tombe la pluie ?|Des nuages|De la Lune|Des arbres|Du Soleil|Les nuages sont faits de petites gouttes.|nuage/nuages/ciel
Que voit-on parfois quand il y a du soleil et de la pluie ?|Un arc-en-ciel|Une comète|Une éclipse|Un feu d'artifice|On y compte souvent sept couleurs.
Combien font 2 fois 4 ?|8|6|10|24|C'est 4 + 4.`,
j:`Quelle est la plus grosse planète du système solaire ?|Jupiter|Saturne|La Terre|Neptune|Elle est onze fois plus large que la Terre.
À quelle température l'eau bout-elle au niveau de la mer ?|100 °C|50 °C|80 °C|120 °C|En altitude, elle bout plus tôt.|100/100 degrés/cent degrés
Quelle est la formule chimique de l'eau ?|H2O|CO2|O2|NaCl|Deux atomes d'hydrogène, un d'oxygène.|h 2 o
Combien d'os compte environ le squelette d'un adulte ?|206|106|306|506|Un bébé en a davantage : certains se soudent.
Quelle planète est surnommée la planète rouge ?|Mars|Vénus|Mercure|Jupiter|Sa couleur vient de la rouille.
Quels organes filtrent le sang et produisent l'urine ?|Les reins|Les poumons|Les intestins|Les muscles|Nous en avons deux.|rein
Quel savant est lié à l'histoire de la pomme qui tombe ?|Isaac Newton|Albert Einstein|Louis Pasteur|Thomas Edison|Il a expliqué la gravitation.|newton
Combien vaut la somme des angles d'un triangle ?|180°|90°|360°|270°|C'est vrai pour tous les triangles plats.|180/180 degrés
Qui a mis au point le vaccin contre la rage ?|Louis Pasteur|Marie Curie|Alexander Fleming|Charles Darwin|Il l'utilise sur un enfant en 1885.|pasteur
En combien de temps la Terre fait-elle le tour du Soleil ?|Un an|Un jour|Un mois|Dix ans|Elle tourne sur elle-même en un jour.|365 jours/365/1 an/une année/12 mois/365 jours et quart/366 jours
Qu'est-ce qui voyage le plus vite ?|La lumière|Le son|Une fusée|Un avion de chasse|On voit donc l'éclair avant d'entendre le tonnerre.
Combien de grammes y a-t-il dans un kilogramme ?|1 000|100|10|10 000|« Kilo » veut dire mille.|1000
Quel gaz est le plus présent dans l'air ?|Le diazote|Le dioxygène|Le dioxyde de carbone|L'hélium|Il en forme environ 78 %.|azote/n2
Quel est le plus grand organe du corps humain ?|La peau|Le foie|Le cœur|L'estomac|Elle couvre près de 2 mètres carrés.
Combien de dents a un adulte, dents de sagesse comprises ?|32|28|20|36|Les enfants ont 20 dents de lait.
Quelle planète est la plus proche du Soleil ?|Mercure|Vénus|Mars|La Terre|Vénus est pourtant plus chaude.
Combien font 7 × 8 ?|56|54|48|63|Astuce : 5, 6, 7, 8 donne 56 = 7 × 8.
Que produit une éolienne ?|De l'électricité|Du gaz|Du pétrole|De la pluie|Le vent fait tourner ses pales.|électricité/courant/énergie/courant électrique
Comment appelle-t-on un nombre divisible seulement par 1 et lui-même ?|Un nombre premier|Un nombre pair|Un nombre décimal|Un nombre négatif|2, 3, 5, 7 et 11 en sont.|premier
Qui a reçu un prix Nobel de physique et un de chimie ?|Marie Curie|Rosalind Franklin|Ada Lovelace|Albert Einstein|Elle a découvert le polonium et le radium.|curie`,
g:`Quel est le symbole chimique de l'or ?|Au|Ag|Or|Fe|Il vient du latin aurum.
Quelle particule porte une charge négative ?|L'électron|Le proton|Le neutron|Le photon|Le proton est positif, le neutron est neutre.
Quelle est la vitesse approximative de la lumière dans le vide ?|300 000 km/s|30 000 km/s|3 000 km/s|3 000 000 km/s|Le Soleil est à environ 8 minutes-lumière.|300000 kilomètres par seconde/300000/299792
Quel est l'os le plus long du corps humain ?|Le fémur|Le tibia|L'humérus|Le radius|C'est l'os de la cuisse.
Qui a formulé la relativité générale ?|Albert Einstein|Niels Bohr|Max Planck|Isaac Newton|Il l'a présentée en 1915.|einstein
Combien de paires de chromosomes possède l'être humain ?|23|21|24|46|Soit 46 chromosomes en tout.|23
Quelle vitamine la peau fabrique-t-elle au soleil ?|La vitamine D|La vitamine C|La vitamine A|La vitamine B12|Elle aide à fixer le calcium.|d
Quelle est la valeur de pi arrondie au millième ?|3,142|3,124|3,114|3,412|Pi commence par 3,14159.|3,142
Qui a découvert la pénicilline en 1928 ?|Alexander Fleming|Louis Pasteur|Robert Koch|Edward Jenner|Grâce à une moisissure oubliée dans une boîte.|fleming
Quel organe produit l'insuline ?|Le pancréas|Le foie|La rate|La thyroïde|Elle fait baisser le sucre dans le sang.
Quelle unité mesure la résistance électrique ?|L'ohm|Le volt|L'ampère|Le watt|Le volt mesure la tension.|ohms
Quelle planète tourne sur elle-même presque couchée ?|Uranus|Neptune|Saturne|Mars|Son axe est incliné d'environ 98 degrés.
Quel métal est liquide à température ambiante ?|Le mercure|Le plomb|L'étain|Le zinc|Il servait autrefois dans les thermomètres.
Qui a écrit « L'Origine des espèces » ?|Charles Darwin|Gregor Mendel|Jean-Baptiste de Lamarck|Carl von Linné|Le livre est paru en 1859.|darwin
Combien de bits contient un octet ?|8|4|16|10|Il peut prendre 256 valeurs.
Quel groupe sanguin est donneur universel de globules rouges ?|O négatif|AB positif|A positif|B négatif|AB positif est receveur universel.|o-/o moins
Dans quelle couche de l'atmosphère se trouve la couche d'ozone ?|La stratosphère|La troposphère|La mésosphère|La thermosphère|Elle nous protège des ultraviolets.
Quelle est la racine carrée de 169 ?|13|12|14|17|13 × 13 = 169.
Quel mathématicien est célèbre pour son « dernier théorème » ?|Fermat|Pascal|Descartes|Galois|Andrew Wiles l'a démontré dans les années 1990.|pierre de fermat
Comment s'appelle le passage direct de l'état solide au gaz ?|La sublimation|La fusion|La vaporisation|La condensation|La glace carbonique le fait à l'air libre.`},
culture:{nom:'Arts et culture',
e:`Qui a perdu sa pantoufle au bal ?|Cendrillon|Blanche-Neige|Raiponce|Ariel|Elle devait rentrer avant minuit.
De quelle couleur est le chaperon de la petite fille du conte ?|Rouge|Vert|Bleu|Jaune|Elle rencontre le loup dans la forêt.
Combien de nains vivent avec Blanche-Neige ?|7|3|5|10|Atchoum et Grincheux en font partie.
Quel pantin a le nez qui s'allonge quand il ment ?|Pinocchio|Guignol|Woody|Pierrot|Geppetto l'a taillé dans du bois.
Quel animal est Dumbo ?|Un éléphant|Une souris|Un ours|Un chien|Il vole avec ses grandes oreilles.|éléphant/éléphanteau
Comment s'appelle le chien de Tintin ?|Milou|Idéfix|Rantanplan|Pluto|Idéfix est le chien d'Obélix.
Avec quoi peint-on un tableau ?|Un pinceau|Une fourchette|Un marteau|Une brosse à dents|Certains artistes peignent aussi avec les doigts.|pinceau/pinceaux/peinture/brosse
Quel instrument a des touches noires et blanches ?|Le piano|Le tambour|La flûte|Le violon|Il en a 88 en tout.|orgue/clavier/synthétiseur
Comment s'appelle le bonhomme de neige de « La Reine des neiges » ?|Olaf|Sven|Kristoff|Hans|Il rêve de voir l'été.
Qui vit dans un ananas sous la mer ?|Bob l'éponge|Nemo|Ariel|Barbapapa|Son meilleur ami est une étoile de mer.|bob léponge/bob
Combien de petits cochons construisent une maison ?|3|2|4|7|Seule la maison en briques résiste au loup.
Que porte Obélix sur son dos ?|Un menhir|Une armoire|Un arbre|Un cartable|C'est une très grosse pierre.
Quel héros lance des toiles d'araignée ?|Spider-Man|Superman|Batman|Hulk|Son vrai nom est Peter Parker.|spiderman/homme-araignée/l’homme araignée/peter parker
De quelle couleur sont les Schtroumpfs ?|Bleus|Verts|Rouges|Jaunes|Le Grand Schtroumpf porte un bonnet rouge.|bleu/bleue
Quel petit poisson son papa cherche-t-il dans l'océan ?|Nemo|Dory|Polochon|Bruce|C'est un poisson-clown.|némo
Quel sorcier à lunettes étudie à Poudlard ?|Harry Potter|Merlin|Gandalf|Aladdin|Il a une cicatrice en forme d'éclair.|potter
Quel chat de conte porte de grandes bottes ?|Le Chat botté|Garfield|Azraël|Tom|Il aide son maître à devenir riche.|chat potté
Que chante-t-on avant de souffler les bougies ?|Joyeux anniversaire|Au clair de la lune|La Marseillaise|Vive le vent|Et on fait un vœu !|bon anniversaire/joyeux anniversaire
Comment s'appelle le lionceau du « Roi lion » ?|Simba|Bambi|Baloo|Timon|Son papa s'appelle Mufasa.
Quelle souris est l'amoureux de Minnie ?|Mickey|Jerry|Rémy|Stuart Little|Il porte une culotte rouge.|mickey mouse`,
j:`Qui a peint « La Joconde » ?|Léonard de Vinci|Picasso|Van Gogh|Michel-Ange|Elle est aussi appelée Mona Lisa.|de vinci/vinci/léonard de vinci
Qui a écrit « Les Misérables » ?|Victor Hugo|Émile Zola|Molière|Jules Verne|Cosette et Jean Valjean en sont les héros.|hugo
Dans quel musée peut-on voir « La Joconde » ?|Le Louvre|Le musée d'Orsay|Le Prado|Le Centre Pompidou|C'est un ancien palais des rois.|louvre/musée du louvre
Qui a écrit « Le Petit Prince » ?|Antoine de Saint-Exupéry|Marcel Pagnol|Jean de La Fontaine|Roald Dahl|L'auteur était aussi aviateur.|saint-exupéry/st exupéry
Qui a écrit la fable « Le Corbeau et le Renard » ?|Jean de La Fontaine|Charles Perrault|Molière|Voltaire|Il s'est inspiré du Grec Ésope.|la fontaine/fontaine/lafontaine
À quelle famille d'instruments appartient le violon ?|Les cordes|Les cuivres|Les bois|Les percussions|La trompette est un cuivre.|corde/cordes frottées/instruments à cordes
Qui a écrit « Vingt Mille Lieues sous les mers » ?|Jules Verne|Alexandre Dumas|Victor Hugo|Robert Louis Stevenson|Le capitaine Nemo y pilote le Nautilus.|verne
Dans « Star Wars », qui est le père de Luke ?|Dark Vador|Yoda|Han Solo|Chewbacca|Il le lui révèle dans « L'Empire contre-attaque ».|darth vader/vador/anakin skywalker/anakin
Quel peintre s'est coupé une oreille ?|Van Gogh|Monet|Dalí|Matisse|C'était à Arles, en 1888.|vincent van gogh/van gogh
Combien de romans compte la série « Harry Potter » ?|7|5|8|10|Mais il y a huit films.
Qui a écrit la pièce « L'Avare » ?|Molière|Racine|Corneille|Shakespeare|Harpagon y pleure sa cassette.
Quel compositeur est devenu sourd ?|Beethoven|Mozart|Vivaldi|Chopin|Il n'a pas pu entendre sa Neuvième Symphonie.|ludwig van beethoven
Quelle statue la France a-t-elle offerte aux États-Unis ?|La statue de la Liberté|Le Penseur|Le David|Le Christ rédempteur|Elle est à New York depuis 1886.|liberté
Comment s'appelle l'école de Harry Potter ?|Poudlard|Beauxbâtons|Durmstrang|Azkaban|Azkaban est la prison des sorciers.|hogwarts
Quel studio a créé « Toy Story » ?|Pixar|DreamWorks|Ghibli|Illumination|C'est le premier long métrage tout en images de synthèse.
Quel personnage se bat contre des moulins à vent ?|Don Quichotte|Lancelot|Ivanhoé|Robin des Bois|Il les prend pour des géants.|don quixote
Qui sont les compagnons de d'Artagnan ?|Athos, Porthos et Aramis|Riri, Fifi et Loulou|Tic et Tac|Dupond et Dupont|Les trois mousquetaires étaient donc quatre.|les trois mousquetaires/les 3 mousquetaires/trois mousquetaires/les mousquetaires/mousquetaires
Quel peintre a réalisé les « Nymphéas » ?|Claude Monet|Pablo Picasso|Paul Cézanne|Edgar Degas|Il les peignait dans son jardin de Giverny.|monet
Dans quel pays est né le manga ?|Au Japon|En Chine|En Corée du Sud|Aux États-Unis|On le lit de droite à gauche.|japon
Quel détective habite au 221B Baker Street ?|Sherlock Holmes|Hercule Poirot|Arsène Lupin|Maigret|Son ami est le docteur Watson.|sherlock/holmes`,
g:`Qui a peint « Guernica » ?|Pablo Picasso|Salvador Dalí|Joan Miró|Francisco de Goya|Le tableau dénonce un bombardement de 1937.|picasso
Qui a écrit « L'Étranger » ?|Albert Camus|Jean-Paul Sartre|André Gide|Boris Vian|« Aujourd'hui, maman est morte » en est l'incipit.|camus
Qui a réalisé « Psychose » ?|Alfred Hitchcock|Stanley Kubrick|Orson Welles|Billy Wilder|La scène de la douche date de 1960.|hitchcock
Qui a composé « Les Quatre Saisons » ?|Antonio Vivaldi|Jean-Sébastien Bach|Joseph Haydn|Giuseppe Verdi|Ce sont quatre concertos pour violon.|vivaldi
Quel romancier a écrit « Germinal » ?|Émile Zola|Honoré de Balzac|Gustave Flaubert|Stendhal|Le livre raconte une grève de mineurs.|zola
Qui a sculpté « Le Penseur » ?|Auguste Rodin|Camille Claudel|Michel-Ange|Constantin Brancusi|Il devait orner « La Porte de l'Enfer ».|rodin
Dans quelle ville se trouve la galerie des Offices ?|Florence|Rome|Venise|Milan|On y admire « La Naissance de Vénus ».
Qui a écrit « Cent Ans de solitude » ?|Gabriel García Márquez|Jorge Luis Borges|Pablo Neruda|Mario Vargas Llosa|L'histoire se passe à Macondo.|garcia marquez/marquez
Quel cinéaste a signé « Les Quatre Cents Coups » ?|François Truffaut|Jean-Luc Godard|Claude Chabrol|Éric Rohmer|Un film phare de la Nouvelle Vague, en 1959.|truffaut
Qui a écrit « Madame Bovary » ?|Gustave Flaubert|Guy de Maupassant|Marcel Proust|George Sand|Le roman lui a valu un procès en 1857.|flaubert
Quel architecte est associé à la Sagrada Família ?|Antoni Gaudí|Le Corbusier|Gustave Eiffel|Oscar Niemeyer|Le chantier a commencé en 1882.|gaudi
Quel opéra raconte l'histoire d'une cigarière de Séville ?|Carmen|La Traviata|Tosca|Aïda|Bizet l'a créé en 1875.
Quel poète a écrit « Les Fleurs du mal » ?|Charles Baudelaire|Arthur Rimbaud|Paul Verlaine|Stéphane Mallarmé|Six poèmes furent censurés.|baudelaire
À quel mouvement rattache-t-on Salvador Dalí ?|Le surréalisme|L'impressionnisme|Le cubisme|Le fauvisme|Ses montres molles datent de 1931.|surréaliste
Qui a composé le « Boléro » ?|Maurice Ravel|Claude Debussy|Georges Bizet|Erik Satie|Le même rythme se répète du début à la fin.|ravel
Qui a peint « La Jeune Fille à la perle » ?|Johannes Vermeer|Rembrandt|Rubens|Jan van Eyck|Le tableau est conservé à La Haye.|vermeer
Quelle romancière a créé Hercule Poirot ?|Agatha Christie|Mary Shelley|Patricia Highsmith|Virginia Woolf|Elle a aussi créé Miss Marple.|christie
Dans quelle pièce entend-on « Être ou ne pas être » ?|Hamlet|Macbeth|Othello|Le Roi Lear|L'action se passe au Danemark.
Qui a réalisé « Les Sept Samouraïs » ?|Akira Kurosawa|Hayao Miyazaki|Yasujiro Ozu|Takeshi Kitano|Le western « Les Sept Mercenaires » s'en inspire.|kurosawa
Qui a écrit « À la recherche du temps perdu » ?|Marcel Proust|Paul Valéry|Colette|André Malraux|La madeleine en est l'image la plus connue.|proust`},
vie:{nom:'Sport et vie de tous les jours',
e:`Avec quoi joue-t-on au football ?|Un ballon|Une raquette|Une crosse|Un volant|Seul le gardien peut le prendre à la main.|ballon/ballon de foot/balle
Que met-on aux pieds pour glisser sur la neige ?|Des skis|Des palmes|Des tongs|Des rollers|Les palmes servent à nager.|ski/snowboard/luge
Que fabrique le boulanger ?|Du pain|Des chaussures|Des livres|Des maisons|Il se lève très tôt.|pain/pains/baguette/baguettes/croissants
De quelle couleur est le feu qui dit de s'arrêter ?|Rouge|Vert|Bleu|Blanc|Au vert, on peut passer.
Avec quoi fait-on des frites ?|Des pommes de terre|Des carottes|Des pommes|Du riz|On les coupe en bâtonnets.|pommes de terre/patate/patates/pomme de terre
Quel repas prend-on le matin ?|Le petit-déjeuner|Le dîner|Le goûter|Le pique-nique|Il donne des forces pour la journée.|petit déjeuner/petit déj/déjeuner
Combien de joueurs s'affrontent dans une partie d'échecs ?|2|4|6|11|L'un a les blancs, l'autre les noirs.
Que met-on sur sa tête pour faire du vélo ?|Un casque|Un bonnet de bain|Une couronne|Une casserole|Il est obligatoire pour les moins de 12 ans.
Avec quoi fabrique-t-on le fromage ?|Du lait|Du jus d'orange|De la farine|De l'huile|De vache, de chèvre ou de brebis.|lait
Qui éteint les incendies ?|Les pompiers|Les facteurs|Les jardiniers|Les pâtissiers|On les appelle en faisant le 18.|pompier
À quel jeu faut-il trouver des amis bien cachés ?|Cache-cache|La marelle|Les billes|La corde à sauter|On compte d'abord les yeux fermés.
Lequel de ces aliments est un fruit ?|La banane|Le pain|Le jambon|Le fromage|Elle pousse dans les pays chauds.|non
Que fait-on avant de passer à table ?|On se lave les mains|On met ses bottes|On éteint la lumière|On se couche|Cela enlève les microbes.|non
Quel sport pratique-t-on dans une piscine ?|La natation|Le tennis|Le judo|Le rugby|On peut nager la brasse ou le crawl.|nager/nage/water-polo/plongeon
Avec quoi coupe-t-on du papier ?|Des ciseaux|Une cuillère|Une gomme|Un pinceau|Attention aux doigts !|ciseaux/ciseau
Que colle-t-on sur une enveloppe avant de la poster ?|Un timbre|Un pansement|Un ticket|Un bonbon|Il paie le voyage de la lettre.
Combien de faces a un dé classique ?|6|4|8|12|De 1 à 6 points.
De quelle couleur est un citron bien mûr ?|Jaune|Bleu|Rouge|Marron|Le citron vert est un autre agrume.
Où range-t-on le lait pour le garder au frais ?|Au réfrigérateur|Au four|Dans l'armoire|Sous le lit|Il y fait environ 4 degrés.|frigo/frigidaire/réfrigérateur/au frigo/dans le frigo
Avec quoi frappe-t-on la balle au tennis ?|Une raquette|Une batte|Une canne|Un arc|La batte sert au baseball.`,
j:`Combien de joueurs une équipe de football a-t-elle sur le terrain ?|11|7|9|15|Le rugby à XV se joue à 15.|11
Tous les combien ont lieu les Jeux olympiques d'été ?|4 ans|2 ans|3 ans|5 ans|Les Jeux d'hiver ont lieu entre-temps.|4/quatre ans/tous les 4 ans/tous les quatre ans/quatre
De quelle couleur est le maillot du premier du Tour de France ?|Jaune|Vert|Rose|À pois|Le maillot à pois va au meilleur grimpeur.
Quel est l'ingrédient principal du guacamole ?|L'avocat|Le concombre|La courgette|Le kiwi|La recette vient du Mexique.
Combien de points vaut un essai au rugby à XV ?|5|3|7|4|La transformation en ajoute 2.
Quel numéro d'urgence marche dans toute l'Union européenne ?|Le 112|Le 18|Le 911|Le 36|Il est gratuit.|112
Que met-on dans une pâte à crêpes ?|Farine, œufs et lait|Riz et eau|Maïs et huile|Pommes et sucre|On la laisse souvent reposer.|non
Combien y a-t-il d'anneaux sur le drapeau olympique ?|5|4|6|7|Ils représentent les continents réunis.
Dans quel sport peut-on marquer un « ippon » ?|Le judo|L'escrime|La boxe|Le golf|Il met fin au combat.|karaté/ju-jitsu
De quel pays vient la pizza ?|D'Italie|De Grèce|D'Espagne|Des États-Unis|La margherita vient de Naples.|italie
Quelle pièce d'échecs se déplace en L ?|Le cavalier|Le fou|La tour|La dame|C'est la seule qui saute par-dessus les autres.|cheval
Combien de cartes compte un jeu complet sans les jokers ?|52|32|54|48|La belote se joue avec 32 cartes.
Où jette-t-on une bouteille en verre vide ?|Dans le conteneur à verre|Dans le bac à papier|Au compost|Dans l'évier|Le verre se recycle à l'infini.|poubelle à verre/conteneur à verre/bac à verre/benne à verre/conteneur/container à verre/container/déchetterie
Quelle épice jaune trouve-t-on dans le curry ?|Le curcuma|La cannelle|Le poivre|La vanille|C'est une racine proche du gingembre.
Quelle distance court-on dans un marathon ?|42,195 km|21,1 km|50 km|35 km|Le semi-marathon fait la moitié.|42/42 km/42 kilomètres/42,2/42,195
Quel pays a gagné la Coupe du monde de football 1998 ?|La France|Le Brésil|L'Allemagne|L'Italie|3 à 0 en finale contre le Brésil.
Combien vaut un panier tiré de loin au basket ?|3 points|1 point|2 points|4 points|Un lancer franc vaut 1 point.|3/3 points
De quel arbre vient le chocolat ?|Le cacaoyer|Le caféier|Le cocotier|Le châtaignier|Ses fruits s'appellent des cabosses.|cacao/cacaotier/cacaoyer
Quel sport se joue avec un volant ?|Le badminton|Le squash|Le ping-pong|Le hockey|Il est fait de plumes ou de plastique.
Dans quelle ville se joue le tournoi de Roland-Garros ?|Paris|Londres|Melbourne|New York|On y joue sur terre battue.`,
g:`Où ont eu lieu les premiers Jeux olympiques modernes, en 1896 ?|À Athènes|À Paris|À Londres|À Rome|Paris les a accueillis en 1900.|athènes
Quel fromage entre dans la fondue savoyarde classique ?|Le beaufort|Le roquefort|Le camembert|La feta|Avec souvent du comté et de l'emmental.|comté/emmental
Quel cépage domine les grands vins rouges de Bourgogne ?|Le pinot noir|Le merlot|La syrah|Le grenache|Le gamay est celui du Beaujolais.|pinot
Quel tournoi du Grand Chelem se joue sur gazon ?|Wimbledon|Roland-Garros|L'US Open|L'Open d'Australie|Les joueurs y sont habillés en blanc.
Combien de joueurs a une équipe de handball sur le terrain ?|7|6|5|11|Gardien compris.
Quelle sauce nappe les œufs Bénédicte ?|La sauce hollandaise|La béchamel|La sauce tartare|La rouille|Beurre, jaune d'œuf et citron.|hollandaise/sauce hollandaise
Que signifie TVA ?|Taxe sur la valeur ajoutée|Taxe de vente annuelle|Tarif de vente autorisé|Taux variable d'achat|La France l'a adoptée en 1954.|taxe valeur ajoutée/taxe sur la valeur ajouté/taxe à la valeur ajoutée
Quel pays a remporté la première Coupe du monde de football ?|L'Uruguay|Le Brésil|L'Italie|L'Argentine|Chez lui, en 1930.
Au golf, comment appelle-t-on un coup de moins que le par ?|Un birdie|Un eagle|Un bogey|Un albatros|L'eagle, c'est deux coups de moins.|birdie
Quelle épice vient des stigmates d'un crocus ?|Le safran|Le curcuma|La cardamome|Le sumac|Il faut environ 150 fleurs pour un gramme.
Dans quel sport s'est illustrée Marie-José Pérec ?|L'athlétisme|La natation|Le tennis|L'escrime|Elle a gagné trois médailles d'or olympiques.
Combien de cases compte un échiquier ?|64|100|81|49|Le damier français en a 100.
De quelle région vient le kouign-amann ?|La Bretagne|La Normandie|L'Alsace|Le Pays basque|Son nom veut dire « gâteau au beurre ».|bretagne
Quelle ville a accueilli les Jeux olympiques d'été de 2012 ?|Londres|Pékin|Athènes|Rio de Janeiro|Pékin en 2008, Rio en 2016.
Quel thé est parfumé à la bergamote ?|L'Earl Grey|Le Darjeeling|Le matcha|Le rooibos|La bergamote est un agrume.|earl grey
Que mesure l'échelle de Scoville ?|La force des piments|La dureté des pierres|L'acidité du vin|La puissance du vent|Le vent se mesure sur l'échelle de Beaufort.|piquant/le piquant/force du piment/piment/piments/force piments/le piquant des piments
Quel nageur a gagné 23 médailles d'or olympiques ?|Michael Phelps|Mark Spitz|Ryan Lochte|Ian Thorpe|Il en a 28 en comptant l'argent et le bronze.|phelps
Quel légume est la base du baba ganoush ?|L'aubergine|La courgette|Le poivron|Le chou-fleur|Elle est grillée puis écrasée avec du sésame.
Quel jeu possède une case « Rue de la Paix » ?|Le Monopoly|Le Cluedo|Le Scrabble|Le Risk|C'est la rue la plus chère du plateau français.
Combien de points vaut la lettre K au Scrabble français ?|10|5|8|4|Comme W, X, Y et Z.`}
};
export const LEVELS=[['e','Enfant','6 à 9 ans'],['j','Junior','10 à 14 ans'],['g','Grand','15 ans et plus']];
export const THEMES=Object.keys(T);
export const themeName=t=>T[t].nom;
const cache={};
/* Questions d'un thème et d'un niveau : [{q, r:[bonne, fausse, fausse, fausse], x, ecrit, aussi:[autres réponses écrites]}] */
export function questions(t,l){ const k=t+l; return cache[k]||(cache[k]=T[t][l].split('\n').map(s=>{ const p=s.split('|'); return {q:p[0],r:p.slice(1,5),x:p[5],ecrit:p[6]!=='non',aussi:p[6]&&p[6]!=='non'?p[6].split('/'):[]}; })); }
